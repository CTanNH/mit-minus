#!/usr/bin/env node
/**
 * MIT minus — Live Radar Data Aggregator (Beta / WIP)
 *
 * Pulls zero-auth, verifiable public signals for the 40-company Periodic Table:
 *  1. ai-robots-txt/ai.robots.txt (`robots.json`) — community-audited AI crawler
 *     compliance (`Yes`, `No`, `Unclear`) with primary reference links.
 *  2. ToS;DR (`api.tosdr.org`) — community-audited Terms of Service grades (A–E)
 *     matched strictly by canonical company domain.
 *  3. Hacker News Algolia API — recent (90-day) high-engagement developer threads
 *     matching strict word-boundary company aliases + policy/license/DMCA/pricing
 *     backlash terms, surfaced as clickable receipts (never opaque sentiment scores).
 *
 * Usage:
 *   node scripts/fetch-radar.mjs --write
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMPANIES } from '../src/companies.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '../data/radar.json');

/**
 * Exact canonical domains for strict ToS;DR matching (prevents false matches).
 */
const TOSDR_DOMAINS = {
  openai: ['openai.com', 'chatgpt.com'],
  anthropic: ['anthropic.com', 'claude.ai'],
  perplexity: ['perplexity.ai'],
  cohere: ['cohere.com'],
  xai: ['x.ai', 'x.com'],
  deepseek: ['deepseek.com'],
  mistral: ['mistral.ai'],
  tencent: ['tencent.com', 'wechat.com'],
  bytedance: ['bytedance.com', 'tiktok.com'],
  alibaba: ['alibaba.com', 'aliexpress.com'],
  huawei: ['huawei.com'],
  baidu: ['baidu.com'],
  databricks: ['databricks.com'],
  oracle: ['oracle.com'],
  salesforce: ['salesforce.com'],
  adobe: ['adobe.com'],
  palantir: ['palantir.com'],
  nvidia: ['nvidia.com'],
  samsung: ['samsung.com'],
  amd: ['amd.com'],
  microsoft: ['microsoft.com', 'github.com'],
  google: ['google.com', 'youtube.com'],
  amazon: ['amazon.com', 'aws.amazon.com'],
  ibm: ['ibm.com'],
  apple: ['apple.com'],
  meta: ['meta.com', 'facebook.com', 'instagram.com'],
  tesla: ['tesla.com'],
  netflix: ['netflix.com'],
  cursor: ['cursor.com', 'cursor.sh'],
  huggingface: ['huggingface.co'],
  intel: ['intel.com'],
  reddit: ['reddit.com'],
  spotify: ['spotify.com'],
  nintendo: ['nintendo.com']
};

/**
 * Strict per-company HN search queries and word-boundary title matchers.
 * Avoids substring collisions like "Meta" -> "Metal" or "Scale" -> "scaling".
 */
const HN_ENTITY_MATCHERS = {
  openai: { queries: ['OpenAI', 'ChatGPT', 'Codex'], re: /\b(openai|chatgpt|codex|sora)\b/i },
  anthropic: { queries: ['Anthropic', 'Claude', 'MITNC'], re: /\b(anthropic|claude|mitnc)\b/i },
  perplexity: { queries: ['Perplexity'], re: /\bperplexity\b/i },
  cohere: { queries: ['Cohere'], re: /\bcohere\b/i },
  xai: { queries: ['xAI', 'Grok'], re: /\b(xai|grok)\b/i },
  deepseek: { queries: ['DeepSeek'], re: /\bdeepseek\b/i },
  mistral: { queries: ['Mistral'], re: /\bmistral\b/i },
  moonshot: { queries: ['Moonshot Kimi'], re: /\b(moonshot|kimi)\b/i },
  tencent: { queries: ['Tencent'], re: /\b(tencent|wechat)\b/i },
  bytedance: { queries: ['ByteDance', 'TikTok'], re: /\b(bytedance|tiktok)\b/i },
  alibaba: { queries: ['Alibaba', 'Qwen'], re: /\b(alibaba|qwen)\b/i },
  huawei: { queries: ['Huawei'], re: /\bhuawei\b/i },
  baidu: { queries: ['Baidu'], re: /\bbaidu\b/i },
  databricks: { queries: ['Databricks'], re: /\bdatabricks\b/i },
  scale: { queries: ['"Scale AI"'], re: /\bscale\s+ai\b/i },
  oracle: { queries: ['Oracle'], re: /\boracle\b/i },
  salesforce: { queries: ['Salesforce'], re: /\b(salesforce|slack)\b/i },
  adobe: { queries: ['Adobe'], re: /\b(adobe|acrobat|photoshop)\b/i },
  palantir: { queries: ['Palantir'], re: /\bpalantir\b/i },
  nvidia: { queries: ['Nvidia'], re: /\bnvidia\b/i },
  samsung: { queries: ['Samsung'], re: /\bsamsung\b/i },
  amd: { queries: ['AMD'], re: /\bamd\b/i },
  microsoft: { queries: ['Microsoft', 'Copilot'], re: /\b(microsoft|windows\s+11|recall|github\s+copilot)\b/i },
  google: { queries: ['Google', 'YouTube'], re: /\b(google|youtube|deepmind|android|chrome)\b/i },
  amazon: { queries: ['Amazon', 'AWS'], re: /\b(amazon|aws|kindle)\b/i },
  ibm: { queries: ['IBM', 'Red Hat'], re: /\b(ibm|red\s+hat)\b/i },
  apple: { queries: ['Apple'], re: /\b(apple|app\s+store|ios)\b/i },
  meta: { queries: ['Meta', 'Facebook'], re: /\b(meta(?:\s+(?:ai|glasses|quest|platforms|sues|bans|blocks|faces|fined|to|is|has|will))?|facebook|instagram|whatsapp)\b/i },
  tesla: { queries: ['Tesla'], re: /\btesla\b/i },
  netflix: { queries: ['Netflix'], re: /\bnetflix\b/i },
  cursor: { queries: ['"Cursor" AI', 'Anysphere'], re: /\b(cursor(?:\s+(?:ai|ide|pricing|pro|plan|terms|editor))?|anysphere)\b/i },
  windsurf: { queries: ['Windsurf', 'Codeium'], re: /\b(windsurf|codeium)\b/i },
  huggingface: { queries: ['"Hugging Face"'], re: /\bhugging\s*face\b/i },
  zhipu: { queries: ['Zhipu'], re: /\b(zhipu|chatglm)\b/i },
  minimax: { queries: ['MiniMax'], re: /\bminimax\b/i },
  intel: { queries: ['Intel'], re: /\bintel\b/i },
  commoncrawl: { queries: ['"Common Crawl"'], re: /\bcommon\s*crawl\b/i },
  reddit: { queries: ['Reddit'], re: /\breddit\b/i },
  spotify: { queries: ['Spotify'], re: /\bspotify\b/i },
  nintendo: { queries: ['Nintendo'], re: /\bnintendo\b/i }
};

/**
 * Strict word-boundary developer backlash / policy / license / IP controversy matcher.
 * Deliberately excludes ambiguous substrings (e.g. "disbands" != "bans").
 */
const BACKLASH_RE =
  /\b(licen[cs]e[sd]?|relicen[cs]\w*|dmca|boycott\w*|scrap(?:e[sd]?|ing|ers?)|price\s+hike|pricing\s+(?:change|hike|backlash|confusion)|privacy|terms\s+of\s+service|\btos\b|mitnc|lawsuit|sues?|sued|ban(?:s|ned|ning)?|copyright|takedown|lock(?:ed|ing)?\s+out|telemetry|anti-?competitive|antitrust|enshittification|rug\s*pull|perpetual\s+licen[cs]e|opt[- ]out|censorship|fined|violation|surveillance|monopoly|paywall|backlash|revolt|restrict(?:s|ed|ing|ions?)|block(?:s|ed|ing)?\s+(?:users?|bots?|crawlers?|scrapers?|third[- ]party|emulators?)|pull(?:s|ed)?\s+plug|kill(?:s|ed|ing)?\s+(?:off|support)|no\s+longer\s+support(?:ed|s)?|slop|data\s+harvest\w*|without\s+consent|non-?claude|closed[- ]source)\b/i;

/**
 * Exclude obvious non-company-policy noise (e.g. generic GPU drivers or unrelated hardware news).
 */
const NOISE_RE =
  /\b(hackintosh|metal\s+driver|disbands?|stock\s+split|earnings\s+beat|quarterly\s+revenue|licenses?\s+patents?|patent\s+licensing|reddit\s+ama)\b/i;

async function fetchJson(url, timeoutMs = 10000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'mit-minus-radar/0.1 (+https://github.com/CTanNH/mit-minus)',
        Accept: 'application/json'
      }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function extractFirstUrl(markdownStr = '') {
  const m = String(markdownStr).match(/\((https?:\/\/[^)\s]+)\)/);
  return m ? m[1] : '';
}

function cleanMarkdownText(str = '') {
  return String(str)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeRespectStatus(raw = '') {
  const s = String(raw).trim().toLowerCase();
  if (!s) return 'unknown';
  if (s.startsWith('no')) return 'no';
  if (s.startsWith('yes')) return 'yes';
  if (s.includes('unclear') || s.includes('mixed') || s.includes('partial')) return 'unclear';
  return 'unknown';
}

async function fetchAiRobotsAudit() {
  const raw = await fetchJson(
    'https://raw.githubusercontent.com/ai-robots-txt/ai.robots.txt/main/robots.json',
    12000
  );
  const byLowerBot = new Map();
  for (const [botName, info] of Object.entries(raw)) {
    if (botName.startsWith('__')) continue;
    byLowerBot.set(botName.toLowerCase(), { botName, ...info });
  }

  const out = {};
  for (const company of COMPANIES) {
    const bots = company.trainingBots || [];
    if (bots.length === 0) continue;

    const matched = [];
    for (const token of bots) {
      const hit = byLowerBot.get(token.toLowerCase());
      if (hit) {
        const respectRaw = cleanMarkdownText(hit.respect || 'Unclear');
        matched.push({
          bot: hit.botName,
          respect: normalizeRespectStatus(respectRaw),
          respectRaw,
          respectUrl: extractFirstUrl(hit.respect || ''),
          function: cleanMarkdownText(hit.function || ''),
          description: cleanMarkdownText(hit.description || '').slice(0, 220),
          operatorUrl: extractFirstUrl(hit.operator || '')
        });
      }
    }

    if (matched.length > 0) {
      // Worst-case status across the company's training bots determines tile color
      const priority = { no: 3, unclear: 2, unknown: 1, yes: 0 };
      matched.sort((a, b) => (priority[b.respect] ?? 1) - (priority[a.respect] ?? 1));
      out[company.id] = {
        status: matched[0].respect,
        bots: matched
      };
    } else {
      out[company.id] = {
        status: 'unlisted',
        bots: bots.map((b) => ({
          bot: b,
          respect: 'unknown',
          respectRaw: 'Tracked in mit-minus; not audited in ai.robots.txt yet',
          respectUrl: '',
          function: '',
          description: '',
          operatorUrl: ''
        }))
      };
    }
  }
  return out;
}

async function fetchTosdrGrades() {
  const out = {};
  for (const [companyId, domains] of Object.entries(TOSDR_DOMAINS)) {
    let best = null;
    for (const domain of domains) {
      let res = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          res = await fetchJson(
            `https://api.tosdr.org/search/v4/?query=${encodeURIComponent(domain)}`,
            10000
          );
          break;
        } catch (err) {
          if (String(err.message).includes('429') && attempt < 2) {
            await sleep(3000 * (attempt + 1));
            continue;
          }
          break;
        }
      }
      const services = res?.parameters?.services || [];
      const exact = services.find((svc) => {
        const urls = (svc.urls || []).map((u) => String(u).toLowerCase().replace(/^www\./, ''));
        return urls.includes(domain.toLowerCase());
      });
      const rawGrade =
        typeof exact?.rating === 'string'
          ? exact.rating
          : exact?.rating?.letter || exact?.rating?.human || '';
      if (exact && /^[A-E]$/i.test(String(rawGrade).trim())) {
        best = {
          grade: String(rawGrade).trim().toUpperCase(),
          serviceName: exact.name,
          serviceId: exact.id,
          reviewed: Boolean(exact.is_comprehensively_reviewed),
          url: `https://tosdr.org/en/service/${exact.id}`
        };
        break;
      }
      await sleep(1100);
    }
    if (best) out[companyId] = best;
    await sleep(900);
  }
  return out;
}

async function fetchHnBacklashReceipts() {
  // Use HN's own latest timestamp as clock anchor so local clock drift never breaks windowing
  const latest = await fetchJson(
    'https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=1',
    10000
  );
  const nowTs = latest?.hits?.[0]?.created_at_i || Math.floor(Date.now() / 1000);
  const windowDays = 90;
  const recentDays = 30;
  const sinceTs = nowTs - windowDays * 86400;
  const recentTs = nowTs - recentDays * 86400;

  const out = {};
  for (const company of COMPANIES) {
    const cfg = HN_ENTITY_MATCHERS[company.id];
    if (!cfg) continue;

    const dedup = new Map();
    for (const q of cfg.queries) {
      try {
        const params = new URLSearchParams({
          query: q,
          tags: 'story',
          numericFilters: `created_at_i>${sinceTs},points>75`,
          hitsPerPage: '40'
        });
        const data = await fetchJson(`https://hn.algolia.com/api/v1/search?${params}`, 10000);
        for (const hit of data?.hits || []) {
          const title = String(hit.title || '').trim();
          if (!title) continue;
          if (NOISE_RE.test(title)) continue;
          if (!cfg.re.test(title)) continue;
          if (!BACKLASH_RE.test(title)) continue;

          const points = Number(hit.points) || 0;
          const comments = Number(hit.num_comments) || 0;
          if (points < 80 || comments < 25) continue;

          const id = String(hit.objectID);
          if (!dedup.has(id)) {
            dedup.set(id, {
              id,
              title,
              points,
              comments,
              ratio: Number((comments / Math.max(points, 1)).toFixed(2)),
              createdAt: hit.created_at || '',
              createdTs: Number(hit.created_at_i) || 0,
              isRecent30d: (Number(hit.created_at_i) || 0) >= recentTs,
              hnUrl: `https://news.ycombinator.com/item?id=${id}`,
              articleUrl: hit.url || `https://news.ycombinator.com/item?id=${id}`
            });
          }
        }
      } catch {
        // skip single transient query error
      }
      await sleep(110);
    }

    const receipts = [...dedup.values()]
      .sort((a, b) => {
        const scoreA = (a.isRecent30d ? 1.5 : 1) * (a.points + a.comments * 1.3);
        const scoreB = (b.isRecent30d ? 1.5 : 1) * (b.points + b.comments * 1.3);
        return scoreB - scoreA;
      })
      .slice(0, 4);

    if (receipts.length > 0) {
      const recentCount = receipts.filter((r) => r.isRecent30d).length;
      const topScore = Math.max(...receipts.map((r) => r.points + r.comments));
      out[company.id] = {
        count90d: dedup.size,
        count30d: [...dedup.values()].filter((r) => r.isRecent30d).length,
        heat: recentCount >= 2 || topScore >= 500 ? 'high' : recentCount >= 1 || dedup.size >= 2 ? 'med' : 'low',
        receipts
      };
    }
  }
  return { nowIso: new Date(nowTs * 1000).toISOString(), windowDays, recentDays, entities: out };
}

async function main() {
  const write = process.argv.includes('--write');
  const sources = {
    aiRobots: { ok: false, count: 0, url: 'https://github.com/ai-robots-txt/ai.robots.txt' },
    tosdr: { ok: false, count: 0, url: 'https://tosdr.org/' },
    hnBacklash: { ok: false, count: 0, url: 'https://hn.algolia.com/' }
  };

  let crawlerAudit = {};
  let tosdrGrades = {};
  let hnData = { nowIso: new Date().toISOString(), windowDays: 90, recentDays: 30, entities: {} };

  try {
    crawlerAudit = await fetchAiRobotsAudit();
    sources.aiRobots.ok = true;
    sources.aiRobots.count = Object.keys(crawlerAudit).length;
  } catch (err) {
    console.warn('ai.robots.txt fetch failed:', err.message);
  }

  try {
    tosdrGrades = await fetchTosdrGrades();
    sources.tosdr.ok = true;
    sources.tosdr.count = Object.keys(tosdrGrades).length;
  } catch (err) {
    console.warn('ToS;DR fetch failed:', err.message);
  }

  try {
    hnData = await fetchHnBacklashReceipts();
    sources.hnBacklash.ok = true;
    sources.hnBacklash.count = Object.keys(hnData.entities).length;
  } catch (err) {
    console.warn('HN Algolia fetch failed:', err.message);
  }

  const entities = {};
  for (const company of COMPANIES) {
    const entry = {};
    if (crawlerAudit[company.id]) entry.crawler = crawlerAudit[company.id];
    if (tosdrGrades[company.id]) entry.tosdr = tosdrGrades[company.id];
    if (hnData.entities[company.id]) entry.backlash = hnData.entities[company.id];
    if (Object.keys(entry).length > 0) {
      entities[company.id] = entry;
    }
  }

  const payload = {
    version: 1,
    status: 'wip',
    updatedAt: hnData.nowIso,
    windowDays: hnData.windowDays,
    recentDays: hnData.recentDays,
    sources,
    entities
  };

  if (write) {
    fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
    fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
    console.log(
      `Wrote ${OUT_PATH}: ${Object.keys(entities).length}/40 entities enriched ` +
        `(HN=${sources.hnBacklash.count}, ToS;DR=${sources.tosdr.count}, ai.robots.txt=${sources.aiRobots.count}).`
    );
  } else {
    console.log(JSON.stringify(payload, null, 2));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
