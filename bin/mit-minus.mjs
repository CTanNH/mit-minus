#!/usr/bin/env node
/**
 * MIT minus CLI — Periodic Table License Exclusion Generator
 * Usage:
 *   npx github:CTanNH/mit-minus --ban anthropic,google,microsoft,openai --holder "Jane Doe" --write
 *   npx github:CTanNH/mit-minus --preset agmo --rule google:ai --rule microsoft:nc --write
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASE_LICENSES, buildRegistry, NAMED_BLOCS, PRESETS } from '../src/companies.js';
import {
  buildEquation,
  buildSpdxId,
  generateBadge,
  generateLicense,
  generateRobotsTxt,
  normalizeConfig
} from '../src/generator.js';

function loadCommunityEntities() {
  try {
    const file = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      '../data/community-entities.json'
    );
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
  console.log(`
MIT minus — MITNC-1.0 generalized for 40 companies & 8 base licenses.

Usage:
  mit-minus [options]

Options:
  --base <license>          Base license: ${baseIds} (default: mit)
  --ban <ids>               Comma-separated company IDs (e.g. anthropic,google,microsoft,openai)
  --preset <name>           Apply a preset (${presetIds})
  --rule <id:mode[:text]>   Per-company rule override (repeatable), modes: full|ai|nc|custom
                            e.g. --rule google:ai --rule openai:custom:"No Codex ingestion"
  --custom <name[|bots]>    Subtract a custom entity (repeatable), e.g. "Acme AI|AcmeBot"
  --scope <mode>            Default scope: "full" (default) or "ai-only" (-train SPDX suffix)
  --hardened                Use Hardened legal draft (global TDM JP/SG/US, patents, CMI/RMI)
  --strict-tools            Also disallow processing via excluded AI models/agents (e.g. Claude Code)
  --holder <name>           Copyright holder name
  --year <yyyy>             Copyright year (default: current year)
  --no-tdm                  Omit EU Directive 2019/790 Art. 4(3) TDM opt-out clause
  --block-search-bots       Also disallow AI search/retrieval bots in robots.txt
  --github-carveout         Include Platform Hosting Carve-Out (auto-on when microsoft selected)
  --no-github-carveout      Disable Platform Hosting Carve-Out
  --robots                  Print robots.txt instead of LICENSE (or write both with --write)
  --badge                   Print Markdown Shields.io badge
  --write                   Write LICENSE (and robots.txt if --robots) to current directory
  --out <dir>               Output directory for --write (default: .)
  --list                    List all 40 company IDs, Periodic Table symbols, blocs, and presets
  -h, --help                Show this help message

Companies (ID + Periodic Table symbol):
  ${companyIds}
`.trim());
}

function parseRuleArg(spec) {
  const firstColon = spec.indexOf(':');
  if (firstColon <= 0) {
    throw new Error(`Invalid --rule "${spec}". Expected format: <id>:<full|ai|nc|custom>[:<text>]`);
  }
  const id = spec.slice(0, firstColon).trim().toLowerCase();
  const rest = spec.slice(firstColon + 1);
  const secondColon = rest.indexOf(':');
  const rawMode = (secondColon === -1 ? rest : rest.slice(0, secondColon)).trim().toLowerCase();
  const customText = secondColon === -1 ? '' : rest.slice(secondColon + 1).trim();
  const mode = RULE_MODE_ALIASES[rawMode];
  if (!mode) {
    throw new Error(`Unknown rule mode "${rawMode}" in --rule "${spec}". Use full, ai, nc, or custom.`);
  }
  return { id, rule: { mode, customText } };
}

function parseArgs(argv) {
  const raw = {
    selectedIds: [],
    customEntities: [],
    entityRules: {}
  };
  const flags = {
    write: false,
    robots: false,
    badge: false,
    list: false,
    help: false,
    outDir: '.'
  };

  for (let i = 0; i < argv.length; i++) {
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
        if (!preset) {
          throw new Error(
            `Unknown preset "${presetId}". Available: ${PRESETS.map((p) => p.id).join(', ')}`
          );
        }
        const ids = preset.id === 'all' ? allCompanies.map((c) => c.id) : preset.ids;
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
      case '--out':
        flags.outDir = next();
        break;
      default:
        throw new Error(`Unknown option: ${arg}`);
    }
  }

  return { raw, flags };
}

try {
  const { raw, flags } = parseArgs(process.argv.slice(2));

  if (flags.help) {
    printHelp();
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
} catch (err) {
  console.error(`Error: ${err.message}`);
  console.error('Run with --help for usage.');
  process.exit(1);
}
