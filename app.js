import {
  BASE_LICENSES,
  BASE_LICENSE_MAP,
  buildRegistry,
  COLUMN_GROUPS,
  FAMILIES,
  FAMILY_MAP,
  flagsEqual,
  getDefaultFlagsForMode,
  inferModeFromFlags,
  normalizeRuleFlags,
  PERMISSION_MAP,
  PERMISSION_MODES,
  PRESETS,
  RULE_FLAG_GROUPS
} from './src/companies.js';
import {
  buildChoiceIssueUrl,
  buildCompactCode,
  buildEquation,
  buildGitHubNewFileUrl,
  buildShareUrl,
  buildSpdxId,
  buildSpokenName,
  DEFAULT_SITE_URL,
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
} from './src/generator.js';
import { BRAND_VISUALS, FALLBACK_SVG } from './src/icons.js';
import {
  generateInitCliCommand,
  generateRepoConfigJson,
  generateSyncWorkflow,
  OFFICIAL_FEEDS
} from './src/sync.js';
import { createZipBlob } from './src/zip.js';

const RAW_DATA_BASE =
  'https://raw.githubusercontent.com/CTanNH/mit-minus/main/data';

// ---------- Neutral Initial State (Pure MIT unless ?ban=... URL params exist) ----------

const hasQueryParams = window.location.search.length > 1;
const parsed = hasQueryParams ? parseShareParams(window.location.search) : {};
const rawParams = new URLSearchParams(window.location.search);
const initialIds = hasQueryParams ? parsed.selectedIds || [] : [];

const state = {
  base: parsed.base || 'mit',
  selectedIds: new Set(initialIds),
  customEntities: parsed.customEntities || [],
  entityRules: parsed.entityRules || {},
  holder: parsed.holder || '',
  year: parsed.year || String(new Date().getFullYear()),
  scope: parsed.scope || 'full',
  legalMode: parsed.legalMode || 'concise',
  noAiGlobal: Boolean(parsed.noAiGlobal),
  strictTools: Boolean(parsed.strictTools),
  includeTdm: parsed.includeTdm !== false,
  githubCarveout:
    parsed.githubCarveout !== undefined
      ? parsed.githubCarveout
      : initialIds.includes('microsoft'),
  githubCarveoutTouched: parsed.githubCarveout !== undefined,
  blockSearchBots: Boolean(parsed.blockSearchBots),
  soundOn: false,
  showCap: rawParams.get('cap') === '1', // Opt-in only, OFF by default
  radarOpen: rawParams.get('view') === 'radar',
  radarLens: ['backlash', 'tosdr', 'crawler'].includes(rawParams.get('lens'))
    ? rawParams.get('lens')
    : 'backlash',
  radarInspectId: '',
  activeTab: rawParams.get('view') === 'radar' ? 'radar' : 'license',
  catalogQuery: '',
  editingRuleKey: null,
  communityEntities: [],
  stats: null,
  radar: null
};

// ---------- Elements ----------

const el = {
  baseNav: document.getElementById('base-nav'),
  btnCatalog: document.getElementById('btn-catalog'),
  colHeaders: document.getElementById('col-headers'),
  ptable: document.getElementById('ptable'),
  lanthRow: document.getElementById('lanth-row'),
  customRow: document.getElementById('custom-row'),
  familyLegend: document.getElementById('family-legend'),
  btnRadarTop: document.getElementById('btn-radar-top'),
  radarBar: document.getElementById('radar-bar'),
  radarLensButtons: document.querySelectorAll('.rl-btn'),
  btnRadarApply: document.getElementById('btn-radar-apply'),
  btnRadarExit: document.getElementById('btn-radar-exit'),
  panelRadar: document.getElementById('panel-radar'),
  radarUpdated: document.getElementById('radar-updated'),
  radarSources: document.getElementById('radar-sources'),
  radarListTitle: document.getElementById('radar-list-title'),
  radarListCount: document.getElementById('radar-list-count'),
  radarList: document.getElementById('radar-list'),
  radarDetail: document.getElementById('radar-detail'),
  btnRecordTop: document.getElementById('btn-record-top'),
  topStatsLabel: document.getElementById('top-stats-label'),
  heroBase: document.getElementById('hero-base'),
  heroMinus: document.getElementById('hero-minus'),
  heroTerms: document.getElementById('hero-terms'),
  btnCopyHero: document.getElementById('btn-copy-hero'),
  btnDeploy: document.getElementById('btn-deploy'),
  spdxPill: document.getElementById('spdx-pill'),
  spdxText: document.getElementById('spdx-text'),
  presetsContainer: document.getElementById('presets-container'),
  btnInvert: document.getElementById('btn-invert'),
  btnRandom: document.getElementById('btn-random'),
  customForm: document.getElementById('custom-form'),
  customInput: document.getElementById('custom-input'),
  modeButtons: document.querySelectorAll('[data-mode]'),
  scopeButtons: document.querySelectorAll('[data-scope]'),
  btnNoAiGlobal: document.getElementById('btn-noai-global'),
  btnMore: document.getElementById('btn-more'),
  moreDot: document.getElementById('more-dot'),
  morePopover: document.getElementById('more-popover'),
  chkStrict: document.getElementById('chk-strict'),
  chkTdm: document.getElementById('chk-tdm'),
  chkGh: document.getElementById('chk-gh'),
  chkSound: document.getElementById('chk-sound'),
  chkCap: document.getElementById('chk-cap'),
  hoverReadout: document.getElementById('hover-readout'),
  togSearchBots: document.getElementById('tog-search-bots'),
  tabs: document.querySelectorAll('.d-tab'),
  btnCopy: document.getElementById('btn-copy'),
  btnDownload: document.getElementById('btn-download'),
  btnCopyLink: document.getElementById('btn-copy-link'),
  btnStampCard: document.getElementById('btn-stamp-card'),
  inlineMeta: document.getElementById('inline-meta'),
  inputYear: document.getElementById('input-year'),
  inputHolder: document.getElementById('input-holder'),
  panelCode: document.getElementById('panel-code'),
  panelSim: document.getElementById('panel-sim'),
  simTargets: document.getElementById('sim-targets'),
  simGrid: document.getElementById('sim-grid'),
  panelBadge: document.getElementById('panel-badge'),
  outputCode: document.getElementById('output-code'),
  ghMockOwner: document.getElementById('gh-mock-owner'),
  badgePreviewLink: document.getElementById('badge-preview-link'),
  badgePreviewImg: document.getElementById('badge-preview-img'),
  badgeMd: document.getElementById('badge-md'),
  badgeHtml: document.getElementById('badge-html'),
  btnCopyMd: document.getElementById('btn-copy-md'),
  btnCopyHtml: document.getElementById('btn-copy-html'),
  osiIndicator: document.getElementById('osi-indicator'),
  capCorner: document.getElementById('cap-corner'),
  btnFootVote: document.getElementById('btn-foot-vote'),
  shareXLink: document.getElementById('share-x-link'),
  statsStrip: document.getElementById('stats-strip'),
  statsMeta: document.getElementById('stats-meta'),
  statsRisingInline: document.getElementById('stats-rising-inline'),
  statsBars: document.getElementById('stats-bars'),
  btnRecordBottom: document.getElementById('btn-record-bottom'),
  // Per-Company Rule Editor Popover
  rulePopover: document.getElementById('rule-popover'),
  rpSym: document.getElementById('rp-sym'),
  rpName: document.getElementById('rp-name'),
  rpLegal: document.getElementById('rp-legal'),
  rpModes: document.getElementById('rp-modes'),
  rpDropdowns: document.getElementById('rp-dropdowns'),
  rpRemove: document.getElementById('rp-remove'),
  rpReset: document.getElementById('rp-reset'),
  rpDone: document.getElementById('rp-done'),
  rpClose: document.getElementById('rp-close'),
  // 1-Click Deploy & Auto-Sync Modal
  deployModal: document.getElementById('deploy-modal'),
  deployClose: document.getElementById('deploy-close'),
  deployTabs: [...document.querySelectorAll('.dep-tab')],
  depPanelInstant: document.getElementById('dep-panel-instant'),
  depPanelSync: document.getElementById('dep-panel-sync'),
  deployGhForm: document.getElementById('deploy-gh-form'),
  deployRepo: document.getElementById('deploy-repo'),
  deployBranch: document.getElementById('deploy-branch'),
  chkZipSync: document.getElementById('chk-zip-sync'),
  btnDeployZip: document.getElementById('btn-deploy-zip'),
  deployCliCode: document.getElementById('deploy-cli-code'),
  btnDeployCli: document.getElementById('btn-deploy-cli'),
  syncFeedsGrid: document.getElementById('sync-feeds-grid'),
  syncEffectiveReadout: document.getElementById('sync-effective-readout'),
  syncCustomFeed: document.getElementById('sync-custom-feed'),
  syncModePr: document.getElementById('sync-mode-pr'),
  syncModeDirect: document.getElementById('sync-mode-direct'),
  syncSchedWeekly: document.getElementById('sync-sched-weekly'),
  syncSchedDaily: document.getElementById('sync-sched-daily'),
  syncFileTabs: [...document.querySelectorAll('.sf-tab')],
  syncFilePreview: document.getElementById('sync-file-preview'),
  btnSyncCopyFile: document.getElementById('btn-sync-copy-file'),
  btnSyncZip: document.getElementById('btn-sync-zip'),
  syncInitCode: document.getElementById('sync-init-code'),
  btnSyncInitCopy: document.getElementById('btn-sync-init-copy'),
  // Catalog & Poster Modals
  catalogModal: document.getElementById('catalog-modal'),
  catalogSearch: document.getElementById('catalog-search'),
  catalogList: document.getElementById('catalog-list'),
  catalogClose: document.getElementById('catalog-close'),
  cardModal: document.getElementById('card-modal'),
  modalClose: document.getElementById('modal-close'),
  stampCanvas: document.getElementById('stamp-canvas'),
  btnDownloadPng: document.getElementById('btn-download-png'),
  btnCopyPng: document.getElementById('btn-copy-png'),
  hoverTooltip: document.getElementById('hover-tooltip'),
  toast: document.getElementById('toast'),
  mdEq: document.getElementById('md-eq'),
  mdSub: document.getElementById('md-sub'),
  mdView: document.getElementById('md-view'),
  mdCopy: document.getElementById('md-copy')
};

// ---------- Optional Subtle Audio ----------

let audioCtx = null;
function playClick(active) {
  if (!state.soundOn) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(active ? 500 : 320, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(active ? 210 : 170, audioCtx.currentTime + 0.045);
    gain.gain.setValueAtTime(0.055, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.048);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
  } catch {
    // ignore
  }
}

// ---------- Helpers ----------

function isLocalhost() {
  return (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.protocol === 'file:'
  );
}

function getSiteUrl() {
  if (window.location.protocol.startsWith('http') && !isLocalhost()) {
    return `${window.location.origin}${window.location.pathname}`;
  }
  return DEFAULT_SITE_URL;
}

function getRegistry() {
  return buildRegistry(state.communityEntities);
}

function getEffectiveRule(key) {
  const custom = state.entityRules[key];
  const defaultFlags = getDefaultFlagsForMode(state.scope, state.strictTools);
  if (!custom) {
    return { mode: state.scope, flags: defaultFlags, customText: '' };
  }
  const flags = normalizeRuleFlags(
    custom.flags,
    custom.mode === 'custom' ? state.scope : custom.mode,
    state.strictTools
  );
  const customText = String(custom.customText || '');
  const mode = inferModeFromFlags(flags, customText, state.strictTools);
  return { mode, flags, customText };
}

function setEntityRuleFromFlags(key, flags, customText = '') {
  const cleanText = String(customText || '').slice(0, 240);
  const normFlags = normalizeRuleFlags(flags, state.scope, state.strictTools);
  const mode = inferModeFromFlags(normFlags, cleanText, state.strictTools);
  const defaultFlags = getDefaultFlagsForMode(state.scope, state.strictTools);
  const differs =
    mode !== state.scope || Boolean(cleanText.trim()) || !flagsEqual(normFlags, defaultFlags);
  if (!differs) {
    delete state.entityRules[key];
  } else {
    state.entityRules[key] = { mode, flags: normFlags, customText: cleanText };
  }
}

function currentConfig() {
  const { list } = getRegistry();
  const orderedIds = list.map((c) => c.id).filter((id) => state.selectedIds.has(id));
  return normalizeConfig(
    {
      base: state.base,
      selectedIds: orderedIds,
      customEntities: state.customEntities,
      entityRules: state.entityRules,
      holder: state.holder || '<COPYRIGHT HOLDER>',
      year: state.year || String(new Date().getFullYear()),
      scope: state.scope,
      legalMode: state.legalMode,
      noAiGlobal: state.noAiGlobal,
      strictTools: state.strictTools,
      includeTdm: state.includeTdm,
      githubCarveout: state.githubCarveout,
      blockSearchBots: state.blockSearchBots,
      siteUrl: getSiteUrl()
    },
    state.communityEntities
  );
}

let toastTimer;
function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2000);
}

async function copyText(text, label = 'Copied') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(label);
  }
}

function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Saved ${filename}`);
}

function downloadFile(filename, content) {
  downloadBlob(filename, new Blob([content], { type: 'text/plain;charset=utf-8' }));
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function syncUrl(config) {
  try {
    const shareUrl = buildShareUrl({
      ...config,
      siteUrl: `${window.location.origin}${window.location.pathname}`
    });
    const urlObj = new URL(shareUrl);
    if (state.showCap) urlObj.searchParams.set('cap', '1');
    if (state.radarOpen) {
      urlObj.searchParams.set('view', 'radar');
      if (state.radarLens !== 'backlash') urlObj.searchParams.set('lens', state.radarLens);
    }
    window.history.replaceState(null, '', urlObj.pathname + urlObj.search);
  } catch {
    // ignore
  }
}

function getBrandVisual(id) {
  return BRAND_VISUALS[id] || { color: '#52504a', svg: FALLBACK_SVG };
}

// ---------- Tooltip & Non-Intrusive Highlights (NEVER dims grid on tile hover!) ----------

function showTooltip(anchor, title, subtitle) {
  el.hoverTooltip.innerHTML = `<strong>${escapeHtml(title)}</strong>${subtitle ? `<span>${escapeHtml(subtitle)}</span>` : ''}`;
  el.hoverTooltip.hidden = false;
  const rect = anchor.getBoundingClientRect();
  const tip = el.hoverTooltip.getBoundingClientRect();
  const left = Math.max(
    12,
    Math.min(window.innerWidth - tip.width - 12, rect.left + rect.width / 2 - tip.width / 2)
  );
  el.hoverTooltip.style.left = `${left}px`;
  el.hoverTooltip.style.top = `${rect.bottom + 8}px`;
}

function hideTooltip() {
  el.hoverTooltip.hidden = true;
}

function highlightChipTargets(ids = []) {
  const set = new Set(ids);
  for (const tile of document.querySelectorAll('.el-cell[data-company-id]')) {
    tile.classList.toggle('chip-ring', set.has(tile.dataset.companyId));
  }
}

function highlightFamily(familyId) {
  const on = Boolean(familyId);
  document.body.classList.toggle('family-spotlight', on);
  for (const tile of document.querySelectorAll('.el-cell[data-family]')) {
    tile.classList.toggle('is-fam-hit', on && tile.dataset.family === familyId);
  }
}

function toggleCompany(id) {
  const adding = !state.selectedIds.has(id);
  if (adding) {
    state.selectedIds.add(id);
  } else {
    state.selectedIds.delete(id);
    delete state.entityRules[id];
  }
  if (id === 'microsoft' && !state.githubCarveoutTouched) {
    state.githubCarveout = adding;
  }
  playClick(adding);
  closeRulePopover();
  renderAll();
}

function applyPresetById(presetId) {
  const preset = PRESETS.find((p) => p.id === presetId);
  if (!preset) return;
  if (preset.ids.length === 0) {
    state.selectedIds = new Set();
    state.entityRules = {};
    state.customEntities = [];
    state.noAiGlobal = false;
    if (!state.githubCarveoutTouched) state.githubCarveout = false;
    playClick(false);
    closeRulePopover();
    renderAll();
    return;
  }

  // Additive toggle: if any member is not excluded yet, add the preset on top of current selection
  // (so clicking "Big 4 AI" then "MAG7" excludes BOTH); if all members are already excluded, toggle them off.
  const allIncluded = preset.ids.every((id) => state.selectedIds.has(id));
  if (allIncluded) {
    for (const id of preset.ids) {
      state.selectedIds.delete(id);
      delete state.entityRules[id];
    }
  } else {
    for (const id of preset.ids) {
      state.selectedIds.add(id);
    }
  }
  if (!state.githubCarveoutTouched) {
    state.githubCarveout = state.selectedIds.has('microsoft');
  }
  playClick(!allIncluded);
  closeRulePopover();
  renderAll();
}

function openChoiceSubmission() {
  const cfg = currentConfig();
  if (window.MIT_MINUS_STATS_API) {
    fetch(`${window.MIT_MINUS_STATS_API.replace(/\/$/, '')}/record`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        base: cfg.base,
        ban: cfg.selectedIds,
        scope: cfg.scope,
        custom: cfg.customEntities
      })
    }).catch(() => {});
  }
  window.open(buildChoiceIssueUrl(cfg, state.communityEntities), '_blank', 'noopener,noreferrer');
  showToast('Opened GitHub tally');
}

// ---------- Per-Company Permission Editor Popover (Quick Presets + Collapsible Dropdowns) ----------

let activePopoverEntity = null;
let activePopoverAnchor = null;
const openRuleDrops = new Set();

function positionRulePopover(anchorEl) {
  if (el.rulePopover.hidden) return;
  let target = anchorEl;
  if ((!target || !document.contains(target)) && activePopoverEntity && !activePopoverEntity.isCustom) {
    target = document.querySelector(`.el-cell[data-company-id="${activePopoverEntity.id}"]`);
    if (target) activePopoverAnchor = target;
  }
  if (!target || !document.contains(target)) return;
  const r = target.getBoundingClientRect();
  const pr = el.rulePopover.getBoundingClientRect();
  const left = Math.max(
    12,
    Math.min(window.innerWidth - pr.width - 12, r.left + r.width / 2 - pr.width / 2)
  );
  let top = r.bottom + 8;
  if (top + pr.height + 12 > window.innerHeight) {
    const above = r.top - pr.height - 8;
    top = above >= 12 ? above : Math.max(12, window.innerHeight - pr.height - 12);
  }
  el.rulePopover.style.left = `${left}px`;
  el.rulePopover.style.top = `${top}px`;
}

function syncRulePopoverVisuals(key) {
  const rule = getEffectiveRule(key);
  const modeMeta = PERMISSION_MAP.get(rule.mode) || PERMISSION_MODES[0];

  el.rpSym.style.background = modeMeta.color;
  for (const btn of el.rpModes.querySelectorAll('.rp-mode-btn')) {
    btn.classList.toggle('active', btn.dataset.modeId === rule.mode);
  }

  for (const group of RULE_FLAG_GROUPS) {
    const drop = el.rpDropdowns.querySelector(`.rp-drop[data-group="${group.id}"]`);
    if (!drop) continue;
    const total = group.items.length;
    const checkedCount = group.items.filter((i) => Boolean(rule.flags[i.key])).length;
    const pill = drop.querySelector('.rp-drop-pill');
    if (pill) {
      const noun = group.kind === 'allow' ? 'allowed' : 'blocked';
      pill.textContent = `${checkedCount}/${total} ${noun}`;
      pill.className = `rp-drop-pill ${
        checkedCount === 0
          ? 'is-muted'
          : group.kind === 'allow'
            ? 'is-allow'
            : 'is-deny'
      }`;
    }
    for (const item of group.items) {
      const cb = drop.querySelector(`input[data-flag="${item.key}"]`);
      if (cb) cb.checked = Boolean(rule.flags[item.key]);
    }
  }

  const customDrop = el.rpDropdowns.querySelector('.rp-drop[data-group="custom-note"]');
  if (customDrop) {
    const pill = customDrop.querySelector('.rp-drop-pill');
    const hasText = Boolean(rule.customText.trim());
    if (pill) {
      pill.textContent = hasText ? 'Active' : 'Optional';
      pill.className = `rp-drop-pill ${hasText ? '' : 'is-muted'}`;
    }
  }

  const isDefault = !state.entityRules[key];
  if (el.rpReset) el.rpReset.hidden = isDefault;
}

function openRulePopover(entity, anchorEl, initialOpenGroups = []) {
  const key = entity.isCustom ? entity.name.toLowerCase() : entity.id;
  const switchedEntity = state.editingRuleKey !== key;
  state.editingRuleKey = key;
  activePopoverEntity = entity;
  activePopoverAnchor = anchorEl;
  if (switchedEntity) {
    openRuleDrops.clear();
    for (const g of initialOpenGroups) openRuleDrops.add(g);
  }

  const rule = getEffectiveRule(key);
  const modeMeta = PERMISSION_MAP.get(rule.mode) || PERMISSION_MODES[0];

  el.rpSym.textContent = entity.code;
  el.rpSym.style.background = modeMeta.color;
  el.rpName.textContent = entity.shortName || entity.name;
  el.rpLegal.textContent = entity.legalEntities?.[0] || entity.name;

  // Compact 4-pill quick preset bar
  el.rpModes.innerHTML = '';
  for (const m of PERMISSION_MODES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `rp-mode-btn${rule.mode === m.id ? ' active' : ''}`;
    btn.dataset.modeId = m.id;
    btn.title = m.desc;
    btn.style.setProperty('--mode-c', m.color);
    btn.textContent = m.short;
    btn.addEventListener('click', () => {
      if (m.id === 'custom') {
        const cur = getEffectiveRule(key);
        const firstDrop = el.rpDropdowns.querySelector('.rp-drop[data-group="ai"]');
        if (firstDrop && !firstDrop.open) {
          firstDrop.open = true;
          openRuleDrops.add('ai');
        }
        const customDrop = el.rpDropdowns.querySelector('.rp-drop[data-group="custom-note"]');
        if (customDrop && !customDrop.open) {
          customDrop.open = true;
          openRuleDrops.add('custom-note');
        }
        state.entityRules[key] = { mode: 'custom', flags: cur.flags, customText: cur.customText };
        renderOutputs();
        syncRulePopoverVisuals(key);
        positionRulePopover(activePopoverAnchor);
        customDrop?.querySelector('textarea')?.focus();
        return;
      }
      const nextFlags = getDefaultFlagsForMode(m.id, state.strictTools);
      setEntityRuleFromFlags(key, nextFlags, '');
      const ta = el.rpDropdowns.querySelector('.rp-custom-ta');
      if (ta) ta.value = '';
      renderOutputs();
      syncRulePopoverVisuals(key);
    });
    el.rpModes.appendChild(btn);
  }

  // Collapsible dropdown checklists (3 condition groups + Custom Clause)
  el.rpDropdowns.innerHTML = '';
  for (const group of RULE_FLAG_GROUPS) {
    const details = document.createElement('details');
    details.className = `rp-drop${group.kind === 'allow' ? ' is-allow-group' : ''}`;
    details.dataset.group = group.id;
    if (openRuleDrops.has(group.id)) details.open = true;

    details.addEventListener('toggle', () => {
      if (details.open) openRuleDrops.add(group.id);
      else openRuleDrops.delete(group.id);
      requestAnimationFrame(() => positionRulePopover(activePopoverAnchor));
    });

    const summary = document.createElement('summary');
    summary.innerHTML = `
      <span class="rp-drop-l">
        <span class="rp-chev" aria-hidden="true">▸</span>
        <span class="rp-drop-title">${escapeHtml(group.title)}</span>
      </span>
      <span class="rp-drop-pill"></span>
    `;
    details.appendChild(summary);

    const body = document.createElement('div');
    body.className = 'rp-drop-body';

    const bar = document.createElement('div');
    bar.className = 'rp-drop-bar';
    const hintText = group.kind === 'allow' ? 'Checked = permitted carve-out' : 'Checked = prohibited';
    bar.innerHTML = `
      <span>${hintText}</span>
      <span class="rp-drop-bar-acts">
        <button type="button" class="rp-mini-link" data-bulk="all">${group.kind === 'allow' ? 'Allow all' : 'Block all'}</button>
        <button type="button" class="rp-mini-link" data-bulk="none">Clear</button>
      </span>
    `;
    for (const bulkBtn of bar.querySelectorAll('[data-bulk]')) {
      bulkBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const val = bulkBtn.dataset.bulk === 'all';
        const cur = getEffectiveRule(key);
        const nextFlags = { ...cur.flags };
        for (const item of group.items) nextFlags[item.key] = val;
        setEntityRuleFromFlags(key, nextFlags, cur.customText);
        renderOutputs();
        syncRulePopoverVisuals(key);
      });
    }
    body.appendChild(bar);

    const list = document.createElement('div');
    list.className = 'rp-check-list';
    for (const item of group.items) {
      const label = document.createElement('label');
      label.className = 'rp-check-row';
      label.innerHTML = `
        <input type="checkbox" data-flag="${item.key}" ${rule.flags[item.key] ? 'checked' : ''} />
        <span class="rp-check-txt">
          <strong>${escapeHtml(item.label)}</strong>
          <small>${escapeHtml(item.desc)}</small>
        </span>
      `;
      const cb = label.querySelector('input');
      cb.addEventListener('change', () => {
        const cur = getEffectiveRule(key);
        const nextFlags = { ...cur.flags, [item.key]: cb.checked };
        setEntityRuleFromFlags(key, nextFlags, cur.customText);
        renderOutputs();
        syncRulePopoverVisuals(key);
      });
      list.appendChild(label);
    }
    body.appendChild(list);
    details.appendChild(body);
    el.rpDropdowns.appendChild(details);
  }

  // 4th collapsible dropdown: Custom Clause Text
  const customDetails = document.createElement('details');
  customDetails.className = 'rp-drop';
  customDetails.dataset.group = 'custom-note';
  if (openRuleDrops.has('custom-note') || Boolean(rule.customText.trim())) {
    customDetails.open = true;
    openRuleDrops.add('custom-note');
  }
  customDetails.addEventListener('toggle', () => {
    if (customDetails.open) openRuleDrops.add('custom-note');
    else openRuleDrops.delete('custom-note');
    requestAnimationFrame(() => positionRulePopover(activePopoverAnchor));
  });
  customDetails.innerHTML = `
    <summary>
      <span class="rp-drop-l">
        <span class="rp-chev" aria-hidden="true">▸</span>
        <span class="rp-drop-title">Custom Clause</span>
      </span>
      <span class="rp-drop-pill is-muted">Optional</span>
    </summary>
    <div class="rp-drop-body">
      <textarea class="rp-custom-ta" rows="2" maxlength="240" placeholder="Optional extra condition (e.g. No Copilot training; personal IDE use OK)"></textarea>
    </div>
  `;
  const ta = customDetails.querySelector('.rp-custom-ta');
  ta.value = rule.customText || '';
  ta.addEventListener('input', () => {
    const cur = getEffectiveRule(key);
    setEntityRuleFromFlags(key, cur.flags, ta.value);
    renderOutputs();
    syncRulePopoverVisuals(key);
  });
  el.rpDropdowns.appendChild(customDetails);

  el.rpReset.onclick = () => {
    delete state.entityRules[key];
    ta.value = '';
    renderOutputs();
    syncRulePopoverVisuals(key);
  };

  el.rpRemove.onclick = () => {
    if (entity.isCustom) {
      state.customEntities = state.customEntities.filter(
        (c) => c.name.toLowerCase() !== entity.name.toLowerCase()
      );
      delete state.entityRules[key];
      closeRulePopover();
      renderAll();
    } else {
      toggleCompany(entity.id);
    }
  };

  syncRulePopoverVisuals(key);
  el.rulePopover.hidden = false;
  positionRulePopover(anchorEl);
}

function closeRulePopover() {
  state.editingRuleKey = null;
  activePopoverEntity = null;
  activePopoverAnchor = null;
  openRuleDrops.clear();
  el.rulePopover.hidden = true;
}

// ---------- Telemetry Loader ----------

async function fetchJsonWithFallback(filename) {
  const urls = isLocalhost()
    ? [`./data/${filename}`]
    : [`${RAW_DATA_BASE}/${filename}?t=${Date.now()}`, `./data/${filename}`];

  for (const url of urls) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
  }
  return null;
}

async function loadTelemetry() {
  const [statsData, communityData, radarData] = await Promise.all([
    fetchJsonWithFallback('stats.json'),
    fetchJsonWithFallback('community-entities.json'),
    fetchJsonWithFallback('radar.json')
  ]);

  if (communityData && Array.isArray(communityData.entities)) {
    state.communityEntities = communityData.entities;
    if (hasQueryParams && Array.isArray(parsed.selectedIds)) {
      const { map } = getRegistry();
      for (const id of parsed.selectedIds) {
        if (map.has(id)) state.selectedIds.add(id);
      }
    }
  }
  if (statsData) {
    state.stats = statsData;
  }
  if (radarData) {
    state.radar = radarData;
  }
  renderAll();
}

// ---------- Static Scaffolding Renderers ----------

function renderBaseNav() {
  el.baseNav.innerHTML = '';
  for (const b of BASE_LICENSES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `base-link${b.id === state.base ? ' active' : ''}`;
    btn.dataset.base = b.id;
    btn.title = b.summary;
    btn.textContent = b.label;
    btn.addEventListener('click', () => {
      state.base = b.id;
      playClick(true);
      renderAll();
    });
    el.baseNav.appendChild(btn);
  }
}

function renderColumnHeaders() {
  el.colHeaders.innerHTML = '';
  for (const g of COLUMN_GROUPS) {
    const fam = FAMILY_MAP.get(g.family);
    const div = document.createElement('div');
    div.className = 'col-h';
    if (fam) div.style.setProperty('--fam', fam.color);
    div.innerHTML = `<strong>${g.roman}</strong><span>${g.label}</span>`;
    el.colHeaders.appendChild(div);
  }
}

function renderFamilyLegend() {
  el.familyLegend.innerHTML = '';
  const { list } = getRegistry();
  for (const fam of FAMILIES) {
    const famIds = list.filter((c) => c.family === fam.id).map((c) => c.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fam-chip';
    btn.style.setProperty('--fam', fam.color);
    btn.title = `Toggle all ${famIds.length} ${fam.label}`;
    btn.innerHTML = `<span class="fam-dot"></span><span>${escapeHtml(fam.label)}</span>`;

    btn.addEventListener('mouseenter', () => highlightFamily(fam.id));
    btn.addEventListener('mouseleave', () => highlightFamily(null));
    btn.addEventListener('click', () => {
      const allSelected = famIds.every((id) => state.selectedIds.has(id));
      for (const id of famIds) {
        if (allSelected) {
          state.selectedIds.delete(id);
          delete state.entityRules[id];
        } else {
          state.selectedIds.add(id);
        }
      }
      if (!state.githubCarveoutTouched) {
        state.githubCarveout = state.selectedIds.has('microsoft');
      }
      playClick(!allSelected);
      highlightFamily(null);
      renderAll();
    });
    el.familyLegend.appendChild(btn);
  }
}

function renderPresets() {
  el.presetsContainer.innerHTML = '';
  for (const preset of PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-btn';
    btn.dataset.preset = preset.id;
    btn.title = preset.description;
    btn.textContent = preset.label;
    btn.addEventListener('click', () => applyPresetById(preset.id));
    el.presetsContainer.appendChild(btn);
  }
}

function updatePresetHighlight() {
  const currentArr = [...state.selectedIds].sort().join(',');
  for (const btn of el.presetsContainer.querySelectorAll('.preset-btn')) {
    const preset = PRESETS.find((p) => p.id === btn.dataset.preset);
    if (preset?.id === 'none') {
      btn.classList.remove('active', 'included');
      btn.disabled =
        state.selectedIds.size === 0 && state.customEntities.length === 0 && !state.noAiGlobal;
      continue;
    }
    const exactMatch = Boolean(
      preset &&
        state.customEntities.length === 0 &&
        [...preset.ids].sort().join(',') === currentArr
    );
    const allIncluded = Boolean(
      preset &&
        preset.ids.length > 0 &&
        preset.ids.every((id) => state.selectedIds.has(id))
    );
    btn.classList.toggle('active', exactMatch);
    btn.classList.toggle('included', !exactMatch && allIncluded);
    btn.setAttribute('aria-pressed', String(exactMatch || allIncluded));
  }
}

// ---------- Radar Overlay Lens Helpers (WIP) ----------

function getRadarTileSignal(companyId) {
  const rec = state.radar?.entities?.[companyId];
  const lens = state.radarLens;

  if (lens === 'tosdr') {
    const grade = rec?.tosdr?.grade;
    if (!grade) return { sev: 'none', badge: '—', sort: 0, flagged: false, summary: 'Not yet graded on ToS;DR' };
    const map = {
      E: { sev: 'high', sort: 50, flagged: true },
      D: { sev: 'med', sort: 40, flagged: false },
      C: { sev: 'low', sort: 30, flagged: false },
      B: { sev: 'ok', sort: 20, flagged: false },
      A: { sev: 'ok', sort: 10, flagged: false }
    };
    const m = map[grade] || { sev: 'none', sort: 0, flagged: false };
    return {
      sev: m.sev,
      badge: `ToS ${grade}`,
      sort: m.sort,
      flagged: m.flagged,
      summary: `ToS;DR Grade ${grade} (${rec.tosdr.serviceName})`
    };
  }

  if (lens === 'crawler') {
    const cr = rec?.crawler;
    if (!cr) return { sev: 'none', badge: '—', sort: 0, flagged: false, summary: 'No tracked AI training crawler' };
    const statusMap = {
      no: { sev: 'high', badge: 'NO', sort: 50, flagged: true, label: 'Disrespects robots.txt' },
      unclear: { sev: 'med', badge: '?', sort: 40, flagged: true, label: 'Unclear robots.txt respect' },
      unlisted: { sev: 'low', badge: 'BOT', sort: 20, flagged: false, label: 'Bot tracked, unaudited' },
      unknown: { sev: 'low', badge: '?', sort: 20, flagged: false, label: 'Status unknown' },
      yes: { sev: 'ok', badge: 'YES', sort: 10, flagged: false, label: 'Documented robots.txt respect' }
    };
    const m = statusMap[cr.status] || statusMap.unknown;
    const bots = (cr.bots || []).map((b) => b.bot).join(', ');
    return {
      sev: m.sev,
      badge: m.badge,
      sort: m.sort,
      flagged: m.flagged,
      summary: `${m.label}${bots ? ` · ${bots}` : ''}`
    };
  }

  // Default lens: 'backlash' (90d HN controversy receipts)
  const bl = rec?.backlash;
  if (!bl || !bl.receipts?.length) {
    return { sev: 'none', badge: '—', sort: 0, flagged: false, summary: 'No flagged HN threads (90d)' };
  }
  const top = bl.receipts[0];
  const score = (bl.count30d || 0) * 1000 + (top.points || 0) + (top.comments || 0);
  const badge = bl.count30d > 0 ? `${bl.count30d} · 30d` : `${bl.count90d} · 90d`;
  return {
    sev: bl.heat === 'high' ? 'high' : bl.heat === 'med' ? 'med' : 'low',
    badge,
    sort: score,
    flagged: bl.count30d > 0,
    summary: `${top.points}p / ${top.comments}c · ${top.title}`
  };
}

function getRadarApplyTargets() {
  const { list } = getRegistry();
  const ids = [];
  for (const c of list) {
    if (getRadarTileSignal(c.id).flagged) ids.push(c.id);
  }
  if (state.radarLens === 'tosdr') {
    return { ids, label: `+ Ban Grade E (${ids.length})` };
  }
  if (state.radarLens === 'crawler') {
    return { ids, label: `+ Ban No / Unclear (${ids.length})` };
  }
  return { ids, label: `+ Ban 30d Hot (${ids.length})` };
}

function setRadarMode(open, lens = null) {
  state.radarOpen = Boolean(open);
  if (lens && ['backlash', 'tosdr', 'crawler'].includes(lens)) {
    state.radarLens = lens;
  }
  if (state.radarOpen) {
    closeRulePopover();
    state.activeTab = 'radar';
  } else if (state.activeTab === 'radar') {
    state.activeTab = 'license';
  }
  for (const t of el.tabs) {
    const active = t.dataset.tab === state.activeTab;
    t.classList.toggle('active', active);
    t.setAttribute('aria-selected', String(active));
  }
  renderAll();
}

function renderRadarPanel() {
  document.body.classList.toggle('is-radar', state.radarOpen);
  if (el.btnRadarTop) {
    el.btnRadarTop.classList.toggle('active', state.radarOpen);
    el.btnRadarTop.setAttribute('aria-pressed', String(state.radarOpen));
  }
  if (el.radarBar) el.radarBar.hidden = !state.radarOpen;

  for (const btn of el.radarLensButtons || []) {
    const active = btn.dataset.lens === state.radarLens;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  }

  const applyInfo = getRadarApplyTargets();
  if (el.btnRadarApply) {
    el.btnRadarApply.textContent = applyInfo.label;
    el.btnRadarApply.disabled = applyInfo.ids.length === 0;
  }

  if (!state.radarOpen) return;

  const radar = state.radar;
  if (!radar) {
    el.radarUpdated.textContent = 'Radar snapshot unavailable';
    el.radarList.innerHTML = '<p class="rd-empty">Could not load data/radar.json.</p>';
    el.radarDetail.innerHTML = '<p class="rd-empty">Run <code>node scripts/fetch-radar.mjs --write</code> to populate live external signals.</p>';
    return;
  }

  const updatedDate = radar.updatedAt ? radar.updatedAt.slice(0, 10) : '—';
  el.radarUpdated.textContent = `Snapshot ${updatedDate} · ${Object.keys(radar.entities || {}).length}/40 entities with external signals`;

  const src = radar.sources || {};
  el.radarSources.innerHTML = `
    <a class="rwb-src" href="https://hn.algolia.com/" target="_blank" rel="noopener noreferrer"><span class="rwb-dot"></span>HN 90d Receipts · ${src.hnBacklash?.count ?? 0}</a>
    <a class="rwb-src" href="https://tosdr.org/" target="_blank" rel="noopener noreferrer"><span class="rwb-dot"></span>ToS;DR Grades · ${src.tosdr?.count ?? 0}</a>
    <a class="rwb-src" href="https://github.com/ai-robots-txt/ai.robots.txt" target="_blank" rel="noopener noreferrer"><span class="rwb-dot"></span>ai.robots.txt · ${src.aiRobots?.count ?? 0}</a>
    <span class="rwb-src is-wip"><span class="rwb-dot"></span>GitHub LICENSE Δ7d · WIP</span>
  `;

  const { list, map } = getRegistry();
  const rows = list
    .map((company) => ({ company, sig: getRadarTileSignal(company.id) }))
    .filter((item) => item.sig.sort > 0)
    .sort((a, b) => b.sig.sort - a.sig.sort);

  const lensTitles = {
    backlash: 'Recent Developer Backlash (90d HN)',
    tosdr: 'ToS;DR Audited Grades (Worst First)',
    crawler: 'AI Crawler Compliance (ai.robots.txt)'
  };
  el.radarListTitle.textContent = lensTitles[state.radarLens] || 'Flagged Entities';
  el.radarListCount.textContent = `${rows.length} / 40`;

  if (!state.radarInspectId || !map.has(state.radarInspectId)) {
    state.radarInspectId = rows[0]?.company.id || 'anthropic';
  }

  el.radarList.innerHTML = '';
  if (rows.length === 0) {
    el.radarList.innerHTML = '<p class="rd-empty">No entities matched under this lens yet.</p>';
  } else {
    for (const { company, sig } of rows) {
      const banned = state.selectedIds.has(company.id);
      const row = document.createElement('div');
      row.className = `radar-row${state.radarInspectId === company.id ? ' active' : ''}`;
      row.innerHTML = `
        <div class="rr-l">
          <span class="rr-sym">${escapeHtml(company.code)}</span>
          <div class="rr-meta">
            <span class="rr-name">${escapeHtml(company.shortName || company.name)}</span>
            <span class="rr-sub">${escapeHtml(sig.summary)}</span>
          </div>
        </div>
        <div class="rr-r">
          <span class="el-radar-badge sev-${sig.sev}">${escapeHtml(sig.badge)}</span>
          <button type="button" class="rr-ban-btn${banned ? ' banned' : ''}">${banned ? '✓ Banned' : '+ Ban'}</button>
        </div>
      `;
      row.addEventListener('click', (e) => {
        if (e.target.closest('.rr-ban-btn')) {
          e.stopPropagation();
          toggleCompany(company.id);
          return;
        }
        state.radarInspectId = company.id;
        renderAll();
      });
      el.radarList.appendChild(row);
    }
  }

  const target = map.get(state.radarInspectId) || list[0];
  const rec = radar.entities?.[target.id] || {};
  const banned = state.selectedIds.has(target.id);

  const receiptsHtml = rec.backlash?.receipts?.length
    ? rec.backlash.receipts
        .map(
          (r) => `
        <div class="rd-receipt">
          <a class="rd-rec-title" href="${escapeHtml(r.articleUrl || r.hnUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.title)}</a>
          <div class="rd-rec-meta">
            <span>${escapeHtml((r.createdAt || '').slice(0, 10))}</span>
            <span>${r.points} pts · ${r.comments} comments</span>
            <span>ratio ${r.ratio}</span>
            <a href="${escapeHtml(r.hnUrl)}" target="_blank" rel="noopener noreferrer">HN thread ↗</a>
          </div>
        </div>`
        )
        .join('')
    : '<p class="rd-empty">No high-engagement policy/license backlash threads matched on HN in the last 90 days.</p>';

  const tosdrHtml = rec.tosdr
    ? `<div class="rd-fact-row">
        <span><strong>Grade ${escapeHtml(rec.tosdr.grade)}</strong> · ${escapeHtml(rec.tosdr.serviceName)}${rec.tosdr.reviewed ? ' (comprehensively reviewed)' : ''}</span>
        <a href="${escapeHtml(rec.tosdr.url)}" target="_blank" rel="noopener noreferrer">ToS;DR ↗</a>
      </div>`
    : '<p class="rd-empty">Not yet graded on ToS;DR under canonical domain.</p>';

  const crawlerHtml = rec.crawler?.bots?.length
    ? rec.crawler.bots
        .map(
          (b) => `
        <div class="rd-fact-row">
          <span><strong>${escapeHtml(b.bot)}</strong> · robots.txt respect: <strong>${escapeHtml(b.respectRaw)}</strong>${b.function ? ` — ${escapeHtml(b.function)}` : ''}</span>
          ${b.respectUrl || b.operatorUrl ? `<a href="${escapeHtml(b.respectUrl || b.operatorUrl)}" target="_blank" rel="noopener noreferrer">Source ↗</a>` : ''}
        </div>`
        )
        .join('')
    : '<p class="rd-empty">No documented AI training web crawler tracked for this company.</p>';

  el.radarDetail.innerHTML = `
    <div class="rd-head">
      <div class="rd-title-wrap">
        <span class="rd-sym">${escapeHtml(target.code)}</span>
        <div>
          <h3 class="rd-title">${escapeHtml(target.name)}</h3>
          <p class="rd-legal">${escapeHtml(target.legalEntities[0])}</p>
        </div>
      </div>
      <button type="button" id="btn-rd-toggle-ban" class="rr-ban-btn${banned ? ' banned' : ''}">
        ${banned ? '✓ Excluded in LICENSE' : '+ Exclude in LICENSE'}
      </button>
    </div>

    <div class="rd-sec">
      <div class="rd-sec-h">
        <span>Developer Controversy Receipts (HN 90d)</span>
        <span>${rec.backlash ? `${rec.backlash.count30d} in 30d · ${rec.backlash.count90d} in 90d` : '0 hits'}</span>
      </div>
      ${receiptsHtml}
    </div>

    <div class="rd-sec">
      <div class="rd-sec-h">
        <span>Terms of Service Audit (ToS;DR)</span>
        <span>${rec.tosdr ? `Grade ${escapeHtml(rec.tosdr.grade)}` : 'Unrated'}</span>
      </div>
      ${tosdrHtml}
    </div>

    <div class="rd-sec">
      <div class="rd-sec-h">
        <span>AI Crawler Compliance (ai.robots.txt)</span>
        <span>${rec.crawler ? escapeHtml(rec.crawler.status.toUpperCase()) : 'None'}</span>
      </div>
      ${crawlerHtml}
    </div>
  `;

  el.radarDetail.querySelector('#btn-rd-toggle-ban')?.addEventListener('click', () => {
    toggleCompany(target.id);
  });
}

// ---------- 40-Element 2D Periodic Table Renderer ----------

function buildElementCell(company, idx) {
  const banned = state.selectedIds.has(company.id);
  const vis = getBrandVisual(company.id);
  const fam = FAMILY_MAP.get(company.family);
  const rule = getEffectiveRule(company.id);
  const modeMeta = PERMISSION_MAP.get(rule.mode) || PERMISSION_MODES[0];
  const radarSig = state.radarOpen ? getRadarTileSignal(company.id) : null;
  const inspected = state.radarOpen && state.radarInspectId === company.id;

  const tile = document.createElement('div');
  tile.role = 'button';
  tile.tabIndex = 0;
  tile.className = `el-cell${banned ? ' banned' : ''}${radarSig ? ` radar-sev-${radarSig.sev}` : ''}${inspected ? ' is-radar-inspected' : ''}`;
  tile.dataset.companyId = company.id;
  tile.dataset.family = company.family || 'tools';
  tile.setAttribute('aria-pressed', String(state.radarOpen ? inspected : banned));
  if (fam) tile.style.setProperty('--fam', fam.color);
  if (banned && !state.radarOpen) tile.style.setProperty('--rule-color', modeMeta.color);
  if (company.gridRow && company.gridRow <= 4) {
    tile.style.gridColumn = String(company.gridCol);
    tile.style.gridRow = String(company.gridRow);
  }

  const num = String(company.atomic || idx + 1).padStart(2, '0');
  const numSuffix = state.radarOpen && banned ? '<span class="el-ban-dot" title="Currently excluded in LICENSE"></span>' : '';
  const topRight = state.radarOpen
    ? `<span class="el-radar-badge sev-${radarSig.sev}">${escapeHtml(radarSig.badge)}</span>`
    : banned
      ? `<button type="button" class="el-rule-btn" title="Edit permission for ${escapeHtml(company.shortName)}">${escapeHtml(modeMeta.tag)} ▾</button>`
      : `<span class="el-glyph">${vis.svg}</span>`;

  tile.innerHTML = `
    <span class="el-top">
      <span class="el-num">${num}${numSuffix}</span>
      ${topRight}
    </span>
    <span class="el-sym">${escapeHtml(company.code)}</span>
    <span class="el-bot">
      <span class="el-name">${escapeHtml(company.shortName || company.name)}</span>
      <span class="el-mass">${escapeHtml(company.mass || '')}</span>
    </span>
  `;

  tile.addEventListener('click', (e) => {
    if (state.radarOpen) {
      state.radarInspectId = company.id;
      renderAll();
      return;
    }
    if (e.target.closest('.el-rule-btn')) {
      e.stopPropagation();
      openRulePopover(company, tile);
      return;
    }
    toggleCompany(company.id);
  });

  tile.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (state.radarOpen) {
        state.radarInspectId = company.id;
        renderAll();
      } else {
        toggleCompany(company.id);
      }
    }
  });

  // Right-click any selected tile to edit its individual permission!
  tile.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (state.radarOpen) {
      toggleCompany(company.id);
      return;
    }
    if (!state.selectedIds.has(company.id)) {
      state.selectedIds.add(company.id);
      renderAll();
    }
    const freshTile = document.querySelector(`.el-cell[data-company-id="${company.id}"]`) || tile;
    openRulePopover(company, freshTile);
  });

  // Clean status readout on hover — ZERO dimming of neighbor cells!
  tile.addEventListener('mouseenter', () => {
    if (state.radarOpen && radarSig) {
      el.hoverReadout.textContent = `${company.code} · ${radarSig.summary}`;
    } else {
      const ruleLabel = banned ? ` · [${modeMeta.short}]` : '';
      el.hoverReadout.textContent = `${company.code} · ${company.legalEntities[0]}${ruleLabel}`;
    }
  });
  tile.addEventListener('mouseleave', () => {
    el.hoverReadout.textContent = '';
  });

  return tile;
}

function renderPeriodicTable(excluded) {
  const { list } = getRegistry();

  for (const old of el.ptable.querySelectorAll('.el-cell')) old.remove();
  el.lanthRow.innerHTML = '';

  const main30 = list.filter((c) => c.gridRow && c.gridRow <= 4);
  const lanth10 = list.filter((c) => c.gridRow === 5);
  const extraCommunity = list.filter((c) => !c.gridRow);

  main30.forEach((company, idx) => el.ptable.appendChild(buildElementCell(company, idx)));
  lanth10.forEach((company, idx) => el.lanthRow.appendChild(buildElementCell(company, 30 + idx)));

  const customItems = excluded.filter((e) => e.isCustom);
  const showCustomRow = customItems.length > 0 || extraCommunity.length > 0;
  el.customRow.hidden = !showCustomRow;
  el.customRow.innerHTML = '';

  for (const c of extraCommunity) {
    const banned = state.selectedIds.has(c.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'custom-el-tag';
    if (!banned) {
      btn.style.background = '#fff';
      btn.style.color = '#141413';
    }
    btn.innerHTML = `<strong>${escapeHtml(c.code)}</strong><span>${escapeHtml(c.shortName)}</span>`;
    btn.addEventListener('click', () => toggleCompany(c.id));
    el.customRow.appendChild(btn);
  }

  customItems.forEach((item, idx) => {
    const key = item.name.toLowerCase();
    const rule = getEffectiveRule(key);
    const modeMeta = PERMISSION_MAP.get(rule.mode) || PERMISSION_MODES[0];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'custom-el-tag';
    btn.style.setProperty('--rule-color', modeMeta.color);
    btn.title = 'Click to edit permission or remove';
    btn.innerHTML = `<span>${41 + idx}</span><strong>${escapeHtml(item.code)}</strong><span>${escapeHtml(item.name)}</span><span>${escapeHtml(modeMeta.tag)} ▾</span>`;
    btn.addEventListener('click', () => openRulePopover(item, btn));
    el.customRow.appendChild(btn);
  });
}

// ---------- Valley Formula (ALWAYS keeps "minus", click chip to edit per-company rule!) ----------

function renderHero(config, excluded, compact, spdx) {
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const isPure = excluded.length === 0 && !config.noAiGlobal;
  const { map } = getRegistry();

  document.body.classList.toggle('is-pure', isPure);
  const displayBase = isPure ? baseInfo.label : baseInfo.excludedLabel || baseInfo.label;
  el.heroBase.textContent = displayBase;
  el.heroBase.parentElement?.classList.toggle('is-long-base', displayBase.length >= 10);
  el.heroMinus.classList.toggle('pure', isPure);
  el.heroMinus.textContent = isPure ? 'pure' : 'minus';

  el.heroTerms.classList.toggle('pure', isPure);
  el.heroTerms.innerHTML = '';

  const tokens = !isPure ? compact.tokens || [] : [];
  const isCompactFormula = Boolean(compact.isFormula && tokens.length > 8);
  el.heroTerms.classList.toggle('is-formula', isCompactFormula);
  el.heroBase.parentElement?.classList.toggle('is-formula', isCompactFormula);

  if (!isPure) {
    const maxVisible = compact.isFormula ? 26 : 10;
    const visibleTokens = tokens.slice(0, maxVisible);
    visibleTokens.forEach((tok, tokIdx) => {
      const chip = document.createElement('button');
      chip.type = 'button';

      if (tok.isBlanketAi) {
        chip.className = 'eq-el is-blanket-ai';
        chip.innerHTML = `AI<sub>ANY</sub>`;
        chip.addEventListener('mouseenter', () => {
          showTooltip(
            chip,
            'AI · Blanket No-AI Training (Any Party)',
            'Prohibits AI/ML training worldwide regardless of company · Click to turn off'
          );
        });
        chip.addEventListener('mouseleave', hideTooltip);
        chip.addEventListener('click', (e) => {
          e.stopPropagation();
          hideTooltip();
          state.noAiGlobal = false;
          playClick(false);
          renderAll();
        });
        el.heroTerms.appendChild(chip);
        if (visibleTokens.length > 1 && tokIdx === 0) {
          const plus = document.createElement('span');
          plus.className = 'eq-plus';
          plus.setAttribute('aria-hidden', 'true');
          plus.textContent = '+';
          el.heroTerms.appendChild(plus);
        }
        return;
      }

      chip.className = 'eq-el';
      chip.dataset.tokenIds = (tok.ids || []).join(',');

      const singleId = !tok.isGroup && tok.ids?.length === 1 ? tok.ids[0] : null;
      const singleEntity = singleId
        ? map.get(singleId)
        : !tok.isGroup && tok.isCustom
          ? excluded.find((x) => x.isCustom && x.name === tok.names[0])
          : null;
      const ruleKey = singleEntity
        ? singleEntity.isCustom
          ? singleEntity.name.toLowerCase()
          : singleEntity.id
        : null;
      const rule = ruleKey ? getEffectiveRule(ruleKey) : { mode: config.scope };
      const modeMeta = PERMISSION_MAP.get(rule.mode) || PERMISSION_MODES[0];
      chip.style.setProperty('--rule-color', modeMeta.color);

      const subBadge = singleEntity && rule.mode !== 'full' ? `<sub>${escapeHtml(modeMeta.tag)}</sub>` : '';
      chip.innerHTML = `${escapeHtml(tok.text)}${subBadge}`;

      const tipTitle = tok.label
        ? `${tok.text} (${tok.tickers.join(' · ')})`
        : tok.isGroup
          ? `${tok.text} (${tok.tickers.join(' · ')})`
          : `${tok.text} · ${tok.names.join(', ')}`;
      const tipSub = singleEntity
        ? `${modeMeta.short} · Click to edit rule`
        : `${tok.names.join(', ')} · Click to remove`;

      chip.addEventListener('mouseenter', () => {
        highlightChipTargets(tok.ids || []);
        showTooltip(chip, tipTitle, tipSub);
      });
      chip.addEventListener('mouseleave', () => {
        highlightChipTargets([]);
        hideTooltip();
      });
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        hideTooltip();
        highlightChipTargets([]);
        if (singleEntity) {
          openRulePopover(singleEntity, chip);
        } else {
          // Bloc or chemical-formula group chip: remove all members in this group
          for (const id of tok.ids || []) {
            state.selectedIds.delete(id);
            delete state.entityRules[id];
          }
          if (tok.customNames?.length) {
            const drop = new Set(tok.customNames.map((n) => n.toLowerCase()));
            state.customEntities = state.customEntities.filter((c) => !drop.has(c.name.toLowerCase()));
            for (const key of drop) delete state.entityRules[key];
          }
          renderAll();
        }
      });
      el.heroTerms.appendChild(chip);
    });

    if (tokens.length > maxVisible) {
      const more = document.createElement('span');
      more.className = 'eq-el eq-el-more';
      more.textContent = `+${tokens.length - maxVisible}`;
      el.heroTerms.appendChild(more);
    }
  }

  el.spdxText.textContent = spdx;
  el.spdxPill.dataset.spdx = spdx;
}

// ---------- Searchable Catalog Modal ----------

function renderCatalogModal() {
  const { list } = getRegistry();
  const q = state.catalogQuery.trim().toLowerCase();
  const filtered = list.filter((c) => {
    if (!q) return true;
    const hay = [
      c.code,
      c.name,
      c.shortName,
      c.subtitle,
      c.family,
      ...c.legalEntities,
      ...(c.products || []),
      ...(c.trainingBots || [])
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });

  el.catalogList.innerHTML = '';
  for (const company of filtered) {
    const banned = state.selectedIds.has(company.id);
    const fam = FAMILY_MAP.get(company.family);
    const row = document.createElement('button');
    row.type = 'button';
    row.className = `cat-row${banned ? ' banned' : ''}`;
    if (fam) row.style.setProperty('--fam', fam.color);

    const bots = company.trainingBots?.length ? ` · ${company.trainingBots.join(', ')}` : '';
    row.innerHTML = `
      <span class="cat-sym">${escapeHtml(company.code)}</span>
      <span class="cat-info">
        <strong>${escapeHtml(company.name)}</strong>
        <small>${escapeHtml(company.legalEntities[0])}${escapeHtml(bots)}</small>
      </span>
    `;
    row.addEventListener('click', () => {
      toggleCompany(company.id);
      renderCatalogModal();
    });
    el.catalogList.appendChild(row);
  }
}

// ---------- Compliance Simulator & Document ----------

let simTargetKey = '';

function renderSimulator(config, excluded) {
  if (excluded.length > 1) {
    const validKeys = excluded.map((e) => (e.isCustom ? e.name.toLowerCase() : e.id));
    if (!simTargetKey || !validKeys.includes(simTargetKey)) {
      simTargetKey = validKeys[0];
    }
    el.simTargets.hidden = false;
    el.simTargets.innerHTML = '<span class="sim-t-lbl">Inspect entity:</span>';
    for (const entity of excluded.slice(0, 12)) {
      const key = entity.isCustom ? entity.name.toLowerCase() : entity.id;
      const rule = getEffectiveRule(key);
      const modeMeta = PERMISSION_MAP.get(rule.mode) || PERMISSION_MODES[0];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sim-t-btn${simTargetKey === key ? ' active' : ''}`;
      btn.style.setProperty('--rule-color', modeMeta.color);
      btn.textContent = `${entity.code} · ${entity.shortName || entity.name}`;
      btn.addEventListener('click', () => {
        simTargetKey = key;
        renderSimulator(config, excluded);
      });
      el.simTargets.appendChild(btn);
    }
  } else {
    simTargetKey = excluded[0] ? (excluded[0].isCustom ? excluded[0].name.toLowerCase() : excluded[0].id) : '';
    el.simTargets.hidden = true;
    el.simTargets.innerHTML = '';
  }

  const scenarios = evaluateCompliance(config, state.communityEntities, simTargetKey);
  const labels = { allow: '✓ ALLOW', deny: '✕ DENY', warn: '⚠ WARN' };
  el.simGrid.innerHTML = '';
  for (const s of scenarios) {
    const card = document.createElement('div');
    card.className = 'sim-card';
    card.innerHTML = `
      <div class="sim-top">
        <span class="sim-actor">${escapeHtml(s.actor)}</span>
        <span class="sim-verdict ${s.verdict}">${labels[s.verdict]}</span>
      </div>
      <div class="sim-action">${escapeHtml(s.action)}</div>
      <div class="sim-reason">${escapeHtml(s.reason)}</div>
    `;
    el.simGrid.appendChild(card);
  }
}

function renderControls() {
  for (const b of el.baseNav.querySelectorAll('.base-link')) {
    b.classList.toggle('active', b.dataset.base === state.base);
  }
  for (const b of el.modeButtons) b.classList.toggle('active', b.dataset.mode === state.legalMode);
  for (const b of el.scopeButtons) b.classList.toggle('active', b.dataset.scope === state.scope);
  const scopeSeg = el.scopeButtons[0]?.parentElement;
  if (scopeSeg) {
    const hasEntities = state.selectedIds.size > 0 || state.customEntities.length > 0;
    scopeSeg.classList.toggle('is-idle', !hasEntities && state.noAiGlobal);
    scopeSeg.title =
      !hasEntities && state.noAiGlobal
        ? 'Default scope for named company tiles (select any company above to apply)'
        : 'Default exclusion scope for selected companies';
  }
  if (el.btnNoAiGlobal) {
    el.btnNoAiGlobal.classList.toggle('active', state.noAiGlobal);
    el.btnNoAiGlobal.setAttribute('aria-pressed', String(state.noAiGlobal));
  }

  el.chkStrict.checked = state.strictTools;
  el.chkTdm.checked = state.includeTdm;
  el.chkGh.checked = state.githubCarveout;
  el.chkSound.checked = state.soundOn;
  el.chkCap.checked = state.showCap;

  const hasCustomOpt =
    state.legalMode === 'hardened' ||
    state.strictTools ||
    !state.includeTdm ||
    state.soundOn ||
    state.showCap;
  el.moreDot.hidden = !hasCustomOpt;

  el.togSearchBots.classList.toggle('on', state.blockSearchBots);
  el.togSearchBots.setAttribute('aria-pressed', String(state.blockSearchBots));
}

// Single-pass longest-first alternation regex: never corrupts HTML even if a custom
// entity is named "span", "class", "ban", or is a substring of another legal entity!
function renderHighlightedLicense(text, excluded, spdx) {
  const html = escapeHtml(text);
  const terms = new Set([spdx]);
  for (const e of excluded) {
    for (const legal of e.legalEntities || []) {
      if (legal.length >= 3) terms.add(legal);
    }
  }
  const patterns = [...terms]
    .sort((a, b) => b.length - a.length)
    .map((term) =>
      escapeHtml(term)
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\s+/g, '\\s+')
    )
    .filter(Boolean);
  if (patterns.length === 0) return html;
  return html.replace(new RegExp(patterns.join('|'), 'g'), '<span class="hl-ban">$&</span>');
}

function switchTab(tabName) {
  state.activeTab = tabName;
  state.radarOpen = tabName === 'radar';
  for (const t of el.tabs) {
    const active = t.dataset.tab === tabName;
    t.classList.toggle('active', active);
    t.setAttribute('aria-selected', String(active));
  }
  renderOutputs();
}

function renderOutputs() {
  const config = currentConfig();
  const excluded = resolveExcluded(config, state.communityEntities);
  const compact = buildCompactCode(config, state.communityEntities);
  const spdx = buildSpdxId(config, state.communityEntities);
  const shareUrl = buildShareUrl(config);
  const isPure = excluded.length === 0 && !config.noAiGlobal;

  renderRadarPanel();
  renderPeriodicTable(excluded);
  renderHero(config, excluded, compact, spdx);
  renderControls();
  renderSimulator(config, excluded);

  const licenseText = generateLicense(config, state.communityEntities);
  const robotsText = generateRobotsTxt(config, state.communityEntities);
  const badge = generateBadge(config, state.communityEntities);

  const isBadgeTab = state.activeTab === 'badge';
  const isSimTab = state.activeTab === 'sim';
  const isRadarTab = state.activeTab === 'radar';
  el.panelCode.hidden = isBadgeTab || isSimTab || isRadarTab;
  el.panelSim.hidden = !isSimTab;
  el.panelBadge.hidden = !isBadgeTab;
  if (el.panelRadar) el.panelRadar.hidden = !isRadarTab;
  el.inlineMeta.hidden = isBadgeTab || isSimTab || isRadarTab || state.activeTab === 'setup';
  el.togSearchBots.hidden = state.activeTab !== 'robots';

  const ownerPreview =
    (state.holder || 'you')
      .replace(/^@/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '')
      .slice(0, 18) || 'you';
  el.ghMockOwner.textContent = ownerPreview;
  el.badgePreviewLink.href = shareUrl;
  if (el.badgePreviewImg.getAttribute('src') !== badge.imgUrl) {
    el.badgePreviewImg.src = badge.imgUrl;
  }
  el.badgeMd.textContent = badge.markdown;
  el.badgeHtml.textContent = badge.html;

  if (isBadgeTab) {
    el.btnCopy.textContent = 'Copy MD';
    el.btnDownload.hidden = true;
  } else if (isSimTab) {
    el.btnCopy.textContent = 'Copy';
    el.btnDownload.hidden = false;
  } else if (state.activeTab === 'robots') {
    el.btnCopy.textContent = 'Copy';
    el.btnDownload.hidden = false;
    el.outputCode.textContent = robotsText;
  } else if (state.activeTab === 'setup') {
    el.btnCopy.textContent = 'Copy';
    el.btnDownload.hidden = true;
    el.outputCode.textContent = generatePackageSnippets(config, state.communityEntities);
  } else {
    el.btnCopy.textContent = 'Copy';
    el.btnDownload.hidden = false;
    el.outputCode.innerHTML = isPure
      ? escapeHtml(licenseText)
      : renderHighlightedLicense(licenseText, excluded, spdx);
  }

  el.osiIndicator.textContent = isPure
    ? 'OSI'
    : config.noAiGlobal
      ? excluded.length > 0
        ? `−AI+${excluded.length}`
        : '−AI'
      : `−${excluded.length}`;
  el.osiIndicator.classList.toggle('pure', isPure);

  if (el.mdEq && el.mdSub) {
    el.mdEq.textContent = buildEquation(config, state.communityEntities);
    el.mdSub.textContent = isPure
      ? 'Tap companies above to exclude'
      : excluded.length === 0 && config.noAiGlobal
        ? `Blanket No-AI · ${spdx}`
        : `${config.noAiGlobal ? 'Blanket No-AI + ' : ''}${excluded.length} excluded · ${spdx}`;
  }

  const capVal = state.showCap ? formatValuationShort(sumValuationB(excluded)) : '';
  el.capCorner.textContent = capVal;
  el.capCorner.hidden = !capVal;

  const spoken = buildSpokenName(config, state.communityEntities);
  const xText = isPure
    ? `${spoken}:`
    : `${buildEquation(config, state.communityEntities)}:`;
  el.shareXLink.href = `https://x.com/intent/tweet?text=${encodeURIComponent(xText)}&url=${encodeURIComponent(shareUrl)}`;

  syncUrl(config);
}

// ---------- Community Stats ----------

function renderStatsStrip() {
  const stats = state.stats;
  const { map } = getRegistry();

  if (!stats || stats.totalSamples === 0) {
    el.statsStrip.hidden = true;
    if (el.topStatsLabel) el.topStatsLabel.textContent = '';
    return;
  }

  el.statsStrip.hidden = false;
  el.statsMeta.textContent = `${stats.totalSamples} recorded`;
  if (el.topStatsLabel) el.topStatsLabel.textContent = String(stats.totalSamples);

  el.statsBars.innerHTML = '';
  const ranked = Object.entries(stats.entities || {})
    .sort((a, b) => a[1].rank - b[1].rank)
    .slice(0, 6);

  for (const [id, info] of ranked) {
    const entity = map.get(id);
    if (!entity) continue;
    const bar = document.createElement('div');
    bar.className = 's-bar';
    bar.innerHTML = `
      <div class="s-bar-top">
        <span>[${escapeHtml(entity.code)}] ${escapeHtml(entity.shortName || entity.name)}</span>
        <span class="s-bar-pct">${info.percent}%</span>
      </div>
      <div class="s-track"><div class="s-fill" style="width:${Math.min(100, info.percent)}%"></div></div>
    `;
    el.statsBars.appendChild(bar);
  }

  el.statsRisingInline.innerHTML = '';
  for (const item of (stats.trendingCustom || []).slice(0, 4)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rising-chip';
    btn.textContent = `${item.name} ${item.count}/${item.threshold} +`;
    btn.addEventListener('click', () => {
      if (!state.customEntities.some((c) => c.name.toLowerCase() === item.name.toLowerCase())) {
        state.customEntities.push({ name: item.name, bots: item.bots || [] });
        renderAll();
      }
      openChoiceSubmission();
    });
    el.statsRisingInline.appendChild(btn);
  }
}

function renderAll() {
  updatePresetHighlight();
  renderOutputs();
  renderStatsStrip();
}

// ---------- Share Poster Canvas ----------

function drawStampCard() {
  const canvas = el.stampCanvas;
  const ctx = canvas.getContext('2d');
  const config = currentConfig();
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const excluded = resolveExcluded(config, state.communityEntities);
  const compact = buildCompactCode(config, state.communityEntities);
  const spdx = buildSpdxId(config, state.communityEntities);
  const isPure = excluded.length === 0 && !config.noAiGlobal;

  ctx.fillStyle = '#F3F1EB';
  ctx.fillRect(0, 0, 1200, 630);
  ctx.strokeStyle = 'rgba(20, 20, 19, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, 1136, 566);

  ctx.fillStyle = '#868279';
  ctx.font = '600 14px "JetBrains Mono", monospace';
  ctx.fillText('MIT-MINUS  ·  PERIODIC TABLE OF LICENSE EXCLUSIONS', 68, 78);

  const posterBaseLabel = isPure ? baseInfo.label : baseInfo.excludedLabel || baseInfo.label;
  ctx.fillStyle = '#141413';
  const baseFontPx = posterBaseLabel.length >= 10 ? 74 : 108;
  ctx.font = `400 ${baseFontPx}px "Instrument Serif", Georgia, serif`;
  ctx.fillText(posterBaseLabel, 68, 206);
  const baseW = ctx.measureText(posterBaseLabel).width;

  const op = isPure ? 'pure' : 'minus';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  const opW = ctx.measureText(op).width + 36;
  const opX = Math.min(480, 68 + baseW + 22);
  ctx.fillStyle = isPure ? '#147A42' : '#D9291C';
  ctx.fillRect(opX, 148, opW, 48);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(op, opX + 18, 181);

  if (compact.code) {
    const codeX = opX + opW + 20;
    const maxCodeW = 1132 - codeX;
    let codeSize = 58;
    ctx.font = `700 ${codeSize}px "Space Grotesk", sans-serif`;
    while (codeSize > 24 && ctx.measureText(compact.code).width > maxCodeW) {
      codeSize -= 3;
      ctx.font = `700 ${codeSize}px "Space Grotesk", sans-serif`;
    }
    ctx.fillStyle = '#D9291C';
    ctx.fillText(compact.code, codeX, 196);
  }

  let x = 68;
  const y = 262;
  const sortedExcluded = [...excluded].sort(
    (a, b) => a.code.localeCompare(b.code) || a.name.localeCompare(b.name)
  );
  if (config.noAiGlobal) {
    ctx.fillStyle = '#141413';
    ctx.fillRect(x, y, 142, 142);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText('ANY PARTY', x + 14, y + 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 48px "JetBrains Mono", monospace';
    ctx.fillText('AI', x + 14, y + 86);
    ctx.font = '600 14px "Space Grotesk", sans-serif';
    ctx.fillText('No AI Training', x + 14, y + 122);
    x += 153;
  }
  const slotLimit = config.noAiGlobal ? 6 : 7;
  const maxTiles = sortedExcluded.length > slotLimit ? slotLimit - 1 : slotLimit;
  for (const entity of sortedExcluded.slice(0, maxTiles)) {
    const ruleKey = entity.isCustom ? entity.name.toLowerCase() : entity.id;
    const rule = getEffectiveRule(ruleKey);
    const modeMeta = PERMISSION_MAP.get(rule.mode) || PERMISSION_MODES[0];

    ctx.fillStyle = modeMeta.color;
    ctx.fillRect(x, y, 142, 142);
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(modeMeta.tag, x + 14, y + 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 48px "Space Grotesk", sans-serif';
    ctx.fillText(entity.code, x + 14, y + 86);
    ctx.font = '600 15px "Space Grotesk", sans-serif';
    ctx.fillText((entity.shortName || entity.name).slice(0, 14), x + 14, y + 122);
    x += 153;
  }

  if (sortedExcluded.length > maxTiles) {
    const rem = sortedExcluded.length - maxTiles;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, 142, 142);
    ctx.strokeStyle = '#D9291C';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, 140, 140);
    ctx.fillStyle = '#D9291C';
    ctx.font = '700 38px "JetBrains Mono", monospace';
    ctx.fillText(`+${rem}`, x + 18, y + 82);
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillStyle = '#52504A';
    ctx.fillText(`${sortedExcluded.length} excluded`, x + 18, y + 116);
  }

  ctx.strokeStyle = 'rgba(20, 20, 19, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(68, 504);
  ctx.lineTo(1132, 504);
  ctx.stroke();

  ctx.fillStyle = '#52504A';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('ctannh.github.io/mit-minus', 68, 550);
  let spdxSize = 18;
  ctx.font = `600 ${spdxSize}px "JetBrains Mono", monospace`;
  while (spdxSize > 11 && ctx.measureText(spdx).width > 720) {
    spdxSize -= 1;
    ctx.font = `600 ${spdxSize}px "JetBrains Mono", monospace`;
  }
  ctx.fillStyle = '#141413';
  ctx.textAlign = 'right';
  ctx.fillText(spdx, 1132, 550);
  ctx.textAlign = 'left';
}

// ---------- 1-Click Deploy & Auto-Sync Bot Actions ----------

const syncUi = {
  tab: 'instant',
  fileTab: 'config',
  feeds: new Set(),
  userTouchedFeeds: false,
  customUrl: '',
  mode: 'pr',
  schedule: 'weekly'
};

function detectMatchingFeeds(selectedIds) {
  const sel = new Set(selectedIds || []);
  const matched = new Set();
  for (const feed of OFFICIAL_FEEDS) {
    if (feed.dynamic) continue;
    if (
      feed.defaultEntities.length > 0 &&
      feed.defaultEntities.every((id) => sel.has(id))
    ) {
      matched.add(feed.id);
    }
  }
  return matched;
}

function getActiveSyncSubscriptions() {
  const subs = [...syncUi.feeds];
  const custom = syncUi.customUrl.trim();
  if (/^https:\/\//i.test(custom)) subs.push(custom);
  return subs;
}

function renderSyncModalState() {
  const cfg = currentConfig();
  const subs = getActiveSyncSubscriptions();
  const opts = { subscribe: subs, mode: syncUi.mode, schedule: syncUi.schedule };

  // Compute live net effective entities (subscribed official feeds ∪ current exclusions)
  const netIds = new Set(cfg.selectedIds);
  for (const slug of syncUi.feeds) {
    const f = OFFICIAL_FEEDS.find((x) => x.id === slug);
    if (f) f.defaultEntities.forEach((id) => netIds.add(id));
  }
  const netCfg = normalizeConfig({ ...cfg, selectedIds: [...netIds] }, state.communityEntities);
  const netEq = buildEquation(netCfg, state.communityEntities);
  const extraFromFeeds = [...netIds].filter((id) => !cfg.selectedIds.includes(id)).length;
  if (el.syncEffectiveReadout) {
    const totalEntities = netIds.size + cfg.customEntities.length;
    const extraNote =
      extraFromFeeds > 0 ? ` (+${extraFromFeeds} from subscribed feeds)` : '';
    const scopeSummary =
      cfg.noAiGlobal && totalEntities === 0
        ? 'Blanket No-AI (Any Party)'
        : cfg.noAiGlobal
          ? `Blanket No-AI + ${totalEntities} entities${extraNote}`
          : `${totalEntities} entities${extraNote}`;
    el.syncEffectiveReadout.textContent = `Effective sync target: ${netEq} · ${scopeSummary}`;
  }

  el.syncFeedsGrid.innerHTML = '';
  for (const feed of OFFICIAL_FEEDS) {
    const active = syncUi.feeds.has(feed.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `feed-pill${active ? ' active' : ''}`;
    btn.setAttribute('aria-pressed', String(active));
    btn.innerHTML = `<strong><span>${escapeHtml(feed.id)}</span><span>${active ? '✓' : '+'}</span></strong><small>${escapeHtml(feed.description)}</small>`;
    btn.addEventListener('click', () => {
      syncUi.userTouchedFeeds = true;
      if (syncUi.feeds.has(feed.id)) syncUi.feeds.delete(feed.id);
      else syncUi.feeds.add(feed.id);
      renderSyncModalState();
    });
    el.syncFeedsGrid.appendChild(btn);
  }

  el.syncModePr.classList.toggle('active', syncUi.mode === 'pr');
  el.syncModeDirect.classList.toggle('active', syncUi.mode === 'direct');
  el.syncSchedWeekly.classList.toggle('active', syncUi.schedule === 'weekly');
  el.syncSchedDaily.classList.toggle('active', syncUi.schedule === 'daily');

  const content =
    syncUi.fileTab === 'workflow'
      ? generateSyncWorkflow({ mode: syncUi.mode, schedule: syncUi.schedule })
      : generateRepoConfigJson(cfg, opts);
  el.syncFilePreview.textContent = content;
  el.syncInitCode.textContent = generateInitCliCommand(cfg, opts);
}

function setDeployTab(tab) {
  syncUi.tab = tab;
  for (const btn of el.deployTabs) {
    const active = btn.dataset.depTab === tab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  }
  el.depPanelInstant.hidden = tab !== 'instant';
  el.depPanelSync.hidden = tab !== 'sync';
  if (tab === 'sync') renderSyncModalState();
}

function openDeployModal(initialTab = 'instant') {
  const cfg = currentConfig();
  if (!syncUi.userTouchedFeeds) {
    syncUi.feeds = detectMatchingFeeds(cfg.selectedIds);
  }
  el.deployCliCode.textContent = generateCliCommand(cfg, state.communityEntities);
  setDeployTab(initialTab);
  el.deployModal.showModal();
}

function downloadRepoZip(includeSyncBot) {
  const cfg = currentConfig();
  const compact = buildCompactCode(cfg, state.communityEntities);
  const spdx = buildSpdxId(cfg, state.communityEntities);
  const files = [
    { name: 'LICENSE', content: generateLicense(cfg, state.communityEntities) + '\n' },
    { name: 'AGENTS.md', content: generateAgentGuard(cfg, state.communityEntities) + '\n' },
    {
      name: '.well-known/tdmrep.json',
      content: JSON.stringify([{ location: '/', 'tdm-reservation': 1 }], null, 2) + '\n'
    },
    { name: 'robots.txt', content: generateRobotsTxt(cfg, state.communityEntities) + '\n' },
    { name: 'SETUP.md', content: generatePackageSnippets(cfg, state.communityEntities) + '\n' }
  ];
  if (includeSyncBot) {
    const subs = getActiveSyncSubscriptions();
    files.push({
      name: 'mit-minus.json',
      content: generateRepoConfigJson(cfg, { subscribe: subs })
    });
    files.push({
      name: '.github/workflows/mit-minus-sync.yml',
      content: generateSyncWorkflow({ mode: syncUi.mode, schedule: syncUi.schedule })
    });
  }
  const blob = createZipBlob(files);
  downloadBlob(`mit-minus-${compact.code || 'pure'}-${spdx.slice(-8)}.zip`, blob);
}

el.btnDeploy.addEventListener('click', () => openDeployModal('instant'));
el.deployClose.addEventListener('click', () => el.deployModal.close());
el.deployModal.addEventListener('click', (e) => {
  if (e.target === el.deployModal) el.deployModal.close();
});

for (const btn of el.deployTabs) {
  btn.addEventListener('click', () => setDeployTab(btn.dataset.depTab));
}

for (const btn of el.syncFileTabs) {
  btn.addEventListener('click', () => {
    syncUi.fileTab = btn.dataset.syncFile;
    for (const b of el.syncFileTabs) b.classList.toggle('active', b === btn);
    renderSyncModalState();
  });
}

el.syncCustomFeed.addEventListener('input', () => {
  syncUi.customUrl = el.syncCustomFeed.value;
  renderSyncModalState();
});
el.syncModePr.addEventListener('click', () => {
  syncUi.mode = 'pr';
  renderSyncModalState();
});
el.syncModeDirect.addEventListener('click', () => {
  syncUi.mode = 'direct';
  renderSyncModalState();
});
el.syncSchedWeekly.addEventListener('click', () => {
  syncUi.schedule = 'weekly';
  renderSyncModalState();
});
el.syncSchedDaily.addEventListener('click', () => {
  syncUi.schedule = 'daily';
  renderSyncModalState();
});
el.btnSyncCopyFile.addEventListener('click', () => {
  const label =
    syncUi.fileTab === 'workflow' ? 'Copied workflow YAML' : 'Copied mit-minus.json';
  copyText(el.syncFilePreview.textContent, label);
});
el.btnSyncZip.addEventListener('click', () => downloadRepoZip(true));
el.btnSyncInitCopy.addEventListener('click', () => {
  copyText(el.syncInitCode.textContent, 'Copied init command');
});

el.deployGhForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const cfg = currentConfig();
  const license = generateLicense(cfg, state.communityEntities);
  const branch = el.deployBranch.value || 'main';
  const fullUrl = buildGitHubNewFileUrl(el.deployRepo.value, license, branch);
  if (!fullUrl) {
    showToast('Enter owner/repo (e.g. CTanNH/my-app)');
    return;
  }
  // GitHub rejects query strings above ~8KB with HTTP 414; copy LICENSE & open blank editor cleanly.
  if (fullUrl.length > 7400) {
    const blankUrl = buildGitHubNewFileUrl(el.deployRepo.value, '', branch, { omitValue: true });
    await copyText(license, 'LICENSE copied — press Ctrl+V in GitHub editor');
    window.open(blankUrl, '_blank', 'noopener,noreferrer');
    return;
  }
  window.open(fullUrl, '_blank', 'noopener,noreferrer');
  showToast('Opened GitHub LICENSE commit');
});

el.btnDeployZip.addEventListener('click', () => {
  downloadRepoZip(Boolean(el.chkZipSync?.checked));
});

el.btnDeployCli.addEventListener('click', () => {
  copyText(el.deployCliCode.textContent, 'Copied CLI command');
});

el.mdView?.addEventListener('click', () => {
  const docEl = document.getElementById('document-section');
  docEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
el.mdCopy?.addEventListener('click', () => {
  const cfg = currentConfig();
  copyText(generateLicense(cfg, state.communityEntities), 'Copied LICENSE');
});

// ---------- General Events ----------

el.rpClose.addEventListener('click', closeRulePopover);
el.rpDone.addEventListener('click', closeRulePopover);

el.btnInvert?.addEventListener('click', () => {
  const { list } = getRegistry();
  const next = new Set();
  for (const c of list) {
    if (state.selectedIds.has(c.id)) {
      delete state.entityRules[c.id];
    } else {
      next.add(c.id);
    }
  }
  state.selectedIds = next;
  if (!state.githubCarveoutTouched) {
    state.githubCarveout = state.selectedIds.has('microsoft');
  }
  playClick(next.size > 0);
  closeRulePopover();
  renderAll();
});

el.btnRandom.addEventListener('click', () => {
  const { list } = getRegistry();
  const count = 3 + Math.floor(Math.random() * 4);
  const shuffled = [...list].sort(() => Math.random() - 0.5).slice(0, count);
  state.selectedIds = new Set(shuffled.map((c) => c.id));
  state.entityRules = {};
  state.customEntities = [];
  if (!state.githubCarveoutTouched) {
    state.githubCarveout = state.selectedIds.has('microsoft');
  }
  playClick(true);
  renderAll();
});

el.btnCatalog.addEventListener('click', () => {
  renderCatalogModal();
  el.catalogModal.showModal();
  el.catalogSearch.focus();
});
el.catalogClose.addEventListener('click', () => el.catalogModal.close());
el.catalogModal.addEventListener('click', (e) => {
  if (e.target === el.catalogModal) el.catalogModal.close();
});
el.catalogSearch.addEventListener('input', () => {
  state.catalogQuery = el.catalogSearch.value;
  renderCatalogModal();
});

document.addEventListener('keydown', (e) => {
  if (
    e.key === '/' &&
    !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName) &&
    !el.catalogModal.open
  ) {
    e.preventDefault();
    renderCatalogModal();
    el.catalogModal.showModal();
    el.catalogSearch.focus();
  }
  if (e.key === 'Escape') {
    if (!el.morePopover.hidden) setPopover(false);
    if (!el.rulePopover.hidden) closeRulePopover();
  }
});

document.addEventListener('click', (e) => {
  if (!el.morePopover.hidden && !el.morePopover.contains(e.target) && !el.btnMore.contains(e.target)) {
    setPopover(false);
  }
  if (!el.rulePopover.hidden && !el.rulePopover.contains(e.target) && !e.target.closest('.el-rule-btn') && !e.target.closest('.eq-el') && !e.target.closest('.custom-el-tag')) {
    closeRulePopover();
  }
});

el.customForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const raw = el.customInput.value.trim();
  if (!raw) return;
  const [namePart, botsPart] = raw.split('|');
  const name = (namePart || '').trim();
  if (!name) return;
  const bots = botsPart
    ? botsPart
        .split(/[;,]/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  // Deduplicate against built-in/community catalog when user types an existing company name (e.g. "OpenAI" or "Google")
  const normInput = name.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const { list } = getRegistry();
  const builtInMatch =
    bots.length === 0
      ? list.find((c) => {
          const candidates = [c.id, c.shortName, c.name, ...(c.legalEntities || [])];
          return candidates.some(
            (cand) =>
              String(cand || '')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '') === normInput
          );
        })
      : null;

  if (builtInMatch) {
    state.selectedIds.add(builtInMatch.id);
    if (builtInMatch.id === 'microsoft' && !state.githubCarveoutTouched) {
      state.githubCarveout = true;
    }
    el.customInput.value = '';
    playClick(true);
    renderAll();
    showToast(`Selected ${builtInMatch.shortName || builtInMatch.name} (${builtInMatch.code})`);
    return;
  }

  if (!state.customEntities.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
    state.customEntities.push({ name, bots });
  }
  el.customInput.value = '';
  playClick(true);
  renderAll();
  showToast(`Added ${name}`);
});

for (const btn of el.modeButtons) {
  btn.addEventListener('click', () => {
    state.legalMode = btn.dataset.mode;
    renderAll();
  });
}

for (const btn of el.scopeButtons) {
  btn.addEventListener('click', () => {
    state.scope = btn.dataset.scope;
    renderAll();
  });
}

el.btnNoAiGlobal?.addEventListener('click', () => {
  state.noAiGlobal = !state.noAiGlobal;
  playClick(state.noAiGlobal);
  renderAll();
});

function setPopover(open) {
  el.morePopover.hidden = !open;
  el.btnMore.setAttribute('aria-expanded', String(open));
}

el.btnMore.addEventListener('click', (e) => {
  e.stopPropagation();
  setPopover(el.morePopover.hidden);
});

el.chkStrict.addEventListener('change', () => {
  state.strictTools = el.chkStrict.checked;
  renderOutputs();
  if (state.editingRuleKey && !el.rulePopover.hidden) {
    syncRulePopoverVisuals(state.editingRuleKey);
  }
});
el.chkTdm.addEventListener('change', () => { state.includeTdm = el.chkTdm.checked; renderOutputs(); });
el.chkGh.addEventListener('change', () => { state.githubCarveoutTouched = true; state.githubCarveout = el.chkGh.checked; renderOutputs(); });
el.chkSound.addEventListener('change', () => { state.soundOn = el.chkSound.checked; if (state.soundOn) playClick(true); renderControls(); });
el.chkCap.addEventListener('change', () => { state.showCap = el.chkCap.checked; renderOutputs(); });

el.togSearchBots.addEventListener('click', () => {
  state.blockSearchBots = !state.blockSearchBots;
  renderOutputs();
});

el.inputYear.value = state.year;
el.inputHolder.value = state.holder;
el.inputYear.addEventListener('input', () => { state.year = el.inputYear.value; renderOutputs(); });
el.inputHolder.addEventListener('input', () => { state.holder = el.inputHolder.value; renderOutputs(); });

for (const tab of el.tabs) {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
}

el.spdxPill.addEventListener('click', () => copyText(el.spdxPill.dataset.spdx || 'MIT', 'Copied SPDX ID'));
el.btnCopyHero.addEventListener('click', () => copyText(generateLicense(currentConfig(), state.communityEntities), 'Copied LICENSE'));

el.btnCopy.addEventListener('click', () => {
  const cfg = currentConfig();
  if (state.activeTab === 'badge') {
    copyText(generateBadge(cfg, state.communityEntities).markdown, 'Copied badge MD');
  } else if (state.activeTab === 'robots') {
    copyText(generateRobotsTxt(cfg, state.communityEntities), 'Copied robots.txt');
  } else if (state.activeTab === 'setup') {
    copyText(generatePackageSnippets(cfg, state.communityEntities), 'Copied setup');
  } else {
    copyText(generateLicense(cfg, state.communityEntities), 'Copied LICENSE');
  }
});

el.btnDownload.addEventListener('click', () => {
  const cfg = currentConfig();
  if (state.activeTab === 'robots') downloadFile('robots.txt', generateRobotsTxt(cfg, state.communityEntities));
  else downloadFile('LICENSE', generateLicense(cfg, state.communityEntities));
});

el.btnCopyLink.addEventListener('click', () => copyText(buildShareUrl(currentConfig()), 'Copied permalink'));
el.btnCopyMd.addEventListener('click', () => copyText(el.badgeMd.textContent, 'Copied MD'));
el.btnCopyHtml.addEventListener('click', () => copyText(el.badgeHtml.textContent, 'Copied HTML'));

el.btnStampCard.addEventListener('click', () => { drawStampCard(); el.cardModal.showModal(); });
el.modalClose.addEventListener('click', () => el.cardModal.close());
el.cardModal.addEventListener('click', (e) => { if (e.target === el.cardModal) el.cardModal.close(); });

el.btnDownloadPng.addEventListener('click', () => {
  const cfg = currentConfig();
  const compact = buildCompactCode(cfg, state.communityEntities);
  const a = document.createElement('a');
  a.download = `mit-minus-${compact.code || 'pure'}.png`;
  a.href = el.stampCanvas.toDataURL('image/png');
  a.click();
  showToast('Saved poster PNG');
});

el.btnCopyPng.addEventListener('click', async () => {
  try {
    const blob = await new Promise((res) => el.stampCanvas.toBlob(res, 'image/png'));
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    showToast('Copied PNG');
  } catch {
    showToast('Use Download PNG in this browser');
  }
});

if (el.btnRadarTop) {
  el.btnRadarTop.addEventListener('click', () => {
    setRadarMode(!state.radarOpen);
  });
}
if (el.btnRadarExit) {
  el.btnRadarExit.addEventListener('click', () => setRadarMode(false));
}
for (const btn of el.radarLensButtons || []) {
  btn.addEventListener('click', () => {
    state.radarInspectId = '';
    setRadarMode(true, btn.dataset.lens);
  });
}
if (el.btnRadarApply) {
  el.btnRadarApply.addEventListener('click', () => {
    const { ids } = getRadarApplyTargets();
    if (!ids.length) return;
    for (const id of ids) state.selectedIds.add(id);
    if (ids.includes('microsoft') && !state.githubCarveoutTouched) {
      state.githubCarveout = true;
    }
    setRadarMode(false);
    showToast(`Added ${ids.length} flagged companies to LICENSE`);
  });
}
if (el.btnRecordTop) el.btnRecordTop.addEventListener('click', openChoiceSubmission);
el.btnFootVote.addEventListener('click', openChoiceSubmission);
el.btnRecordBottom.addEventListener('click', openChoiceSubmission);

// ---------- Init ----------

for (const t of el.tabs) {
  const active = t.dataset.tab === state.activeTab;
  t.classList.toggle('active', active);
  t.setAttribute('aria-selected', String(active));
}
renderBaseNav();
renderColumnHeaders();
renderFamilyLegend();
renderPresets();
renderAll();
loadTelemetry();
if (rawParams.get('deploy') === 'sync') {
  openDeployModal('sync');
} else if (rawParams.get('deploy') === '1') {
  openDeployModal('instant');
} else if (rawParams.get('edit')) {
  const [editId, openGroupsRaw] = rawParams.get('edit').split(':');
  const { map } = getRegistry();
  const target = map.get(String(editId || '').toLowerCase());
  if (target && state.selectedIds.has(target.id)) {
    const anchor = document.querySelector(`.el-cell[data-company-id="${target.id}"]`);
    const initialGroups = openGroupsRaw ? openGroupsRaw.split(',').filter(Boolean) : [];
    if (anchor) openRulePopover(target, anchor, initialGroups);
  }
}
