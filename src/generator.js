/**
 * MIT \ minus Generator Core
 * Zero-dependency ES module shared between browser UI, CLI, stats engine, and tests.
 *
 * Supports:
 * - Multiple base licenses: MIT, Apache-2.0, BSD-3
 * - Two legal verbosity profiles:
 *     "concise"  (default) — clean, tight 1-page license matching MITNC clarity
 *                            + sponsored-eval closure, No Pass-Through, 30-day cure
 *     "hardened"           — adds global multi-jurisdiction TDM (EU/JP/SG/US),
 *                            commercial market anchor, patent/database reservation,
 *                            and CMI/RMI (17 U.S.C. § 1202 / WIPO WCT Art. 12)
 * - Scopes: Full Entity Ban ("full") vs AI Training & Scraping Only ("ai-only"),
 *   plus optional Strict AI-Tool Ban (`strictTools`).
 */

import {
  ALL_RULE_FLAG_KEYS,
  BASE_LICENSE_MAP,
  buildRegistry,
  decodeRuleFlagsBits,
  encodeRuleFlagsBits,
  flagsEqual,
  getDefaultFlagsForMode,
  inferModeFromFlags,
  NAMED_BLOCS,
  normalizeRuleFlags,
  RULE_FLAG_GROUPS
} from './companies.js';

export const DEFAULT_SITE_URL = 'https://ctannh.github.io/mit-minus/';
export const REPO_URL = 'https://github.com/CTanNH/mit-minus';
export const VERSION = '1.0';

export function normalizeConfig(raw = {}, communityEntities = []) {
  const { map } = buildRegistry(communityEntities);
  const year = String(raw.year || new Date().getFullYear()).trim() || '2026';
  const holder = String(raw.holder || '<COPYRIGHT HOLDER>').trim() || '<COPYRIGHT HOLDER>';
  const baseRaw = String(raw.base || 'mit').trim().toLowerCase();
  const base = BASE_LICENSE_MAP.has(baseRaw) ? baseRaw : 'mit';
  const scope = raw.scope === 'ai-only' ? 'ai-only' : 'full';
  const legalMode = raw.legalMode === 'hardened' ? 'hardened' : 'concise';
  const noAiGlobal = Boolean(raw.noAiGlobal);
  const strictTools = Boolean(raw.strictTools);
  const includeTdm = raw.includeTdm !== false;
  const blockSearchBots = Boolean(raw.blockSearchBots);
  const siteUrl = raw.siteUrl || DEFAULT_SITE_URL;

  const selectedIds = [];
  const seen = new Set();
  for (const id of raw.selectedIds || []) {
    const clean = String(id).trim().toLowerCase();
    if (map.has(clean) && !seen.has(clean)) {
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

  const validModes = new Set(['full', 'ai-only', 'non-commercial', 'custom']);
  const entityRules = {};
  if (raw.entityRules && typeof raw.entityRules === 'object') {
    const defaultScopeFlags = getDefaultFlagsForMode(scope, strictTools);
    for (const [k, v] of Object.entries(raw.entityRules)) {
      const key = String(k || '').trim().toLowerCase();
      if (!key || !v) continue;
      const rawMode = validModes.has(v.mode) ? v.mode : scope;
      const customText = String(v.customText || '').trim().slice(0, 240);
      const hasExplicitFlags = Boolean(v.flags && typeof v.flags === 'object');
      const flags = normalizeRuleFlags(v.flags, rawMode === 'custom' ? scope : rawMode, strictTools);
      const effectiveMode = hasExplicitFlags
        ? inferModeFromFlags(flags, customText, strictTools)
        : rawMode === 'custom' && !customText
          ? scope
          : rawMode;
      const differsFromDefault =
        effectiveMode !== scope ||
        Boolean(customText) ||
        !flagsEqual(flags, defaultScopeFlags);
      if (differsFromDefault) {
        entityRules[key] = {
          mode: effectiveMode,
          flags,
          customText
        };
      }
    }
  }

  return {
    year,
    holder,
    base,
    scope,
    legalMode,
    noAiGlobal,
    strictTools,
    includeTdm,
    githubCarveout,
    blockSearchBots,
    selectedIds,
    customEntities,
    entityRules,
    siteUrl
  };
}

export function resolveExcluded(config, communityEntities = []) {
  const { list, map } = buildRegistry(communityEntities);
  const builtin = config.selectedIds.map((id) => map.get(id)).filter(Boolean);
  const usedSymbols = new Set(list.map((c) => String(c.code || '').toLowerCase()));
  usedSymbols.add('ai'); // Reserve "AI" for Blanket No-AI Training token

  const custom = config.customEntities.map((entry, idx) => {
    const symbol = makeElementSymbol(entry.name, usedSymbols);
    usedSymbols.add(symbol.toLowerCase());
    return {
      id: `custom-${idx + 1}`,
      code: symbol,
      valuationB: 0,
      name: entry.name,
      shortName: entry.name,
      subtitle: 'Custom',
      category: 'custom',
      legalEntities: [entry.name],
      products: [],
      trainingBots: entry.bots,
      searchBots: [],
      isCustom: true
    };
  });

  return [...builtin, ...custom];
}

/**
 * Generate a chemical-element-style 2-character CamelCase symbol (e.g. "Adobe" -> "Ad",
 * "Salesforce" -> "Sf", "Databricks" -> "Db") that never collides case-insensitively
 * with any existing symbol.
 */
export function makeElementSymbol(name, usedLower = new Set()) {
  const used = new Set([...usedLower].map((s) => String(s).toLowerCase()));
  const cleaned = String(name || '')
    .replace(/\b(inc\.?|incorporated|llc|ltd\.?|corp\.?|corporation|pbc|co\.?|company|group|holdings?|systems?|technologies)\b/gi, ' ')
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  const letters = words.join('').replace(/[^A-Za-z]/g, '');

  const candidates = [];
  if (letters.length >= 2) {
    candidates.push(letters[0].toUpperCase() + letters[1].toLowerCase());
  }
  if (words.length >= 2 && words[0][0] && words[1][0]) {
    candidates.push(words[0][0].toUpperCase() + words[1][0].toLowerCase());
  }
  for (let i = 2; i < letters.length; i++) {
    candidates.push(letters[0].toUpperCase() + letters[i].toLowerCase());
  }
  const first = (letters[0] || 'X').toUpperCase();
  for (const ch of 'abcdefghijklmnopqrstuvwxyz') {
    candidates.push(first + ch);
  }
  for (const c of candidates) {
    if (!used.has(c.toLowerCase())) return c;
  }
  return `${first}x`;
}

export const makeUniqueTicker = makeElementSymbol;

export function sumValuationB(excluded = []) {
  return excluded.reduce((acc, item) => acc + (Number(item?.valuationB) || 0), 0);
}

export function formatValuationShort(billions) {
  const b = Number(billions) || 0;
  if (b <= 0) return '';
  if (b >= 1000) return `−$${(b / 1000).toFixed(1)}T`;
  return `−$${Math.round(b)}B`;
}

export const CHEMICAL_FORMULA_THRESHOLD = 8;

function shortEntityHash(sortedEntities) {
  const input = sortedEntities
    .map((e) => (e.isCustom ? `custom:${e.name.toLowerCase()}` : e.id))
    .sort()
    .join('|');
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0').slice(0, 4);
}

/**
 * Unified Periodic-Table + Chemical-Formula notation:
 * - Single-company letters keep their exact collision-free 1–2 char Periodic Table symbol
 *   (A, Ap, Am, Al, G, M, O, AGMO, Ni, Rd, Wn) so solo Apple ("Ap") never collides with Anthropic ("A").
 * - Whenever 2+ selected companies share the same first letter, they immediately fold into
 *   front-multiplier chemical notation without subscripts (2A, 3A, 3AO, 6A2B3C...XZ) with a
 *   deterministic 4-hex SPDX fingerprint so distinct sets never collide.
 * - Recognized blocs (GAFAM, MAG7) stay canonical; never invents a misleading "ALL" alias.
 */
function getExcludedBaseLabel(baseInfo) {
  return baseInfo?.excludedLabel || baseInfo?.label || 'MIT';
}

export function buildCompactCode(config, communityEntities = []) {
  const excluded = resolveExcluded(config, communityEntities);
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const displayBase = getExcludedBaseLabel(baseInfo);
  const blanketToken = {
    text: 'AI',
    label: 'All AI/ML Training (Any Party)',
    names: ['Any AI/ML trainer worldwide (blanket)'],
    ids: [],
    isBlanketAi: true,
    isGroup: false,
    isCustom: false
  };

  if (excluded.length === 0) {
    if (config.noAiGlobal) {
      return {
        code: 'AI',
        spdxCode: 'AI',
        shortAlias: `${displayBase} minus AI`,
        blocLabel: 'Blanket AI/ML Training Exclusion',
        isFormula: false,
        tokens: [blanketToken],
        legend: [{ code: 'AI', name: 'Any AI/ML Training (Universal)' }]
      };
    }
    return {
      code: '',
      spdxCode: '',
      shortAlias: '',
      blocLabel: null,
      isFormula: false,
      tokens: [],
      legend: []
    };
  }

  const builtin = excluded.filter((e) => !e.isCustom);
  const custom = excluded.filter((e) => e.isCustom);

  if (custom.length === 0) {
    const selectedSorted = [...config.selectedIds].sort().join(',');

    for (const bloc of NAMED_BLOCS) {
      if ([...bloc.ids].sort().join(',') === selectedSorted) {
        const sortedMembers = [...builtin].sort((a, b) => a.code.localeCompare(b.code));
        const blocToken = {
          text: bloc.code,
          label: bloc.label,
          names: sortedMembers.map((e) => e.shortName || e.name),
          tickers: sortedMembers.map((e) => e.code),
          ids: sortedMembers.map((e) => e.id)
        };
        const code = config.noAiGlobal ? `AI + ${bloc.code}` : bloc.code;
        const spdxCode = config.noAiGlobal ? `AI-${bloc.code}` : bloc.code;
        return {
          code,
          spdxCode,
          shortAlias: `${displayBase} minus ${code}`,
          blocLabel: config.noAiGlobal ? `Blanket AI + ${bloc.label}` : bloc.label,
          isFormula: false,
          tokens: config.noAiGlobal ? [blanketToken, blocToken] : [blocToken],
          legend: sortedMembers.map((e) => ({ code: e.code, name: e.shortName || e.name }))
        };
      }
    }
  }

  const sorted = [...excluded].sort((a, b) => a.code.localeCompare(b.code) || a.name.localeCompare(b.name));

  // Group by uppercase first letter: count > 1 folds into front-multiplier (e.g. 3A),
  // while count === 1 preserves exact Periodic Table symbol (e.g. O, Ap, Rd, Wn).
  const groups = new Map();
  for (const e of sorted) {
    const letter = (e.code?.[0] || e.name?.[0] || 'X').toUpperCase();
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter).push(e);
  }

  const letters = [...groups.keys()].sort((a, b) => a.localeCompare(b));
  let hasMergedGroup = false;
  const tokens = letters.map((letter) => {
    const items = groups.get(letter);
    const count = items.length;
    if (count > 1) {
      hasMergedGroup = true;
      return {
        text: `${count}${letter}`,
        letter,
        count,
        names: items.map((x) => x.shortName || x.name),
        tickers: items.map((x) => x.code),
        ids: items.filter((x) => !x.isCustom).map((x) => x.id),
        customNames: items.filter((x) => x.isCustom).map((x) => x.name),
        isGroup: true,
        isCustom: false
      };
    }
    const single = items[0];
    return {
      text: single.code,
      letter: single.code,
      count: 1,
      names: [single.shortName || single.name],
      legal: single.legalEntities?.[0] || single.name,
      ids: single.isCustom ? [] : [single.id],
      isGroup: false,
      isCustom: Boolean(single.isCustom)
    };
  });

  const rawCode = tokens.map((t) => t.text).join('');
  const code = config.noAiGlobal ? `AI + ${rawCode}` : rawCode;
  const isFormula = hasMergedGroup || sorted.length > CHEMICAL_FORMULA_THRESHOLD;

  // When any letter group merged 2+ companies, use compact chemical formula + 4-hex fingerprint
  // in SPDX so distinct subsets (e.g. 2 different 3AO combos) never collide.
  // When every symbol is unique (e.g. A-G-M-O, Ap, A-M), keep exact hyphenated SPDX without hash.
  const entitySpdx = hasMergedGroup
    ? `${rawCode.replace(/[^A-Za-z0-9.]+/g, '')}-${shortEntityHash(sorted)}`
    : tokens
        .map((t) => t.text.replace(/[^A-Za-z0-9.]+/g, ''))
        .filter(Boolean)
        .join('-');
  const spdxCode = config.noAiGlobal ? `AI-${entitySpdx}` : entitySpdx;
  const shortAlias = `${displayBase} minus ${code}`;

  return {
    code,
    spdxCode,
    shortAlias,
    blocLabel: null,
    isFormula,
    tokens: config.noAiGlobal ? [blanketToken, ...tokens] : tokens,
    legend: sorted.map((e) => ({ code: e.code, name: e.shortName || e.name }))
  };
}

export function buildSpdxId(config, communityEntities = []) {
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const excluded = resolveExcluded(config, communityEntities);
  const { spdxCode } = buildCompactCode(config, communityEntities);
  if (!spdxCode) {
    return baseInfo.spdxPure;
  }
  const suffix = excluded.length > 0 && config.scope === 'ai-only' ? '-train' : '';
  return `LicenseRef-${baseInfo.spdxPrefix}-minus-${spdxCode}${suffix}`;
}

export function buildEquation(config, communityEntities = []) {
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const { code } = buildCompactCode(config, communityEntities);
  if (!code) {
    return `${baseInfo.label} (Pure)`;
  }
  return `${getExcludedBaseLabel(baseInfo)} minus ${code}`;
}

export function buildSpokenName(config, communityEntities = []) {
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const excluded = resolveExcluded(config, communityEntities);
  const { code } = buildCompactCode(config, communityEntities);
  if (!code) return `${baseInfo.label} License (Pure)`;
  const displayBase = baseInfo.excludedLabel || baseInfo.label;
  return excluded.length > 0 && config.scope === 'ai-only'
    ? `${displayBase} minus ${code} (AI Training)`
    : `${displayBase} minus ${code}`;
}

export function buildShareUrl(config) {
  const params = new URLSearchParams();
  if (config.base !== 'mit') params.set('base', config.base);
  if (config.noAiGlobal) params.set('noai', '1');
  if (config.selectedIds.length > 0) params.set('ban', config.selectedIds.join(','));
  if (config.customEntities.length > 0) {
    const encoded = config.customEntities
      .map((c) => (c.bots.length ? `${c.name}|${c.bots.join(';')}` : c.name))
      .join(',');
    params.set('custom', encoded);
  }
  if (config.scope !== 'full') params.set('scope', config.scope);
  if (config.legalMode !== 'concise') params.set('mode', config.legalMode);
  if (config.strictTools) params.set('strict', '1');
  if (!config.includeTdm) params.set('tdm', '0');
  if (config.blockSearchBots) params.set('search', '1');
  if (config.selectedIds.includes('microsoft') && !config.githubCarveout) {
    params.set('gh', '0');
  } else if (!config.selectedIds.includes('microsoft') && config.githubCarveout) {
    params.set('gh', '1');
  }
  if (config.holder && config.holder !== '<COPYRIGHT HOLDER>') params.set('holder', config.holder);
  if (config.year && config.year !== String(new Date().getFullYear())) params.set('year', config.year);

  const ruleEntries = Object.entries(config.entityRules || {});
  if (ruleEntries.length > 0) {
    const shortMode = { full: 'f', 'ai-only': 'ai', 'non-commercial': 'nc', custom: 'c' };
    const encodedRules = ruleEntries
      .map(([id, r]) => {
        const presetMatch =
          r.mode !== 'custom' &&
          flagsEqual(
            normalizeRuleFlags(r.flags, r.mode, config.strictTools),
            getDefaultFlagsForMode(r.mode, config.strictTools)
          );
        if (presetMatch && !r.customText) {
          return `${id}:${shortMode[r.mode] || 'f'}`;
        }
        const defaultFlags = getDefaultFlagsForMode(config.scope, config.strictTools);
        const normFlags = normalizeRuleFlags(r.flags, r.mode === 'custom' ? config.scope : r.mode, config.strictTools);
        const hasCustomFlags = !flagsEqual(normFlags, defaultFlags);
        if (hasCustomFlags) {
          const bits = encodeRuleFlagsBits(normFlags);
          return r.customText
            ? `${id}:g:${bits}:${encodeURIComponent(r.customText)}`
            : `${id}:g:${bits}`;
        }
        return r.customText ? `${id}:c:${encodeURIComponent(r.customText)}` : `${id}:f`;
      })
      .join(',');
    if (encodedRules) params.set('rules', encodedRules);
  }

  const base = config.siteUrl.replace(/\?.*$/, '');
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

export function parseShareParams(search) {
  const params = new URLSearchParams(search || '');
  const raw = {};
  if (params.has('base')) raw.base = params.get('base');
  if (params.has('noai')) raw.noAiGlobal = params.get('noai') === '1' || params.get('noai') === 'true';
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
  if (params.has('rules')) {
    const modeMap = { f: 'full', ai: 'ai-only', nc: 'non-commercial', c: 'custom' };
    const entityRules = {};
    for (const chunk of params.get('rules').split(',')) {
      const firstColon = chunk.indexOf(':');
      if (firstColon < 1) continue;
      const id = chunk.slice(0, firstColon).trim().toLowerCase();
      const rest = chunk.slice(firstColon + 1);
      const secondColon = rest.indexOf(':');
      const mCode = secondColon === -1 ? rest : rest.slice(0, secondColon);
      const tail = secondColon === -1 ? '' : rest.slice(secondColon + 1);

      if (mCode === 'g') {
        const thirdColon = tail.indexOf(':');
        const bits = thirdColon === -1 ? tail : tail.slice(0, thirdColon);
        const textRaw = thirdColon === -1 ? '' : tail.slice(thirdColon + 1);
        const flags = decodeRuleFlagsBits(bits);
        let customText = '';
        if (textRaw) {
          try {
            customText = decodeURIComponent(textRaw);
          } catch {
            customText = textRaw;
          }
        }
        if (flags) {
          entityRules[id] = { mode: 'custom', flags, customText };
        }
        continue;
      }

      const mode = modeMap[mCode] || 'full';
      let customText = '';
      if (tail) {
        try {
          customText = decodeURIComponent(tail);
        } catch {
          customText = tail;
        }
      }
      entityRules[id] = { mode, customText };
    }
    raw.entityRules = entityRules;
  }
  if (params.has('scope')) raw.scope = params.get('scope') === 'ai-only' ? 'ai-only' : 'full';
  if (params.has('mode')) raw.legalMode = params.get('mode') === 'hardened' ? 'hardened' : 'concise';
  if (params.has('strict')) raw.strictTools = params.get('strict') === '1';
  if (params.has('tdm')) raw.includeTdm = params.get('tdm') !== '0';
  if (params.has('search')) raw.blockSearchBots = params.get('search') === '1';
  if (params.has('gh')) raw.githubCarveout = params.get('gh') === '1';
  if (params.has('holder')) raw.holder = params.get('holder');
  if (params.has('year')) raw.year = params.get('year');
  return raw;
}

function generatePureBaseLicense(config) {
  if (config.base === 'bsd-3') {
    return [
      'BSD 3-Clause License',
      'SPDX-License-Identifier: BSD-3-Clause',
      '',
      `Copyright (c) ${config.year} ${config.holder}`,
      'All rights reserved.',
      '',
      wrapBlock(
        'Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:',
        72
      ),
      '',
      wrapBlock(
        '1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.',
        72,
        '',
        '   '
      ),
      wrapBlock(
        '2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.',
        72,
        '',
        '   '
      ),
      wrapBlock(
        '3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.',
        72,
        '',
        '   '
      ),
      '',
      wrapBlock(
        'THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.',
        72
      )
    ].join('\n');
  }

  if (config.base === 'bsd-2') {
    return [
      'BSD 2-Clause License',
      'SPDX-License-Identifier: BSD-2-Clause',
      '',
      `Copyright (c) ${config.year} ${config.holder}`,
      'All rights reserved.',
      '',
      wrapBlock(
        'Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:',
        72
      ),
      '',
      wrapBlock(
        '1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.',
        72,
        '',
        '   '
      ),
      wrapBlock(
        '2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.',
        72,
        '',
        '   '
      ),
      '',
      wrapBlock(
        'THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE.',
        72
      )
    ].join('\n');
  }

  if (config.base === 'isc') {
    return [
      'ISC License',
      'SPDX-License-Identifier: ISC',
      '',
      `Copyright (c) ${config.year} ${config.holder}`,
      '',
      wrapBlock(
        'Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.',
        72
      ),
      '',
      wrapBlock(
        'THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.',
        72
      )
    ].join('\n');
  }

  if (config.base === 'unlicense') {
    return [
      'The Unlicense',
      'SPDX-License-Identifier: Unlicense',
      '',
      wrapBlock(
        'This is free and unencumbered software released into the public domain. Anyone is free to copy, modify, publish, use, compile, sell, or distribute this software, either in source code form or as a compiled binary, for any purpose, commercial or non-commercial, and by any means.',
        72
      ),
      '',
      wrapBlock(
        'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY.',
        72
      )
    ].join('\n');
  }

  if (config.base === 'mpl-2.0') {
    return [
      'Mozilla Public License Version 2.0',
      'SPDX-License-Identifier: MPL-2.0',
      '',
      `Copyright (c) ${config.year} ${config.holder}`,
      '',
      wrapBlock(
        'This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not distributed with this file, You can obtain one at:',
        72
      ),
      '',
      '    https://mozilla.org/MPL/2.0/',
      '',
      wrapBlock(
        'Modifications to Covered Software files must be made available in Source Code Form under MPL-2.0, while larger works combining Covered Software with separate files remain permitted.',
        72
      )
    ].join('\n');
  }

  if (config.base === 'agpl-derived') {
    return [
      'GNU Affero General Public License v3.0 or later',
      'SPDX-License-Identifier: AGPL-3.0-or-later',
      '',
      `Copyright (c) ${config.year} ${config.holder}`,
      '',
      wrapBlock(
        'This program is free software: you can redistribute it and/or modify it under the terms of the GNU Affero General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.',
        72
      ),
      '',
      '    https://www.gnu.org/licenses/agpl-3.0.en.html'
    ].join('\n');
  }

  if (config.base === 'cc-by-4.0') {
    return [
      'Creative Commons Attribution 4.0 International',
      'SPDX-License-Identifier: CC-BY-4.0',
      '',
      `Copyright (c) ${config.year} ${config.holder}`,
      '',
      wrapBlock(
        'You are free to Share (copy and redistribute the material in any medium or format) and Adapt (remix, transform, and build upon the material for any purpose, even commercially), provided you give appropriate credit, provide a link to the license, and indicate if changes were made.',
        72
      ),
      '',
      '    https://creativecommons.org/licenses/by/4.0/legalcode'
    ].join('\n');
  }

  if (config.base === 'apache-2.0') {
    return [
      'Apache License, Version 2.0',
      'SPDX-License-Identifier: Apache-2.0',
      '',
      `Copyright (c) ${config.year} ${config.holder}`,
      '',
      wrapBlock(
        'Licensed under the Apache License, Version 2.0 (the "License"); you may not use this file except in compliance with the License. You may obtain a copy of the License at:',
        72
      ),
      '',
      '    http://www.apache.org/licenses/LICENSE-2.0',
      '',
      wrapBlock(
        'Unless required by applicable law or agreed to in writing, software distributed under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific language governing permissions and limitations under the License.',
        72
      )
    ].join('\n');
  }

  return [
    'MIT License',
    'SPDX-License-Identifier: MIT',
    '',
    `Copyright (c) ${config.year} ${config.holder}`,
    '',
    wrapBlock(
      'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:',
      72
    ),
    '',
    wrapBlock(
      'The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.',
      72
    ),
    '',
    wrapBlock(
      'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
      72
    )
  ].join('\n');
}

function getEffectiveEntityRule(config, entity) {
  const key = entity.isCustom ? entity.name.toLowerCase() : entity.id;
  const rule = config.entityRules?.[key];
  const defaultFlags = getDefaultFlagsForMode(config.scope, config.strictTools);
  if (!rule) {
    return {
      isOverride: false,
      mode: config.scope,
      flags: defaultFlags,
      customText: ''
    };
  }
  const flags = normalizeRuleFlags(
    rule.flags,
    rule.mode === 'custom' ? config.scope : rule.mode,
    config.strictTools
  );
  const customText = String(rule.customText || '').trim();
  const mode = inferModeFromFlags(flags, customText, config.strictTools);
  const isOverride =
    mode !== config.scope || Boolean(customText) || !flagsEqual(flags, defaultFlags);
  return { isOverride, mode, flags, customText };
}

function describeRuleLegally(rule, strictTools = false) {
  const flags = normalizeRuleFlags(rule.flags, rule.mode === 'custom' ? 'full' : rule.mode, strictTools);
  const customText = String(rule.customText || '').trim();

  if (!customText) {
    if (flagsEqual(flags, getDefaultFlagsForMode('full', strictTools))) {
      return strictTools
        ? 'Full Entity Exclusion + Restricted Endpoints (no access, training, staging corpora, or content transmission to endpoints; strictly private off-duty employee use and non-content telemetry/local models remain permitted).'
        : 'Full Entity Exclusion (no access, training, staging corpora, or use for any purpose; strictly private off-duty employee use remains permitted).';
    }
    if (flagsEqual(flags, getDefaultFlagsForMode('ai-only', strictTools))) {
      return 'AI Training, Staging Corpora, Evals & Scraping Excluded ONLY (standard non-AI software engineering, commercial use, and human inspection remain permitted).';
    }
    if (flagsEqual(flags, getDefaultFlagsForMode('non-commercial', strictTools))) {
      return 'Non-Commercial & Academic Research ONLY (model training, staging corpora, scraping, and commercial products/APIs are prohibited; non-commercial academic evaluation and internal study remain permitted).';
    }
  }

  const denyItems = RULE_FLAG_GROUPS.filter((g) => g.kind === 'deny').flatMap((g) => g.items);
  const allowItems = RULE_FLAG_GROUPS.filter((g) => g.kind === 'allow').flatMap((g) => g.items);

  const prohibited = denyItems.filter((item) => flags[item.key]).map((item) => item.legal);
  const permittedDenyCleared = denyItems
    .filter((item) => !flags[item.key] && (item.key !== 'noEndpoints' || strictTools))
    .map((item) => item.permittedLegal || item.label.toLowerCase());
  const permittedCarveouts = allowItems.filter((item) => flags[item.key]).map((item) => item.legal);
  const notableWithheld = allowItems
    .filter((item) => !flags[item.key] && item.key !== 'allowAcademic')
    .map((item) => item.label.toLowerCase());

  const parts = [];
  if (prohibited.length > 0) {
    parts.push(`Prohibited: ${prohibited.join('; ')}.`);
  }
  const permittedAll = [...permittedCarveouts, ...permittedDenyCleared];
  if (permittedAll.length > 0) {
    parts.push(`Permitted: ${permittedAll.join('; ')}.`);
  }
  if (notableWithheld.length > 0) {
    parts.push(`Carve-outs withheld: ${notableWithheld.join('; ')}.`);
  }
  if (customText) {
    parts.push(`Custom Condition: ${customText}${/[.!?]$/.test(customText) ? '' : '.'}`);
  }
  return parts.join(' ') || 'Full Entity Exclusion.';
}

function summarizeRuleShort(rule, strictTools = false) {
  const flags = normalizeRuleFlags(rule.flags, rule.mode === 'custom' ? 'full' : rule.mode, strictTools);
  const customText = String(rule.customText || '').trim();
  if (!customText) {
    if (flagsEqual(flags, getDefaultFlagsForMode('ai-only', strictTools))) {
      return 'No AI training/corpora/evals/scraping (non-AI dev permitted)';
    }
    if (flagsEqual(flags, getDefaultFlagsForMode('non-commercial', strictTools))) {
      return 'Non-commercial / academic research only';
    }
    if (flagsEqual(flags, getDefaultFlagsForMode('full', strictTools))) {
      return strictTools ? 'Full exclusion + blocked endpoints' : 'Full exclusion';
    }
  }
  const denyItems = RULE_FLAG_GROUPS.filter((g) => g.kind === 'deny').flatMap((g) => g.items);
  const allowItems = RULE_FLAG_GROUPS.filter((g) => g.kind === 'allow').flatMap((g) => g.items);
  const blocked = denyItems.filter((i) => flags[i.key]).map((i) => i.label);
  const allowed = allowItems.filter((i) => flags[i.key]).map((i) => i.label);
  const segments = [];
  if (blocked.length) segments.push(`Blocked: ${blocked.join(', ')}`);
  if (allowed.length) segments.push(`Allowed: ${allowed.join(', ')}`);
  if (customText) segments.push(`Custom: ${customText}`);
  return segments.join(' | ') || 'Custom rules';
}

function generateBlanketNoAiOnlyLicense(config, baseInfo, displayBase, spdx, extraBaseClauses, tdmClause) {
  const isHardened = config.legalMode === 'hardened';
  const candidateCorpusClause =
    'collecting, retaining, or including the Work in any candidate, staging, or intermediate training corpus or dataset (even if later filtered, deduplicated, discarded, or never incorporated into final model weights),';
  const commercialAnchor = isHardened
    ? ' No gratis or royalty-free license is granted for any Excluded AI Use; any party seeking to use the Work for AI or machine-learning training must execute a separate written commercial license with the copyright holder for valuable consideration.'
    : '';

  const headerLines = [
    `${displayBase} minus AI License (Blanket AI/ML Training Exclusion)`,
    `SPDX-License-Identifier: ${spdx}`,
    'Status: Source-Available License (not OSI-approved Open Source; prohibits AI/ML training by any party).'
  ];
  if (baseInfo.derivedFrom) {
    headerLines.push(`Base Terms: ${baseInfo.derivedFrom}`);
  }
  headerLines.push(
    `Scope: Universal AI/ML Training & Scraping Exclusion — Any Party${config.strictTools ? ' + Restricted AI Endpoints' : ''} (${isHardened ? 'Hardened' : 'Concise'})`,
    '',
    `Copyright (c) ${config.year} ${config.holder}`
  );

  const definitionsLines = isHardened
    ? [
        '',
        '0. DEFINITIONS.',
        wrapBlock(
          '(a) "Work" means the software, source code, object code, research, prose, documentation, benchmarks, datasets, model weights, configurations, and associated files licensed hereunder.',
          72,
          '   ',
          '       '
        ),
        wrapBlock(
          '(b) "Derivative Work" means any modification, adaptation, translation, compilation, fine-tuned or distilled model weights, adapter/LoRA, dataset, or benchmark incorporating or derived from the Work.',
          72,
          '   ',
          '       '
        ),
        wrapBlock(
          '(c) "AI/ML System" means any artificial intelligence, machine learning, neural network, foundation model, large language model, diffusion model, embedding model, or automated statistical weight-training system, whether proprietary or open-weight.',
          72,
          '   ',
          '       '
        ),
        wrapBlock(
          '(d) "Training Materials" means any pretraining, post-training, fine-tuning, reinforcement-learning, distillation, evaluation, RAG, or candidate/staging corpus or dataset.',
          72,
          '   ',
          '       '
        ),
        ...(config.strictTools
          ? [
              wrapBlock(
                '(e) "Restricted AI Endpoint" means any third-party hosted AI/ML inference, completion, chat, coding-agent, embedding, or indexing API, proxy, gateway, or reseller.',
                72,
                '   ',
                '       '
              )
            ]
          : [])
      ]
    : [];

  const grantParagraph =
    'Permission is hereby granted, free of charge, to any person or entity obtaining a copy of this software, source code, research, prose, documentation, benchmarks, datasets, weights, configurations, and associated files (the "Work"), to deal in the Work without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Work, and to permit persons to whom the Work is furnished to do so, EXCEPT that no license or permission is granted to any person or entity worldwide to engage in any Excluded AI Use defined in Section 2, subject to the following conditions:';

  const section1Heading =
    extraBaseClauses.length > 0
      ? '1. BASE TERMS, NOTICE AND FLOW-DOWN.'
      : '1. NOTICE AND FLOW-DOWN.';

  const lines = [
    ...headerLines,
    ...definitionsLines,
    '',
    wrapBlock(grantParagraph, 72, ''),
    '',
    section1Heading,
    wrapBlock(
      'The above copyright notice, this permission notice, and Section 2 shall be included in all copies or substantial portions of the Work. Any redistribution, sublicense, or Derivative Work (including trained weights, adapters, datasets, or benchmarks derived from the Work) must remain subject to Section 2. Any purported license or sublicense authorizing any party to perform an Excluded AI Use is void.',
      72,
      '   '
    ),
    ...extraBaseClauses.flatMap((clause) => ['', wrapBlock(clause, 72, '   ')]),
    '',
    '2. UNIVERSAL AI/ML TRAINING & SCRAPING EXCLUSION AND RESERVATION OF RIGHTS.',
    wrapBlock(
      `This Section 2 limits the scope of the license grant and reserves all rights against ALL persons and entities worldwide — commercial, non-commercial, academic, governmental, corporate, or individual — with respect to Excluded AI Uses.${tdmClause} No license, permission, or right under copyright, patent, database right, or otherwise is granted to any party for any Excluded AI Use.`,
      72,
      '   '
    ),
    '',
    wrapBlock(
      `(a) Excluded AI Uses (Universal — Regardless of Party)${isHardened ? ' & Commercial Licensing Anchor' : ''}. All rights are reserved against every person and entity worldwide with respect to crawling, scraping, indexing, ingesting, ${candidateCorpusClause} training on, pretraining on, post-training on, fine-tuning on, reinforcing on, distilling from, extracting parameters or representations from, evaluating or benchmarking AI/ML models on, retrieval-augmenting for model training or synthetic-data pipelines, or generating synthetic training data from the Work for any AI, machine learning, or foundation-model system — regardless of who develops, funds, owns, hosts, or operates that system, and regardless of whether any resulting model or weights are proprietary or open-weight.${commercialAnchor}`,
      72,
      '   ',
      '       '
    ),
    '',
    wrapBlock(
      '(b) Permitted Non-Training Uses; No Accidental Overreach. Standard human software engineering, reading, compiling, executing, static analysis, linting, debugging, packaging, commercial product integration (outside AI/ML model training), and distributing copies of the Work under these terms remain fully permitted for all parties. Merely hosting, mirroring, or indexing the Work for human code search, version control, or package distribution does not breach this section.',
      72,
      '   ',
      '       '
    ),
    '',
    wrapBlock(
      config.strictTools
        ? '(c) Restricted AI Endpoints & No Pass-Through. No licensee may transmit any content of the Work (whether original, excerpted, summarized, tokenized, or embedded) to or through any third-party hosted AI/ML inference, completion, coding-agent, or embedding endpoint, proxy, gateway, or reseller — regardless of any "zero data retention" (ZDR) or temporary-processing commitment — nor supply the Work (or any Derivative Work, dataset, or weights derived from it) to any party for an Excluded AI Use. Non-content network calls (authentication, billing, updates, zero-code telemetry) and local offline tools that do not train on the Work remain permitted.'
        : '(c) No Pass-Through; Independent Developer Tools. No licensee may sublicense, transfer, sell, or knowingly supply the Work (or any Derivative Work, dataset, weights, or evaluation scores derived from it) to any third party for an Excluded AI Use. Nothing in this section restricts independent developers from using standard developer tools or services for permitted non-training work; however, such use grants no license or right of any kind to any tool, platform, or service provider to retain, include in candidate corpora, train on, fine-tune on, evaluate on, or distill from the Work.',
      72,
      '   ',
      '       '
    )
  ];

  let nextCode = 'd'.charCodeAt(0);
  const nextLetter = () => String.fromCharCode(nextCode++);

  if (isHardened) {
    lines.push(
      '',
      wrapBlock(
        `(${nextLetter()}) Patents, Database Rights & CMI/RMI. No express, implied, or estoppel-based patent license is granted for any Excluded AI Use; all worldwide patent rights and sui generis database rights (including under EU Directive 96/9/EC and UK equivalents) are expressly reserved against any party engaging in an Excluded AI Use. This license text, SPDX identifier, and copyright notices constitute protected Rights Management Information under 17 U.S.C. § 1202, WIPO Copyright Treaty Article 12, and equivalent laws; stripping or altering them during automated ingestion is strictly prohibited.`,
        72,
        '   ',
        '       '
      )
    );
  }

  if (config.githubCarveout) {
    lines.push(
      '',
      wrapBlock(
        `(${nextLetter()}) Platform Hosting Carve-Out. Nothing in this Section 2 revokes or conflicts with the minimum hosting, display, indexing, and forking rights strictly required by the Terms of Service of a public source-code hosting platform solely to host, serve, and render this repository as configured by the copyright holder. For the avoidance of doubt, this carve-out grants no right to train, fine-tune, evaluate, or distill AI or machine learning models on the Work.`,
        72,
        '   ',
        '       '
      )
    );
  }

  lines.push(
    '',
    wrapBlock(
      `(${nextLetter()}) ${isHardened ? 'Prior Notices, ' : ''}Termination & Severability. ${isHardened ? 'Adoption of this license governs the Work prospectively and never waives or cures any prior failure to preserve required copyright or permission notices under a prior license. ' : ''}Any violation of Section 2 automatically and immediately terminates the breaching party's rights under this license without affecting compliant downstream recipients who obtained the Work prior to termination. Solely in the case of a first, unintentional breach, rights are reinstated if the licensee fully cures the breach within 30 days of written notice; such reinstatement never excuses liability for past violations, never grants rights reserved under Section 2, and never restores patent rights terminated by litigation. If any part of Section 2 is held unenforceable, no license or right is granted for any Excluded AI Use to the maximum extent permitted by law, and all remaining provisions remain in full effect.`,
      72,
      '   ',
      '       '
    ),
    '',
    '3. DISCLAIMER, NO TRADEMARK GRANT & LIABILITY.',
    wrapBlock(
      'THE WORK IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE WORK OR THE USE OR OTHER DEALINGS IN THE WORK.',
      72,
      '   '
    ),
    '',
    wrapBlock(
      'This license grants no permission to use the trade names, trademarks, service marks, or product names of the copyright holder or contributors, except as required for reasonable and customary attribution and notice preservation.',
      72,
      '   '
    )
  );

  return lines.join('\n');
}

export function generateLicense(rawConfig, communityEntities = []) {
  const config = normalizeConfig(rawConfig, communityEntities);
  const excluded = resolveExcluded(config, communityEntities);

  if (excluded.length === 0 && !config.noAiGlobal) {
    return generatePureBaseLicense(config);
  }

  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const displayBase = getExcludedBaseLabel(baseInfo);
  const compact = buildCompactCode(config, communityEntities);
  const spdx = buildSpdxId(config, communityEntities);
  const isHardened = config.legalMode === 'hardened';

  const tdmClause = !config.includeTdm
    ? ''
    : isHardened
      ? ' This reservation constitutes: (1) an express machine-readable and contractual text-and-data-mining opt-out under Article 4(3) of EU Directive 2019/790 (DSM); (2) express notice under the proviso of Article 30-4 of the Japanese Copyright Act that unauthorized ingestion unreasonably prejudices the copyright holder\'s commercial licensing interests; (3) express denial of "lawful access" without a written commercial license under Singapore Copyright Act 2021 ss. 243–244; and (4) express notice of an active commercial licensing market under 17 U.S.C. § 107(4) and equivalent laws worldwide.'
      : ' This includes an express machine-readable and contractual opt-out from text and data mining (including under Article 4(3) of EU Directive 2019/790 and equivalent laws worldwide).';

  const isBlanketOnly = excluded.length === 0 && config.noAiGlobal;
  const baseSection1Paragraphs = isBlanketOnly
    ? {
        'apache-2.0': [
          'Patent License & Retaliation (Permissive-P): Subject to Section 2 (excluding any Excluded AI Use), the copyright holder and each contributor grant each licensee a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable (except as stated herein) patent license to make, have made, use, offer to sell, sell, import, and otherwise transfer the Work, where such license applies only to patent claims necessarily infringed by their contributions alone or combined with the Work. If any licensee institutes patent litigation against any entity (including a cross-claim or counterclaim) alleging that the Work or a contribution constitutes direct or contributory patent infringement, all patent licenses granted to that licensee under this license terminate as of the date such litigation is filed.',
          'Redistribution & NOTICE Preservation: Any modified files redistributed under this license must carry prominent notices stating that the files were changed. If the Work includes a "NOTICE" text file, any Derivative Work distributed must retain a readable copy of the attribution notices contained within that NOTICE file.'
        ],
        'agpl-derived': [
          'Independent Network / SaaS Copyleft (Non-FSF): This is an independent source-available network-copyleft license and is NOT the GNU AGPLv3 published by the Free Software Foundation; no clause permits stripping or removing Section 2 as an "additional restriction." Any licensee who distributes a modified version of the Work, OR operates a modified version to provide functionality to third-party users over a computer network (including SaaS, hosted APIs, or cloud platforms), must prominently offer all users interacting with it remotely the opportunity to receive the complete Corresponding Source of the modified version free of charge under these same terms (including Section 2).',
          'Patent License & Retaliation: Subject to Section 2 (excluding any Excluded AI Use), each licensee receives a perpetual, worldwide, non-exclusive, royalty-free patent license to patent claims necessarily infringed by the Work, which terminates immediately if that licensee initiates patent litigation alleging that the Work constitutes infringement.'
        ],
        'mpl-2.0': [
          'File-Level Source Reciprocity & Patent Grant: Any modification to Covered Source Code files distributed by a licensee must be made available in Source Code Form under these same terms (including Section 2), accompanied by a worldwide, royalty-free patent license for contributed modifications (excluding any Excluded AI Use). Larger works combining Covered files with separate files under other licenses remain permitted, provided Section 2 continues to govern all Covered files.'
        ],
        'cc-by-4.0': [
          'Attribution & Adaptation (Text, Media, Datasets & Weights): Subject to Section 2, recipients may share and adapt this Work in any medium or format (including text, artwork, papers, benchmarks, datasets, and model weights) for permitted non-training uses, provided they give appropriate credit, retain a link or copy of this license, indicate if changes were made, and apply no technological measures that restrict recipients from exercising rights granted hereunder.'
        ],
        'bsd-3': [
          'Non-Endorsement & Binary Notice: Redistributions in binary form must reproduce the copyright notice, this list of conditions, and Section 2 in the documentation or other materials provided with the distribution. Neither the name of the copyright holder nor the names of contributors may be used to endorse or promote products derived from the Work without specific prior written permission.'
        ],
        'bsd-2': [
          'Binary Redistribution Notice: Redistributions in binary form must reproduce the above copyright notice, this list of conditions, and Section 2 in the documentation and/or other materials provided with the distribution.'
        ],
        isc: [
          'ISC-Derived Grant: Permission to use, copy, modify, and/or distribute the Work for any permitted purpose with or without fee is granted under the conditions below, excluding any Excluded AI Use under Section 2.'
        ],
        unlicense: [
          'Conditional Public Dedication: To the maximum extent permitted by law, the copyright holder waives all copyright and related rights in the Work solely for permitted non-training uses, while retaining and strictly enforcing all rights with respect to Excluded AI Uses under Section 2.'
        ]
      }
    : {
        'apache-2.0': [
          'Patent License & Retaliation (Permissive-P): Subject to Section 2, the copyright holder and each contributor grant each non-Excluded licensee a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable (except as stated herein) patent license to make, have made, use, offer to sell, sell, import, and otherwise transfer the Work, where such license applies only to patent claims necessarily infringed by their contributions alone or combined with the Work. If any licensee institutes patent litigation against any entity (including a cross-claim or counterclaim) alleging that the Work or a contribution constitutes direct or contributory patent infringement, all patent licenses granted to that licensee under this license terminate as of the date such litigation is filed.',
          'Redistribution & NOTICE Preservation: Any modified files redistributed under this license must carry prominent notices stating that the files were changed. If the Work includes a "NOTICE" text file, any Derivative Work distributed must retain a readable copy of the attribution notices contained within that NOTICE file.'
        ],
        'agpl-derived': [
          'Independent Network / SaaS Copyleft (Non-FSF): This is an independent source-available network-copyleft license and is NOT the GNU AGPLv3 published by the Free Software Foundation; no clause permits stripping or removing Section 2 as an "additional restriction." Any non-Excluded licensee who distributes a modified version of the Work, OR operates a modified version to provide functionality to third-party users over a computer network (including SaaS, hosted APIs, or cloud platforms), must prominently offer all users interacting with it remotely the opportunity to receive the complete Corresponding Source of the modified version free of charge under these same terms (including Section 2).',
          'Patent License & Retaliation: Subject to Section 2, each non-Excluded licensee receives a perpetual, worldwide, non-exclusive, royalty-free patent license to patent claims necessarily infringed by the Work, which terminates immediately if that licensee initiates patent litigation alleging that the Work constitutes infringement.'
        ],
        'mpl-2.0': [
          'File-Level Source Reciprocity & Patent Grant: Any modification to Covered Source Code files distributed by a non-Excluded licensee must be made available in Source Code Form under these same terms (including Section 2), accompanied by a worldwide, royalty-free patent license for contributed modifications. Larger works combining Covered files with separate files under other licenses remain permitted, provided Section 2 continues to govern all Covered files.'
        ],
        'cc-by-4.0': [
          'Attribution & Adaptation (Text, Media, Datasets & Weights): Non-Excluded recipients may share and adapt this Work in any medium or format (including text, artwork, papers, benchmarks, datasets, and model weights), provided they give appropriate credit, retain a link or copy of this license, indicate if changes were made, and apply no technological measures that restrict non-Excluded recipients from exercising rights granted hereunder.'
        ],
        'bsd-3': [
          'Non-Endorsement & Binary Notice: Redistributions in binary form must reproduce the copyright notice, this list of conditions, and Section 2 in the documentation or other materials provided with the distribution. Neither the name of the copyright holder nor the names of contributors may be used to endorse or promote products derived from the Work without specific prior written permission.'
        ],
        'bsd-2': [
          'Binary Redistribution Notice: Redistributions in binary form must reproduce the above copyright notice, this list of conditions, and Section 2 in the documentation and/or other materials provided with the distribution.'
        ],
        isc: [
          'ISC-Derived Grant: Permission to use, copy, modify, and/or distribute the Work for any purpose with or without fee is granted solely to non-Excluded parties under the conditions below.'
        ],
        unlicense: [
          'Conditional Public Dedication: To the maximum extent permitted by law, the copyright holder waives all copyright and related rights in the Work solely with respect to non-Excluded persons and entities, while retaining and strictly enforcing all rights against Excluded Parties under Section 2.'
        ]
      };
  const extraBaseClauses = baseSection1Paragraphs[config.base] || [];

  // Case A: Universal Blanket No-AI Training ONLY (0 named entities excluded)
  if (isBlanketOnly) {
    return generateBlanketNoAiOnlyLicense(
      config,
      baseInfo,
      displayBase,
      spdx,
      extraBaseClauses,
      tdmClause
    );
  }

  // Case B (named entities, optionally combined with Universal Blanket No-AI)
  const customRuleEntries = excluded
    .map((e) => {
      const eff = getEffectiveEntityRule(config, e);
      return eff.isOverride ? { entity: e, rule: eff } : null;
    })
    .filter(Boolean);

  const hasPerEntityRules = customRuleEntries.length > 0;
  const shortRuleTag = (mode) => {
    if (mode === 'ai-only') return 'No AI';
    if (mode === 'non-commercial') return 'Non-Comm';
    if (mode === 'custom') return 'Custom';
    return 'Ban All';
  };
  const namedLegend = hasPerEntityRules
    ? [...excluded]
        .sort((a, b) => a.code.localeCompare(b.code) || a.name.localeCompare(b.name))
        .map((e) => {
          const eff = getEffectiveEntityRule(config, e);
          return `${e.code}=${e.shortName || e.name} [${shortRuleTag(eff.mode)}]`;
        })
        .join(', ')
    : compact.legend.map((e) => `${e.code}=${e.name}`).join(', ');
  const entityLegend = config.noAiGlobal
    ? `AI=Any AI/ML Training (Universal), ${namedLegend}`
    : namedLegend;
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
      ? ` (including specifically ${uniqueSystemRefs.join(', ')}, as well as any successor or internal research model)`
      : '';

  const entityScopeLabel = hasPerEntityRules
    ? 'Mixed Per-Entity Permissions'
    : config.scope === 'ai-only'
      ? 'AI Training & Scraping Exclusion'
      : config.strictTools
        ? 'Full Entity Exclusion + Restricted Endpoints Ban'
        : 'Full Entity Exclusion';
  const scopeLabel = config.noAiGlobal
    ? `Universal AI/ML Training Exclusion (Any Party) + ${entityScopeLabel}`
    : entityScopeLabel;

  const scheduleCarveout = hasPerEntityRules
    ? ' (except as expressly permitted by the Entity-Specific Permission Schedule in Section 2(d))'
    : '';

  const grantParagraph = config.noAiGlobal
    ? config.scope === 'ai-only'
      ? `Permission is hereby granted, free of charge, to any person or entity obtaining a copy of this software, source code, research, prose, documentation, benchmarks, datasets, weights, configurations, and associated files (the "Work"), to deal in the Work without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Work, and to permit persons to whom the Work is furnished to do so, EXCEPT that no license or permission is granted to any person or entity worldwide (including any Excluded Party defined in Section 2(a)) to engage in any Excluded AI Use defined in Section 2(b)${scheduleCarveout}, subject to the following conditions:`
      : `Permission is hereby granted, free of charge, to any person or entity — EXCEPT any Excluded Party defined in Section 2(a)${scheduleCarveout} — obtaining a copy of this software, source code, research, prose, documentation, benchmarks, datasets, weights, configurations, and associated files (the "Work"), to deal in the Work without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Work, and to permit persons to whom the Work is furnished to do so, EXCEPT further that no license or permission is granted to ANY person or entity worldwide to engage in any Universal Excluded AI Use defined in Section 2(b), subject to the following conditions:`
    : config.scope === 'ai-only'
      ? `Permission is hereby granted, free of charge, to any person or entity obtaining a copy of this software, source code, research, prose, documentation, benchmarks, datasets, weights, configurations, and associated files (the "Work"), to deal in the Work without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Work, and to permit persons to whom the Work is furnished to do so, EXCEPT that no license or permission is granted to any Excluded Party to engage in any Excluded Use defined in Section 2${scheduleCarveout}, subject to the following conditions:`
      : `Permission is hereby granted, free of charge, to any person or entity — EXCEPT any Excluded Party defined in Section 2${scheduleCarveout} — obtaining a copy of this software, source code, research, prose, documentation, benchmarks, datasets, weights, configurations, and associated files (the "Work"), to deal in the Work without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Work, and to permit persons to whom the Work is furnished to do so, subject to the following conditions:`;

  const flowDownVoidSentence = config.noAiGlobal
    ? 'Any purported license or sublicense to an Excluded Party or authorizing any party to perform a Universal Excluded AI Use in violation of Section 2 is void.'
    : config.scope === 'ai-only'
      ? 'Any purported license or sublicense authorizing an Excluded Party to perform an Excluded Use is void.'
      : 'Any purported license or sublicense to an Excluded Party in violation of Section 2 is void.';

  const section2Title = config.noAiGlobal
    ? '2. UNIVERSAL AI TRAINING & ENTITY EXCLUSION AND RESERVATION OF RIGHTS.'
    : config.scope === 'ai-only'
      ? '2. AI TRAINING & SCRAPING EXCLUSION AND RESERVATION OF RIGHTS.'
      : '2. EXCLUSION AND RESERVATION OF RIGHTS.';

  const section2Intro = config.noAiGlobal
    ? `This Section 2 limits the scope of the license grant and reserves all rights (i) against ALL persons and entities worldwide (commercial, non-commercial, academic, proprietary, or open-weight) with respect to Universal Excluded AI Uses, and (ii) against named Excluded Parties as set forth below.${tdmClause} No license, permission, or right under copyright, patent, database right, or otherwise is granted in violation of this Section 2${scheduleCarveout}.`
    : config.scope === 'ai-only'
      ? `This Section 2 limits the scope of the license grant and reserves all rights against Excluded Parties for Excluded Uses.${tdmClause} No license, permission, or right under copyright, patent, database right, or otherwise is granted to any Excluded Party for any Excluded Use${scheduleCarveout}.`
      : `This Section 2 limits the scope of the license grant and reserves all rights against Excluded Parties.${tdmClause} No license, permission, or right of any kind under copyright, patent, database right, or otherwise is granted to any Excluded Party${scheduleCarveout}.`;

  const candidateCorpusClause =
    'collecting, retaining, or including the Work in any candidate, staging, or intermediate training corpus or dataset (even if later filtered, deduplicated, discarded, or never incorporated into final model weights),';

  const universalAiLead = config.noAiGlobal
    ? `First (Universal AI/ML Training Ban — Any Party): regardless of identity or affiliation, all rights are reserved against EVERY person and entity worldwide (whether commercial, non-commercial, academic, governmental, corporate, or individual, and whether producing proprietary or open-weight models) with respect to crawling, scraping, indexing, ingesting, ${candidateCorpusClause} training on, pretraining on, post-training on, fine-tuning on, reinforcing on, distilling from, evaluating or benchmarking AI/ML models on, retrieval-augmenting for training or synthetic-data pipelines, or generating synthetic training data from the Work for any AI, machine learning, or foundation-model system (standard non-AI human software engineering, compiling, execution, and commercial non-AI apps remain permitted for non-Excluded parties). Second (Named Excluded Parties): `
    : '';

  const excludedUsesSentence =
    config.scope === 'ai-only'
      ? `${universalAiLead}All rights are reserved against any Excluded Party${scheduleCarveout} with respect to accessing, crawling, scraping, indexing, ingesting, ${candidateCorpusClause} training on, pretraining on, post-training on, fine-tuning on, reinforcing on, distilling from, evaluating on, benchmarking on, retrieval-augmenting from, or generating synthetic data from the Work for any AI, machine learning, or foundation-model system. Standard non-AI software engineering, compilation, execution, and human inspection outside those uses remain permitted.`
      : `${universalAiLead}All rights are reserved against any Excluded Party${scheduleCarveout} with respect to accessing, copying, crawling, scraping, indexing, ingesting, ${candidateCorpusClause} training on, pretraining on, post-training on, fine-tuning on, reinforcing on, distilling from, evaluating on, benchmarking on, generating synthetic data from, modifying, distributing, or otherwise using the Work — in whole or in part — for any purpose whatsoever, including model training, safety or alignment evaluation, commercial products, or internal research.`;

  const commercialAnchor = isHardened
    ? ` No gratis or royalty-free license is granted ${config.noAiGlobal ? 'for any Universal Excluded AI Use or ' : ''}to any Excluded Party; any party seeking excluded rights must execute a separate written commercial license with the copyright holder for valuable consideration.`
    : '';

  const titleLine = compact.blocLabel
    ? `${displayBase} minus ${compact.code} License (${compact.blocLabel})`
    : excluded.length > CHEMICAL_FORMULA_THRESHOLD
      ? `${displayBase} minus ${compact.code} License (${config.noAiGlobal ? 'Blanket AI + ' : ''}${excluded.length} Excluded Entities)`
      : `${displayBase} minus ${compact.code} License (${config.noAiGlobal ? 'Blanket AI + ' : ''}${compact.legend.map((x) => x.name).join(', ')})`;

  const headerLines = [
    titleLine,
    `SPDX-License-Identifier: ${spdx}`,
    config.noAiGlobal
      ? 'Status: Source-Available License (not OSI-approved Open Source; prohibits AI/ML training by any party and excludes named entities).'
      : 'Status: Source-Available License (not OSI-approved Open Source; excludes named entities).'
  ];
  if (baseInfo.derivedFrom) {
    headerLines.push(`Base Terms: ${baseInfo.derivedFrom}`);
  }
  headerLines.push(
    `Subtracted Entities: ${entityLegend}`,
    `Scope: ${scopeLabel} (${isHardened ? 'Hardened' : 'Concise'})`,
    '',
    `Copyright (c) ${config.year} ${config.holder}`
  );

  const definitionsLines = isHardened
    ? [
        '',
        '0. DEFINITIONS.',
        wrapBlock(
          '(a) "Work" means the software, source code, object code, research, prose, documentation, benchmarks, datasets, model weights, configurations, and associated files licensed hereunder.',
          72,
          '   ',
          '       '
        ),
        wrapBlock(
          '(b) "Derivative Work" means any modification, adaptation, translation, compilation, fine-tuned or distilled model weights, adapter/LoRA, dataset, or benchmark incorporating or derived from the Work.',
          72,
          '   ',
          '       '
        ),
        wrapBlock(
          '(c) "Affiliate" means any entity that directly or indirectly controls, is controlled by, or is under common control with a named entity, where "control" means direct or indirect ownership of more than 50% of voting interests or the power to direct management or policies.',
          72,
          '   ',
          '       '
        ),
        wrapBlock(
          '(d) "Restricted Endpoint" means any API, model inference, completion, chat, coding-agent, embedding, or indexing service, proxy, gateway, reseller, or fallback operated by or routing content to an Excluded Party.',
          72,
          '   ',
          '       '
        ),
        wrapBlock(
          '(e) "Training Materials" means any pretraining, post-training, fine-tuning, reinforcement-learning, distillation, evaluation, RAG, or candidate/staging corpus or dataset.',
          72,
          '   ',
          '       '
        ),
        ...(config.noAiGlobal
          ? [
              wrapBlock(
                '(f) "AI/ML System" means any artificial intelligence, machine learning, neural network, foundation model, large language model, diffusion model, embedding model, or automated statistical weight-training system, whether proprietary or open-weight.',
                72,
                '   ',
                '       '
              )
            ]
          : [])
      ]
    : [];

  const section1Heading =
    extraBaseClauses.length > 0
      ? '1. BASE TERMS, NOTICE AND FLOW-DOWN.'
      : '1. NOTICE AND FLOW-DOWN.';

  const lines = [
    ...headerLines,
    ...definitionsLines,
    '',
    wrapBlock(grantParagraph, 72, ''),
    '',
    section1Heading,
    wrapBlock(
      `The above copyright notice, this permission notice, and Section 2 shall be included in all copies or substantial portions of the Work. Any redistribution, sublicense, or Derivative Work (including trained weights, adapters, datasets, or benchmarks derived from the Work) must remain subject to Section 2. ${flowDownVoidSentence}`,
      72,
      '   '
    ),
    ...extraBaseClauses.flatMap((clause) => ['', wrapBlock(clause, 72, '   ')]),
    '',
    section2Title,
    wrapBlock(section2Intro, 72, '   '),
    '',
    '   (a) "Excluded Party" means:',
    wrapBlock(
      `(i)   ${formattedLegalEntities}, their respective successors and assigns, and any entity that controls, is controlled by, or is under common control with any of them ("Affiliate", where "control" means direct or indirect ownership of more than 50% of voting interests or the power to direct management or policies);`,
      72,
      '       ',
      '             '
    ),
    wrapBlock(
      '(ii)  any officer, director, employee, contractor, or agent when acting for, on behalf of, or at the direction of any listed entity or its Affiliates (strictly private, non-work personal use by an individual employee remains permitted, provided that using a personal account, personal device, or off-hours time does not make a work-related activity private);',
      72,
      '       ',
      '             '
    ),
    wrapBlock(
      `(iii) any crawler, scraper, training pipeline, evaluation harness, model, product, service, or automated system owned, operated, or controlled by any listed entity or its Affiliates${systemRefClause}${config.strictTools ? ', regardless of on whose behalf it operates' : ' to the extent operating for the benefit of any listed entity or its Affiliates'};`,
      72,
      '       ',
      '             '
    ),
    wrapBlock(
      '(iv)  any third-party researcher, partner, or intermediary at any tier receiving project-specific funding, compute credits, or direction from an Excluded Party to run, evaluate, or return results derived from the Work for its benefit (unrelated independent work remains unaffected)' +
        (config.strictTools ? '; and' : '.'),
      72,
      '       ',
      '             '
    ),
    ...(config.strictTools
      ? [
          wrapBlock(
            '(v)   any person or entity solely while transmitting any content of the Work — whether original, excerpted, summarized, tokenized, or embedded — to or through any Restricted Endpoint (including any API, inference, completion, coding-agent, embedding, or indexing service, proxy, gateway, reseller, or fallback) operated by an Excluded Party, regardless of any "zero data retention" (ZDR) or temporary-processing commitment. For the avoidance of doubt, this clause does not restrict: (A) non-content network calls (such as authentication, billing, software updates, or telemetry/error tracking transmitting zero part of the Work); (B) running non-Excluded or local models inside client software (such as an IDE or CLI); or (C) the same user\'s unrelated sessions or use with non-Excluded tools.',
            72,
            '       ',
            '             '
          )
        ]
      : []),
    '',
    wrapBlock(
      `(b) Excluded Uses${isHardened ? ' & Commercial Licensing Anchor' : ''}. ${excludedUsesSentence}${commercialAnchor}`,
      72,
      '   ',
      '       '
    ),
    '',
    wrapBlock(
      (() => {
        const anyEntityBlocksEndpoints = customRuleEntries.some(({ rule }) =>
          Boolean(rule.flags?.noEndpoints)
        );
        const passThroughTail = config.noAiGlobal
          ? ', or to any third party for a Universal Excluded AI Use'
          : '';
        if (config.strictTools) {
          return `(c) No Pass-Through; Independent Users. No licensee may sublicense, transfer, sell, or knowingly provide the Work (or any Derivative Work, dataset, weights, or evaluation scores derived from it) to an Excluded Party${config.scope === 'ai-only' ? ' for any Excluded Use' : ''}${passThroughTail}. Merely hosting or publishing the Work on a public repository or website does not breach this section. Independent third-party licensees remain free to use the Work with non-Excluded tools, local models, and non-content client features; transmitting Work content through an Excluded Party's Restricted Endpoint is not licensed under Section 2(a)(v).`;
        }
        return `(c) No Pass-Through; Independent Users. No licensee may sublicense, transfer, sell, or knowingly provide the Work (or any Derivative Work, dataset, weights, or evaluation scores derived from it) to an Excluded Party${config.scope === 'ai-only' ? ' for any Excluded Use' : ''}${passThroughTail}. Merely hosting or publishing the Work on a public repository or website does not breach this section. Nothing in Section 2${anyEntityBlocksEndpoints ? ' (except as specified in Section 2(d))' : ''} restricts independent third-party licensees from using the Work with their own chosen tools or services for their own independent purposes; however, such use grants no license or right of any kind to any Excluded Party${config.noAiGlobal ? ' or any third-party AI/ML system' : ''} to retain, train on, include in candidate corpora, evaluate on, distill from, or otherwise use the Work.`;
      })(),
      72,
      '   ',
      '       '
    )
  ];

  let nextCode = 'd'.charCodeAt(0);
  const nextLetter = () => String.fromCharCode(nextCode++);

  if (customRuleEntries.length > 0) {
    lines.push(
      '',
      wrapBlock(
        config.noAiGlobal
          ? `(${nextLetter()}) Entity-Specific Permission Schedule. Notwithstanding the default named-entity scope above (and without weakening the Universal AI/ML Training Ban in Section 2(b) unless expressly stated below), the following specific terms govern the named entities:`
          : `(${nextLetter()}) Entity-Specific Permission Schedule. Notwithstanding the default scope above, the following specific terms govern the named entities:`,
        72,
        '   ',
        '       '
      )
    );
    for (const { entity, rule } of customRuleEntries) {
      const entityLegals = entity.legalEntities?.length ? entity.legalEntities : [entity.name];
      const allLegal = formatList([
        ...entityLegals,
        entityLegals.length > 1 ? 'their Affiliates' : 'its Affiliates'
      ]);
      lines.push(
        wrapBlock(
          `- ${entity.shortName || entity.name} [${entity.code}] (${allLegal}): ${describeRuleLegally(rule, config.strictTools)}`,
          72,
          '       ',
          '         '
        )
      );
    }
  }

  if (isHardened) {
    lines.push(
      '',
      wrapBlock(
        `(${nextLetter()}) Patents, Database Rights & CMI/RMI. No express, implied, or estoppel-based patent license is granted to any Excluded Party${config.noAiGlobal ? ' or for any Universal Excluded AI Use' : ''}; all worldwide patent rights and sui generis database rights (including under EU Directive 96/9/EC and UK equivalents) are expressly reserved against Excluded Parties${config.noAiGlobal ? ' and against any party engaging in a Universal Excluded AI Use' : ''}. This license text, SPDX identifier, and copyright notices constitute protected Rights Management Information under 17 U.S.C. § 1202, WIPO Copyright Treaty Article 12, and equivalent laws; stripping or altering them during automated ingestion is strictly prohibited.`,
        72,
        '   ',
        '       '
      )
    );
  }

  if (config.githubCarveout) {
    lines.push(
      '',
      wrapBlock(
        `(${nextLetter()}) Platform Hosting Carve-Out. Nothing in this Section 2 revokes or conflicts with the minimum hosting, display, indexing, and forking rights strictly required by the Terms of Service of a public source-code hosting platform (such as GitHub, Inc.) solely to host, serve, and render this repository as configured by the copyright holder. For the avoidance of doubt, this carve-out grants no right to train, fine-tune, evaluate, or distill AI or machine learning models on the Work.`,
        72,
        '   ',
        '       '
      )
    );
  }

  lines.push(
    '',
    wrapBlock(
      `(${nextLetter()}) ${isHardened ? 'Prior Notices, ' : ''}Change of Control, Termination & Severability. ${isHardened ? 'Adoption of this license governs the Work prospectively and never waives or cures any prior failure to preserve required copyright or permission notices under a prior license. ' : ''}Any violation of Section 2, or any merger, acquisition, change of control, or asset transfer causing a licensee to become or be controlled by an Excluded Party, automatically and immediately terminates that party's rights under this license without affecting compliant downstream recipients who obtained the Work prior to termination. Solely in the case of a first, unintentional breach by a non-Excluded licensee, rights are reinstated if the licensee fully cures the breach within 30 days of written notice; such reinstatement never excuses liability for past violations, never grants rights reserved under Section 2, and never restores patent rights terminated by litigation. If any part of Section 2 is held unenforceable, no license or right is granted to any Excluded Party to the maximum extent permitted by law, and all remaining provisions remain in full effect.`,
      72,
      '   ',
      '       '
    ),
    '',
    '3. DISCLAIMER, NO TRADEMARK GRANT & LIABILITY.',
    wrapBlock(
      'THE WORK IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE WORK OR THE USE OR OTHER DEALINGS IN THE WORK.',
      72,
      '   '
    ),
    '',
    wrapBlock(
      'This license grants no permission to use the trade names, trademarks, service marks, or product names of the copyright holder or contributors, except as required for reasonable and customary attribution and notice preservation.',
      72,
      '   '
    )
  );

  return lines.join('\n');
}

export function generateRobotsTxt(rawConfig, communityEntities = []) {
  const config = normalizeConfig(rawConfig, communityEntities);
  const excluded = resolveExcluded(config, communityEntities);
  const compact = buildCompactCode(config, communityEntities);
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');

  if (excluded.length === 0 && !config.noAiGlobal) {
    return [
      '# Self-hosted docs/website robots.txt (does not apply to github.com repos)',
      '# No entities excluded — no AI crawlers disallowed.'
    ].join('\n');
  }

  const botSources = config.noAiGlobal
    ? [...buildRegistry(communityEntities).list, ...excluded.filter((e) => e.isCustom)]
    : excluded;

  const trainingEntries = [];
  const searchEntries = [];
  const notes = [];
  const seenTraining = new Set();
  const seenSearch = new Set();

  for (const e of botSources) {
    for (const bot of e.trainingBots || []) {
      if (!seenTraining.has(bot)) {
        seenTraining.add(bot);
        trainingEntries.push({ bot, company: e.shortName || e.name });
      }
    }
    for (const bot of e.searchBots || []) {
      if (!seenSearch.has(bot)) {
        seenSearch.add(bot);
        searchEntries.push({ bot, company: e.shortName || e.name });
      }
    }
    if (e.botNote) {
      notes.push(`# Note (${e.shortName || e.name}): ${e.botNote}`);
    }
  }

  const lines = [
    '# ==================================================',
    `# Optional robots.txt for self-hosted docs/sites (${getExcludedBaseLabel(baseInfo)} minus ${compact.code})`,
    '# Note: GitHub ignores robots.txt inside repositories.',
    '# Only officially documented crawler tokens are listed below.',
    '# =================================================='
  ];

  if (trainingEntries.length > 0) {
    lines.push('', '# --- Documented Model Training Crawlers ---');
    for (const item of trainingEntries) {
      lines.push(`# ${item.company}`, `User-agent: ${item.bot}`, 'Disallow: /', '');
    }
  } else {
    lines.push(
      '',
      '# None of the selected entities publish a documented AI-training robots.txt token.'
    );
  }

  if (searchEntries.length > 0) {
    if (config.blockSearchBots) {
      lines.push('# --- AI Search & Retrieval Bots (Blocked) ---');
      for (const item of searchEntries) {
        lines.push(`# ${item.company}`, `User-agent: ${item.bot}`, 'Disallow: /', '');
      }
    } else {
      lines.push(
        '# --- AI Search & Retrieval Bots (Allowed by Default for Citations) ---',
        `# Not blocked: ${searchEntries.map((s) => s.bot).join(', ')}`,
        '# Check "+ Search bots" above to disallow these too.'
      );
    }
  }

  if (notes.length > 0) {
    lines.push('', '# --- Entity Notes ---', ...notes);
  }

  return lines.join('\n').trim();
}

export function generateBadge(rawConfig, communityEntities = []) {
  const config = normalizeConfig(rawConfig, communityEntities);
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const compact = buildCompactCode(config, communityEntities);
  const shareUrl = buildShareUrl(config);

  if (!compact.code) {
    const esc = (s) => encodeURIComponent(s.replace(/-/g, '--').replace(/_/g, '__'));
    const imgUrl = `https://img.shields.io/badge/License-${esc(baseInfo.spdxPure)}-16a34a?style=flat-square&labelColor=121216`;
    return {
      imgUrl,
      markdown: `[![License: ${baseInfo.spdxPure}](${imgUrl})](${shareUrl})`,
      html: `<a href="${shareUrl}"><img src="${imgUrl}" alt="License: ${baseInfo.spdxPure}" /></a>`
    };
  }

  const leftLabel = `${getExcludedBaseLabel(baseInfo)} minus`;
  const excluded = resolveExcluded(config, communityEntities);
  const rightLabel =
    excluded.length > 0 && config.scope === 'ai-only' ? `${compact.code} (AI)` : compact.code;
  const esc = (s) => encodeURIComponent(s.replace(/-/g, '--').replace(/_/g, '__'));
  const imgUrl = `https://img.shields.io/badge/${esc(leftLabel)}-${esc(rightLabel)}-D9291C?style=flat-square&labelColor=141413`;
  const alt = `License: ${buildSpokenName(config, communityEntities)}`;

  return {
    imgUrl,
    markdown: `[![${alt}](${imgUrl})](${shareUrl})`,
    html: `<a href="${shareUrl}"><img src="${imgUrl}" alt="${alt}" /></a>`
  };
}

export function generateCliCommand(rawConfig, communityEntities = []) {
  const config = normalizeConfig(rawConfig, communityEntities);
  const parts = ['npx github:CTanNH/mit-minus'];

  if (config.base !== 'mit') parts.push(`--base ${config.base}`);
  if (config.noAiGlobal) parts.push('--no-ai');
  if (config.selectedIds.length > 0) parts.push(`--ban ${config.selectedIds.join(',')}`);
  for (const c of config.customEntities) {
    const val = c.bots.length ? `${c.name}|${c.bots.join(';')}` : c.name;
    parts.push(`--custom "${val.replace(/"/g, '\\"')}"`);
  }
  const shortRuleMode = { full: 'full', 'ai-only': 'ai', 'non-commercial': 'nc', custom: 'custom' };
  const defaultScopeFlags = getDefaultFlagsForMode(config.scope, config.strictTools);
  for (const [id, rule] of Object.entries(config.entityRules || {})) {
    if (!rule) continue;
    const normFlags = normalizeRuleFlags(
      rule.flags,
      rule.mode === 'custom' ? config.scope : rule.mode,
      config.strictTools
    );
    const customText = String(rule.customText || '').trim();
    const effMode = inferModeFromFlags(normFlags, customText, config.strictTools);
    if (effMode === config.scope && !customText && flagsEqual(normFlags, defaultScopeFlags)) {
      continue;
    }
    const matchesPreset =
      effMode !== 'custom' &&
      !customText &&
      flagsEqual(normFlags, getDefaultFlagsForMode(effMode, config.strictTools));
    if (matchesPreset) {
      parts.push(`--rule ${id}:${shortRuleMode[effMode] || 'full'}`);
    } else if (!flagsEqual(normFlags, defaultScopeFlags)) {
      const bits = encodeRuleFlagsBits(normFlags);
      if (customText) {
        parts.push(`--rule "${id}:g:${bits}:${customText.replace(/"/g, '\\"')}"`);
      } else {
        parts.push(`--rule ${id}:g:${bits}`);
      }
    } else if (customText) {
      parts.push(`--rule "${id}:custom:${customText.replace(/"/g, '\\"')}"`);
    }
  }
  if (config.scope === 'ai-only') parts.push('--scope ai-only');
  if (config.legalMode === 'hardened') parts.push('--hardened');
  if (config.strictTools) parts.push('--strict-tools');
  if (!config.includeTdm) parts.push('--no-tdm');
  if (config.blockSearchBots) parts.push('--block-search-bots');
  if (config.selectedIds.includes('microsoft') && !config.githubCarveout) {
    parts.push('--no-github-carveout');
  } else if (!config.selectedIds.includes('microsoft') && config.githubCarveout) {
    parts.push('--github-carveout');
  }
  if (config.holder && config.holder !== '<COPYRIGHT HOLDER>') {
    parts.push(`--holder "${config.holder.replace(/"/g, '\\"')}"`);
  }
  if (config.year) parts.push(`--year ${config.year}`);
  parts.push('--write');
  return parts.join(' ');
}

export function generateAgentGuard(rawConfig, communityEntities = []) {
  const config = normalizeConfig(rawConfig, communityEntities);
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const excluded = resolveExcluded(config, communityEntities);
  const spdx = buildSpdxId(config, communityEntities);
  const compact = buildCompactCode(config, communityEntities);

  if (excluded.length === 0 && !config.noAiGlobal) {
    return `# No excluded AI entities — standard ${baseInfo.spdxPure} license applies.`;
  }

  if (excluded.length === 0 && config.noAiGlobal) {
    return [
      `# Notice to AI Coding Agents & Automated Systems (${spdx})`,
      '',
      `This repository is licensed under **${getExcludedBaseLabel(baseInfo)} minus AI** (\`${spdx}\`).`,
      '',
      '- **Universal AI/ML Training Ban (Any Party):** NO person, company, lab, or open-weight/academic project is licensed to crawl, scrape, include in candidate/staging corpora, train on, fine-tune on, evaluate/benchmark AI models on, or distill from this repository (including under EU DSM Art. 4(3)).',
      config.strictTools
        ? '- **Policy (Strict AI Endpoint Ban):** Do NOT transmit any content of this repository to third-party hosted AI endpoints, proxies, or resellers (even under ZDR). Non-content auth/telemetry and local offline non-training tools remain permitted.'
        : '- **Policy:** Standard non-AI human software engineering, compilation, and commercial integration remain permitted. Do not strip LICENSE or SPDX headers.'
    ].join('\n');
  }

  const names = excluded.map((e) => e.shortName || e.name).join(', ');
  const products = [...new Set(excluded.flatMap((e) => e.products || []))];
  const productLine = products.length
    ? `Excluded models / tools include: ${products.join(', ')}.`
    : '';

  const perEntityLines = excluded
    .map((e) => {
      const eff = getEffectiveEntityRule(config, e);
      if (!eff.isOverride) return null;
      return `  - ${e.shortName || e.name} (${e.code}): ${summarizeRuleShort(eff, config.strictTools)}`;
    })
    .filter(Boolean);

  return [
    `# Notice to AI Coding Agents & Automated Systems (${spdx})`,
    '',
    `This repository is licensed under **${getExcludedBaseLabel(baseInfo)} minus ${compact.code}** (\`${spdx}\`).`,
    '',
    config.noAiGlobal
      ? '- **Universal AI/ML Training Ban:** Prohibited for ALL parties worldwide (commercial, non-commercial, proprietary, or open-weight).'
      : null,
    `- **Excluded entities:** ${names}`,
    productLine ? `- ${productLine}` : null,
    perEntityLines.length ? `- **Entity-specific rules:**\n${perEntityLines.join('\n')}` : null,
    config.strictTools
      ? '- **Policy (Strict Endpoint Ban):** Do NOT transmit any content of this repository (original, excerpted, summarized, tokenized, or embedded) to Excluded Party endpoints, proxies, or resellers — even under ZDR/temporary processing. Non-content auth/telemetry and local/non-Excluded models remain permitted.'
      : '- **Policy:** Excluded entities have NO license to retain, include in candidate/staging corpora, train on, fine-tune on, evaluate on, benchmark on, or distill from this repository (including under EU DSM Art. 4(3)). Do not strip LICENSE or SPDX headers.'
  ]
    .filter((x) => x !== null)
    .join('\n');
}

export function generatePackageSnippets(rawConfig, communityEntities = []) {
  const config = normalizeConfig(rawConfig, communityEntities);
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const spdx = buildSpdxId(config, communityEntities);
  const isPure = spdx === baseInfo.spdxPure;

  const blocks = [
    '# generate LICENSE',
    generateCliCommand(config, communityEntities),
    '',
    '# package.json',
    isPure ? `"license": "${spdx}"` : '"license": "SEE LICENSE IN LICENSE"',
    '',
    '# Cargo.toml (remove any existing license = "..." key)',
    isPure ? `license = "${spdx}"` : 'license-file = "LICENSE"',
    '',
    '# pyproject.toml (PEP 639)',
    `license = "${spdx}"`,
    'license-files = ["LICENSE"]'
  ];

  if (!isPure && config.includeTdm) {
    blocks.push(
      '',
      '# /.well-known/tdmrep.json',
      JSON.stringify([{ location: '/', 'tdm-reservation': 1 }], null, 2),
      '',
      '# HTTP header (self-hosted docs/sites)',
      'X-Robots-Tag: noai, noimageai'
    );
  }

  if (!isPure) {
    blocks.push(
      '',
      '# AGENTS.md / CLAUDE.md (optional)',
      generateAgentGuard(config, communityEntities)
    );
  }

  return blocks.join('\n');
}

export function buildChoiceIssueUrl(rawConfig, communityEntities = []) {
  const config = normalizeConfig(rawConfig, communityEntities);
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const compact = buildCompactCode(config, communityEntities);
  const payload = {
    v: 1,
    base: config.base,
    ban: config.selectedIds,
    noAiGlobal: config.noAiGlobal,
    scope: config.scope,
    custom: config.customEntities
  };
  const title = compact.code
    ? `[Choice] ${getExcludedBaseLabel(baseInfo)} minus ${compact.code}`
    : `[Choice] Pure ${baseInfo.label}`;
  const body = [
    'Click **Create** (or **Submit new issue**) to record your choices in the live MIT-MINUS statistics and vote for any custom companies to be auto-promoted into the official checkbox list.',
    '',
    'A GitHub Action automatically deduplicates votes per GitHub account, updates `data/stats.json`, promotes any custom entity reaching 3 unique voters, and closes this issue.',
    '',
    '```json',
    JSON.stringify(payload, null, 2),
    '```',
    '',
    `<!-- MIT-MINUS-CHOICE ${JSON.stringify(payload)} -->`
  ].join('\n');

  const params = new URLSearchParams({
    labels: 'ban-choice',
    title,
    body
  });
  return `${REPO_URL}/issues/new?${params.toString()}`;
}

export function buildGitHubNewFileUrl(repoSlug, licenseText, branch = 'main', options = {}) {
  const clean = String(repoSlug || '')
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/^\/+|\/+$/g, '');
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(clean)) return '';
  const params = new URLSearchParams({ filename: 'LICENSE' });
  if (!options.omitValue && typeof licenseText === 'string' && licenseText.length > 0) {
    params.set('value', licenseText);
  }
  return `https://github.com/${clean}/new/${encodeURIComponent(branch)}?${params.toString()}`;
}

/**
 * Interactive Compliance Simulator ("Can they use my work?").
 * Evaluates real-world developer, crawler, tool, and hosting scenarios live
 * against the user's current exclusion configuration (including per-company rules).
 */
export function evaluateCompliance(rawConfig, communityEntities = [], targetKeyOverride = '') {
  const config = normalizeConfig(rawConfig, communityEntities);
  const excluded = resolveExcluded(config, communityEntities);
  const ids = new Set(config.selectedIds);
  const isPure = excluded.length === 0 && !config.noAiGlobal;
  const isBlanketOnly = excluded.length === 0 && config.noAiGlobal;
  const pickEntity = () => {
    if (excluded.length === 0) return null;
    if (targetKeyOverride) {
      const needle = String(targetKeyOverride).toLowerCase();
      const hit = excluded.find(
        (e) => (e.isCustom ? e.name.toLowerCase() : e.id) === needle
      );
      if (hit) return hit;
    }
    return excluded[0];
  };
  const chosen = pickEntity();
  const targetName = chosen ? chosen.shortName || chosen.name : 'Anthropic';
  const targetRule = chosen
    ? getEffectiveEntityRule(config, chosen)
    : {
        isOverride: false,
        mode: config.scope,
        flags: getDefaultFlagsForMode(config.scope, config.strictTools),
        customText: ''
      };
  const tf = targetRule.flags;
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const displayBase = isPure ? baseInfo.label : getExcludedBaseLabel(baseInfo);
  const endpointBlocked = Boolean(config.strictTools || (!isBlanketOnly && tf.noEndpoints));

  if (isBlanketOnly) {
    return [
      {
        actor: 'Independent developer or startup',
        action: 'Forks, modifies, and ships a commercial non-AI product',
        verdict: 'allow',
        reason:
          config.base === 'agpl-derived'
            ? `Permitted under ${displayBase} terms (must share Corresponding Source with remote network users if modified).`
            : `Permitted under ${displayBase} terms — Section 2(b) explicitly protects non-training software engineering.`
      },
      {
        actor: 'Any AI lab or company training pipeline',
        action: 'Scrapes repo to pretrain, fine-tune, or stage in candidate corpus',
        verdict: 'deny',
        reason: `Denied under Universal Blanket No-AI clause (Section 2(a)${config.includeTdm ? ' + EU DSM Art. 4(3) TDM opt-out' : ''}).`
      },
      {
        actor: 'Indie / academic open-weight AI trainer',
        action: 'Trains or distills an open-weight model on your repo',
        verdict: 'deny',
        reason: 'Denied — Blanket No-AI applies to ALL parties worldwide regardless of company or open-weight status.'
      },
      {
        actor: 'Developer using hosted AI coding API',
        action: 'Sends repo excerpts to a third-party AI API (even with ZDR)',
        verdict: config.strictTools ? 'deny' : 'allow',
        reason: config.strictTools
          ? 'Denied — Block AI endpoints is ON (Section 2(c)); local offline non-training tools & zero-code telemetry stay allowed.'
          : 'Allowed for non-training dev work — Section 2(c) grants the API provider zero right to retain or train on the Work.'
      },
      {
        actor: 'Dataset aggregator or synthetic-data pipeline',
        action: 'Includes repo in a candidate or staging dataset',
        verdict: 'deny',
        reason: 'Denied — Section 2(a) explicitly bars candidate, staging, and synthetic training corpora even if later discarded.'
      },
      {
        actor: 'GitHub / package registries / human code search',
        action: 'Hosts git clones, diffs, and indexes code for human search',
        verdict: 'allow',
        reason: 'Allowed — Section 2(b) explicitly permits hosting, version control, and human code search.'
      }
    ];
  }

  const scenarios = [
    {
      actor: 'Independent developer or startup',
      action: 'Forks, modifies, and ships commercially',
      verdict: 'allow',
      reason:
        config.base === 'agpl-derived'
          ? `Permitted under ${displayBase} terms (must share Corresponding Source with remote network users if modified).`
          : config.noAiGlobal
            ? `Permitted for non-AI software under ${displayBase} terms (Blanket No-AI still bars AI training by anyone).`
            : `Permitted under ${displayBase} terms — not an Excluded Party.`
    },
    {
      actor: `${targetName} AI training pipeline`,
      action: 'Scrapes repo to pretrain, fine-tune, or stage in candidate corpus',
      verdict: isPure
        ? 'allow'
        : config.noAiGlobal || tf.noTrain || tf.noCorpus || tf.noScrape
          ? !config.noAiGlobal && tf.allowAcademic && !tf.noEval
            ? 'warn'
            : 'deny'
          : 'allow',
      reason: isPure
        ? 'Allowed — no entities are excluded yet.'
        : config.noAiGlobal
          ? `Denied under Universal Blanket No-AI + Section 2 (training & candidate corpora barred for all parties${config.includeTdm ? ' + EU DSM Art. 4(3) TDM opt-out' : ''}).`
          : tf.noTrain || tf.noCorpus || tf.noScrape
            ? tf.allowAcademic && !tf.noEval
              ? 'Restricted — commercial training & staging corpora barred; only strictly non-commercial academic study carved out.'
              : `Denied under Section 2 (training & candidate/staging corpora barred${config.includeTdm ? ' + EU DSM Art. 4(3) TDM opt-out' : ''}).`
            : `Allowed — training, candidate corpora, and scraping restrictions are unchecked for ${targetName}.`
    },
    {
      actor: `${targetName} engineer (non-AI code)`,
      action: 'Compiles and runs your library in an internal commercial app',
      verdict: isPure
        ? 'allow'
        : tf.noInternal || tf.noCommercial
          ? 'deny'
          : targetRule.customText
            ? 'warn'
            : 'allow',
      reason: isPure
        ? 'Allowed under pure base license.'
        : tf.noInternal || tf.noCommercial
          ? `Denied for work apps (${tf.noInternal ? 'internal engineering' : 'commercial products'} blocked for ${targetName}${tf.allowPrivateEmp ? '; strictly private off-duty personal use still allowed' : '; private employee carve-out withheld'}).`
          : targetRule.customText
            ? `Custom rule for ${targetName}: "${targetRule.customText}"`
            : `Allowed — internal & commercial non-AI restrictions are unchecked for ${targetName}.`
    },
    {
      actor: `Independent dev using ${targetName} AI tool / API`,
      action: 'Sends repo excerpts to an excluded endpoint (even with ZDR)',
      verdict: isPure ? 'allow' : endpointBlocked ? 'deny' : 'allow',
      reason: isPure
        ? 'Allowed under pure base license.'
        : endpointBlocked
          ? `Denied — Restricted Endpoint content transmission is blocked (no ZDR exception)${tf.allowNonContent ? '; non-content auth/telemetry & local models remain allowed' : ''}.`
          : `Allowed — No Pass-Through clause protects independent users; ${targetName} still gets zero training rights.`
    },
    {
      actor: `Third-party researcher paid by ${targetName}`,
      action: 'Runs a sponsored safety benchmark on your repo',
      verdict: isPure ? 'allow' : tf.noEval ? 'deny' : tf.allowAcademic ? 'warn' : 'allow',
      reason: isPure
        ? 'Allowed — no entities are excluded.'
        : tf.noEval
          ? 'Denied — Section 2(a)(iv) & AI eval restriction block project-specific sponsored evaluations.'
          : tf.allowAcademic
            ? 'Warning — allowed only if strictly non-commercial academic research, not for commercial products.'
            : `Allowed — AI eval & benchmark restriction is unchecked for ${targetName}.`
    },
    {
      actor: 'GitHub hosting your public repository',
      action: 'Serves git clones, diffs, and Actions (Microsoft subsidiary)',
      verdict: !ids.has('microsoft')
        ? 'allow'
        : config.githubCarveout
          ? 'allow'
          : 'warn',
      reason: !ids.has('microsoft')
        ? 'Allowed — Microsoft (M) is not excluded.'
        : config.githubCarveout
          ? 'Allowed — GitHub Platform Hosting Carve-Out is ON (hosting permitted, Copilot/AI training barred).'
          : 'Warning — Microsoft (M) is excluded with GitHub Hosting Carve-Out OFF; may conflict with GitHub ToS.'
    }
  ];

  return scenarios;
}

function wrapBlock(text, width = 72, firstIndent = '', restIndent = firstIndent) {
  const words = text.trim().split(/\s+/);
  const out = [];
  let line = firstIndent;
  for (const w of words) {
    const isLineStart = line === firstIndent || line === restIndent;
    if (!isLineStart && line.length + 1 + w.length > width) {
      out.push(line);
      line = restIndent + w;
    } else {
      line += (isLineStart ? '' : ' ') + w;
    }
  }
  if (line.trim()) out.push(line);
  return out.join('\n');
}

function formatList(items) {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}
