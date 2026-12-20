import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { COMPANIES, PRESETS } from '../src/companies.js';
import {
  buildEquation,
  buildShareUrl,
  buildSpdxId,
  generateBadge,
  generateCliCommand,
  generateLicense,
  generateRobotsTxt,
  normalizeConfig,
  parseShareParams
} from '../src/generator.js';

test('empty selection outputs pure OSI MIT license', () => {
  const cfg = normalizeConfig({ selectedIds: [], holder: 'Ada Lovelace', year: '2026' });
  const text = generateLicense(cfg);
  assert.match(text, /^MIT License\nSPDX-License-Identifier: MIT/);
  assert.match(text, /Copyright \(c\) 2026 Ada Lovelace/);
  assert.doesNotMatch(text, /Excluded Party/);
  assert.equal(buildSpdxId(cfg), 'MIT');
  assert.equal(buildEquation(cfg), 'MIT − ∅');
});

test('single entity exclusion matches MITNC-style structure', () => {
  const cfg = normalizeConfig({
    selectedIds: ['anthropic'],
    holder: 'Jane Doe',
    year: '2026'
  });
  const text = generateLicense(cfg);
  assert.match(text, /SPDX-License-Identifier: LicenseRef-MIT-MINUS-1\.0-ANTHR/);
  assert.match(text, /Anthropic, PBC/);
  assert.match(text, /Article 4\(3\) of EU Directive 2019\/790/);
  assert.match(text, /ClaudeBot/);
  assert.equal(buildEquation(cfg), 'MIT − [Anthropic]');
});

test('OpenAI and xAI include updated 2025-2026 legal entities', () => {
  const cfg = normalizeConfig({ selectedIds: ['openai', 'xai'] });
  const text = generateLicense(cfg);
  assert.match(text, /OpenAI Group PBC/);
  assert.match(text, /OpenAI Foundation/);
  assert.match(text, /SpaceX Super Intelligence LLC/);
});

test('Microsoft automatically enables GitHub Hosting Carve-Out unless explicitly disabled', () => {
  const autoCfg = normalizeConfig({ selectedIds: ['microsoft'] });
  assert.equal(autoCfg.githubCarveout, true);
  assert.match(generateLicense(autoCfg), /PLATFORM HOSTING CARVE-OUT/);

  const disabledCfg = normalizeConfig({ selectedIds: ['microsoft'], githubCarveout: false });
  assert.equal(disabledCfg.githubCarveout, false);
  assert.doesNotMatch(generateLicense(disabledCfg), /PLATFORM HOSTING CARVE-OUT/);
});

test('ai-only scope allows standard non-AI software engineering', () => {
  const cfg = normalizeConfig({
    selectedIds: ['anthropic', 'openai'],
    scope: 'ai-only'
  });
  const text = generateLicense(cfg);
  assert.match(text, /LicenseRef-MIT-MINUS-1\.0-NOAI-ANTHR-OAI/);
  assert.match(text, /Standard non-AI software engineering/);
});

test('robots.txt respects split strategy for search/retrieval bots', () => {
  const trainingOnly = generateRobotsTxt({
    selectedIds: ['anthropic', 'openai'],
    blockSearchBots: false
  });
  assert.match(trainingOnly, /User-agent: ClaudeBot/);
  assert.match(trainingOnly, /User-agent: GPTBot/);
  assert.doesNotMatch(trainingOnly, /User-agent: OAI-SearchBot/);
  assert.match(trainingOnly, /Not blocked:.*OAI-SearchBot/);

  const blockAll = generateRobotsTxt({
    selectedIds: ['anthropic', 'openai'],
    blockSearchBots: true
  });
  assert.match(blockAll, /User-agent: OAI-SearchBot/);
  assert.match(blockAll, /User-agent: Claude-SearchBot/);
});

test('custom entities and bots flow into LICENSE, robots.txt, and share URL', () => {
  const raw = {
    selectedIds: ['oracle'],
    customEntities: [{ name: 'Evil Megacorp Inc.', bots: ['EvilBot'] }],
    scope: 'ai-only',
    holder: 'Linus',
    year: '2026',
    blockSearchBots: true,
    includeTdm: false
  };
  const cfg = normalizeConfig(raw);
  const license = generateLicense(cfg);
  const robots = generateRobotsTxt(cfg);
  assert.match(license, /Oracle Corporation and Evil Megacorp Inc\./);
  assert.doesNotMatch(license, /Directive 2019\/790/);
  assert.match(robots, /User-agent: EvilBot/);

  const url = buildShareUrl(cfg);
  const parsed = normalizeConfig(parseShareParams(new URL(url).search));
  assert.deepEqual(parsed.selectedIds, ['oracle']);
  assert.deepEqual(parsed.customEntities, [{ name: 'Evil Megacorp Inc.', bots: ['EvilBot'] }]);
  assert.equal(parsed.scope, 'ai-only');
  assert.equal(parsed.includeTdm, false);
  assert.equal(parsed.blockSearchBots, true);
  assert.equal(parsed.holder, 'Linus');
});

test('all SPDX identifiers match strict SPDX LicenseRef character set', () => {
  for (const preset of PRESETS) {
    const cfg = normalizeConfig({ selectedIds: preset.ids });
    const spdx = buildSpdxId(cfg);
    assert.match(spdx, /^[A-Za-z0-9.-]+$/);
  }
  const allCfg = normalizeConfig({ selectedIds: COMPANIES.map((c) => c.id) });
  assert.equal(buildSpdxId(allCfg), 'LicenseRef-MIT-MINUS-1.0-ALL');
});

test('badge and CLI command generation work cleanly', () => {
  const cfg = normalizeConfig({ selectedIds: ['anthropic', 'openai'], holder: 'Dev' });
  const badge = generateBadge(cfg);
  assert.match(badge.markdown, /img\.shields\.io\/badge/);
  assert.match(badge.markdown, /ban=anthropic%2Copenai/);

  const cli = generateCliCommand(cfg);
  assert.match(cli, /--ban anthropic,openai/);
  assert.match(cli, /--holder "Dev"/);
});

test('CLI prints valid license and robots.txt', () => {
  const out = execFileSync(
    process.execPath,
    ['bin/mit-minus.mjs', '--ban', 'anthropic,oracle', '--holder', 'Test User'],
    { encoding: 'utf8' }
  );
  assert.match(out, /MIT− License \(MIT-MINUS-1\.0\)/);
  assert.match(out, /Anthropic, PBC and Oracle Corporation/);
  assert.match(out, /Copyright \(c\) \d{4} Test User/);

  const robotsOut = execFileSync(
    process.execPath,
    ['bin/mit-minus.mjs', '--ban', 'anthropic', '--robots'],
    { encoding: 'utf8' }
  );
  assert.match(robotsOut, /User-agent: ClaudeBot/);
});
