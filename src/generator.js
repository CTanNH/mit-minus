/**
 * MIT-MINUS Generator Core
 * Zero-dependency ES module shared between browser UI, CLI, and test suite.
 */

import { COMPANIES, COMPANY_MAP } from './companies.js';

export const DEFAULT_SITE_URL = 'https://ctannh.github.io/mit-minus/';
export const REPO_URL = 'https://github.com/CTanNH/mit-minus';
export const VERSION = '1.0';

/**
 * Normalize raw config into a deterministic, validated options object.
 */
export function normalizeConfig(raw = {}) {
  const year = String(raw.year || new Date().getFullYear()).trim() || '2026';
  const holder = String(raw.holder || '<COPYRIGHT HOLDER>').trim() || '<COPYRIGHT HOLDER>';
  const scope = raw.scope === 'ai-only' ? 'ai-only' : 'full';
  const includeTdm = raw.includeTdm !== false;
  const blockSearchBots = Boolean(raw.blockSearchBots);
  const siteUrl = raw.siteUrl || DEFAULT_SITE_URL;

  const selectedIds = [];
  const seen = new Set();
  for (const id of raw.selectedIds || []) {
    const clean = String(id).trim().toLowerCase();
    if (COMPANY_MAP.has(clean) && !seen.has(clean)) {
      seen.add(clean);
      selectedIds.push(clean);
    }
  }

  const customEntities = [];
  const seenCustom = new Set();
  for (const item of raw.customEntities || []) {
    const entry =
      typeof item === 'string'
        ? { name: item, bots: [] }
        : { name: item?.name || '', bots: Array.isArray(item?.bots) ? item.bots : [] };
    const cleanName = entry.name.trim();
    if (!cleanName) continue;
    const key = cleanName.toLowerCase();
    if (seenCustom.has(key)) continue;
    seenCustom.add(key);
    customEntities.push({
      name: cleanName,
      bots: entry.bots.map((b) => String(b).trim()).filter(Boolean)
    });
  }

  const hasMicrosoft = selectedIds.includes('microsoft');
  const githubCarveout =
    raw.githubCarveout === undefined ? hasMicrosoft : Boolean(raw.githubCarveout);

  return {
    year,
    holder,
    scope,
    includeTdm,
    githubCarveout,
    blockSearchBots,
    selectedIds,
    customEntities,
    siteUrl
  };
}

/**
 * Resolve all excluded entries (built-in companies + custom entities).
 */
export function resolveExcluded(config) {
  const builtin = config.selectedIds
    .map((id) => COMPANY_MAP.get(id))
    .filter(Boolean);

  const custom = config.customEntities.map((entry, idx) => ({
    id: `custom-${idx + 1}`,
    name: entry.name,
    shortCode: slugifyShort(entry.name),
    category: 'custom',
    legalEntities: [entry.name],
    products: [],
    trainingBots: entry.bots,
    searchBots: [],
    isCustom: true
  }));

  return [...builtin, ...custom];
}

function slugifyShort(name) {
  const clean = name
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '')
    .slice(0, 6);
  return clean || 'CUSTOM';
}

/**
 * Build a compliant custom SPDX LicenseRef identifier.
 */
export function buildSpdxId(config) {
  const excluded = resolveExcluded(config);
  if (excluded.length === 0) {
    return 'MIT';
  }
  const scopeTag = config.scope === 'ai-only' ? '-NOAI' : '';
  if (excluded.length === COMPANIES.length && config.customEntities.length === 0) {
    return `LicenseRef-MIT-MINUS-${VERSION}${scopeTag}-ALL`;
  }
  if (excluded.length <= 4) {
    const codes = excluded.map((e) => e.shortCode).join('-');
    return `LicenseRef-MIT-MINUS-${VERSION}${scopeTag}-${codes}`;
  }
  return `LicenseRef-MIT-MINUS-${VERSION}${scopeTag}-${excluded.length}X`;
}

/**
 * Build the iconic human-readable equation, e.g. "MIT − [Anthropic, OpenAI]".
 */
export function buildEquation(config) {
  const excluded = resolveExcluded(config);
  if (excluded.length === 0) {
    return 'MIT − ∅';
  }
  if (excluded.length === COMPANIES.length && config.customEntities.length === 0) {
    return 'MIT − [ALL LISTED ENTITIES]';
  }
  const names = excluded.map((e) => e.name);
  if (names.length <= 4) {
    return `MIT − [${names.join(', ')}]`;
  }
  return `MIT − [${names.slice(0, 3).join(', ')}, +${names.length - 3} more]`;
}

/**
 * Build a shareable URL capturing all checkbox & clause selections.
 */
export function buildShareUrl(config) {
  const params = new URLSearchParams();
  if (config.selectedIds.length > 0) {
    params.set('ban', config.selectedIds.join(','));
  }
  if (config.customEntities.length > 0) {
    const encoded = config.customEntities
      .map((c) => (c.bots.length ? `${c.name}|${c.bots.join(';')}` : c.name))
      .join(',');
    params.set('custom', encoded);
  }
  if (config.scope !== 'full') {
    params.set('scope', config.scope);
  }
  if (!config.includeTdm) {
    params.set('tdm', '0');
  }
  if (config.blockSearchBots) {
    params.set('search', '1');
  }
  if (config.selectedIds.includes('microsoft') && !config.githubCarveout) {
    params.set('gh', '0');
  } else if (!config.selectedIds.includes('microsoft') && config.githubCarveout) {
    params.set('gh', '1');
  }
  if (config.holder && config.holder !== '<COPYRIGHT HOLDER>') {
    params.set('holder', config.holder);
  }
  if (config.year && config.year !== String(new Date().getFullYear())) {
    params.set('year', config.year);
  }

  const base = config.siteUrl.replace(/\?.*$/, '');
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

/**
 * Parse a query string back into raw config options.
 */
export function parseShareParams(search) {
  const params = new URLSearchParams(search || '');
  const raw = {};

  if (params.has('ban')) {
    raw.selectedIds = params
      .get('ban')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (params.has('custom')) {
    raw.customEntities = params
      .get('custom')
      .split(',')
      .map((chunk) => {
        const [name, botsRaw] = chunk.split('|');
        return {
          name: (name || '').trim(),
          bots: botsRaw
            ? botsRaw
                .split(';')
                .map((b) => b.trim())
                .filter(Boolean)
            : []
        };
      })
      .filter((c) => c.name);
  }
  if (params.has('scope')) {
    raw.scope = params.get('scope') === 'ai-only' ? 'ai-only' : 'full';
  }
  if (params.has('tdm')) {
    raw.includeTdm = params.get('tdm') !== '0';
  }
  if (params.has('search')) {
    raw.blockSearchBots = params.get('search') === '1';
  }
  if (params.has('gh')) {
    raw.githubCarveout = params.get('gh') === '1';
  }
  if (params.has('holder')) {
    raw.holder = params.get('holder');
  }
  if (params.has('year')) {
    raw.year = params.get('year');
  }
  return raw;
}

/**
 * Generate the full LICENSE file text.
 */
export function generateLicense(rawConfig) {
  const config = normalizeConfig(rawConfig);
  const excluded = resolveExcluded(config);

  // Zero entities selected -> standard OSI MIT License
  if (excluded.length === 0) {
    return [
      'MIT License',
      'SPDX-License-Identifier: MIT',
      '',
      `Copyright (c) ${config.year} ${config.holder}`,
      '',
      'Permission is hereby granted, free of charge, to any person obtaining a copy',
      'of this software and associated documentation files (the "Software"), to deal',
      'in the Software without restriction, including without limitation the rights',
      'to use, copy, modify, merge, publish, distribute, sublicense, and/or sell',
      'copies of the Software, and to permit persons to whom the Software is',
      'furnished to do so, subject to the following conditions:',
      '',
      'The above copyright notice and this permission notice shall be included in all',
      'copies or substantial portions of the Software.',
      '',
      'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR',
      'IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,',
      'FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE',
      'AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER',
      'LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,',
      'OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE',
      'SOFTWARE.'
    ].join('\n');
  }

  const spdx = buildSpdxId(config);
  const entityDisplayList = excluded.map((e) => e.name).join(', ');
  const legalList = excluded.flatMap((e) => e.legalEntities);
  const formattedLegalEntities = formatList(legalList);

  const allBots = [];
  const allProducts = [];
  for (const e of excluded) {
    for (const p of e.products || []) allProducts.push(p);
    for (const b of e.trainingBots || []) allBots.push(b);
    if (config.blockSearchBots) {
      for (const b of e.searchBots || []) allBots.push(b);
    }
  }
  const uniqueSystemRefs = [...new Set([...allProducts, ...allBots])];
  const systemRefClause =
    uniqueSystemRefs.length > 0
      ? ` (including specifically ${uniqueSystemRefs.join(', ')}, as well as any internal or successor model, crawler, or automated system)`
      : '';

  const tdmClause = config.includeTdm
    ? ' This reservation includes an express machine-readable and contractual opt-out from text and data mining under Article 4(3) of EU Directive 2019/790 (DSM Directive) and any equivalent statutory exception worldwide.'
    : '';

  const scopeLabel =
    config.scope === 'ai-only'
      ? 'AI Training, Evaluation & Scraping Exclusion'
      : 'Full Entity Exclusion';

  const grantParagraph =
    config.scope === 'ai-only'
      ? `Permission is hereby granted, free of charge, to any person or entity obtaining a copy of this software, source code, research, prose, documentation, benchmarks, datasets, weights, configurations, and associated files (the "Work"), to deal in the Work without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Work, and to permit persons to whom the Work is furnished to do so, EXCEPT that no license or permission is granted to any Excluded Party to engage in any Excluded Use defined in Section 2, subject to the following conditions:`
      : `Permission is hereby granted, free of charge, to any person or entity — EXCEPT any Excluded Party defined in Section 2 — obtaining a copy of this software, source code, research, prose, documentation, benchmarks, datasets, weights, configurations, and associated files (the "Work"), to deal in the Work without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Work, and to permit persons to whom the Work is furnished to do so, subject to the following conditions:`;

  const flowDownVoidSentence =
    config.scope === 'ai-only'
      ? 'Any purported license or sublicense authorizing an Excluded Party to perform an Excluded Use is void.'
      : 'Any purported license or sublicense to an Excluded Party is void.';

  const section2Intro =
    config.scope === 'ai-only'
      ? `2. AI TRAINING & SCRAPING EXCLUSION AND RESERVATION OF RIGHTS. This Section 2 is a limitation on the scope of the license grant and an express reservation of rights against Excluded Parties with respect to all Excluded Uses.${tdmClause} No license, permission, or right of any kind under copyright, patent, database right, or otherwise is granted to any Excluded Party for any Excluded Use.`
      : `2. EXCLUDED PARTY RESTRICTION AND RESERVATION OF RIGHTS. This Section 2 is a limitation on the scope of the license grant and an express reservation of all rights against Excluded Parties.${tdmClause} No license, permission, or right of any kind under copyright, patent, database right, or otherwise is granted to any Excluded Party.`;

  const excludedUsesSentence =
    config.scope === 'ai-only'
      ? `(b) "Excluded Uses" means accessing, crawling, scraping, indexing, caching, storing, retaining, copying, training on, pretraining on, post-training on, fine-tuning on, reinforcement learning from, distilling from, evaluating on, benchmarking on, retrieval-augmenting from, or generating synthetic datasets from the Work in connection with any machine learning, artificial intelligence, foundation model, or automated code-generation system, for any purpose whatsoever (including safety, alignment, capabilities research, evaluation, or commercial product development). Standard non-AI software engineering, compilation, execution, and human inspection outside of the foregoing uses remain permitted.`
      : `(b) "Excluded Uses" include, without limitation, accessing, copying, using, modifying, distributing, crawling, scraping, indexing, caching, storing, retaining, training on, pretraining on, post-training on, fine-tuning on, distilling from, evaluating on, benchmarking on, or generating synthetic data from the Work, for any purpose whatsoever (including research, safety, alignment, evaluation, internal tooling, or product development).`;

  const lines = [
    `MIT− License (MIT-MINUS-${VERSION})`,
    `SPDX-License-Identifier: ${spdx}`,
    `Excluded Entities: ${entityDisplayList}`,
    `Exclusion Scope: ${scopeLabel}`,
    `Status: Source-Available / Custom Conditional License (NOT OSI Open Source)`,
    `Generator: ${DEFAULT_SITE_URL}`,
    '',
    `Copyright (c) ${config.year} ${config.holder}`,
    '',
    grantParagraph,
    '',
    '1. NOTICE AND FLOW-DOWN. The above copyright notice, this permission notice, and Section 2 (EXCLUSION AND RESERVATION OF RIGHTS) shall be included in all copies or substantial portions of the Work. Any redistribution, sublicense, or derivative work (including trained weights, adapters, datasets, or benchmarks derived from the Work) must remain subject to Section 2. ' +
      flowDownVoidSentence,
    '',
    section2Intro,
    '',
    '(a) "Excluded Party" means:',
    `(i) ${formattedLegalEntities}, their respective successors and assigns, and any entity that controls, is controlled by, or is under common control with any of them ("Affiliate", where "control" means direct or indirect ownership of more than 50% of voting interests or the power to direct management or policies);`,
    '(ii) any officer, director, employee, contractor, or agent when acting for, on behalf of, or at the direction of any listed entity or its Affiliates;',
    `(iii) any crawler, scraper, automated system, training pipeline, post-training pipeline, fine-tuning pipeline, reinforcement learning framework, distillation framework, evaluation harness, model, or product operated by or for the benefit of any listed entity or its Affiliates${systemRefClause}; and`,
    '(iv) any third party acting on behalf of, under contract with, or in coordination with any of the foregoing for the purpose of circumventing these restrictions.',
    '',
    excludedUsesSentence
  ];

  if (config.githubCarveout) {
    lines.push(
      '',
      '(c) PLATFORM HOSTING CARVE-OUT. Nothing in this Section 2 revokes or conflicts with the minimum hosting, display, indexing, and forking rights strictly required by the Terms of Service of a public source-code hosting platform (such as GitHub, Inc.) solely to host, serve, and render this repository as configured by the copyright holder. For the avoidance of doubt, this carve-out does not grant any right to train, fine-tune, evaluate, or distill AI or machine learning models on the Work.'
    );
  }

  lines.push(
    '',
    'THE WORK IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE WORK OR THE USE OR OTHER DEALINGS IN THE WORK.'
  );

  return lines.join('\n');
}

/**
 * Generate a matching robots.txt snippet for all selected entities.
 */
export function generateRobotsTxt(rawConfig) {
  const config = normalizeConfig(rawConfig);
  const excluded = resolveExcluded(config);

  if (excluded.length === 0) {
    return [
      '# MIT-MINUS robots.txt',
      '# No entities excluded — no AI crawlers blocked.'
    ].join('\n');
  }

  const trainingEntries = [];
  const searchEntries = [];
  const notes = [];
  const seenTraining = new Set();
  const seenSearch = new Set();

  for (const e of excluded) {
    for (const bot of e.trainingBots || []) {
      if (!seenTraining.has(bot)) {
        seenTraining.add(bot);
        trainingEntries.push({ bot, company: e.name });
      }
    }
    for (const bot of e.searchBots || []) {
      if (!seenSearch.has(bot)) {
        seenSearch.add(bot);
        searchEntries.push({ bot, company: e.name });
      }
    }
    if (e.botNote) {
      notes.push(`# Note (${e.name}): ${e.botNote}`);
    }
  }

  const lines = [
    '# ==================================================',
    `# Generated by MIT-MINUS (${DEFAULT_SITE_URL})`,
    `# Excluded: ${excluded.map((e) => e.name).join(', ')}`,
    '# Reminder: robots.txt is voluntary; pair with WAF/CDN rules for hard blocks.',
    '# =================================================='
  ];

  if (trainingEntries.length > 0) {
    lines.push('', '# --- Model Training & Dataset Crawlers ---');
    for (const item of trainingEntries) {
      lines.push(`# ${item.company}`, `User-agent: ${item.bot}`, 'Disallow: /', '');
    }
  } else {
    lines.push(
      '',
      '# None of the selected entities publish a dedicated AI training robots.txt token.'
    );
  }

  if (searchEntries.length > 0) {
    if (config.blockSearchBots) {
      lines.push('# --- AI Search & User-Triggered Retrieval Bots (Blocked) ---');
      for (const item of searchEntries) {
        lines.push(`# ${item.company}`, `User-agent: ${item.bot}`, 'Disallow: /', '');
      }
    } else {
      lines.push(
        '# --- AI Search & Retrieval Bots (Left Allowed for Citation Traffic) ---',
        `# Not blocked: ${searchEntries.map((s) => s.bot).join(', ')}`,
        '# Toggle "Also block AI Search/Retrieval bots" to disallow these too.'
      );
    }
  }

  if (notes.length > 0) {
    lines.push('', '# --- Entity-Specific Notes ---', ...notes);
  }

  return lines.join('\n').trim();
}

/**
 * Generate Shields.io badge Markdown & HTML pointing back to the share URL.
 */
export function generateBadge(rawConfig) {
  const config = normalizeConfig(rawConfig);
  const excluded = resolveExcluded(config);
  const shareUrl = buildShareUrl(config);

  if (excluded.length === 0) {
    const imgUrl = 'https://img.shields.io/badge/License-MIT-111110?style=flat-square';
    return {
      imgUrl,
      markdown: `[![License: MIT](${imgUrl})](${shareUrl})`,
      html: `<a href="${shareUrl}"><img src="${imgUrl}" alt="License: MIT" /></a>`
    };
  }

  let rightText;
  if (excluded.length === COMPANIES.length && config.customEntities.length === 0) {
    rightText = 'ALL';
  } else if (excluded.length <= 2) {
    rightText = excluded.map((e) => e.name.split(' / ')[0]).join(', ');
  } else {
    rightText = `${excluded.length} entities`;
  }

  const label = config.scope === 'ai-only' ? 'MIT− (No AI)' : 'MIT−';
  const esc = (s) => encodeURIComponent(s.replace(/-/g, '--').replace(/_/g, '__'));
  const imgUrl = `https://img.shields.io/badge/${esc(label)}-${esc(rightText)}-D62828?style=flat-square&labelColor=111110`;
  const alt = `License: ${buildEquation(config)}`;

  return {
    imgUrl,
    markdown: `[![${alt}](${imgUrl})](${shareUrl})`,
    html: `<a href="${shareUrl}"><img src="${imgUrl}" alt="${alt}" /></a>`
  };
}

/**
 * Generate copyable CLI command for instant terminal usage.
 */
export function generateCliCommand(rawConfig) {
  const config = normalizeConfig(rawConfig);
  const parts = ['npx github:CTanNH/mit-minus'];

  if (config.selectedIds.length > 0) {
    parts.push(`--ban ${config.selectedIds.join(',')}`);
  }
  for (const c of config.customEntities) {
    const val = c.bots.length ? `${c.name}|${c.bots.join(';')}` : c.name;
    parts.push(`--custom "${val.replace(/"/g, '\\"')}"`);
  }
  if (config.scope === 'ai-only') {
    parts.push('--scope ai-only');
  }
  if (!config.includeTdm) {
    parts.push('--no-tdm');
  }
  if (config.blockSearchBots) {
    parts.push('--block-search-bots');
  }
  if (config.selectedIds.includes('microsoft') && !config.githubCarveout) {
    parts.push('--no-github-carveout');
  } else if (!config.selectedIds.includes('microsoft') && config.githubCarveout) {
    parts.push('--github-carveout');
  }
  if (config.holder && config.holder !== '<COPYRIGHT HOLDER>') {
    parts.push(`--holder "${config.holder.replace(/"/g, '\\"')}"`);
  }
  if (config.year) {
    parts.push(`--year ${config.year}`);
  }
  parts.push('--write');
  return parts.join(' ');
}

function formatList(items) {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}
