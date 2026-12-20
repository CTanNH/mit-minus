#!/usr/bin/env node
/**
 * MIT \ (MIT-MINUS) CLI
 * Usage:
 *   npx github:CTanNH/mit-minus --ban anthropic,google,microsoft,openai --holder "Jane Doe" --write
 *   npx github:CTanNH/mit-minus --preset gafam --robots --write
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRegistry, NAMED_BLOCS, PRESETS } from '../src/companies.js';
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

function printHelp() {
  const companyIds = allCompanies.map((c) => `${c.id}(${c.code})`).join(', ');
  const presetIds = PRESETS.map((p) => p.id).join(', ');
  console.log(`
MIT \\ (MIT-MINUS) — The MIT License, minus the companies you check off.

Usage:
  mit-minus [options]

Options:
  --base <license>        Base license: "mit" (default), "apache-2.0", or "bsd-3"
  --ban <ids>             Comma-separated company IDs (e.g. anthropic,google,microsoft,openai)
  --preset <name>         Apply a preset (${presetIds})
  --custom <name[|bots]>  Subtract a custom entity (repeatable), e.g. "Adobe Inc.|AdobeBot"
  --scope <mode>          "full" (default, LicenseRef-*-NO-*) or "ai-only" (LicenseRef-*-NOAI-*)
  --hardened              Use Hardened legal draft (global TDM JP/SG/US, patents, CMI/RMI)
  --strict-tools          Also disallow processing via excluded AI models/agents (e.g. Claude Code)
  --holder <name>         Copyright holder name
  --year <yyyy>           Copyright year (default: current year)
  --no-tdm                Omit EU Directive 2019/790 Art. 4(3) TDM opt-out clause
  --block-search-bots     Also disallow AI search/retrieval bots in robots.txt
  --github-carveout       Include Platform Hosting Carve-Out (auto-on when microsoft selected)
  --no-github-carveout    Disable Platform Hosting Carve-Out
  --robots                Print robots.txt instead of LICENSE (or write both with --write)
  --badge                 Print Markdown Shields.io badge
  --write                 Write LICENSE (and robots.txt if --robots) to current directory
  --out <dir>             Output directory for --write (default: .)
  --list                  List all company IDs, letter codes, blocs, and presets
  -h, --help              Show this help message

Companies (ID + short code):
  ${companyIds}
`.trim());
}

function parseArgs(argv) {
  const raw = {
    selectedIds: [],
    customEntities: []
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
    console.log('Companies (Code | ID | Name):');
    for (const c of allCompanies) {
      console.log(
        `  [${c.code.padEnd(2)}] ${c.id.padEnd(13)} ${c.name.padEnd(20)} (${c.category})`
      );
    }
    console.log('\nFamous Recognized Blocs:');
    for (const b of NAMED_BLOCS) {
      console.log(`  ${b.code.padEnd(8)} ${b.label}`);
    }
    console.log('\nPresets:');
    for (const p of PRESETS) {
      console.log(`  ${p.id.padEnd(10)} ${p.label.padEnd(22)} ${p.description}`);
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
