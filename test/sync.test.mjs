import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  classifyFeedSpec,
  generateInitCliCommand,
  generateRepoConfigJson,
  generateSyncWorkflow,
  OFFICIAL_FEEDS,
  resolveSyncPlan,
  validateFeedPayload
} from '../src/sync.js';

test('all bundled feeds in feeds/ pass strict schema validation', () => {
  const index = JSON.parse(fs.readFileSync('feeds/index.json', 'utf8'));
  assert.equal(index.feeds.length, OFFICIAL_FEEDS.length);
  for (const item of index.feeds) {
    const raw = JSON.parse(fs.readFileSync(path.join('feeds', item.file), 'utf8'));
    const valid = validateFeedPayload(raw, item.id);
    assert.equal(valid.id, item.id);
    assert.ok(valid.entities.length > 0, `${item.id} must contain entities`);
  }
});

test('classifyFeedSpec allows official slugs, https URLs, and safe relative JSON while rejecting http:// and path traversal', () => {
  assert.equal(classifyFeedSpec('frontier-ai').kind, 'official');
  assert.equal(classifyFeedSpec('https://example.com/feed.json').kind, 'https');
  assert.equal(classifyFeedSpec('./my-feed.json').kind, 'local');
  assert.throws(() => classifyFeedSpec('http://evil.example/feed.json'), /Insecure feed URL/);
  assert.throws(() => classifyFeedSpec('../outside.json'), /Unsafe local feed path/);
  assert.throws(() => classifyFeedSpec('/etc/passwd.json'), /Unsafe local feed path/);
  assert.throws(() => classifyFeedSpec('nonexistent-feed'), /Unknown feed/);
});

test('resolveSyncPlan merges feeds + local excludes, enforces personal allowlist veto, and builds Dependabot-style PR diff', () => {
  const frontierFeed = JSON.parse(fs.readFileSync('feeds/frontier-ai.json', 'utf8'));
  const loadedFeeds = new Map([['frontier-ai', frontierFeed]]);

  const prevLicense = [
    'MIT minus A License (Anthropic)',
    'SPDX-License-Identifier: LicenseRef-MIT-minus-A',
    'Subtracted Entities: A=Anthropic',
    'Scope: Full Entity Exclusion (Concise)'
  ].join('\n');

  const plan = resolveSyncPlan(
    {
      base: 'mit',
      holder: 'Ada Lovelace',
      year: '2026',
      subscribe: ['frontier-ai'],
      exclude: ['deepseek'],
      allow: ['microsoft'], // Personal whitelist veto MUST protect Microsoft even though frontier-ai lists it!
      rules: { google: { mode: 'ai-only' } },
      files: ['LICENSE', 'AGENTS.md', '.well-known/tdmrep.json']
    },
    loadedFeeds,
    [],
    { LICENSE: prevLicense }
  );

  assert.equal(plan.hasChanges, true);
  assert.deepEqual(plan.vetoed, ['microsoft']);
  assert.equal(plan.resolvedConfig.selectedIds.includes('microsoft'), false);
  assert.equal(plan.resolvedConfig.selectedIds.includes('openai'), true);
  assert.equal(plan.resolvedConfig.selectedIds.includes('deepseek'), true);
  assert.equal(plan.equation, 'MIT minus ADGO');
  assert.equal(plan.spdx, 'LicenseRef-MIT-minus-A-D-G-O');
  assert.deepEqual(plan.changedFiles, ['LICENSE', 'AGENTS.md', '.well-known/tdmrep.json']);

  assert.match(plan.prTitle, /chore\(license\): sync to MIT minus ADGO/);
  assert.match(plan.prBody, /OpenAI/);
  assert.match(plan.prBody, /Personal `allow` whitelist respected.*`microsoft`/);
  assert.match(plan.prBody, /\*\*Scope\*\*/);
  assert.match(
    plan.generatedFiles.LICENSE.replace(/\s+/g, ' '),
    /Google \[G\] \(Alphabet Inc\., Google LLC, YouTube, LLC, Google DeepMind, and their Affiliates\): AI Training/
  );

  // Re-running with freshly written files reports zero changes (100% idempotent!)
  const secondRun = resolveSyncPlan(
    {
      base: 'mit',
      holder: 'Ada Lovelace',
      year: '2026',
      subscribe: ['frontier-ai'],
      exclude: ['deepseek'],
      allow: ['microsoft'],
      rules: { google: { mode: 'ai-only' } },
      files: ['LICENSE', 'AGENTS.md', '.well-known/tdmrep.json']
    },
    loadedFeeds,
    [],
    plan.generatedFiles
  );
  assert.equal(secondRun.hasChanges, false);
  assert.deepEqual(secondRun.changedFiles, []);
});

test('workflow and repo config generators emit clean PR-by-default YAML and valid mit-minus.json', () => {
  const jsonText = generateRepoConfigJson(
    {
      base: 'apache-2.0',
      noAiGlobal: true,
      selectedIds: ['anthropic', 'openai', 'google', 'microsoft', 'oracle'],
      entityRules: {
        oracle: {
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
          customText: 'No OCI commercial use'
        }
      },
      holder: 'Jane'
    },
    { subscribe: ['frontier-ai'], allow: ['deepseek'] }
  );
  const parsed = JSON.parse(jsonText);
  assert.equal(parsed.base, 'apache-2.0');
  assert.equal(parsed.noAiGlobal, true);
  assert.deepEqual(parsed.subscribe, ['frontier-ai']);
  assert.deepEqual(parsed.exclude, ['oracle']); // Already-covered frontier-ai entities deduplicated!
  assert.deepEqual(parsed.allow, ['deepseek']);
  assert.equal(parsed.rules.oracle.flags.noEndpoints, true);
  assert.equal(parsed.rules.oracle.flags.allowAcademic, true);
  assert.equal(parsed.rules.oracle.customText, 'No OCI commercial use');

  const prWf = generateSyncWorkflow({ mode: 'pr', schedule: 'weekly' });
  assert.match(prWf, /pull-requests: write/);
  assert.match(prWf, /gh pr create/);
  assert.match(prWf, /git add -- "\$f"/);
  assert.doesNotMatch(prWf, /git add -A/);
  assert.match(prWf, /0 9 \* \* 1/);

  const directWf = generateSyncWorkflow({ mode: 'direct', schedule: 'daily' });
  assert.match(directWf, /0 9 \* \* \*/);
  assert.match(directWf, /git add -- "\$f"/);
  assert.doesNotMatch(directWf, /git add -A/);
  assert.doesNotMatch(directWf, /gh pr create/);

  const initCmd = generateInitCliCommand(
    { base: 'mit', selectedIds: ['anthropic', 'openai', 'google', 'microsoft'], holder: 'Jane' },
    { subscribe: ['frontier-ai'], mode: 'pr', schedule: 'weekly' }
  );
  assert.match(initCmd, /npx github:CTanNH\/mit-minus init --subscribe frontier-ai/);
  assert.match(initCmd, /--workflow/);
});

test('CLI init, sync, --check, --pr-meta, and feeds subcommands work end-to-end in a fresh temp repo', () => {
  const feedsOut = execFileSync(process.execPath, ['bin/mit-minus.mjs', 'feeds'], {
    encoding: 'utf8'
  });
  assert.match(feedsOut, /frontier-ai/);
  assert.match(feedsOut, /community-top-5/);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mit-minus-sync-'));
  try {
    // 1. Scaffold mit-minus.json + workflow via `init`
    execFileSync(
      process.execPath,
      [
        'bin/mit-minus.mjs',
        'init',
        '--subscribe',
        'frontier-ai',
        '--allow',
        'microsoft',
        '--holder',
        'Temp Dev',
        '--workflow',
        '--out',
        tmpDir
      ],
      { encoding: 'utf8' }
    );
    assert.ok(fs.existsSync(path.join(tmpDir, 'mit-minus.json')));
    assert.ok(fs.existsSync(path.join(tmpDir, '.github/workflows/mit-minus-sync.yml')));

    // 2. Dry-run `--check` exits with status 2 because LICENSE has not been written yet
    let checkCode = 0;
    try {
      execFileSync(
        process.execPath,
        ['bin/mit-minus.mjs', 'sync', '--local-feeds', '--check', '--out', tmpDir],
        { encoding: 'utf8' }
      );
    } catch (err) {
      checkCode = err.status;
    }
    assert.equal(checkCode, 2);

    // 3. Apply sync with `--write --pr-meta`
    execFileSync(
      process.execPath,
      [
        'bin/mit-minus.mjs',
        'sync',
        '--local-feeds',
        '--write',
        '--pr-meta',
        '.mit-minus-pr.json',
        '--out',
        tmpDir
      ],
      { encoding: 'utf8' }
    );
    const lic = fs.readFileSync(path.join(tmpDir, 'LICENSE'), 'utf8');
    assert.match(lic, /MIT minus AGO License/);
    assert.doesNotMatch(lic, /Microsoft Corporation/); // Vetoed by --allow microsoft!

    const prMeta = JSON.parse(fs.readFileSync(path.join(tmpDir, '.mit-minus-pr.json'), 'utf8'));
    assert.equal(prMeta.changed, true);
    assert.equal(prMeta.spdx, 'LicenseRef-MIT-minus-A-G-O');
    assert.deepEqual(prMeta.vetoed, ['microsoft']);

    // 4. Subsequent `--check` exits cleanly with status 0 (up to date!)
    const upToDate = execFileSync(
      process.execPath,
      ['bin/mit-minus.mjs', 'sync', '--local-feeds', '--check', '--out', tmpDir],
      { encoding: 'utf8' }
    );
    assert.match(upToDate, /Up to date/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
