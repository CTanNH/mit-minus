#!/usr/bin/env node
/**
 * MIT− (MIT-MINUS) Choice Checker, Statistics Aggregator & Auto-Promotion Engine
 *
 * What this program does:
 *  1. Collects user choices from GitHub issues labeled `ban-choice` (deduplicated
 *     1 vote per GitHub username — latest choice wins, preventing spam/stuffing).
 *  2. Optionally scans public GitHub repositories adopting `LicenseRef-MIT-NO-*`
 *     in their LICENSE files via GitHub Code Search.
 *  3. Optionally merges anonymous choice events from a JSON file (e.g. synced from
 *     the optional Cloudflare Worker telemetry endpoint).
 *  4. Computes live ban counts, ban-rate percentages, ranks, and popular combos
 *     (like CGMO, GAFAM, C) and writes `data/stats.json`.
 *  5. Tracks custom entities added by users, clusters minor spelling/suffix
 *     variants ("Adobe Inc." == "adobe"), and AUTOMATICALLY PROMOTES any custom
 *     entity reaching `PROMOTION_THRESHOLD` unique voters into
 *     `data/community-entities.json` so it becomes an official checkbox!
 *
 * Usage:
 *   node scripts/aggregate-stats.mjs --github-repo CTanNH/mit-minus --write
 *   node scripts/aggregate-stats.mjs --input choices.json --threshold 3 --write
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRegistry, COMPANIES } from '../src/companies.js';
import { buildCompactCode, makeElementSymbol, normalizeConfig } from '../src/generator.js';

export const DEFAULT_PROMOTION_THRESHOLD = 3;

const LEGAL_SUFFIX_RE =
  /\b(inc\.?|incorporated|llc|l\.l\.c\.?|ltd\.?|limited|corp\.?|corporation|pbc|co\.?|company|sas|gmbh|ag|plc|holdings?|technologies|group|labs?|systems?)\b/gi;

/**
 * Normalize a custom company name into a canonical cluster key so minor
 * capitalization/punctuation/legal-suffix variations merge into one tally.
 */
export function normalizeCustomKey(name) {
  const cleaned = sanitizeName(name);
  if (!cleaned) return '';
  const stripped = cleaned
    .replace(LEGAL_SUFFIX_RE, ' ')
    .replace(/[^a-z0-9]+/gi, ' ')
    .trim()
    .toLowerCase();
  return stripped || cleaned.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

/**
 * Sanitize user-provided entity/bot strings against control chars, HTML, URLs,
 * and excessive length.
 */
export function sanitizeName(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .replace(/[\u0000-\u001f\u007f<>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || cleaned.length < 2 || cleaned.length > 64) return '';
  if (/https?:\/\//i.test(cleaned)) return '';
  return cleaned;
}

export function sanitizeBotToken(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.replace(/[^A-Za-z0-9._-]/g, '').trim();
  if (!cleaned || cleaned.length < 2 || cleaned.length > 48) return '';
  return cleaned;
}

/**
 * Extract a structured choice payload from a GitHub Issue body.
 * Supports either an HTML comment marker `<!-- MIT-MINUS-CHOICE {...} -->`
 * or a fenced ```json ... ``` block.
 */
export function parseChoicePayload(body) {
  if (typeof body !== 'string' || !body.trim()) return null;

  const markerMatch = body.match(/<!--\s*MIT-MINUS-CHOICE\s+(\{[\s\S]*?\})\s*-->/);
  const jsonFenceMatch = body.match(/```json\s*(\{[\s\S]*?\})\s*```/i);
  const rawJson = markerMatch?.[1] || jsonFenceMatch?.[1];
  if (!rawJson) return null;

  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;

    const ban = Array.isArray(parsed.ban)
      ? [...new Set(parsed.ban.map((s) => String(s).trim().toLowerCase()).filter(Boolean))]
      : [];

    const scope = parsed.scope === 'ai-only' ? 'ai-only' : 'full';
    const noAiGlobal = Boolean(parsed.noAiGlobal);

    const custom = Array.isArray(parsed.custom)
      ? parsed.custom
          .slice(0, 10)
          .map((item) => {
            const name = sanitizeName(typeof item === 'string' ? item : item?.name);
            const bots = Array.isArray(item?.bots)
              ? [...new Set(item.bots.map(sanitizeBotToken).filter(Boolean))].slice(0, 5)
              : [];
            return name ? { name, bots } : null;
          })
          .filter(Boolean)
      : [];

    return { ban, scope, noAiGlobal, custom };
  } catch {
    return null;
  }
}

/**
 * Assign a collision-free 2-char chemical-element symbol for a newly promoted entity.
 */
export function assignPromotedCode(name, usedCodes = new Set()) {
  return makeElementSymbol(name, usedCodes);
}

/**
 * Pure aggregation & auto-promotion function.
 *
 * @param {object} params
 * @param {Array<{voterId: string, createdAt?: string, ban: string[], scope?: string, custom?: Array<{name: string, bots?: string[]}>}>} params.submissions
 * @param {Array<{repo: string, ban: string[], scope?: string}>} [params.repoAdoptions]
 * @param {Array<object>} [params.existingCommunity]
 * @param {number} [params.promotionThreshold]
 * @param {string} [params.now]
 */
export function computeStatsAndPromotions({
  submissions = [],
  repoAdoptions = [],
  existingCommunity = [],
  promotionThreshold = DEFAULT_PROMOTION_THRESHOLD,
  now = new Date().toISOString()
}) {
  // 1. Deduplicate voter submissions by voterId (latest timestamp wins)
  const latestByVoter = new Map();
  const sorted = [...submissions].sort((a, b) =>
    String(a.createdAt || '').localeCompare(String(b.createdAt || ''))
  );
  for (const sub of sorted) {
    if (!sub || !sub.voterId) continue;
    latestByVoter.set(String(sub.voterId).toLowerCase(), sub);
  }
  const uniqueVotes = [...latestByVoter.values()];

  // Prepare community registry copy (preserving already-promoted entities)
  const promoted = existingCommunity.map((e) => ({ ...e }));
  const { list: currentList } = buildRegistry(promoted);
  const existingKeys = new Set();
  const usedIds = new Set();
  const usedCodes = new Set();

  for (const entry of currentList) {
    usedIds.add(entry.id);
    usedCodes.add(entry.code);
    existingKeys.add(normalizeCustomKey(entry.name));
    existingKeys.add(normalizeCustomKey(entry.shortName || entry.name));
    for (const legal of entry.legalEntities || []) {
      existingKeys.add(normalizeCustomKey(legal));
    }
  }

  // 2. Tally custom entities across unique voters and promote those hitting threshold
  const customClusters = new Map();
  for (const vote of uniqueVotes) {
    const seenKeysInVote = new Set();
    for (const item of vote.custom || []) {
      const cleanName = sanitizeName(item?.name);
      const key = normalizeCustomKey(cleanName);
      if (!key || seenKeysInVote.has(key)) continue;
      seenKeysInVote.add(key);

      if (!customClusters.has(key)) {
        customClusters.set(key, {
          key,
          nameCounts: new Map(),
          bots: new Set(),
          voters: new Set()
        });
      }
      const cluster = customClusters.get(key);
      cluster.voters.add(vote.voterId);
      cluster.nameCounts.set(cleanName, (cluster.nameCounts.get(cleanName) || 0) + 1);
      for (const bot of item.bots || []) {
        const cleanBot = sanitizeBotToken(bot);
        if (cleanBot) cluster.bots.add(cleanBot);
      }
    }
  }

  const newlyPromoted = [];
  const trendingCustom = [];

  for (const cluster of customClusters.values()) {
    // Pick most popular display capitalization
    const displayName = [...cluster.nameCounts.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const votesCount = cluster.voters.size;
    const botsArr = [...cluster.bots].sort();

    // If this custom name matches an already-promoted or built-in entity, skip creating duplicate
    if (existingKeys.has(cluster.key)) {
      continue;
    }

    if (votesCount >= promotionThreshold) {
      let id = cluster.key.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'custom';
      let suffix = 2;
      while (usedIds.has(id)) {
        id = `${id.replace(/-\d+$/, '')}-${suffix++}`;
      }
      const code = assignPromotedCode(displayName, usedCodes);
      usedIds.add(id);
      usedCodes.add(code);
      existingKeys.add(cluster.key);

      const newEntity = {
        id,
        code,
        name: displayName,
        shortName: displayName,
        category: 'community',
        legalEntities: [displayName],
        products: [],
        trainingBots: botsArr,
        searchBots: [],
        tagline: `Community-promoted (${votesCount} unique bans)${botsArr.length ? ` • ${botsArr.join(', ')}` : ''}`,
        promotedAt: now,
        promotedByVotes: votesCount
      };
      promoted.push(newEntity);
      newlyPromoted.push(newEntity);
    } else {
      trendingCustom.push({
        key: cluster.key,
        name: displayName,
        count: votesCount,
        needed: Math.max(0, promotionThreshold - votesCount),
        threshold: promotionThreshold,
        bots: botsArr
      });
    }
  }

  trendingCustom.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  // Rebuild registry including newly promoted entities so their ban counts show up immediately!
  const { list: finalList, map: finalMap } = buildRegistry(promoted);
  const keyToEntityId = new Map();
  for (const e of finalList) {
    keyToEntityId.set(normalizeCustomKey(e.name), e.id);
    keyToEntityId.set(normalizeCustomKey(e.shortName || e.name), e.id);
  }

  // 3. Count entity bans, scope split, and top combos across voters + repo adoptions
  const entityCounts = new Map();
  const comboCounts = new Map();
  const scopeSplit = { full: 0, aiOnly: 0, noAiGlobal: 0 };

  const allSamples = [
    ...uniqueVotes.map((v) => ({
      ban: v.ban || [],
      custom: v.custom || [],
      noAiGlobal: Boolean(v.noAiGlobal),
      scope: v.scope === 'ai-only' ? 'ai-only' : 'full'
    })),
    ...repoAdoptions.map((r) => ({
      ban: r.ban || [],
      custom: [],
      noAiGlobal: Boolean(r.noAiGlobal),
      scope: r.scope === 'ai-only' ? 'ai-only' : 'full'
    }))
  ];

  for (const sample of allSamples) {
    if (sample.scope === 'ai-only') scopeSplit.aiOnly++;
    else scopeSplit.full++;
    if (sample.noAiGlobal) scopeSplit.noAiGlobal++;

    const resolvedIds = new Set();
    for (const id of sample.ban) {
      if (finalMap.has(id)) resolvedIds.add(id);
    }
    // Also credit promoted entities if a voter listed them under custom before promotion
    for (const item of sample.custom) {
      const k = normalizeCustomKey(item?.name);
      if (k && keyToEntityId.has(k)) {
        resolvedIds.add(keyToEntityId.get(k));
      }
    }

    for (const id of resolvedIds) {
      entityCounts.set(id, (entityCounts.get(id) || 0) + 1);
    }

    const cfg = normalizeConfig(
      { selectedIds: [...resolvedIds], scope: sample.scope, noAiGlobal: sample.noAiGlobal },
      promoted
    );
    const { code } = buildCompactCode(cfg, promoted);
    const comboKey = code || 'PURE-MIT';
    comboCounts.set(comboKey, (comboCounts.get(comboKey) || 0) + 1);
  }

  const totalSamples = allSamples.length;

  // Build ranked entity stats map
  const rankedPairs = [...entityCounts.entries()].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
  );
  const entities = {};
  rankedPairs.forEach(([id, count], idx) => {
    entities[id] = {
      count,
      percent: totalSamples > 0 ? Math.round((count / totalSamples) * 100) : 0,
      rank: idx + 1
    };
  });

  const topCombos = [...comboCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6)
    .map(([code, count]) => ({
      code,
      count,
      percent: totalSamples > 0 ? Math.round((count / totalSamples) * 100) : 0
    }));

  const stats = {
    version: 1,
    updatedAt: now,
    promotionThreshold,
    totalVoters: uniqueVotes.length,
    totalRepoAdoptions: repoAdoptions.length,
    totalSamples,
    scopeSplit,
    entities,
    topCombos,
    trendingCustom: trendingCustom.slice(0, 12),
    promotedCount: promoted.length
  };

  return { stats, communityEntities: promoted, newlyPromoted };
}

/**
 * Decode a LICENSE header snippet (`Subtracted Entities:` or `LicenseRef-*-NO-*`)
 * back into built-in entity IDs for GitHub Code Search adoption scanning.
 */
export function decodeSpdxToIds(snippet, communityEntities = []) {
  const text = String(snippet || '');
  const match = text.match(/LicenseRef-[A-Za-z0-9.-]+?-(noAI|minus|NOAI|NO)-([A-Z0-9-]+)/i);
  if (!match) return null;
  const verb = match[1].toUpperCase();
  let rawCodePreserve = match[2];
  let scope = verb === 'NOAI' ? 'ai-only' : 'full';
  if (/-train$/i.test(rawCodePreserve)) {
    scope = 'ai-only';
    rawCodePreserve = rawCodePreserve.replace(/-train$/i, '');
  }
  const rawCode = rawCodePreserve.toUpperCase();

  const { list } = buildRegistry(communityEntities);

  // Prefer explicit `Subtracted Entities:` line if present in text fragment
  const subMatch = text.match(/Subtracted Entities:\s*([^\n]+)/i);
  if (subMatch) {
    const nameToId = new Map();
    for (const e of list) {
      nameToId.set((e.shortName || e.name).toLowerCase(), e.id);
      nameToId.set(e.name.toLowerCase(), e.id);
    }
    const ids = [];
    for (const part of subMatch[1].split(',')) {
      const name = (part.split('=')[1] || '')
        .replace(/\s*\[[^\]]+\]\s*$/, '')
        .trim()
        .toLowerCase();
      if (nameToId.has(name)) ids.push(nameToId.get(name));
    }
    if (ids.length > 0) return { scope, ban: [...new Set(ids)] };
  }

  if (rawCode === 'GAFAM') {
    return { scope, ban: ['google', 'apple', 'meta', 'amazon', 'microsoft'] };
  }
  if (rawCode === 'MAG7') {
    return {
      scope,
      ban: ['apple', 'amazon', 'google', 'meta', 'microsoft', 'nvidia', 'tesla']
    };
  }

  // Chemical-formula compressed SPDX (9+ entities, e.g. "6A2B3C...-a3f9") cannot be
  // unambiguously decoded without the `Subtracted Entities:` line above.
  if (/\d[A-Z]/i.test(rawCodePreserve) && /-[0-9a-f]{4}$/i.test(rawCodePreserve)) {
    return null;
  }

  // Exact hyphenated or CamelCase element-symbol parser (e.g. "A-G-M-O", "Am", "A-M", "AI", "AI-A-G-M-O")
  if (rawCode === 'AI') {
    return { scope: 'ai-only', noAiGlobal: true, ban: [] };
  }
  let strippedCode = rawCodePreserve;
  let noAiGlobal = false;
  if (/^AI-/i.test(strippedCode)) {
    noAiGlobal = true;
    strippedCode = strippedCode.slice(3);
  }
  const bySymbol = new Map();
  for (const e of list) {
    bySymbol.set(String(e.code || '').toLowerCase(), e.id);
  }
  const tokens = strippedCode.includes('-')
    ? strippedCode.split('-').filter(Boolean)
    : strippedCode.match(/[A-Z][a-z]*/g) || [];
  const exactIds = tokens.map((t) => bySymbol.get(t.toLowerCase())).filter(Boolean);
  if (exactIds.length > 0) {
    return noAiGlobal
      ? { scope, noAiGlobal: true, ban: [...new Set(exactIds)] }
      : { scope, ban: [...new Set(exactIds)] };
  }

  return null;
}

// ---------- GitHub API Fetchers ----------

async function ghFetchJson(url, token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'mit-minus-stats-aggregator'
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`GitHub API ${res.status} on ${url}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

async function fetchChoiceIssues(repo, token) {
  const submissions = [];
  let page = 1;
  while (page <= 10) {
    const url = `https://api.github.com/repos/${repo}/issues?labels=ban-choice&state=all&per_page=100&page=${page}`;
    const issues = await ghFetchJson(url, token);
    if (!Array.isArray(issues) || issues.length === 0) break;

    for (const issue of issues) {
      if (issue.pull_request) continue;
      const payload = parseChoicePayload(issue.body || '');
      if (!payload) continue;
      submissions.push({
        voterId: issue.user?.login || `issue-${issue.number}`,
        createdAt: issue.updated_at || issue.created_at,
        issueNumber: issue.number,
        ...payload
      });
    }
    if (issues.length < 100) break;
    page++;
  }
  return submissions;
}

async function scanGithubRepoAdoptions(selfRepo, token, communityEntities) {
  if (!token) return [];
  const adoptions = [];
  const seenRepos = new Set([selfRepo.toLowerCase()]);
  const queries = [
    '"LicenseRef-MIT-minus-" filename:LICENSE',
    '"Subtracted Entities:" filename:LICENSE',
    '"LicenseRef-MIT-NO-" filename:LICENSE'
  ];

  const headers = {
    Accept: 'application/vnd.github.text-match+json',
    'User-Agent': 'mit-minus-stats-aggregator',
    Authorization: `Bearer ${token}`
  };

  for (const rawQuery of queries) {
    try {
      const query = encodeURIComponent(rawQuery);
      const url = `https://api.github.com/search/code?q=${query}&per_page=50`;
      const res = await fetch(url, { headers });
      if (!res.ok) continue;
      const data = await res.json();

      for (const item of data.items || []) {
        const fullName = item.repository?.full_name;
        if (!fullName || seenRepos.has(fullName.toLowerCase())) continue;
        seenRepos.add(fullName.toLowerCase());

        const fragments = (item.text_matches || [])
          .map((m) => m.fragment || '')
          .join('\n');
        const decoded = decodeSpdxToIds(fragments, communityEntities);
        if (decoded) {
          adoptions.push({ repo: fullName, ...decoded });
        }
      }
    } catch (err) {
      console.warn(`Repo scan skipped for ${rawQuery}: ${err.message}`);
    }
  }
  return adoptions;
}

// ---------- CLI Entrypoint ----------

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  const args = process.argv.slice(2);
  const opts = {
    githubRepo: process.env.GITHUB_REPOSITORY || '',
    inputFile: '',
    extraFile: '',
    threshold: Number(process.env.PROMOTION_THRESHOLD) || DEFAULT_PROMOTION_THRESHOLD,
    write: false,
    skipRepoScan: false,
    dataDir: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data')
  };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--github-repo':
        opts.githubRepo = args[++i];
        break;
      case '--input':
        opts.inputFile = args[++i];
        break;
      case '--extra-choices':
        opts.extraFile = args[++i];
        break;
      case '--threshold':
        opts.threshold = Math.max(1, Number(args[++i]) || DEFAULT_PROMOTION_THRESHOLD);
        break;
      case '--data-dir':
        opts.dataDir = path.resolve(args[++i]);
        break;
      case '--skip-repo-scan':
        opts.skipRepoScan = true;
        break;
      case '--write':
        opts.write = true;
        break;
    }
  }

  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
  const communityPath = path.join(opts.dataDir, 'community-entities.json');
  const statsPath = path.join(opts.dataDir, 'stats.json');

  const existingCommunity = fs.existsSync(communityPath)
    ? JSON.parse(fs.readFileSync(communityPath, 'utf8')).entities || []
    : [];

  let submissions = [];
  let repoAdoptions = [];

  if (opts.inputFile) {
    const raw = JSON.parse(fs.readFileSync(opts.inputFile, 'utf8'));
    submissions.push(...(Array.isArray(raw) ? raw : raw.submissions || []));
  }
  if (opts.githubRepo) {
    const issueSubs = await fetchChoiceIssues(opts.githubRepo, token);
    submissions.push(...issueSubs);
    if (!opts.skipRepoScan) {
      repoAdoptions = await scanGithubRepoAdoptions(
        opts.githubRepo,
        token,
        existingCommunity
      );
    }
  }
  if (opts.extraFile && fs.existsSync(opts.extraFile)) {
    const extra = JSON.parse(fs.readFileSync(opts.extraFile, 'utf8'));
    submissions.push(...(Array.isArray(extra) ? extra : extra.submissions || []));
  }

  const result = computeStatsAndPromotions({
    submissions,
    repoAdoptions,
    existingCommunity,
    promotionThreshold: opts.threshold
  });

  if (opts.write) {
    fs.mkdirSync(opts.dataDir, { recursive: true });
    fs.writeFileSync(statsPath, JSON.stringify(result.stats, null, 2) + '\n', 'utf8');
    fs.writeFileSync(
      communityPath,
      JSON.stringify(
        {
          version: 1,
          updatedAt: result.stats.updatedAt,
          promotionThreshold: opts.threshold,
          entities: result.communityEntities
        },
        null,
        2
      ) + '\n',
      'utf8'
    );

    // Keep live feeds/community-top-5.json synchronized whenever telemetry has >= 5 samples
    const feedsDir = path.resolve(opts.dataDir, '../feeds');
    if (result.stats.totalSamples >= 5 && fs.existsSync(feedsDir)) {
      const top5 = Object.entries(result.stats.entities || {})
        .sort((a, b) => a[1].rank - b[1].rank)
        .slice(0, 5);
      if (top5.length > 0) {
        const feedPayload = {
          version: 1,
          id: 'community-top-5',
          name: 'Community Top 5 (Live)',
          description:
            'Automatically synchronized every 6 hours from the 5 most excluded entities in data/stats.json.',
          updatedAt: result.stats.updatedAt,
          dynamic: true,
          entities: top5.map(([id]) => id),
          rules: {},
          entries: top5.map(([id, info]) => ({
            id,
            addedAt: result.stats.updatedAt.slice(0, 10),
            reason: `Ranked #${info.rank} in community telemetry (${info.percent}%, ${info.count}/${result.stats.totalSamples} samples).`,
            source: 'https://github.com/CTanNH/mit-minus/blob/main/data/stats.json'
          }))
        };
        fs.writeFileSync(
          path.join(feedsDir, 'community-top-5.json'),
          JSON.stringify(feedPayload, null, 2) + '\n',
          'utf8'
        );
      }
    }
    console.log(
      `Updated ${statsPath} (${result.stats.totalSamples} samples, ${result.newlyPromoted.length} newly promoted).`
    );
  } else {
    console.log(JSON.stringify(result, null, 2));
  }
}
