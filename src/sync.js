/**
 * MIT minus — Declarative Feed Sync Engine (Adblock Filter Lists + Dependabot for LICENSE)
 *
 * Pure ES module shared between the Node CLI (`mit-minus sync` / `mit-minus init`)
 * and the browser `Deploy -> Auto-Sync Bot` configurator. Zero external dependencies.
 */

import {
  ALL_RULE_FLAG_KEYS,
  BASE_LICENSE_MAP,
  buildRegistry,
  flagsEqual,
  getDefaultFlagsForMode,
  normalizeRuleFlags
} from './companies.js';
import {
  buildEquation,
  buildSpdxId,
  generateAgentGuard,
  generateLicense,
  generateRobotsTxt,
  normalizeConfig,
  resolveExcluded
} from './generator.js';

export const FEEDS_RAW_BASE =
  'https://raw.githubusercontent.com/CTanNH/mit-minus/main/feeds';

export const SCHEMA_URL =
  'https://ctannh.github.io/mit-minus/schemas/mit-minus.schema.json';

export const OFFICIAL_FEEDS = [
  {
    id: 'frontier-ai',
    name: 'Frontier Closed AI Labs',
    description: 'Anthropic, OpenAI, Google, Microsoft',
    defaultEntities: ['anthropic', 'google', 'microsoft', 'openai']
  },
  {
    id: 'ai-scrapers',
    name: 'Major AI Crawlers & Scrapers',
    description: '9 major LLM training crawlers & web corpora',
    defaultEntities: [
      'amazon',
      'anthropic',
      'apple',
      'bytedance',
      'commoncrawl',
      'google',
      'meta',
      'openai',
      'perplexity'
    ]
  },
  {
    id: 'big-tech',
    name: 'Mega-Cap Tech (MAG7)',
    description: 'Apple, Amazon, Google, Meta, Microsoft, NVIDIA, Tesla',
    defaultEntities: ['amazon', 'apple', 'google', 'meta', 'microsoft', 'nvidia', 'tesla']
  },
  {
    id: 'china-ai',
    name: 'China AI Labs',
    description: 'Alibaba, ByteDance, DeepSeek, MiniMax, Moonshot, Tencent, Zhipu',
    defaultEntities: ['alibaba', 'bytedance', 'deepseek', 'minimax', 'moonshot', 'tencent', 'zhipu']
  },
  {
    id: 'ai-coders',
    name: 'AI Coding Agents & IDEs',
    description: 'Anthropic, Cursor, Microsoft, OpenAI, Windsurf',
    defaultEntities: ['anthropic', 'cursor', 'microsoft', 'openai', 'windsurf']
  },
  {
    id: 'community-top-5',
    name: 'Community Top 5 (Live)',
    description: 'Auto-refreshed every 6h from live community ban rankings',
    dynamic: true,
    defaultEntities: ['anthropic', 'google', 'meta', 'microsoft', 'openai']
  }
];

export const OFFICIAL_FEED_IDS = new Set(OFFICIAL_FEEDS.map((f) => f.id));

const ALLOWED_RULE_MODES = new Set(['full', 'ai-only', 'non-commercial', 'custom']);
const ALLOWED_SYNC_FILES = new Set([
  'LICENSE',
  'AGENTS.md',
  '.well-known/tdmrep.json',
  'robots.txt'
]);

function stripControlChars(str) {
  return String(str || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeRuleFlags(rawFlags) {
  if (!rawFlags || typeof rawFlags !== 'object' || Array.isArray(rawFlags)) return null;
  const out = {};
  let count = 0;
  for (const key of ALL_RULE_FLAG_KEYS) {
    if (typeof rawFlags[key] === 'boolean') {
      out[key] = rawFlags[key];
      count++;
    }
  }
  return count > 0 ? out : null;
}

/**
 * Security boundary for untrusted remote JSON feeds:
 * - Strictly caps array sizes and string lengths
 * - Drops malformed IDs, non-HTTPS sources, and control characters
 */
export function validateFeedPayload(raw, sourceLabel = 'feed') {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(`Invalid feed payload from ${sourceLabel}: expected a JSON object.`);
  }

  const id = stripControlChars(raw.id || sourceLabel).slice(0, 64) || 'custom-feed';
  const name = stripControlChars(raw.name || id).slice(0, 80);
  const description = stripControlChars(raw.description || '').slice(0, 240);
  const updatedAt = stripControlChars(raw.updatedAt || '').slice(0, 40);

  const entities = [];
  if (Array.isArray(raw.entities)) {
    for (const item of raw.entities.slice(0, 100)) {
      const clean = String(item || '')
        .trim()
        .toLowerCase();
      if (/^[a-z0-9][a-z0-9-]{0,40}$/.test(clean) && !entities.includes(clean)) {
        entities.push(clean);
      }
    }
  }

  const custom = [];
  if (Array.isArray(raw.custom)) {
    for (const item of raw.custom.slice(0, 25)) {
      const nameVal = stripControlChars(typeof item === 'string' ? item : item?.name).slice(0, 80);
      if (!nameVal) continue;
      const bots = Array.isArray(item?.bots)
        ? item.bots
            .slice(0, 8)
            .map((b) => String(b || '').replace(/[^A-Za-z0-9._-]/g, '').trim())
            .filter((b) => b.length >= 2 && b.length <= 48)
        : [];
      custom.push({ name: nameVal, bots });
    }
  }

  const rules = {};
  if (raw.rules && typeof raw.rules === 'object' && !Array.isArray(raw.rules)) {
    for (const [k, v] of Object.entries(raw.rules).slice(0, 100)) {
      const key = stripControlChars(k).toLowerCase().slice(0, 64);
      const mode = typeof v === 'string' ? v : v?.mode;
      if (!key || !ALLOWED_RULE_MODES.has(mode)) continue;
      const customText =
        typeof v === 'object' && v?.customText ? stripControlChars(v.customText).slice(0, 240) : '';
      const flags = typeof v === 'object' ? sanitizeRuleFlags(v?.flags) : null;
      rules[key] = flags ? { mode, flags, customText } : { mode, customText };
    }
  }

  const entries = [];
  if (Array.isArray(raw.entries)) {
    for (const entry of raw.entries.slice(0, 100)) {
      if (!entry || typeof entry !== 'object') continue;
      const entryId = stripControlChars(entry.id || entry.name).toLowerCase().slice(0, 64);
      if (!entryId) continue;
      const reason = stripControlChars(entry.reason || '').slice(0, 240);
      const addedAt = stripControlChars(entry.addedAt || '').slice(0, 24);
      const src = typeof entry.source === 'string' ? entry.source.trim() : '';
      const source = /^https:\/\/[^\s<>"]+$/.test(src) ? src.slice(0, 300) : '';
      entries.push({ id: entryId, addedAt, reason, source });
    }
  }

  return { id, name, description, updatedAt, entities, custom, rules, entries };
}

/**
 * Validate a subscription target: allows built-in slugs, HTTPS URLs, or explicit local .json paths.
 */
export function classifyFeedSpec(spec) {
  const clean = String(spec || '').trim();
  if (!clean) throw new Error('Empty feed subscription entry.');
  if (OFFICIAL_FEED_IDS.has(clean.toLowerCase())) {
    const slug = clean.toLowerCase();
    return { kind: 'official', slug, url: `${FEEDS_RAW_BASE}/${slug}.json` };
  }
  if (/^https:\/\//i.test(clean)) {
    return { kind: 'https', slug: clean, url: clean };
  }
  if (/^http:\/\//i.test(clean)) {
    throw new Error(`Insecure feed URL rejected ("${clean}"). Remote feeds must use https://.`);
  }
  if (clean.endsWith('.json')) {
    const normalized = clean.replace(/\\/g, '/');
    if (
      normalized.startsWith('/') ||
      /^[A-Za-z]:/.test(normalized) ||
      normalized.split('/').includes('..')
    ) {
      throw new Error(
        `Unsafe local feed path rejected ("${clean}"). Local feeds must stay within the repository directory.`
      );
    }
    return { kind: 'local', slug: clean, path: clean };
  }
  throw new Error(
    `Unknown feed "${clean}". Use an official slug (${[...OFFICIAL_FEED_IDS].join(', ')}), an https:// URL, or a local .json path.`
  );
}

/**
 * Parse previous LICENSE header (if any) to produce accurate human-readable diffs in PRs.
 */
export function parsePreviousLicenseHeader(text) {
  if (typeof text !== 'string' || !text.trim()) {
    return { title: '', spdx: '', scope: '', entityCodes: new Map() };
  }
  const lines = text.split(/\r?\n/);
  const title = (lines[0] || '').trim();
  const spdxMatch = text.match(/^SPDX-License-Identifier:\s*(.+)$/m);
  const spdx = spdxMatch ? spdxMatch[1].trim() : '';
  const scopeMatch = text.match(/^Scope:\s*(.+)$/m);
  const scope = scopeMatch ? scopeMatch[1].trim() : '';
  const subMatch = text.match(/^Subtracted Entities:\s*(.+)$/m);
  const entityCodes = new Map();
  if (subMatch) {
    for (const part of subMatch[1].split(',')) {
      const idx = part.indexOf('=');
      if (idx <= 0) continue;
      const code = part.slice(0, idx).trim();
      const name = part
        .slice(idx + 1)
        .replace(/\s*\[[^\]]+\]\s*$/, '')
        .trim();
      if (code && name) entityCodes.set(code, name);
    }
  }
  return { title, spdx, scope, entityCodes };
}

/**
 * Pure deterministic sync planner:
 * Merges subscribed feeds + local excludes + local rules - personal allowlist vetoes,
 * generates requested files, compares against existing files, and drafts PR metadata.
 */
export function resolveSyncPlan(
  rawRepoConfig,
  loadedFeeds = new Map(),
  communityEntities = [],
  existingFiles = {}
) {
  if (!rawRepoConfig || typeof rawRepoConfig !== 'object') {
    throw new Error('mit-minus.json must be a JSON object.');
  }

  const { map: registryMap } = buildRegistry(communityEntities);

  const allowSet = new Set(
    (Array.isArray(rawRepoConfig.allow) ? rawRepoConfig.allow : [])
      .map((s) => String(s || '').trim().toLowerCase())
      .filter(Boolean)
  );

  const selectedSet = new Set();
  const customMap = new Map();
  const mergedRules = {};
  const provenance = new Map(); // entityId -> Array<{ feedId, feedName, reason, source, addedAt }>
  const appliedFeeds = [];
  const vetoed = new Set();

  const subscribeList = Array.isArray(rawRepoConfig.subscribe) ? rawRepoConfig.subscribe : [];
  for (const spec of subscribeList) {
    const feedRaw = loadedFeeds.get(spec);
    if (!feedRaw) {
      throw new Error(`Subscribed feed "${spec}" was not loaded.`);
    }
    const feed = validateFeedPayload(feedRaw, spec);
    const entryLookup = new Map(feed.entries.map((e) => [e.id, e]));
    appliedFeeds.push({
      spec,
      id: feed.id,
      name: feed.name,
      updatedAt: feed.updatedAt,
      count: feed.entities.length + feed.custom.length
    });

    for (const id of feed.entities) {
      if (allowSet.has(id)) {
        vetoed.add(id);
        continue;
      }
      if (!registryMap.has(id)) continue;
      selectedSet.add(id);
      const entry = entryLookup.get(id);
      if (!provenance.has(id)) provenance.set(id, []);
      provenance.get(id).push({
        feedId: feed.id,
        feedName: feed.name,
        reason: entry?.reason || '',
        source: entry?.source || '',
        addedAt: entry?.addedAt || ''
      });
    }

    for (const c of feed.custom) {
      const k = c.name.toLowerCase();
      if (allowSet.has(k)) {
        vetoed.add(c.name);
        continue;
      }
      if (!customMap.has(k)) customMap.set(k, c);
    }

    for (const [k, rule] of Object.entries(feed.rules)) {
      if (!allowSet.has(k)) mergedRules[k] = rule;
    }
  }

  // Merge repo-local excludes (also respected against allowlist veto)
  for (const rawId of Array.isArray(rawRepoConfig.exclude) ? rawRepoConfig.exclude : []) {
    const id = String(rawId || '').trim().toLowerCase();
    if (!id) continue;
    if (allowSet.has(id)) {
      vetoed.add(id);
      continue;
    }
    if (registryMap.has(id)) selectedSet.add(id);
  }

  // Merge repo-local custom entities
  for (const item of Array.isArray(rawRepoConfig.custom) ? rawRepoConfig.custom : []) {
    const nameVal = stripControlChars(typeof item === 'string' ? item : item?.name);
    if (!nameVal) continue;
    const k = nameVal.toLowerCase();
    if (allowSet.has(k)) {
      vetoed.add(nameVal);
      continue;
    }
    const bots = Array.isArray(item?.bots) ? item.bots : [];
    customMap.set(k, { name: nameVal, bots });
  }

  // Repo-local per-company rules always take precedence over feed rules
  if (rawRepoConfig.rules && typeof rawRepoConfig.rules === 'object') {
    for (const [rawKey, ruleVal] of Object.entries(rawRepoConfig.rules)) {
      const key = String(rawKey || '').trim().toLowerCase();
      if (!key || allowSet.has(key)) continue;
      const mode = typeof ruleVal === 'string' ? ruleVal : ruleVal?.mode;
      if (!ALLOWED_RULE_MODES.has(mode)) continue;
      const customText =
        typeof ruleVal === 'object' && ruleVal?.customText
          ? stripControlChars(ruleVal.customText).slice(0, 240)
          : '';
      const flags = typeof ruleVal === 'object' ? sanitizeRuleFlags(ruleVal?.flags) : null;
      mergedRules[key] = flags ? { mode, flags, customText } : { mode, customText };
    }
  }

  const normalized = normalizeConfig(
    {
      base: rawRepoConfig.base || 'mit',
      selectedIds: [...selectedSet],
      customEntities: [...customMap.values()],
      entityRules: mergedRules,
      holder: rawRepoConfig.holder || '<COPYRIGHT HOLDER>',
      year: rawRepoConfig.year || String(new Date().getFullYear()),
      scope: rawRepoConfig.scope || 'full',
      legalMode: rawRepoConfig.legalMode || 'concise',
      noAiGlobal: Boolean(rawRepoConfig.noAiGlobal),
      strictTools: Boolean(rawRepoConfig.strictTools),
      includeTdm: rawRepoConfig.includeTdm !== false,
      blockSearchBots: Boolean(rawRepoConfig.blockSearchBots),
      githubCarveout: rawRepoConfig.githubCarveout
    },
    communityEntities
  );

  const requestedFiles = Array.isArray(rawRepoConfig.files) && rawRepoConfig.files.length > 0
    ? rawRepoConfig.files.filter((f) => ALLOWED_SYNC_FILES.has(f))
    : ['LICENSE'];
  if (requestedFiles.length === 0) requestedFiles.push('LICENSE');

  const generatedFiles = {};
  for (const file of requestedFiles) {
    if (file === 'LICENSE') {
      generatedFiles[file] = generateLicense(normalized, communityEntities) + '\n';
    } else if (file === 'AGENTS.md') {
      generatedFiles[file] = generateAgentGuard(normalized, communityEntities) + '\n';
    } else if (file === '.well-known/tdmrep.json') {
      generatedFiles[file] =
        JSON.stringify([{ location: '/', 'tdm-reservation': 1 }], null, 2) + '\n';
    } else if (file === 'robots.txt') {
      generatedFiles[file] = generateRobotsTxt(normalized, communityEntities) + '\n';
    }
  }

  const normalizeEol = (s) => String(s || '').replace(/\r\n/g, '\n');
  const changedFiles = [];
  for (const [file, content] of Object.entries(generatedFiles)) {
    const prev = existingFiles[file];
    if (typeof prev !== 'string' || normalizeEol(prev) !== normalizeEol(content)) {
      changedFiles.push(file);
    }
  }

  const excluded = resolveExcluded(normalized, communityEntities);
  const equation = buildEquation(normalized, communityEntities);
  const spdx = buildSpdxId(normalized, communityEntities);

  // Diff entities against previous LICENSE header
  const prevLic = parsePreviousLicenseHeader(existingFiles.LICENSE);
  const newEntityMap = new Map(excluded.map((e) => [e.code, e]));
  const added = [];
  const removed = [];

  for (const [code, entity] of newEntityMap.entries()) {
    if (!prevLic.entityCodes.has(code)) {
      const provList = provenance.get(entity.id) || [];
      added.push({
        id: entity.id || entity.name.toLowerCase(),
        code,
        name: entity.shortName || entity.name,
        provenance: provList[0] || null
      });
    }
  }
  for (const [code, name] of prevLic.entityCodes.entries()) {
    if (!newEntityMap.has(code)) {
      removed.push({ code, name });
    }
  }

  const deltaTags = [];
  if (added.length > 0 && added.length <= 3) {
    deltaTags.push(`+${added.map((a) => a.name).join(', ')}`);
  } else if (added.length > 3) {
    deltaTags.push(`+${added.length} added`);
  }
  if (removed.length > 0 && removed.length <= 3) {
    deltaTags.push(`-${removed.map((r) => r.name).join(', ')}`);
  } else if (removed.length > 3) {
    deltaTags.push(`-${removed.length} removed`);
  }

  const prTitle = deltaTags.length
    ? `chore(license): sync to ${equation} (${deltaTags.join(', ')})`
    : `chore(license): sync to ${equation}`;

  const newScopeMatch = (generatedFiles.LICENSE || '').match(/^Scope:\s*(.+)$/m);
  const newScope = newScopeMatch ? newScopeMatch[1].trim() : '';

  const prBodyLines = [
    `## MIT minus Automated License Sync`,
    '',
    `Updates repository license files from declarative \`mit-minus.json\` and subscribed feeds.`,
    '',
    `| Field | Before | After |`,
    `|---|---|---|`,
    `| **License** | \`${prevLic.spdx || '(none / custom)'}\` | \`${spdx}\` |`,
    `| **Formula** | ${prevLic.title ? `\`${prevLic.title.split(' License')[0]}\`` : '—'} | **\`${equation}\`** |`,
    ...(newScope && prevLic.scope && prevLic.scope !== newScope
      ? [`| **Scope** | \`${prevLic.scope}\` | \`${newScope}\` |`]
      : []),
    `| **Files Changed** | — | ${changedFiles.map((f) => `\`${f}\``).join(', ') || 'None'} |`
  ];

  if (added.length > 0) {
    prBodyLines.push('', '### Newly Excluded Entities');
    for (const a of added) {
      const prov = a.provenance;
      const why = prov?.reason ? ` — ${prov.reason}` : '';
      const via = prov ? ` *(via \`${prov.feedId}\`)*` : ' *(via local config)*';
      const src = prov?.source ? ` ([source](${prov.source}))` : '';
      prBodyLines.push(`- **${a.name}** (\`${a.code}\`)${via}${why}${src}`);
    }
  }

  if (removed.length > 0) {
    prBodyLines.push('', '### Removed from Exclusion');
    for (const r of removed) {
      prBodyLines.push(`- **${r.name}** (\`${r.code}\`)`);
    }
  }

  if (appliedFeeds.length > 0) {
    prBodyLines.push('', '### Subscribed Feeds');
    for (const f of appliedFeeds) {
      prBodyLines.push(
        `- \`${f.id}\` — ${f.name} (${f.count} entities${f.updatedAt ? `, updated ${f.updatedAt.slice(0, 10)}` : ''})`
      );
    }
  }

  if (vetoed.size > 0) {
    prBodyLines.push(
      '',
      `> **Personal \`allow\` whitelist respected:** ${[...vetoed].map((v) => `\`${v}\``).join(', ')} kept permitted.`
    );
  }

  prBodyLines.push(
    '',
    '---',
    '_Review the diff and click **Merge** only if you hold copyright and approve this prospective license update. Generated by [mit-minus](https://github.com/CTanNH/mit-minus)._'
  );

  return {
    resolvedConfig: normalized,
    equation,
    spdx,
    excluded,
    appliedFeeds,
    vetoed: [...vetoed],
    added,
    removed,
    generatedFiles,
    changedFiles,
    hasChanges: changedFiles.length > 0,
    prTitle,
    prBody: prBodyLines.join('\n')
  };
}

/**
 * Generate a clean declarative `mit-minus.json` file from current builder state + chosen feeds.
 */
export function generateRepoConfigJson(rawConfig, syncOptions = {}) {
  const config = normalizeConfig(rawConfig);
  const subscribe = Array.isArray(syncOptions.subscribe)
    ? [...new Set(syncOptions.subscribe.map((s) => String(s || '').trim()).filter(Boolean))]
    : [];
  const allow = Array.isArray(syncOptions.allow)
    ? [...new Set(syncOptions.allow.map((s) => String(s || '').trim().toLowerCase()).filter(Boolean))]
    : [];
  const files =
    Array.isArray(syncOptions.files) && syncOptions.files.length > 0
      ? syncOptions.files.filter((f) => ALLOWED_SYNC_FILES.has(f))
      : ['LICENSE', 'AGENTS.md', '.well-known/tdmrep.json'];

  // Avoid duplicating entities already supplied by subscribed official feeds in `exclude`
  const coveredByFeeds = new Set();
  for (const slug of subscribe) {
    const official = OFFICIAL_FEEDS.find((f) => f.id === slug);
    if (official) {
      for (const id of official.defaultEntities) coveredByFeeds.add(id);
    }
  }

  const extraExcludes = config.selectedIds.filter((id) => !coveredByFeeds.has(id));

  const doc = {
    $schema: SCHEMA_URL,
    base: config.base,
    holder: config.holder || '<COPYRIGHT HOLDER>',
    year: config.year || String(new Date().getFullYear())
  };

  if (config.scope !== 'full') doc.scope = config.scope;
  if (config.legalMode !== 'concise') doc.legalMode = config.legalMode;
  if (config.noAiGlobal) doc.noAiGlobal = true;
  if (subscribe.length > 0) doc.subscribe = subscribe;
  if (extraExcludes.length > 0 || subscribe.length === 0) doc.exclude = extraExcludes;
  if (allow.length > 0) doc.allow = allow;
  if (config.customEntities.length > 0) doc.custom = config.customEntities;

  const customRules = {};
  const defaultScopeFlags = getDefaultFlagsForMode(config.scope, config.strictTools);
  for (const [k, r] of Object.entries(config.entityRules || {})) {
    if (!r) continue;
    const normFlags = normalizeRuleFlags(
      r.flags,
      r.mode === 'custom' ? config.scope : r.mode,
      config.strictTools
    );
    const customText = String(r.customText || '').trim();
    const differsFromDefault =
      r.mode !== config.scope || Boolean(customText) || !flagsEqual(normFlags, defaultScopeFlags);
    if (!differsFromDefault) continue;
    const entry = { mode: r.mode };
    const matchesPreset =
      r.mode !== 'custom' &&
      flagsEqual(normFlags, getDefaultFlagsForMode(r.mode, config.strictTools));
    if (!matchesPreset) entry.flags = normFlags;
    if (customText) entry.customText = customText;
    customRules[k] = entry;
  }
  if (Object.keys(customRules).length > 0) doc.rules = customRules;

  doc.files = files;
  if (config.strictTools) doc.strictTools = true;
  if (!config.includeTdm) doc.includeTdm = false;
  if (config.blockSearchBots) doc.blockSearchBots = true;
  if (config.selectedIds.includes('microsoft') && !config.githubCarveout) {
    doc.githubCarveout = false;
  } else if (!config.selectedIds.includes('microsoft') && config.githubCarveout) {
    doc.githubCarveout = true;
  }

  return JSON.stringify(doc, null, 2) + '\n';
}

/**
 * Generate a zero-3rd-party-action GitHub Actions workflow (`.github/workflows/mit-minus-sync.yml`).
 * Default mode = `pr` (Dependabot-style Pull Request for copyright-holder review).
 */
export function generateSyncWorkflow(options = {}) {
  const mode = options.mode === 'direct' ? 'direct' : 'pr';
  const schedule = options.schedule === 'daily' ? 'daily' : 'weekly';
  const cron = schedule === 'daily' ? '0 9 * * *' : '0 9 * * 1';
  const cronComment =
    schedule === 'daily' ? 'Daily at 09:00 UTC' : 'Every Monday at 09:00 UTC';

  if (mode === 'direct') {
    return `# mit-minus sync (direct commit; only use with your own feed)
name: mit-minus sync

on:
  schedule:
    - cron: '${cron}' # ${cronComment}
  workflow_dispatch:

permissions:
  contents: write

concurrency:
  group: mit-minus-sync
  cancel-in-progress: true

jobs:
  sync-license:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Sync license files from mit-minus.json
        run: npx --yes github:CTanNH/mit-minus sync --write --pr-meta .mit-minus-pr.json

      - name: Commit updated license files
        run: |
          if [ ! -f .mit-minus-pr.json ]; then exit 0; fi
          CHANGED=$(node -e "console.log(JSON.parse(require('fs').readFileSync('.mit-minus-pr.json','utf8')).changed)")
          TITLE=$(node -e "console.log(JSON.parse(require('fs').readFileSync('.mit-minus-pr.json','utf8')).title)")
          FILES=$(node -e "console.log(JSON.parse(require('fs').readFileSync('.mit-minus-pr.json','utf8')).changedFiles.join('\n'))")
          rm -f .mit-minus-pr.json
          if [ "$CHANGED" != "true" ] || [ -z "$FILES" ]; then exit 0; fi
          git config user.name "mit-minus-sync[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          printf '%s\n' "$FILES" | while IFS= read -r f; do [ -n "$f" ] && git add -- "$f"; done
          git diff --cached --quiet && exit 0
          git commit -m "$TITLE"
          git push
`;
  }

  return `# mit-minus sync (opens or updates a PR when subscribed feeds change)
name: mit-minus sync

on:
  schedule:
    - cron: '${cron}' # ${cronComment}
  workflow_dispatch:

permissions:
  contents: write
  pull-requests: write

concurrency:
  group: mit-minus-sync
  cancel-in-progress: true

jobs:
  sync-license:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Sync license files from mit-minus.json
        run: npx --yes github:CTanNH/mit-minus sync --write --pr-meta .mit-minus-pr.json

      - name: Open or update Pull Request
        env:
          GH_TOKEN: \${{ secrets.GITHUB_TOKEN }}
        run: |
          if [ ! -f .mit-minus-pr.json ]; then exit 0; fi
          CHANGED=$(node -e "console.log(JSON.parse(require('fs').readFileSync('.mit-minus-pr.json','utf8')).changed)")
          if [ "$CHANGED" != "true" ]; then
            rm -f .mit-minus-pr.json
            echo "License files are already up to date."
            exit 0
          fi

          TITLE=$(node -e "console.log(JSON.parse(require('fs').readFileSync('.mit-minus-pr.json','utf8')).title)")
          FILES=$(node -e "console.log(JSON.parse(require('fs').readFileSync('.mit-minus-pr.json','utf8')).changedFiles.join('\n'))")
          node -e "require('fs').writeFileSync('/tmp/mit-minus-pr-body.md', JSON.parse(require('fs').readFileSync('.mit-minus-pr.json','utf8')).body)"
          rm -f .mit-minus-pr.json
          if [ -z "$FILES" ]; then exit 0; fi

          BRANCH="mit-minus/sync"
          git config user.name "mit-minus-sync[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git checkout -B "$BRANCH"
          printf '%s\n' "$FILES" | while IFS= read -r f; do [ -n "$f" ] && git add -- "$f"; done
          git diff --cached --quiet && exit 0
          git commit -m "$TITLE"
          git push --force-with-lease origin "$BRANCH"

          EXISTING=$(gh pr list --head "$BRANCH" --state open --json number --jq '.[0].number // empty')
          if [ -n "$EXISTING" ]; then
            gh pr edit "$EXISTING" --title "$TITLE" --body-file /tmp/mit-minus-pr-body.md
          else
            gh pr create --head "$BRANCH" --title "$TITLE" --body-file /tmp/mit-minus-pr-body.md
          fi
`;
}

/**
 * Generate 1-line terminal scaffold command for `mit-minus init --workflow`.
 */
export function generateInitCliCommand(rawConfig, syncOptions = {}) {
  const config = normalizeConfig(rawConfig);
  const parts = ['npx github:CTanNH/mit-minus init'];
  if (config.base !== 'mit') parts.push(`--base ${config.base}`);
  if (config.noAiGlobal) parts.push('--no-ai');
  const subs = Array.isArray(syncOptions.subscribe)
    ? syncOptions.subscribe.map((s) => String(s || '').trim()).filter(Boolean)
    : [];
  if (subs.length > 0) parts.push(`--subscribe ${subs.join(',')}`);
  if (config.selectedIds.length > 0) {
    const covered = new Set();
    for (const slug of subs) {
      const f = OFFICIAL_FEEDS.find((x) => x.id === slug);
      if (f) f.defaultEntities.forEach((id) => covered.add(id));
    }
    const extra = config.selectedIds.filter((id) => !covered.has(id));
    if (extra.length > 0 || subs.length === 0) {
      parts.push(`--ban ${extra.length ? extra.join(',') : config.selectedIds.join(',')}`);
    }
  }
  if (config.holder && config.holder !== '<COPYRIGHT HOLDER>') {
    parts.push(`--holder "${config.holder.replace(/"/g, '\\"')}"`);
  }
  if (syncOptions.mode === 'direct') parts.push('--mode direct');
  if (syncOptions.schedule === 'daily') parts.push('--schedule daily');
  parts.push('--workflow');
  return parts.join(' ');
}
