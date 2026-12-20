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
  generateAgentGuard,
  generateBadge,
  generateCliCommand,
  generateLicense,
  generatePackageSnippets,
  generateRobotsTxt,
  normalizeConfig,
  parseShareParams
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
  assert.equal(buildEquation(cfg), 'MIT \\ ∅');
});

test('Claude + Google + Microsoft + OpenAI yields compact non-redundant CGMO naming', () => {
  const cfg = normalizeConfig({
    selectedIds: ['anthropic', 'google', 'microsoft', 'openai'],
    holder: 'Jane Doe',
    year: '2026'
  });
  assert.equal(buildCompactCode(cfg).code, 'CGMO');
  assert.equal(buildEquation(cfg), 'MIT \\ CGMO');
  assert.equal(buildSpdxId(cfg), 'LicenseRef-MIT-NO-CGMO');

  const text = generateLicense(cfg);
  const flat = text.replace(/\s+/g, ' ');
  assert.match(text, /^MIT \\ CGMO License \(MIT minus Anthropic, Google, Microsoft, OpenAI\)/);
  assert.match(text, /SPDX-License-Identifier: LicenseRef-MIT-NO-CGMO/);
  assert.match(flat, /project-specific funding, compute credits/);
  assert.match(flat, /17 U\.S\.C\. § 107\(4\)/);
  assert.match(flat, /Article 30-4 of the Japanese Copyright Act/);
  assert.match(flat, /Singapore Copyright Act 2021/);
  assert.match(flat, /17 U\.S\.C\. § 1202/);
  assert.match(flat, /No Pass-Through; Independent Users/);
  assert.match(flat, /Platform Hosting Carve-Out/);
  assert.match(flat, /Prior Notices, Termination & Severability/);

  const strict = generateLicense({ ...cfg, strictTools: true }).replace(/\s+/g, ' ');
  assert.match(strict, /regardless of on whose behalf it operates/);
  assert.match(strict, /through any model, coding agent, API, or service operated by an Excluded Party/);

  const snippets = generatePackageSnippets(cfg);
  assert.match(snippets, /"license": "SEE LICENSE IN LICENSE"/);
  assert.match(snippets, /license-file = "LICENSE"/);
  assert.match(snippets, /license = "LicenseRef-MIT-NO-CGMO"/);
  assert.match(snippets, /"tdm-reservation": 1/);
  assert.match(snippets, /X-Robots-Tag: noai, noimageai/);
  assert.match(snippets, /Notice to AI Coding Agents/);
  assert.match(generateAgentGuard({ ...cfg, strictTools: true }), /Strict Tool Ban/);

  const badge = generateBadge(cfg);
  assert.match(badge.imgUrl, /MIT%20minus-CGMO-CE2424/);
});

test('famous blocs GAFAM and MAG7 are recognized automatically', () => {
  const gafam = normalizeConfig({
    selectedIds: ['google', 'apple', 'meta', 'amazon', 'microsoft']
  });
  assert.equal(buildCompactCode(gafam).code, 'GAFAM');
  assert.equal(buildSpdxId(gafam), 'LicenseRef-MIT-NO-GAFAM');
  assert.match(generateLicense(gafam), /MIT \\ GAFAM License \(MIT minus Big Five Tech/);

  const mag7 = normalizeConfig({
    selectedIds: ['apple', 'amazon', 'google', 'meta', 'microsoft', 'nvidia', 'xai']
  });
  assert.equal(buildCompactCode(mag7).code, 'MAG7');
  assert.equal(buildSpdxId(mag7), 'LicenseRef-MIT-NO-MAG7');
});

test('single entity exclusion uses compact C and updated 2026 entities', () => {
  const cfg = normalizeConfig({ selectedIds: ['anthropic'] });
  assert.equal(buildSpdxId(cfg), 'LicenseRef-MIT-NO-C');
  assert.equal(buildEquation(cfg), 'MIT \\ C');

  const oaiXai = normalizeConfig({ selectedIds: ['openai', 'xai'] });
  const text = generateLicense(oaiXai).replace(/\s+/g, ' ');
  assert.equal(buildSpdxId(oaiXai), 'LicenseRef-MIT-NO-OX');
  assert.match(text, /OpenAI Group PBC/);
  assert.match(text, /SpaceX Super Intelligence LLC/);
});

test('ai-only scope uses unambiguous NOAI identifier and MIT no-AI badge', () => {
  const cfg = normalizeConfig({
    selectedIds: ['anthropic', 'google', 'microsoft', 'openai'],
    scope: 'ai-only'
  });
  assert.equal(buildSpdxId(cfg), 'LicenseRef-MIT-NOAI-CGMO');
  assert.match(generateLicense(cfg).replace(/\s+/g, ' '), /Standard non-AI software engineering/);
  assert.match(generateBadge(cfg).imgUrl, /MIT%20no--AI-CGMO-CE2424/);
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

test('custom entities, URL roundtrip, choice issue URL, and SPDX compliance', () => {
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
  assert.equal(buildSpdxId(cfg), 'LicenseRef-MIT-NOAI-R-ADOB');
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
  const allCfg = normalizeConfig({ selectedIds: COMPANIES.map((c) => c.id) });
  assert.equal(buildSpdxId(allCfg), 'LicenseRef-MIT-NO-ALL');
});

test('stats aggregator deduplicates voters, computes ban-rate tags, and auto-promotes at threshold', () => {
  assert.equal(normalizeCustomKey('Adobe Inc.'), 'adobe');
  assert.equal(normalizeCustomKey('adobe systems'), 'adobe');

  const submissions = [
    // alice votes twice -> only latest submission counts!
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

  // Deduplicated to 3 unique voters (not 4)
  assert.equal(stats.totalVoters, 3);
  assert.equal(stats.totalSamples, 3);
  assert.equal(stats.entities.anthropic.count, 3);
  assert.equal(stats.entities.anthropic.percent, 100);
  assert.equal(stats.entities.oracle, undefined); // replaced by alice's newer vote!
  assert.equal(stats.topCombos[0].code, 'CGMO·AD');

  // Adobe hit 3/3 unique voters -> AUTO-PROMOTED into communityEntities!
  assert.equal(newlyPromoted.length, 1);
  assert.equal(newlyPromoted[0].id, 'adobe');
  assert.equal(newlyPromoted[0].code, 'AD');
  assert.deepEqual(newlyPromoted[0].trainingBots, ['AdobeBot', 'AdobeScraper']);
  assert.equal(communityEntities.length, 1);

  // Promoted entity also gets credited in stats immediately
  assert.equal(stats.entities.adobe.count, 3);
  assert.equal(stats.entities.adobe.percent, 100);

  // Salesforce has 1/3 votes -> stays in trendingCustom waiting for 2 more!
  assert.equal(stats.trendingCustom.length, 1);
  assert.equal(stats.trendingCustom[0].name, 'Salesforce');
  assert.equal(stats.trendingCustom[0].count, 1);
  assert.equal(stats.trendingCustom[0].needed, 2);

  // Promoted entity works directly inside generateLicense!
  const withPromoted = normalizeConfig({ selectedIds: ['anthropic', 'adobe'] }, communityEntities);
  assert.equal(buildSpdxId(withPromoted, communityEntities), 'LicenseRef-MIT-NO-C-AD');
  assert.match(generateLicense(withPromoted, communityEntities), /Adobe/);
});

test('decodeSpdxToIds parses GitHub repo adoption SPDX headers accurately', () => {
  assert.deepEqual(decodeSpdxToIds('SPDX-License-Identifier: LicenseRef-MIT-NO-CGMO'), {
    scope: 'full',
    ban: ['anthropic', 'google', 'microsoft', 'openai']
  });
  assert.deepEqual(decodeSpdxToIds('SPDX-License-Identifier: LicenseRef-MIT-NOAI-GAFAM'), {
    scope: 'ai-only',
    ban: ['google', 'apple', 'meta', 'amazon', 'microsoft']
  });
});

test('CLI prints compact MIT \\ CGMO license and robots.txt', () => {
  const out = execFileSync(
    process.execPath,
    ['bin/mit-minus.mjs', '--preset', 'cgmo', '--holder', 'Test User'],
    { encoding: 'utf8' }
  );
  assert.match(out, /MIT \\ CGMO License/);
  assert.match(out, /SPDX-License-Identifier: LicenseRef-MIT-NO-CGMO/);
  assert.match(out, /Copyright \(c\) \d{4} Test User/);

  const robotsOut = execFileSync(
    process.execPath,
    ['bin/mit-minus.mjs', '--ban', 'anthropic', '--robots'],
    { encoding: 'utf8' }
  );
  assert.match(robotsOut, /User-agent: ClaudeBot/);
  assert.match(generateCliCommand(normalizeConfig({ selectedIds: ['anthropic'] })), /--ban anthropic/);
});
