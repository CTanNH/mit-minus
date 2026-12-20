#!/usr/bin/env node
/**
 * MIT-MINUS CLI
 * Usage:
 *   npx github:CTanNH/mit-minus --ban anthropic,openai --holder "Jane Doe" --write
 */

import fs from 'node:fs';
import path from 'node:path';
import { COMPANIES, PRESETS } from '../src/companies.js';
import {
  buildEquation,
  buildSpdxId,
  generateBadge,
  generateLicense,
  generateRobotsTxt,
  normalizeConfig
} from '../src/generator.js';

function printHelp() {
  const companyIds = COMPANIES.map((c) => c.id).join(', ');
  const presetIds = PRESETS.map((p) => p.id).join(', ');
  console.log(`
MIT− (MIT-MINUS) — The MIT License, minus the companies you check off.

Usage:
  mit-minus [options]

Options:
  --ban <ids>             Comma-separated company IDs to exclude
  --preset <name>         Apply a preset (${presetIds})
  --custom <name[|bots]>  Add a custom entity (repeatable), e.g. "Acme Corp|AcmeBot"
  --scope <mode>          "full" (default, MITNC-style) or "ai-only" (AI training/scraping only)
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
  --list                  List all supported company IDs and presets
  -h, --help              Show this help message

Supported company IDs:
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
        raw.selectedIds.push(...preset.ids);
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
    console.log('Companies:');
    for (const c of COMPANIES) {
      console.log(`  ${c.id.padEnd(13)} ${c.name.padEnd(20)} [${c.category}] ${c.legalEntities.join('; ')}`);
    }
    console.log('\nPresets:');
    for (const p of PRESETS) {
      console.log(`  ${p.id.padEnd(13)} ${p.label.padEnd(20)} ${p.description}`);
    }
    process.exit(0);
  }

  const config = normalizeConfig(raw);
  const licenseText = generateLicense(config);
  const robotsText = generateRobotsTxt(config);
  const badge = generateBadge(config);

  if (flags.write) {
    const outDir = path.resolve(flags.outDir);
    fs.mkdirSync(outDir, { recursive: true });
    const licensePath = path.join(outDir, 'LICENSE');
    fs.writeFileSync(licensePath, licenseText + '\n', 'utf8');
    console.log(`Wrote ${licensePath} (${buildEquation(config)} | ${buildSpdxId(config)})`);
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
