import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { BASE_LICENSES, COMPANIES, PRESETS } from '../src/companies.js';
import {
  buildChoiceIssueUrl,
  buildCompactCode,
  buildEquation,
  buildGitHubNewFileUrl,
  buildShareUrl,
  buildSpdxId,
  evaluateCompliance,
  formatValuationShort,
  generateAgentGuard,
  generateBadge,
  generateCliCommand,
  generateLicense,
  generatePackageSnippets,
  generateRobotsTxt,
  normalizeConfig,
  parseShareParams,
  resolveExcluded,
  sumValuationB
} from '../src/generator.js';
import { createZipBytes } from '../src/zip.js';
import {
  computeStatsAndPromotions,
  decodeSpdxToIds,
  normalizeCustomKey,
  parseChoicePayload
} from '../scripts/aggregate-stats.mjs';

test('empty selection outputs pure OSI MIT license', () => {
  const cfg = normalizeConfig({ selectedIds: [], holder: 'Ada Lovelace', year: '2026' });
  const text = generateLicense(cfg);
  assert.match(text, /^MIT License\nSPDX-License-Identifier: MIT/);
  assert.match(text, /Copyright \(c\) 2026 Ada Lovelace/);
  assert.doesNotMatch(text, /Excluded Party/);
  assert.equal(buildSpdxId(cfg), 'MIT');
  assert.equal(buildEquation(cfg), 'MIT (Pure)');
});

test('Big 4 AI uses 4 single-letter Periodic Table symbols (AGMO / LicenseRef-MIT-minus-A-G-M-O)', () => {
  const cfg = normalizeConfig({
    selectedIds: ['anthropic', 'google', 'microsoft', 'openai'],
    holder: 'Jane Doe',
    year: '2026'
  });
  assert.equal(buildCompactCode(cfg).code, 'AGMO');
  assert.equal(buildEquation(cfg), 'MIT minus AGMO');
  assert.equal(buildSpdxId(cfg), 'LicenseRef-MIT-minus-A-G-M-O');

  const text = generateLicense(cfg);
  const flat = text.replace(/\s+/g, ' ');
  assert.match(text, /^MIT minus AGMO License \(Anthropic, Google, Microsoft, OpenAI\)/);
  assert.match(text, /SPDX-License-Identifier: LicenseRef-MIT-minus-A-G-M-O/);
  assert.match(text, /Status: Source-Available License \(not OSI-approved Open Source/);
  assert.match(text, /Subtracted Entities: A=Anthropic, G=Google, M=Microsoft, O=OpenAI/);
  assert.match(flat, /project-specific funding, compute credits/);
  assert.match(flat, /strictly private, non-work personal use by an individual employee/);
  assert.match(flat, /candidate, staging, or intermediate training corpus/);
  assert.match(flat, /No Pass-Through; Independent Users/);
  assert.match(flat, /Platform Hosting Carve-Out/);
  assert.match(flat, /Change of Control, Termination & Severability/);
  assert.match(flat, /first, unintentional breach by a non-Excluded licensee/);
  assert.match(flat, /NO TRADEMARK GRANT/);
  assert.doesNotMatch(flat, /Article 30-4 of the Japanese Copyright Act/);

  const hardened = generateLicense({ ...cfg, legalMode: 'hardened' }).replace(/\s+/g, ' ');
  assert.match(hardened, /0\. DEFINITIONS\./);
  assert.match(hardened, /"Restricted Endpoint"/);
  assert.match(hardened, /"Training Materials"/);
  assert.match(hardened, /17 U\.S\.C\. § 107\(4\)/);
  assert.match(hardened, /Article 30-4 of the Japanese Copyright Act/);
  assert.match(hardened, /Singapore Copyright Act 2021/);
  assert.match(hardened, /17 U\.S\.C\. § 1202/);
  assert.match(hardened, /Prior Notices, Change of Control, Termination & Severability/);

  const strict = generateLicense({ ...cfg, strictTools: true }).replace(/\s+/g, ' ');
  assert.match(strict, /regardless of on whose behalf it operates/);
  assert.match(strict, /Restricted Endpoint/);
  assert.match(strict, /zero data retention/);
  assert.match(strict, /non-content network calls/);
  assert.match(strict, /running non-Excluded or local models inside client software/);

  const snippets = generatePackageSnippets(cfg);
  assert.match(snippets, /"license": "SEE LICENSE IN LICENSE"/);
  assert.match(snippets, /license-file = "LICENSE"/);
  assert.match(snippets, /license = "LicenseRef-MIT-minus-A-G-M-O"/);
  assert.match(snippets, /"tdm-reservation": 1/);
  assert.match(snippets, /X-Robots-Tag: noai, noimageai/);
  assert.match(snippets, /Notice to AI Coding Agents/);
  assert.match(generateAgentGuard({ ...cfg, strictTools: true }), /Strict Endpoint Ban/);

  const badge = generateBadge(cfg);
  assert.match(badge.imgUrl, /MIT%20minus-AGMO-D9291C/);
});

test('all 40 Periodic Table elements are 1-2 chars and 100% collision-free even case-insensitively', () => {
  assert.equal(COMPANIES.length, 40);
  const seen = new Set();
  for (const c of COMPANIES) {
    assert.ok(c.code.length >= 1 && c.code.length <= 2, `${c.id} code ${c.code} must be 1-2 chars`);
    const lo = c.code.toLowerCase();
    assert.ok(!seen.has(lo), `Duplicate element symbol ${c.code}`);
    seen.add(lo);
  }
  assert.equal(buildSpdxId(normalizeConfig({ selectedIds: ['anthropic'] })), 'LicenseRef-MIT-minus-A');
  assert.equal(buildSpdxId(normalizeConfig({ selectedIds: ['amazon'] })), 'LicenseRef-MIT-minus-Am');
  assert.equal(buildSpdxId(normalizeConfig({ selectedIds: ['apple'] })), 'LicenseRef-MIT-minus-Ap');
  assert.equal(buildSpdxId(normalizeConfig({ selectedIds: ['alibaba'] })), 'LicenseRef-MIT-minus-Al');
  assert.equal(buildSpdxId(normalizeConfig({ selectedIds: ['nintendo'] })), 'LicenseRef-MIT-minus-Ni');

  const amPair = buildSpdxId(normalizeConfig({ selectedIds: ['anthropic', 'microsoft'] }));
  const amazonOnly = buildSpdxId(normalizeConfig({ selectedIds: ['amazon'] }));
  assert.equal(amPair, 'LicenseRef-MIT-minus-A-M');
  assert.equal(amazonOnly, 'LicenseRef-MIT-minus-Am');
  assert.notEqual(amPair.toLowerCase(), amazonOnly.toLowerCase());

  const all40 = normalizeConfig({ selectedIds: COMPANIES.map((c) => c.id) });
  assert.doesNotMatch(buildSpdxId(all40), /-ALL$/i);
});

test('all 9 base licenses generate valid pure and trademark-clean excluded variants', () => {
  assert.equal(BASE_LICENSES.length, 9);
  for (const base of BASE_LICENSES) {
    const pure = generateLicense({ base: base.id, selectedIds: [] });
    assert.match(pure, new RegExp(`SPDX-License-Identifier: ${base.spdxPure.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));

    const exclCfg = normalizeConfig({ base: base.id, selectedIds: ['anthropic', 'openai'] });
    assert.equal(buildSpdxId(exclCfg), `LicenseRef-${base.spdxPrefix}-minus-A-O`);
    const exclText = generateLicense(exclCfg);
    const expectedBaseTitle = (base.excludedLabel || base.label).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(exclText, new RegExp(`^${expectedBaseTitle} minus AO License`));
  }

  // ASF trademark hygiene: Apache-2.0 excluded uses Permissive-P + patent retaliation + NOTICE preservation
  const apacheExcl = generateLicense({ base: 'apache-2.0', selectedIds: ['anthropic', 'openai'] }).replace(/\s+/g, ' ');
  assert.match(apacheExcl, /^Permissive-P minus AO License/);
  assert.match(apacheExcl, /SPDX-License-Identifier: LicenseRef-PermissiveP-minus-A-O/);
  assert.match(apacheExcl, /Base Terms: Apache 2\.0 \(renamed per ASF trademark guidance\)/);
  assert.match(apacheExcl, /Patent License & Retaliation/);
  assert.match(apacheExcl, /NOTICE/);

  // Independent non-FSF Network Copyleft (closes AGPLv3 §7 strip-out)
  const agplExcl = generateLicense({ base: 'agpl-derived', selectedIds: ['anthropic', 'openai'] }).replace(/\s+/g, ' ');
  assert.match(agplExcl, /^Affero-Derived minus AO License/);
  assert.match(agplExcl, /SPDX-License-Identifier: LicenseRef-AfferoDerived-minus-A-O/);
  assert.match(agplExcl, /NOT the GNU AGPLv3 published by the Free Software Foundation/);
  assert.match(agplExcl, /Corresponding Source/);

  assert.match(
    generateLicense({ base: 'cc-by-4.0', selectedIds: ['adobe', 'openai'] }).replace(/\s+/g, ' '),
    /artwork, papers, benchmarks, datasets, and model weights/
  );
  assert.match(
    generateLicense({ base: 'unlicense', selectedIds: ['oracle'] }).replace(/\s+/g, ' '),
    /waives all copyright and related rights/
  );
});

test('Wall Street blocs GAFAM and MAG7 are recognized automatically', () => {
  const gafam = normalizeConfig({
    selectedIds: ['google', 'apple', 'meta', 'amazon', 'microsoft']
  });
  assert.equal(buildCompactCode(gafam).code, 'GAFAM');
  assert.equal(buildSpdxId(gafam), 'LicenseRef-MIT-minus-GAFAM');

  const mag7 = normalizeConfig({
    selectedIds: ['apple', 'amazon', 'google', 'meta', 'microsoft', 'nvidia', 'tesla']
  });
  assert.equal(buildCompactCode(mag7).code, 'MAG7');
  assert.equal(buildSpdxId(mag7), 'LicenseRef-MIT-minus-MAG7');
});

test('AI training scope keeps MIT minus branding cleanly with -train SPDX suffix', () => {
  const cfg = normalizeConfig({
    selectedIds: ['anthropic', 'google', 'microsoft', 'openai'],
    scope: 'ai-only'
  });
  assert.equal(buildEquation(cfg), 'MIT minus AGMO');
  assert.equal(buildSpdxId(cfg), 'LicenseRef-MIT-minus-A-G-M-O-train');
  assert.match(generateLicense(cfg).replace(/\s+/g, ' '), /Standard non-AI software engineering/);
  assert.match(generateBadge(cfg).imgUrl, /MIT%20minus-AGMO%20\(AI\)-D9291C/);
});

test('interactive compliance simulator reacts accurately to scope, strictTools, and GitHub carveout', () => {
  const full = evaluateCompliance({ selectedIds: ['anthropic', 'microsoft'], scope: 'full' });
  assert.equal(full[1].verdict, 'deny'); // AI pipeline
  assert.equal(full[2].verdict, 'deny'); // non-AI internal engineer
  assert.equal(full[3].verdict, 'allow'); // independent dev via Claude Code (No Pass-Through)
  assert.equal(full[5].verdict, 'allow'); // GitHub hosting auto-carveout ON

  const aiOnlyStrict = evaluateCompliance({
    selectedIds: ['anthropic', 'microsoft'],
    scope: 'ai-only',
    strictTools: true,
    githubCarveout: false
  });
  assert.equal(aiOnlyStrict[2].verdict, 'allow'); // non-AI engineer allowed in ai-only scope
  assert.equal(aiOnlyStrict[3].verdict, 'deny'); // strictTools blocks Claude Code
  assert.equal(aiOnlyStrict[5].verdict, 'warn'); // GitHub carveout OFF warns
});

test('custom entities, URL roundtrip, stats promotion, and SPDX decoding work cleanly', () => {
  const raw = {
    selectedIds: ['oracle'],
    customEntities: [{ name: 'Stripe Inc.', bots: ['StripeBot'] }],
    scope: 'ai-only',
    holder: 'Linus',
    year: '2026',
    blockSearchBots: true,
    includeTdm: false
  };
  const cfg = normalizeConfig(raw);
  assert.equal(buildSpdxId(cfg), 'LicenseRef-MIT-minus-Or-St-train');
  assert.match(generateRobotsTxt(cfg), /User-agent: StripeBot/);

  const url = buildShareUrl(cfg);
  const parsed = normalizeConfig(parseShareParams(new URL(url).search));
  assert.deepEqual(parsed.selectedIds, ['oracle']);
  assert.deepEqual(parsed.customEntities, [{ name: 'Stripe Inc.', bots: ['StripeBot'] }]);

  const issueUrl = buildChoiceIssueUrl(cfg);
  const body = new URL(issueUrl).searchParams.get('body');
  const extracted = parseChoicePayload(body);
  assert.deepEqual(extracted.ban, ['oracle']);
  assert.equal(extracted.custom[0].name, 'Stripe Inc.');

  for (const preset of PRESETS) {
    const pCfg = normalizeConfig({ selectedIds: preset.ids });
    assert.match(buildSpdxId(pCfg), /^[A-Za-z0-9.-]+$/);
  }

  assert.deepEqual(decodeSpdxToIds('SPDX-License-Identifier: LicenseRef-MIT-minus-A-G-M-O-train'), {
    scope: 'ai-only',
    ban: ['anthropic', 'google', 'microsoft', 'openai']
  });
  assert.deepEqual(decodeSpdxToIds('SPDX-License-Identifier: LicenseRef-MIT-minus-Ni-Or'), {
    scope: 'full',
    ban: ['nintendo', 'oracle']
  });
});

test('stats aggregator promotes custom entity with collision-free 2-char symbol', () => {
  assert.equal(normalizeCustomKey('Cloudflare Inc.'), 'cloudflare');
  const { stats, communityEntities, newlyPromoted } = computeStatsAndPromotions({
    submissions: [
      { voterId: 'a', createdAt: '2026-12-20T01:00:00Z', ban: ['anthropic'], custom: [{ name: 'Cloudflare Inc.', bots: [] }] },
      { voterId: 'b', createdAt: '2026-12-20T01:05:00Z', ban: ['anthropic'], custom: [{ name: 'cloudflare', bots: [] }] },
      { voterId: 'c', createdAt: '2026-12-20T01:10:00Z', ban: ['anthropic'], custom: [{ name: 'Cloudflare', bots: [] }] }
    ],
    promotionThreshold: 3,
    now: '2026-12-20T02:00:00Z'
  });
  assert.equal(newlyPromoted.length, 1);
  assert.equal(newlyPromoted[0].code, 'Cl');
  assert.equal(stats.entities.cloudflare.count, 3);
  assert.equal(communityEntities.length, 1);

  const val = sumValuationB(resolveExcluded(normalizeConfig({ selectedIds: ['google', 'microsoft'] })));
  assert.equal(formatValuationShort(val), '−$5.4T');
});

test('per-company granular permissions, Section 2(d) grant consistency, full legal entities, AGENTS.md & ZIP perms work cleanly', () => {
  const cfg = normalizeConfig({
    selectedIds: ['anthropic', 'google', 'microsoft', 'openai'],
    entityRules: {
      google: { mode: 'ai-only' },
      microsoft: { mode: 'custom', customText: 'No Copilot ingestion; VS Code allowed.' },
      openai: { mode: 'custom', customText: '' } // empty custom text must NOT emit a broken custom clause!
    }
  });
  const text = generateLicense(cfg).replace(/\s+/g, ' ');
  assert.match(text, /except as expressly permitted by the Entity-Specific Permission Schedule in Section 2\(d\)/);
  assert.match(text, /Google \[G\] \(Alphabet Inc\., Google LLC, YouTube, LLC, Google DeepMind, and their Affiliates\): AI Training, Staging Corpora, Evals & Scraping Excluded ONLY/);
  assert.match(text, /Microsoft \[M\] \(Microsoft Corporation and its Affiliates\):.*Custom Condition: No Copilot ingestion; VS Code allowed\./);
  assert.doesNotMatch(text, /O=OpenAI \[Custom\]/);

  // Granular 10-flag per-company checkboxes: custom mix (e.g. block training + endpoints, allow academic & internal!)
  const granularCfg = normalizeConfig({
    selectedIds: ['anthropic', 'google'],
    entityRules: {
      google: {
        mode: 'custom',
        flags: {
          noTrain: true,
          noCorpus: true,
          noEval: false,
          noScrape: true,
          noCommercial: true,
          noInternal: false,
          noEndpoints: true,
          allowAcademic: true,
          allowPrivateEmp: true,
          allowNonContent: true
        },
        customText: ''
      }
    }
  });
  const granularText = generateLicense(granularCfg).replace(/\s+/g, ' ');
  assert.match(granularText, /Google \[G\].*Prohibited:.*candidate, staging, or intermediate training corpus.*transmitting any content of the Work.*Permitted:.*academic/);
  const granularUrl = buildShareUrl(granularCfg);
  assert.match(granularUrl, /rules=google%3Ag%3A1101101111/);
  const granularRoundtrip = normalizeConfig(parseShareParams(new URL(granularUrl).search));
  assert.equal(granularRoundtrip.entityRules.google.flags.noEndpoints, true);
  assert.equal(granularRoundtrip.entityRules.google.flags.noEval, false);
  assert.equal(granularRoundtrip.entityRules.google.flags.allowAcademic, true);
  const granularSim = evaluateCompliance(granularCfg, [], 'google');
  assert.equal(granularSim[3].verdict, 'deny'); // per-entity noEndpoints blocks Google endpoint even when global strictTools=false
  assert.equal(granularSim[4].verdict, 'warn'); // noEval=false + allowAcademic=true -> warn (non-commercial academic only)

  const agentGuard = generateAgentGuard(cfg);
  assert.match(agentGuard, /Entity-specific rules:/);
  assert.match(agentGuard, /Google \(G\): No AI training/);

  const robots = generateRobotsTxt(cfg);
  assert.match(robots, /MIT minus AGMO/);
  assert.doesNotMatch(robots, /MIT \\ /);

  // Per-target compliance simulator + exact Section 2(a)(iv) citation
  const simGoogle = evaluateCompliance(cfg, [], 'google');
  assert.equal(simGoogle[2].verdict, 'allow'); // Google non-AI engineer permitted under ai-only override
  assert.match(simGoogle[4].reason, /Section 2\(a\)\(iv\)/);

  const simAnthropic = evaluateCompliance(cfg, [], 'anthropic');
  assert.equal(simAnthropic[2].verdict, 'deny'); // Anthropic stays Full Ban

  // ZIP binary validation: valid MS-DOS date/time (non-zero) & UNIX 0644 permissions
  const zipBytes = createZipBytes([{ name: 'LICENSE', content: text }]);
  const view = new DataView(zipBytes.buffer);
  assert.equal(view.getUint32(0, true), 0x04034b50); // PK\x03\x04
  assert.ok(view.getUint16(12, true) > 0, 'ZIP must have valid non-zero MS-DOS date');

  const shareUrl = buildShareUrl(cfg);
  const roundtrip = normalizeConfig(parseShareParams(new URL(shareUrl).search));
  assert.equal(roundtrip.entityRules.google.mode, 'ai-only');
  assert.equal(roundtrip.entityRules.microsoft.mode, 'custom');
  assert.equal(roundtrip.entityRules.microsoft.customText, 'No Copilot ingestion; VS Code allowed.');

  const ghUrl = buildGitHubNewFileUrl('CTanNH/demo-repo', generateLicense(cfg));
  assert.match(ghUrl, /^https:\/\/github\.com\/CTanNH\/demo-repo\/new\/main\?filename=LICENSE&value=/);
});

test('duplicate initials immediately fold into front-multiplier chemical notation (3AO, 2A, all 40) with collision-free SPDX hash', () => {
  // 3 A-companies + OpenAI -> immediate 3AO (no threshold delay!)
  const threeAO = normalizeConfig({ selectedIds: ['openai', 'anthropic', 'alibaba', 'apple'] });
  assert.equal(buildCompactCode(threeAO).code, '3AO');
  assert.equal(buildEquation(threeAO), 'MIT minus 3AO');
  assert.match(buildSpdxId(threeAO), /^LicenseRef-MIT-minus-3AO-[0-9a-f]{4}$/);
  assert.match(generateLicense(threeAO), /^MIT minus 3AO License \(Anthropic, Alibaba, Apple, OpenAI\)/);

  // Two distinct 2A sets get same readable "2A" formula but different SPDX hashes
  const twoA1 = normalizeConfig({ selectedIds: ['anthropic', 'apple'] });
  const twoA2 = normalizeConfig({ selectedIds: ['alibaba', 'adobe'] });
  assert.equal(buildCompactCode(twoA1).code, '2A');
  assert.equal(buildCompactCode(twoA2).code, '2A');
  assert.notEqual(buildSpdxId(twoA1), buildSpdxId(twoA2));

  // All 40 companies fold cleanly into one single line while preserving solo symbols (Rd, Wn)
  const all40 = normalizeConfig({ selectedIds: COMPANIES.map((c) => c.id) });
  const compact40 = buildCompactCode(all40);
  assert.equal(compact40.isFormula, true);
  assert.equal(compact40.code, '6A2B3C2DG2H2I5M3N2O2PRd4S2TWnXZ');
  assert.equal(buildEquation(all40), 'MIT minus 6A2B3C2DG2H2I5M3N2O2PRd4S2TWnXZ');
  const spdx40 = buildSpdxId(all40);
  assert.match(spdx40, /^LicenseRef-MIT-minus-6A2B3C2DG2H2I5M3N2O2PRd4S2TWnXZ-[0-9a-f]{4}$/);
  assert.ok(spdx40.length < 62, `SPDX should stay compact (got ${spdx40.length})`);

  const license40 = generateLicense(all40);
  assert.match(license40, /^MIT minus 6A2B3C2DG2H2I5M3N2O2PRd4S2TWnXZ License \(40 Excluded Entities\)/);
  assert.equal(decodeSpdxToIds(license40).ban.length, 40);
  assert.equal(decodeSpdxToIds(`SPDX-License-Identifier: ${spdx40}`), null);
});

test('CLI prints compact MIT minus AGMO license, supports --rule overrides, and lists all 40 companies cleanly', () => {
  const out = execFileSync(
    process.execPath,
    ['bin/mit-minus.mjs', '--preset', 'agmo', '--holder', 'Test User'],
    { encoding: 'utf8' }
  );
  assert.match(out, /MIT minus AGMO License/);
  assert.match(out, /SPDX-License-Identifier: LicenseRef-MIT-minus-A-G-M-O/);

  const ruleOut = execFileSync(
    process.execPath,
    [
      'bin/mit-minus.mjs',
      '--preset',
      'agmo',
      '--rule',
      'google:ai',
      '--rule',
      'openai:custom:No Codex ingestion'
    ],
    { encoding: 'utf8' }
  ).replace(/\s+/g, ' ');
  assert.match(ruleOut, /Scope: Mixed Per-Entity Permissions/);
  assert.match(ruleOut, /Google \[G\] \(Alphabet Inc\., Google LLC, YouTube, LLC, Google DeepMind, and their Affiliates\): AI Training, Staging Corpora, Evals & Scraping Excluded ONLY/);
  assert.match(ruleOut, /OpenAI \[O\] \(OpenAI Group PBC,.*and their Affiliates\):.*Custom Condition: No Codex ingestion/);

  const granularCliOut = execFileSync(
    process.execPath,
    ['bin/mit-minus.mjs', '--ban', 'google', '--rule', 'google:g:1101101111:Docs only'],
    { encoding: 'utf8' }
  ).replace(/\s+/g, ' ');
  assert.match(granularCliOut, /Custom Condition: Docs only/);
  assert.match(granularCliOut, /transmitting any content of the Work/);

  const listOut = execFileSync(process.execPath, ['bin/mit-minus.mjs', '--list'], {
    encoding: 'utf8'
  });
  assert.doesNotMatch(listOut, /undefined/);
  assert.match(listOut, /\[Ap\] apple/);

  const robotsOut = execFileSync(
    process.execPath,
    ['bin/mit-minus.mjs', '--ban', 'anthropic', '--robots'],
    { encoding: 'utf8' }
  );
  assert.match(robotsOut, /User-agent: ClaudeBot/);
  const cliCmd = generateCliCommand(
    normalizeConfig({
      selectedIds: ['anthropic', 'google'],
      entityRules: { google: { mode: 'ai-only' } }
    })
  );
  assert.match(cliCmd, /--ban anthropic,google/);
  assert.match(cliCmd, /--rule google:ai/);

  const blankUrl = buildGitHubNewFileUrl('CTanNH/demo-repo', '', 'main', { omitValue: true });
  assert.equal(blankUrl, 'https://github.com/CTanNH/demo-repo/new/main?filename=LICENSE');
});

test('Blanket No-AI Training (MIT minus AI) works both standalone and combined with named entities', () => {
  // Case A: Standalone Blanket No-AI (0 named companies)
  const alone = normalizeConfig({ noAiGlobal: true, holder: 'Ada Lovelace', year: '2026' });
  assert.equal(buildEquation(alone), 'MIT minus AI');
  assert.equal(buildSpdxId(alone), 'LicenseRef-MIT-minus-AI');

  const aloneText = generateLicense(alone).replace(/\s+/g, ' ');
  assert.match(aloneText, /^MIT minus AI License \(Blanket AI\/ML Training Exclusion\)/);
  assert.match(aloneText, /SPDX-License-Identifier: LicenseRef-MIT-minus-AI/);
  assert.match(aloneText, /Status: Source-Available License \(not OSI-approved Open Source; prohibits AI\/ML training by any party\)/);
  assert.match(aloneText, /UNIVERSAL AI\/ML TRAINING & SCRAPING EXCLUSION/);
  assert.match(aloneText, /proprietary or open-weight/);
  assert.match(aloneText, /candidate, staging, or intermediate training corpus/);
  assert.match(aloneText, /Permitted Non-Training Uses; No Accidental Overreach/);
  assert.doesNotMatch(aloneText, /Excluded Party" means:/);

  const aloneHardened = generateLicense({ ...alone, legalMode: 'hardened', strictTools: true }).replace(/\s+/g, ' ');
  assert.match(aloneHardened, /0\. DEFINITIONS\./);
  assert.match(aloneHardened, /"AI\/ML System"/);
  assert.match(aloneHardened, /"Restricted AI Endpoint"/);
  assert.match(aloneHardened, /Restricted AI Endpoints & No Pass-Through/);

  // Trademark hygiene still applies when Blanket No-AI is used on Apache-2.0 or Net-Copyleft
  assert.equal(buildSpdxId(normalizeConfig({ base: 'apache-2.0', noAiGlobal: true })), 'LicenseRef-PermissiveP-minus-AI');
  assert.equal(buildSpdxId(normalizeConfig({ base: 'agpl-derived', noAiGlobal: true })), 'LicenseRef-AfferoDerived-minus-AI');

  // Robots.txt blocks all documented AI training crawlers across catalog
  const robotsAll = generateRobotsTxt(alone);
  assert.match(robotsAll, /User-agent: GPTBot/);
  assert.match(robotsAll, /User-agent: ClaudeBot/);
  assert.match(robotsAll, /User-agent: Google-Extended/);
  assert.match(robotsAll, /User-agent: Bytespider/);
  assert.match(robotsAll, /User-agent: CCBot/);

  // Compliance simulator in standalone Blanket No-AI mode
  const simAlone = evaluateCompliance(alone);
  assert.equal(simAlone[0].verdict, 'allow'); // Commercial non-AI product
  assert.equal(simAlone[1].verdict, 'deny'); // Any AI lab
  assert.equal(simAlone[2].verdict, 'deny'); // Indie / open-weight AI trainer
  assert.equal(simAlone[5].verdict, 'allow'); // GitHub / human code search

  // URL, CLI & SPDX decoder roundtrip
  const shareUrl = buildShareUrl(alone);
  assert.match(shareUrl, /\?noai=1(&|$)/);
  const parsedAlone = normalizeConfig(parseShareParams(new URL(shareUrl).search));
  assert.equal(parsedAlone.noAiGlobal, true);
  assert.deepEqual(decodeSpdxToIds('SPDX-License-Identifier: LicenseRef-MIT-minus-AI'), {
    scope: 'ai-only',
    noAiGlobal: true,
    ban: []
  });

  // Case B: Blanket No-AI COMBINED with named companies (AGMO)
  const combined = normalizeConfig({
    noAiGlobal: true,
    selectedIds: ['anthropic', 'google', 'microsoft', 'openai']
  });
  assert.equal(buildEquation(combined), 'MIT minus AI + AGMO');
  assert.equal(buildSpdxId(combined), 'LicenseRef-MIT-minus-AI-A-G-M-O');
  const combinedText = generateLicense(combined).replace(/\s+/g, ' ');
  assert.match(combinedText, /Universal AI\/ML Training Ban — Any Party/);
  assert.match(combinedText, /YouTube, LLC/);
  assert.match(combinedText, /Anthropic, PBC/);
  assert.deepEqual(decodeSpdxToIds('SPDX-License-Identifier: LicenseRef-MIT-minus-AI-A-G-M-O'), {
    scope: 'full',
    noAiGlobal: true,
    ban: ['anthropic', 'google', 'microsoft', 'openai']
  });

  // CLI --no-ai end-to-end
  const cliOut = execFileSync(process.execPath, ['bin/mit-minus.mjs', '--no-ai', '--holder', 'Test'], {
    encoding: 'utf8'
  });
  assert.match(cliOut, /MIT minus AI License/);
  assert.match(cliOut, /SPDX-License-Identifier: LicenseRef-MIT-minus-AI/);

  // New presets (closed-ai, scrapers) + backward-compatible CLI aliases (gafam, china-ai)
  const scrapersOut = execFileSync(process.execPath, ['bin/mit-minus.mjs', '--preset', 'scrapers', '--robots'], {
    encoding: 'utf8'
  });
  assert.match(scrapersOut, /User-agent: GPTBot/);
  assert.match(scrapersOut, /User-agent: CCBot/);
  assert.match(scrapersOut, /User-agent: Bytespider/);

  const gafamAliasOut = execFileSync(process.execPath, ['bin/mit-minus.mjs', '--preset', 'gafam'], {
    encoding: 'utf8'
  });
  assert.match(gafamAliasOut, /MIT minus GAFAM License/);
});

test('regression: blanket No-AI on all 9 bases has no undefined Excluded Party, clear-all carveouts emits withheld clause, 2(c)/2(e) stay consistent, and AI symbol is reserved', () => {
  // 1. Standalone Blanket No-AI across ALL 9 bases must NEVER reference undefined "Excluded Party" / "non-Excluded"
  for (const base of BASE_LICENSES) {
    const txt = generateLicense({ base: base.id, noAiGlobal: true, legalMode: 'hardened' }).replace(/\s+/g, ' ');
    assert.doesNotMatch(txt, /Excluded Part(y|ies)/, `${base.id} blanket No-AI must not reference undefined Excluded Party`);
    assert.doesNotMatch(txt, /non-Excluded/i, `${base.id} blanket No-AI must not reference undefined non-Excluded`);
  }

  // 2. Clearing ALL 3 carve-outs in Permitted Carve-Outs must STILL emit Carve-outs withheld (not silently drop it!)
  const clearedAllCarveouts = normalizeConfig({
    selectedIds: ['google'],
    entityRules: {
      google: {
        mode: 'custom',
        flags: {
          noTrain: true,
          noCorpus: true,
          noEval: true,
          noScrape: true,
          noCommercial: true,
          noInternal: true,
          noEndpoints: false,
          allowAcademic: false,
          allowPrivateEmp: false,
          allowNonContent: false
        },
        customText: ''
      }
    }
  });
  const clearedText = generateLicense(clearedAllCarveouts).replace(/\s+/g, ' ');
  assert.match(clearedText, /Carve-outs withheld: employee off-duty private use; non-content telemetry & local models\./);
  assert.doesNotMatch(clearedText, /Permitted:.*restricted ai tools & endpoints/i);

  // 3. Per-entity noEndpoints with global strictTools=false bridges Section 2(c) cleanly;
  //    combined noAiGlobal + named entities + Hardened keeps 0. DEFINITIONS, 2(c), and 2(e) consistent
  const combinedHardened = normalizeConfig({
    noAiGlobal: true,
    legalMode: 'hardened',
    selectedIds: ['anthropic', 'google'],
    entityRules: {
      google: {
        mode: 'custom',
        flags: {
          noTrain: true,
          noCorpus: true,
          noEval: true,
          noScrape: true,
          noCommercial: true,
          noInternal: true,
          noEndpoints: true,
          allowAcademic: false,
          allowPrivateEmp: true,
          allowNonContent: true
        },
        customText: ''
      }
    }
  });
  const chText = generateLicense(combinedHardened).replace(/\s+/g, ' ');
  assert.match(chText, /\(f\) "AI\/ML System" means/);
  assert.match(chText, /or to any third party for a Universal Excluded AI Use/);
  assert.match(chText, /Nothing in Section 2 \(except as specified in Section 2\(d\)\)/);
  assert.match(chText, /granted to any Excluded Party or for any Universal Excluded AI Use/);

  // 4. Custom company symbol never collides with reserved "AI"; stats payload preserves noAiGlobal
  const customAi = resolveExcluded(normalizeConfig({ customEntities: [{ name: 'AI Corp', bots: [] }] }));
  assert.notEqual(customAi[0].code.toLowerCase(), 'ai');

  const issueUrl = buildChoiceIssueUrl({ noAiGlobal: true, selectedIds: ['anthropic'] });
  const extracted = parseChoicePayload(new URL(issueUrl).searchParams.get('body'));
  assert.equal(extracted.noAiGlobal, true);
});
