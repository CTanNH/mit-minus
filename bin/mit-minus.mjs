#!/usr/bin/env node
/**
 * MIT minus CLI — Periodic Table License Generator + Automated Feed Sync Engine
 * Usage:
 *   npx github:CTanNH/mit-minus --ban anthropic,google,microsoft,openai --holder "Jane Doe" --write
 *   npx github:CTanNH/mit-minus init --subscribe frontier-ai --holder "Jane Doe" --workflow
 *   npx github:CTanNH/mit-minus sync --write
 *   npx github:CTanNH/mit-minus feeds
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BASE_LICENSES,
  buildRegistry,
  decodeRuleFlagsBits,
  NAMED_BLOCS,
  PRESET_ALIASES,
  PRESETS
} from '../src/companies.js';
import {
  buildEquation,
  buildSpdxId,
  generateBadge,
  generateLicense,
  generateRobotsTxt,
  normalizeConfig
} from '../src/generator.js';
import {
  classifyFeedSpec,
  generateRepoConfigJson,
  generateSyncWorkflow,
  OFFICIAL_FEEDS,
  resolveSyncPlan
} from '../src/sync.js';

const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function loadCommunityEntities() {
  try {
    const file = path.join(PACKAGE_ROOT, 'data/community-entities.json');
    if (!fs.existsSync(file)) return [];
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    return Array.isArray(parsed.entities) ? parsed.entities : [];
  } catch {
    return [];
  }
}

const communityEntities = loadCommunityEntities();
const { list: allCompanies } = buildRegistry(communityEntities);

const RULE_MODE_ALIASES = {
  f: 'full',
  full: 'full',
  ai: 'ai-only',
  'ai-only': 'ai-only',
  nc: 'non-commercial',
  'non-commercial': 'non-commercial',
  c: 'custom',
  custom: 'custom'
};

function printHelp() {
  const baseIds = BASE_LICENSES.map((b) => b.id).join(', ');
  const companyIds = allCompanies.map((c) => `${c.id}(${c.code})`).join(', ');
  const presetIds = PRESETS.map((p) => p.id).join(', ');
  const feedIds = OFFICIAL_FEEDS.map((f) => f.id).join(', ');
  console.log(`
mit-minus — license exclusion generator & feed sync

Usage:
  mit-minus [options]                   Generate LICENSE / robots.txt / badge
  mit-minus init [options]              Write mit-minus.json (+ optional GitHub workflow)
  mit-minus sync [options]              Sync files from mit-minus.json & feeds
  mit-minus feeds                       List built-in feeds

Generator / Init Options:
  --base <license>          Base license: ${baseIds} (default: mit)
  --ban <ids>               Comma-separated company IDs (e.g. anthropic,google,microsoft,openai)
  --no-ai                   Blanket ban on AI/ML training by ANY party worldwide (MIT minus AI)
  --preset <name>           Apply a preset (${presetIds})
  --rule <id:mode[:text]>   Per-company rule override (repeatable), modes: full|ai|nc|custom|g:<10bits>
  --custom <name[|bots]>    Subtract a custom entity (repeatable), e.g. "Acme AI|AcmeBot"
  --scope <mode>            Default scope: "full" (default) or "ai-only" (-train SPDX suffix)
  --hardened                Use Hardened legal draft (global TDM JP/SG/US, patents, CMI/RMI)
  --strict-tools            Also disallow processing via excluded AI models/agents
  --holder <name>           Copyright holder name
  --year <yyyy>             Copyright year (default: current year)
  --no-tdm                  Omit EU Directive 2019/790 Art. 4(3) TDM opt-out clause
  --block-search-bots       Also disallow AI search/retrieval bots in robots.txt
  --github-carveout         Include Platform Hosting Carve-Out (auto-on when microsoft selected)
  --no-github-carveout      Disable Platform Hosting Carve-Out
  --robots                  Print robots.txt instead of LICENSE (or write both with --write)
  --badge                   Print Markdown Shields.io badge
  --write                   Write LICENSE (and robots.txt if --robots) to output directory
  --out <dir>               Output directory (default: .)
  --list                    List all 40 companies, base licenses, blocs, and presets

Sync / Init Options:
  --subscribe <feeds>       Comma-separated feed slugs (${feedIds}) or https:// URLs
  --allow <ids>             Personal whitelist/veto IDs (never excluded even if added by a feed)
  --files <list>            Files to keep synced (LICENSE,AGENTS.md,.well-known/tdmrep.json,robots.txt)
  --workflow                Also write .github/workflows/mit-minus-sync.yml (with init)
  --mode <pr|direct>        Workflow update mode: "pr" (default, Dependabot-style) or "direct"
  --schedule <weekly|daily> Workflow schedule (default: weekly)
  --config <path>           Config path for sync (default: mit-minus.json)
  --check                   Exit code 2 if license files are out of date (CI check mode)
  --local-feeds             Resolve official feeds from bundled local feeds/ directory
  --pr-meta <path>          Write PR metadata JSON for GitHub Actions automation

Companies (ID + Periodic Table symbol):
  ${companyIds}
`.trim());
}

function parseRuleArg(spec) {
  const firstColon = spec.indexOf(':');
  if (firstColon <= 0) {
    throw new Error(`Invalid --rule "${spec}". Expected format: <id>:<full|ai|nc|custom|g:10bits>[:<text>]`);
  }
  const id = spec.slice(0, firstColon).trim().toLowerCase();
  const rest = spec.slice(firstColon + 1);
  const secondColon = rest.indexOf(':');
  const rawMode = (secondColon === -1 ? rest : rest.slice(0, secondColon)).trim().toLowerCase();
  const tail = secondColon === -1 ? '' : rest.slice(secondColon + 1);
  if (rawMode === 'g') {
    const thirdColon = tail.indexOf(':');
    const bits = (thirdColon === -1 ? tail : tail.slice(0, thirdColon)).trim();
    const customText = thirdColon === -1 ? '' : tail.slice(thirdColon + 1).trim();
    const flags = decodeRuleFlagsBits(bits);
    if (!flags) {
      throw new Error(`Invalid granular flag bits "${bits}" in --rule "${spec}". Expected 10 binary digits.`);
    }
    return { id, rule: { mode: 'custom', flags, customText } };
  }
  const customText = tail.trim();
  const mode = RULE_MODE_ALIASES[rawMode];
  if (!mode) {
    throw new Error(`Unknown rule mode "${rawMode}" in --rule "${spec}". Use full, ai, nc, custom, or g:<10bits>.`);
  }
  return { id, rule: { mode, customText } };
}

function parseArgs(argv) {
  let command = 'generate';
  let startIndex = 0;
  if (argv[0] && ['sync', 'init', 'feeds'].includes(argv[0])) {
    command = argv[0];
    startIndex = 1;
  }

  const raw = {
    selectedIds: [],
    customEntities: [],
    entityRules: {}
  };
  const flags = {
    command,
    write: false,
    robots: false,
    badge: false,
    list: false,
    help: false,
    check: false,
    localFeeds: false,
    workflow: false,
    mode: 'pr',
    schedule: 'weekly',
    configPath: 'mit-minus.json',
    prMetaPath: '',
    subscribe: [],
    allow: [],
    files: [],
    outDir: '.'
  };

  for (let i = startIndex; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) {
        throw new Error(`Missing value for ${arg}`);
      }
      return argv[++i];
    };

    switch (arg) {
      case '-h':
      case '--help':
        flags.help = true;
        break;
      case '--list':
        flags.list = true;
        break;
      case '--base':
        raw.base = next().trim();
        break;
      case '--ban':
        raw.selectedIds.push(
          ...next()
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        );
        break;
      case '--preset': {
        const presetId = next().trim().toLowerCase();
        const preset = PRESETS.find((p) => p.id === presetId);
        const aliasIds = PRESET_ALIASES[presetId];
        if (!preset && !aliasIds) {
          throw new Error(
            `Unknown preset "${presetId}". Available: ${PRESETS.map((p) => p.id).join(', ')}`
          );
        }
        const ids = preset
          ? preset.id === 'all'
            ? allCompanies.map((c) => c.id)
            : preset.ids
          : aliasIds;
        raw.selectedIds.push(...ids);
        break;
      }
      case '--rule': {
        const { id, rule } = parseRuleArg(next());
        raw.entityRules[id] = rule;
        if (allCompanies.some((c) => c.id === id) && !raw.selectedIds.includes(id)) {
          raw.selectedIds.push(id);
        }
        break;
      }
      case '--custom': {
        const val = next();
        const [name, botsRaw] = val.split('|');
        raw.customEntities.push({
          name: (name || '').trim(),
          bots: botsRaw
            ? botsRaw
                .split(';')
                .map((b) => b.trim())
                .filter(Boolean)
            : []
        });
        break;
      }
      case '--scope':
        raw.scope = next().trim();
        break;
      case '--no-ai':
        raw.noAiGlobal = true;
        break;
      case '--hardened':
        raw.legalMode = 'hardened';
        break;
      case '--strict-tools':
        raw.strictTools = true;
        break;
      case '--holder':
        raw.holder = next();
        break;
      case '--year':
        raw.year = next();
        break;
      case '--no-tdm':
        raw.includeTdm = false;
        break;
      case '--block-search-bots':
        raw.blockSearchBots = true;
        break;
      case '--github-carveout':
        raw.githubCarveout = true;
        break;
      case '--no-github-carveout':
        raw.githubCarveout = false;
        break;
      case '--robots':
        flags.robots = true;
        break;
      case '--badge':
        flags.badge = true;
        break;
      case '--write':
        flags.write = true;
        break;
      case '--dry-run':
        flags.write = false;
        break;
      case '--check':
        flags.check = true;
        break;
      case '--local-feeds':
        flags.localFeeds = true;
        break;
      case '--workflow':
        flags.workflow = true;
        break;
      case '--mode':
        flags.mode = next().trim().toLowerCase();
        break;
      case '--schedule':
        flags.schedule = next().trim().toLowerCase();
        break;
      case '--config':
        flags.configPath = next();
        break;
      case '--pr-meta':
        flags.prMetaPath = next();
        break;
      case '--subscribe':
        flags.subscribe.push(
          ...next()
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        );
        break;
      case '--allow':
        flags.allow.push(
          ...next()
            .split(',')
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean)
        );
        break;
      case '--files':
        flags.files.push(
          ...next()
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        );
        break;
      case '--out':
        flags.outDir = next();
        break;
      default:
        throw new Error(`Unknown option: ${arg}`);
    }
  }

  return { raw, flags };
}

const MAX_FEED_BYTES = 256 * 1024;

async function fetchJsonWithTimeout(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'mit-minus-sync-cli' }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
    const contentLen = Number(res.headers.get('content-length') || 0);
    if (contentLen > MAX_FEED_BYTES) {
      throw new Error(`Feed response from ${url} exceeds ${MAX_FEED_BYTES} byte safety limit.`);
    }
    const text = await res.text();
    if (Buffer.byteLength(text, 'utf8') > MAX_FEED_BYTES) {
      throw new Error(`Feed response from ${url} exceeds ${MAX_FEED_BYTES} byte safety limit.`);
    }
    return JSON.parse(text);
  } finally {
    clearTimeout(timer);
  }
}

async function loadSubscribedFeeds(subscribeList, configDir, preferLocal) {
  const loaded = new Map();
  for (const spec of subscribeList) {
    const info = classifyFeedSpec(spec);
    if (info.kind === 'local') {
      const resolved = path.resolve(configDir, info.path);
      if (!fs.existsSync(resolved)) {
        throw new Error(`Local feed file not found: ${resolved}`);
      }
      loaded.set(spec, JSON.parse(fs.readFileSync(resolved, 'utf8')));
      continue;
    }
    if (info.kind === 'official') {
      const bundledPath = path.join(PACKAGE_ROOT, 'feeds', `${info.slug}.json`);
      if (preferLocal) {
        loaded.set(spec, JSON.parse(fs.readFileSync(bundledPath, 'utf8')));
        continue;
      }
      try {
        loaded.set(spec, await fetchJsonWithTimeout(info.url));
      } catch (err) {
        if (fs.existsSync(bundledPath)) {
          console.error(`Warning: failed to fetch ${info.url} (${err.message}); using bundled feed.`);
          loaded.set(spec, JSON.parse(fs.readFileSync(bundledPath, 'utf8')));
        } else {
          throw err;
        }
      }
      continue;
    }
    // Custom remote HTTPS feed URL
    loaded.set(spec, await fetchJsonWithTimeout(info.url));
  }
  return loaded;
}

async function runSyncCommand(flags) {
  const outDir = path.resolve(flags.outDir);
  const configPath = path.isAbsolute(flags.configPath)
    ? flags.configPath
    : path.resolve(outDir, flags.configPath);

  if (!fs.existsSync(configPath)) {
    throw new Error(
      `Config file not found: ${configPath}\nRun "mit-minus init --subscribe frontier-ai --workflow" to create one.`
    );
  }

  const repoConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const subscribeList = Array.isArray(repoConfig.subscribe) ? repoConfig.subscribe : [];
  const loadedFeeds = await loadSubscribedFeeds(
    subscribeList,
    path.dirname(configPath),
    flags.localFeeds
  );

  const candidateFiles = ['LICENSE', 'AGENTS.md', '.well-known/tdmrep.json', 'robots.txt'];
  const existingFiles = {};
  for (const rel of candidateFiles) {
    const fp = path.join(outDir, rel);
    if (fs.existsSync(fp)) {
      existingFiles[rel] = fs.readFileSync(fp, 'utf8');
    }
  }

  const plan = resolveSyncPlan(repoConfig, loadedFeeds, communityEntities, existingFiles);

  if (flags.prMetaPath) {
    const metaPath = path.resolve(outDir, flags.prMetaPath);
    fs.mkdirSync(path.dirname(metaPath), { recursive: true });
    fs.writeFileSync(
      metaPath,
      JSON.stringify(
        {
          changed: plan.hasChanges,
          branch: 'mit-minus/sync',
          equation: plan.equation,
          spdx: plan.spdx,
          changedFiles: plan.changedFiles,
          added: plan.added,
          removed: plan.removed,
          vetoed: plan.vetoed,
          title: plan.prTitle,
          body: plan.prBody
        },
        null,
        2
      ) + '\n',
      'utf8'
    );
  }

  if (!plan.hasChanges) {
    console.log(`Up to date (${plan.equation} | ${plan.spdx}).`);
    return;
  }

  if (flags.write) {
    for (const rel of plan.changedFiles) {
      const target = path.join(outDir, rel);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, plan.generatedFiles[rel], 'utf8');
      console.log(`Updated ${rel}`);
    }
    console.log(`Synced to ${plan.equation} (${plan.spdx}).`);
    if (plan.vetoed.length > 0) {
      console.log(`Allowlist veto respected: ${plan.vetoed.join(', ')}`);
    }
    return;
  }

  console.log(`Sync diff detected -> ${plan.equation} (${plan.spdx})`);
  console.log(`Files to update: ${plan.changedFiles.join(', ')}`);
  if (plan.added.length > 0) {
    console.log(`  + Added: ${plan.added.map((a) => `${a.name} [${a.code}]`).join(', ')}`);
  }
  if (plan.removed.length > 0) {
    console.log(`  - Removed: ${plan.removed.map((r) => `${r.name} [${r.code}]`).join(', ')}`);
  }
  if (plan.vetoed.length > 0) {
    console.log(`  ✓ Allowlist vetoed: ${plan.vetoed.join(', ')}`);
  }
  if (flags.check) {
    process.exit(2);
  }
  console.log('Re-run with --write to apply updates.');
}

function runInitCommand(raw, flags) {
  const outDir = path.resolve(flags.outDir);
  fs.mkdirSync(outDir, { recursive: true });
  const cfg = normalizeConfig(raw, communityEntities);
  const configJson = generateRepoConfigJson(cfg, {
    subscribe: flags.subscribe,
    allow: flags.allow,
    files: flags.files.length ? flags.files : undefined
  });

  const configPath = path.join(outDir, 'mit-minus.json');
  fs.writeFileSync(configPath, configJson, 'utf8');
  console.log(`Wrote ${configPath}`);

  if (flags.workflow) {
    const wfPath = path.join(outDir, '.github', 'workflows', 'mit-minus-sync.yml');
    fs.mkdirSync(path.dirname(wfPath), { recursive: true });
    fs.writeFileSync(
      wfPath,
      generateSyncWorkflow({ mode: flags.mode, schedule: flags.schedule }),
      'utf8'
    );
    console.log(`Wrote ${wfPath} (mode=${flags.mode}, schedule=${flags.schedule})`);
  }

  console.log('Next: run "npx github:CTanNH/mit-minus sync --write" to sync LICENSE now.');
}

async function main() {
  const { raw, flags } = parseArgs(process.argv.slice(2));

  if (flags.help) {
    printHelp();
    process.exit(0);
  }

  if (flags.command === 'feeds') {
    console.log('Official Subscribable License Feeds:');
    for (const f of OFFICIAL_FEEDS) {
      console.log(
        `  ${f.id.padEnd(18)} ${f.name.padEnd(30)} (${f.defaultEntities.length} entities) — ${f.description}`
      );
    }
    console.log('\nYou can also subscribe to any custom https:// JSON feed URL in mit-minus.json.');
    process.exit(0);
  }

  if (flags.command === 'init') {
    runInitCommand(raw, flags);
    process.exit(0);
  }

  if (flags.command === 'sync') {
    await runSyncCommand(flags);
    process.exit(0);
  }

  if (flags.list) {
    console.log('Companies (Symbol | ID | Name | Family | Scale):');
    for (const c of allCompanies) {
      console.log(
        `  [${c.code.padEnd(2)}] ${c.id.padEnd(14)} ${c.name.padEnd(22)} (${c.family || 'other'}, ${c.mass || '—'})`
      );
    }
    console.log('\nBase Licenses:');
    for (const b of BASE_LICENSES) {
      console.log(`  ${b.id.padEnd(12)} ${b.label.padEnd(12)} ${b.summary}`);
    }
    console.log('\nFamous Recognized Blocs:');
    for (const b of NAMED_BLOCS) {
      console.log(`  ${b.code.padEnd(8)} ${b.label}`);
    }
    console.log('\nPresets:');
    for (const p of PRESETS) {
      console.log(`  ${p.id.padEnd(10)} ${p.label.padEnd(14)} ${p.description}`);
    }
    process.exit(0);
  }

  const config = normalizeConfig(raw, communityEntities);
  const licenseText = generateLicense(config, communityEntities);
  const robotsText = generateRobotsTxt(config, communityEntities);
  const badge = generateBadge(config, communityEntities);

  if (flags.write) {
    const outDir = path.resolve(flags.outDir);
    fs.mkdirSync(outDir, { recursive: true });
    const licensePath = path.join(outDir, 'LICENSE');
    fs.writeFileSync(licensePath, licenseText + '\n', 'utf8');
    console.log(
      `Wrote ${licensePath} (${buildEquation(config, communityEntities)} | ${buildSpdxId(config, communityEntities)})`
    );
    if (flags.robots) {
      const robotsPath = path.join(outDir, 'robots.txt');
      fs.writeFileSync(robotsPath, robotsText + '\n', 'utf8');
      console.log(`Wrote ${robotsPath}`);
    }
    if (flags.badge) {
      console.log(`\nREADME Badge:\n${badge.markdown}`);
    }
    process.exit(0);
  }

  if (flags.badge) {
    console.log(badge.markdown);
  } else if (flags.robots) {
    console.log(robotsText);
  } else {
    console.log(licenseText);
  }
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  console.error('Run with --help for usage.');
  process.exit(1);
});
