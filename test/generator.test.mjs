import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { COMPANIES, PRESETS } from '../src/companies.js';
import {
  buildChoiceIssueUrl,
  buildCompactCode,
  buildEquation,
  buildShareUrl,
  buildSpdxId,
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
  assert.match(text, /Subtracted Entities: A=Anthropic, G=Google, M=Microsoft, O=OpenAI/);
  assert.match(flat, /project-specific funding, compute credits/);
  assert.match(flat, /No Pass-Through; Independent Users/);
  assert.match(flat, /Platform Hosting Carve-Out/);
  assert.match(flat, /Termination & Severability/);
  assert.doesNotMatch(flat, /Article 30-4 of the Japanese Copyright Act/);

  const hardened = generateLicense({ ...cfg, legalMode: 'hardened' }).replace(/\s+/g, ' ');
  assert.match(hardened, /17 U\.S\.C\. § 107\(4\)/);
  assert.match(hardened, /Article 30-4 of the Japanese Copyright Act/);
  assert.match(hardened, /Singapore Copyright Act 2021/);
  assert.match(hardened, /17 U\.S\.C\. § 1202/);
  assert.match(hardened, /Prior Notices, Termination & Severability/);

  const strict = generateLicense({ ...cfg, strictTools: true }).replace(/\s+/g, ' ');
  assert.match(strict, /regardless of on whose behalf it operates/);
  assert.match(strict, /through any model, coding agent, API, or service operated by an Excluded Party/);

  const snippets = generatePackageSnippets(cfg);
  assert.match(snippets, /"license": "SEE LICENSE IN LICENSE"/);
  assert.match(snippets, /license-file = "LICENSE"/);
  assert.match(snippets, /license = "LicenseRef-MIT-minus-A-G-M-O"/);
  assert.match(snippets, /"tdm-reservation": 1/);
  assert.match(snippets, /X-Robots-Tag: noai, noimageai/);
  assert.match(snippets, /Notice to AI Coding Agents/);
  assert.match(generateAgentGuard({ ...cfg, strictTools: true }), /Strict Tool Ban/);

  const badge = generateBadge(cfg);
  assert.match(badge.imgUrl, /MIT%20minus-AGMO-D91E36/);
});

test('Periodic Table symbols are 1-2 chars and 100% collision-free even case-insensitively (A-M != Am)', () => {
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

  // Anthropic + Microsoft ("A-M") NEVER collides with Amazon ("Am") even case-insensitively!
  const amPair = buildSpdxId(normalizeConfig({ selectedIds: ['anthropic', 'microsoft'] }));
  const amazonOnly = buildSpdxId(normalizeConfig({ selectedIds: ['amazon'] }));
  assert.equal(amPair, 'LicenseRef-MIT-minus-A-M');
  assert.equal(amazonOnly, 'LicenseRef-MIT-minus-Am');
  assert.notEqual(amPair.toLowerCase(), amazonOnly.toLowerCase());

  const multiA = normalizeConfig({ selectedIds: ['anthropic', 'apple', 'amazon', 'alibaba'] });
  assert.equal(buildCompactCode(multiA).code, 'AAlAmAp');
  assert.equal(buildSpdxId(multiA), 'LicenseRef-MIT-minus-A-Al-Am-Ap');
});

test('selecting every curated company never creates a misleading ALL license name', () => {
  const all18 = normalizeConfig({ selectedIds: COMPANIES.map((c) => c.id) });
  const spdx = buildSpdxId(all18);
  assert.doesNotMatch(spdx, /-ALL$/i);
  assert.match(spdx, /^LicenseRef-MIT-minus-A-Al-Am-Ap/);
  assert.match(spdx, /^[A-Za-z0-9.-]+$/);
});

test('multi-base licenses (Apache-2.0 and BSD-3) generate pure and excluded variants', () => {
  const pureApache = generateLicense({ base: 'apache-2.0', selectedIds: [] });
  assert.match(pureApache, /SPDX-License-Identifier: Apache-2\.0/);

  const exclApache = normalizeConfig({ base: 'apache-2.0', selectedIds: ['anthropic', 'openai'] });
  assert.equal(buildSpdxId(exclApache), 'LicenseRef-Apache-2.0-minus-A-O');
  assert.match(generateLicense(exclApache).replace(/\s+/g, ' '), /royalty-free patent license/);

  const pureBsd = generateLicense({ base: 'bsd-3', selectedIds: [] });
  assert.match(pureBsd, /SPDX-License-Identifier: BSD-3-Clause/);

  const exclBsd = normalizeConfig({ base: 'bsd-3', selectedIds: ['oracle'] });
  assert.equal(buildSpdxId(exclBsd), 'LicenseRef-BSD-3-minus-Or');
  assert.match(generateLicense(exclBsd).replace(/\s+/g, ' '), /Neither the name of the copyright holder/);
});

test('Wall Street blocs GAFAM and MAG7 are recognized automatically', () => {
  const gafam = normalizeConfig({
    selectedIds: ['google', 'apple', 'meta', 'amazon', 'microsoft']
  });
  assert.equal(buildCompactCode(gafam).code, 'GAFAM');
  assert.equal(buildSpdxId(gafam), 'LicenseRef-MIT-minus-GAFAM');
  assert.match(generateLicense(gafam), /MIT minus GAFAM License \(Big Five Tech/);

  const mag7 = normalizeConfig({
    selectedIds: ['apple', 'amazon', 'google', 'meta', 'microsoft', 'nvidia', 'xai']
  });
  assert.equal(buildCompactCode(mag7).code, 'MAG7');
  assert.equal(buildSpdxId(mag7), 'LicenseRef-MIT-minus-MAG7');
});

test('updated 2026 corporate entities and valuation formatting work accurately', () => {
  const oaiXai = normalizeConfig({ selectedIds: ['openai', 'xai'] });
  const text = generateLicense(oaiXai).replace(/\s+/g, ' ');
  assert.equal(buildSpdxId(oaiXai), 'LicenseRef-MIT-minus-O-X');
  assert.match(text, /OpenAI Group PBC/);
  assert.match(text, /OpenAI OpCo, LLC/);
  assert.match(text, /SpaceX Super Intelligence LLC/);

  const val = sumValuationB(resolveExcluded(normalizeConfig({ selectedIds: ['google', 'microsoft'] })));
  assert.equal(formatValuationShort(val), '−$5.4T');
});

test('ai-only scope uses unambiguous noAI identifier and MIT no-AI badge', () => {
  const cfg = normalizeConfig({
    selectedIds: ['anthropic', 'google', 'microsoft', 'openai'],
    scope: 'ai-only'
  });
  assert.equal(buildSpdxId(cfg), 'LicenseRef-MIT-noAI-A-G-M-O');
  assert.match(generateLicense(cfg).replace(/\s+/g, ' '), /Standard non-AI software engineering/);
  assert.match(generateBadge(cfg).imgUrl, /MIT%20no--AI-AGMO-D91E36/);
});

test('Microsoft auto-enables GitHub Hosting Carve-Out unless explicitly disabled', () => {
  const autoCfg = normalizeConfig({ selectedIds: ['microsoft'] });
  assert.equal(autoCfg.githubCarveout, true);
  assert.match(generateLicense(autoCfg), /Platform Hosting Carve-Out/);

  const disabledCfg = normalizeConfig({ selectedIds: ['microsoft'], githubCarveout: false });
  assert.equal(disabledCfg.githubCarveout, false);
  assert.doesNotMatch(generateLicense(disabledCfg), /Platform Hosting Carve-Out/);
});

test('robots.txt respects split strategy for search/retrieval bots', () => {
  const trainingOnly = generateRobotsTxt({
    selectedIds: ['anthropic', 'openai'],
    blockSearchBots: false
  });
  assert.match(trainingOnly, /User-agent: ClaudeBot/);
  assert.match(trainingOnly, /User-agent: GPTBot/);
  assert.doesNotMatch(trainingOnly, /User-agent: OAI-SearchBot/);

  const blockAll = generateRobotsTxt({
    selectedIds: ['anthropic', 'openai'],
    blockSearchBots: true
  });
  assert.match(blockAll, /User-agent: OAI-SearchBot/);
  assert.match(blockAll, /User-agent: Claude-SearchBot/);
});

test('custom entities get collision-free 2-char element symbols, URL roundtrip, and SPDX compliance', () => {
  const raw = {
    selectedIds: ['oracle'],
    customEntities: [{ name: 'Adobe Inc.', bots: ['AdobeBot'] }],
    scope: 'ai-only',
    holder: 'Linus',
    year: '2026',
    blockSearchBots: true,
    includeTdm: false
  };
  const cfg = normalizeConfig(raw);
  assert.equal(buildSpdxId(cfg), 'LicenseRef-MIT-noAI-Ad-Or');
  assert.match(generateRobotsTxt(cfg), /User-agent: AdobeBot/);

  const url = buildShareUrl(cfg);
  const parsed = normalizeConfig(parseShareParams(new URL(url).search));
  assert.deepEqual(parsed.selectedIds, ['oracle']);
  assert.deepEqual(parsed.customEntities, [{ name: 'Adobe Inc.', bots: ['AdobeBot'] }]);

  const issueUrl = buildChoiceIssueUrl(cfg);
  assert.match(issueUrl, /labels=ban-choice/);
  const body = new URL(issueUrl).searchParams.get('body');
  const extracted = parseChoicePayload(body);
  assert.deepEqual(extracted.ban, ['oracle']);
  assert.equal(extracted.scope, 'ai-only');
  assert.equal(extracted.custom[0].name, 'Adobe Inc.');

  for (const preset of PRESETS) {
    const pCfg = normalizeConfig({ selectedIds: preset.ids });
    assert.match(buildSpdxId(pCfg), /^[A-Za-z0-9.-]+$/);
  }
});

test('stats aggregator deduplicates voters, computes ban-rate tags, and auto-promotes with 2-char symbol', () => {
  assert.equal(normalizeCustomKey('Adobe Inc.'), 'adobe');
  assert.equal(normalizeCustomKey('adobe systems'), 'adobe');

  const submissions = [
    {
      voterId: 'alice',
      createdAt: '2026-12-20T01:00:00Z',
      ban: ['oracle'],
      scope: 'full',
      custom: [{ name: 'Adobe Inc.', bots: ['AdobeBot'] }]
    },
    {
      voterId: 'alice',
      createdAt: '2026-12-20T02:00:00Z',
      ban: ['anthropic', 'google', 'microsoft', 'openai'],
      scope: 'full',
      custom: [{ name: 'Adobe Inc.', bots: ['AdobeBot'] }]
    },
    {
      voterId: 'bob',
      createdAt: '2026-12-20T02:05:00Z',
      ban: ['anthropic', 'openai'],
      scope: 'ai-only',
      custom: [
        { name: 'adobe', bots: ['AdobeScraper'] },
        { name: 'Salesforce', bots: [] }
      ]
    },
    {
      voterId: 'carol',
      createdAt: '2026-12-20T02:10:00Z',
      ban: ['anthropic', 'google', 'microsoft', 'openai'],
      scope: 'full',
      custom: [{ name: 'Adobe Systems', bots: [] }]
    }
  ];

  const { stats, communityEntities, newlyPromoted } = computeStatsAndPromotions({
    submissions,
    promotionThreshold: 3,
    now: '2026-12-20T03:00:00Z'
  });

  assert.equal(stats.totalVoters, 3);
  assert.equal(stats.totalSamples, 3);
  assert.equal(stats.entities.anthropic.count, 3);
  assert.equal(stats.entities.anthropic.percent, 100);
  assert.equal(stats.entities.oracle, undefined);
  assert.equal(stats.topCombos[0].code, 'AAdGMO');

  assert.equal(newlyPromoted.length, 1);
  assert.equal(newlyPromoted[0].id, 'adobe');
  assert.equal(newlyPromoted[0].code, 'Ad');
  assert.deepEqual(newlyPromoted[0].trainingBots, ['AdobeBot', 'AdobeScraper']);
  assert.equal(communityEntities.length, 1);

  assert.equal(stats.entities.adobe.count, 3);
  assert.equal(stats.entities.adobe.percent, 100);

  assert.equal(stats.trendingCustom.length, 1);
  assert.equal(stats.trendingCustom[0].name, 'Salesforce');
  assert.equal(stats.trendingCustom[0].count, 1);
  assert.equal(stats.trendingCustom[0].needed, 2);

  const withPromoted = normalizeConfig({ selectedIds: ['anthropic', 'adobe'] }, communityEntities);
  assert.equal(buildSpdxId(withPromoted, communityEntities), 'LicenseRef-MIT-minus-A-Ad');
  assert.match(generateLicense(withPromoted, communityEntities), /Adobe/);
});

test('decodeSpdxToIds parses Periodic Table SPDX headers with zero ambiguity', () => {
  assert.deepEqual(decodeSpdxToIds('SPDX-License-Identifier: LicenseRef-MIT-minus-A-G-M-O'), {
    scope: 'full',
    ban: ['anthropic', 'google', 'microsoft', 'openai']
  });
  assert.deepEqual(decodeSpdxToIds('SPDX-License-Identifier: LicenseRef-MIT-minus-Am'), {
    scope: 'full',
    ban: ['amazon']
  });
  assert.deepEqual(decodeSpdxToIds('SPDX-License-Identifier: LicenseRef-MIT-minus-A-M'), {
    scope: 'full',
    ban: ['anthropic', 'microsoft']
  });
  assert.deepEqual(decodeSpdxToIds('SPDX-License-Identifier: LicenseRef-MIT-noAI-GAFAM'), {
    scope: 'ai-only',
    ban: ['google', 'apple', 'meta', 'amazon', 'microsoft']
  });
});

test('CLI prints compact MIT minus AGMO license and robots.txt', () => {
  const out = execFileSync(
    process.execPath,
    ['bin/mit-minus.mjs', '--preset', 'agmo', '--holder', 'Test User'],
    { encoding: 'utf8' }
  );
  assert.match(out, /MIT minus AGMO License/);
  assert.match(out, /SPDX-License-Identifier: LicenseRef-MIT-minus-A-G-M-O/);
  assert.match(out, /Copyright \(c\) \d{4} Test User/);

  const robotsOut = execFileSync(
    process.execPath,
    ['bin/mit-minus.mjs', '--ban', 'anthropic', '--robots'],
    { encoding: 'utf8' }
  );
  assert.match(robotsOut, /User-agent: ClaudeBot/);
  assert.match(generateCliCommand(normalizeConfig({ selectedIds: ['anthropic'] })), /--ban anthropic/);
});
