import { buildRegistry, PRESETS } from './src/companies.js';
import {
  buildChoiceIssueUrl,
  buildCompactCode,
  buildEquation,
  buildShareUrl,
  buildSpdxId,
  buildSpokenName,
  DEFAULT_SITE_URL,
  generateBadge,
  generateCliCommand,
  generateLicense,
  generatePackageSnippets,
  generateRobotsTxt,
  normalizeConfig,
  parseShareParams,
  resolveExcluded
} from './src/generator.js';
import { BRAND_VISUALS, FALLBACK_SVG } from './src/icons.js';

const RAW_DATA_BASE =
  'https://raw.githubusercontent.com/CTanNH/mit-minus/main/data';

// ---------- State (defaults to CGMO) ----------

const hasQueryParams = window.location.search.length > 1;
const parsed = hasQueryParams ? parseShareParams(window.location.search) : {};
const defaultIds = ['anthropic', 'google', 'microsoft', 'openai'];

const state = {
  selectedIds: new Set(hasQueryParams ? parsed.selectedIds || [] : defaultIds),
  customEntities: parsed.customEntities || [],
  holder: parsed.holder || '',
  year: parsed.year || String(new Date().getFullYear()),
  scope: parsed.scope || 'full',
  strictTools: Boolean(parsed.strictTools),
  includeTdm: parsed.includeTdm !== false,
  githubCarveout:
    parsed.githubCarveout !== undefined
      ? parsed.githubCarveout
      : (hasQueryParams ? parsed.selectedIds || [] : defaultIds).includes('microsoft'),
  githubCarveoutTouched: parsed.githubCarveout !== undefined,
  blockSearchBots: Boolean(parsed.blockSearchBots),
  activeTab: 'license',
  searchQuery: '',
  communityEntities: [],
  stats: null
};

// ---------- Elements ----------

const el = {
  btnRecordTop: document.getElementById('btn-record-top'),
  topStatsLabel: document.getElementById('top-stats-label'),
  themeToggle: document.getElementById('theme-toggle'),
  exceptWord: document.getElementById('except-word'),
  exceptChips: document.getElementById('except-chips'),
  formulaBadge: document.getElementById('formula-badge'),
  fbOp: document.getElementById('fb-op'),
  fbLetters: document.getElementById('fb-letters'),
  fbSpdx: document.getElementById('fb-spdx'),
  presetsContainer: document.getElementById('presets-container'),
  companySearch: document.getElementById('company-search'),
  brandGrid: document.getElementById('brand-grid'),
  customForm: document.getElementById('custom-form'),
  customInput: document.getElementById('custom-input'),
  lampScope: document.getElementById('lamp-scope'),
  lampScopeV: document.getElementById('lamp-scope-v'),
  lampBots: document.getElementById('lamp-bots'),
  lampBotsV: document.getElementById('lamp-bots-v'),
  lampTdm: document.getElementById('lamp-tdm'),
  lampTdmV: document.getElementById('lamp-tdm-v'),
  lampGh: document.getElementById('lamp-gh'),
  lampGhV: document.getElementById('lamp-gh-v'),
  tabs: document.querySelectorAll('.s-tab'),
  btnCopy: document.getElementById('btn-copy'),
  btnDownload: document.getElementById('btn-download'),
  btnCopyLink: document.getElementById('btn-copy-link'),
  btnStampCard: document.getElementById('btn-stamp-card'),
  inlineMeta: document.getElementById('inline-meta'),
  inputYear: document.getElementById('input-year'),
  inputHolder: document.getElementById('input-holder'),
  strictToolToggle: document.getElementById('strict-tool-toggle'),
  optStrictTools: document.getElementById('opt-strict-tools'),
  searchBotToggle: document.getElementById('search-bot-toggle'),
  optSearchBots: document.getElementById('opt-search-bots'),
  panelCode: document.getElementById('panel-code'),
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
  btnFootVote: document.getElementById('btn-foot-vote'),
  shareXLink: document.getElementById('share-x-link'),
  statsStrip: document.getElementById('stats-strip'),
  statsMeta: document.getElementById('stats-meta'),
  statsRisingInline: document.getElementById('stats-rising-inline'),
  statsBars: document.getElementById('stats-bars'),
  btnRecordBottom: document.getElementById('btn-record-bottom'),
  cardModal: document.getElementById('card-modal'),
  modalClose: document.getElementById('modal-close'),
  stampCanvas: document.getElementById('stamp-canvas'),
  btnDownloadPng: document.getElementById('btn-download-png'),
  btnCopyPng: document.getElementById('btn-copy-png'),
  toast: document.getElementById('toast')
};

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

function currentConfig() {
  const { list } = getRegistry();
  const orderedIds = list.map((c) => c.id).filter((id) => state.selectedIds.has(id));
  return normalizeConfig(
    {
      selectedIds: orderedIds,
      customEntities: state.customEntities,
      holder: state.holder || '<COPYRIGHT HOLDER>',
      year: state.year || String(new Date().getFullYear()),
      scope: state.scope,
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
  toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2100);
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

function downloadFile(filename, content) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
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
    window.history.replaceState(null, '', urlObj.pathname + urlObj.search);
  } catch {
    // Ignore on file://
  }
}

function countBlockedBots(config) {
  const excluded = resolveExcluded(config, state.communityEntities);
  const bots = new Set();
  for (const e of excluded) {
    for (const b of e.trainingBots || []) bots.add(b);
    if (config.blockSearchBots) {
      for (const b of e.searchBots || []) bots.add(b);
    }
  }
  return bots.size;
}

function getBrandVisual(id) {
  return BRAND_VISUALS[id] || { color: '#ff334b', svg: FALLBACK_SVG };
}

function openChoiceSubmission() {
  const cfg = currentConfig();
  if (window.MIT_MINUS_STATS_API) {
    fetch(`${window.MIT_MINUS_STATS_API.replace(/\/$/, '')}/record`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ban: cfg.selectedIds,
        scope: cfg.scope,
        custom: cfg.customEntities
      })
    }).catch(() => {});
  }
  window.open(buildChoiceIssueUrl(cfg, state.communityEntities), '_blank', 'noopener,noreferrer');
  showToast('Opened 1-click GitHub tally');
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
  const [statsData, communityData] = await Promise.all([
    fetchJsonWithFallback('stats.json'),
    fetchJsonWithFallback('community-entities.json')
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
  renderAll();
}

// ---------- Presets (MITNC right up front!) ----------

const QUICK_PRESETS = [
  { id: 'mitnc', label: 'MITNC' },
  { id: 'cgmo', label: 'CGMO' },
  { id: 'gafam', label: 'GAFAM' },
  { id: 'mag7', label: 'MAG7' },
  { id: 'bigai', label: 'All AI' },
  { id: 'oracle', label: 'Oracle' },
  { id: 'all', label: 'All' },
  { id: 'none', label: 'Clear' }
];

function renderPresets() {
  el.presetsContainer.innerHTML = '';
  const { list } = getRegistry();

  for (const qp of QUICK_PRESETS) {
    const full = PRESETS.find((p) => p.id === qp.id);
    if (!full) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset';
    btn.dataset.preset = qp.id;
    btn.title = full.description;
    btn.textContent = qp.label;
    btn.addEventListener('click', () => {
      const ids = qp.id === 'all' ? list.map((c) => c.id) : full.ids;
      state.selectedIds = new Set(ids);
      if (ids.length === 0) state.customEntities = [];
      if (!state.githubCarveoutTouched) {
        state.githubCarveout = state.selectedIds.has('microsoft');
      }
      renderAll();
    });
    el.presetsContainer.appendChild(btn);
  }
}

function updatePresetHighlight() {
  const { list } = getRegistry();
  const currentArr = [...state.selectedIds].sort().join(',');
  for (const btn of el.presetsContainer.querySelectorAll('.preset')) {
    const full = PRESETS.find((p) => p.id === btn.dataset.preset);
    const targetIds = full?.id === 'all' ? list.map((c) => c.id) : full?.ids || [];
    const match =
      full &&
      state.customEntities.length === 0 &&
      [...targetIds].sort().join(',') === currentArr;
    btn.classList.toggle('active', Boolean(match));
  }
}

// ---------- Render Intuitive Hero Statement + Hover-Linked Code ----------

function renderStatement(config, excluded, compact, spdx) {
  const isPure = excluded.length === 0;
  el.exceptWord.classList.toggle('pure', isPure);
  el.exceptWord.textContent = isPure ? 'NO BANS' : 'EXCEPT';

  el.exceptChips.innerHTML = '';
  if (isPure) {
    const span = document.createElement('span');
    span.className = 'ex-pure-text';
    span.textContent = 'Pure OSI MIT License';
    el.exceptChips.appendChild(span);
  } else {
    const maxVisible = 6;
    for (const item of excluded.slice(0, maxVisible)) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'ex-chip';
      chip.title = `Click to un-ban ${item.shortName || item.name}`;
      const vis = getBrandVisual(item.id);
      chip.innerHTML = `${vis.svg}<span>${escapeHtml(item.shortName || item.name)}</span><span class="ex-chip-x">×</span>`;
      chip.addEventListener('click', () => {
        if (item.isCustom) {
          state.customEntities = state.customEntities.filter(
            (c) => c.name.toLowerCase() !== item.name.toLowerCase()
          );
        } else {
          state.selectedIds.delete(item.id);
          if (item.id === 'microsoft' && !state.githubCarveoutTouched) {
            state.githubCarveout = false;
          }
        }
        renderAll();
      });
      el.exceptChips.appendChild(chip);
    }
    if (excluded.length > maxVisible) {
      const more = document.createElement('span');
      more.className = 'ex-chip ex-chip-more';
      more.textContent = `+${excluded.length - maxVisible} more`;
      el.exceptChips.appendChild(more);
    }
  }

  // Hover-linked compact code badge!
  el.fbOp.classList.toggle('pure', isPure);
  el.fbOp.textContent = isPure ? '✓' : '\\';
  el.fbLetters.classList.toggle('pure', isPure);
  el.fbLetters.innerHTML = '';

  if (isPure) {
    el.fbLetters.textContent = 'PURE';
  } else {
    // Map single-letter code back to entity ID for hover linkage
    const codeToId = new Map();
    for (const item of excluded) {
      if (!item.isCustom && item.code.length === 1) {
        codeToId.set(item.code, item.id);
      }
    }

    for (const ch of compact.code) {
      const span = document.createElement('span');
      span.className = 'fb-char';
      span.textContent = ch;
      const targetId = codeToId.get(ch);
      if (targetId) {
        span.addEventListener('mouseenter', () => highlightTile(targetId, true));
        span.addEventListener('mouseleave', () => highlightTile(targetId, false));
      }
      el.fbLetters.appendChild(span);
    }
  }

  el.fbSpdx.textContent = spdx;
}

function highlightTile(companyId, on) {
  const tile = el.brandGrid.querySelector(`[data-company-id="${companyId}"]`);
  if (tile) tile.classList.toggle('linked-hover', on);
}

// ---------- Render Visual Brand Logo Matrix ----------

function renderBrandGrid() {
  const { list } = getRegistry();
  const q = state.searchQuery.trim().toLowerCase();
  const entityStats = state.stats?.entities || {};

  const filtered = list.filter((c) => {
    if (!q) return true;
    const hay = [c.name, c.shortName, c.id, c.code, ...c.trainingBots, ...c.products]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });

  el.brandGrid.innerHTML = '';
  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'b-empty';
    empty.textContent = `No match for "${state.searchQuery}" — press Enter below to ban it`;
    el.brandGrid.appendChild(empty);
    return;
  }

  const slashSvg =
    '<svg class="b-slash" viewBox="0 0 44 44" fill="none"><line x1="7" y1="37" x2="37" y2="7" stroke="rgba(255,255,255,0.45)" stroke-width="2.2" stroke-linecap="round"/></svg>';

  for (const company of filtered) {
    const banned = state.selectedIds.has(company.id);
    const stat = entityStats[company.id];
    const vis = getBrandVisual(company.id);

    const label = document.createElement('label');
    label.className = `b-tile${banned ? ' banned' : ''}`;
    label.dataset.companyId = company.id;
    label.style.setProperty('--brand', vis.color);
    label.title = company.legalEntities.join(', ');

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = banned;
    input.addEventListener('change', () => {
      if (input.checked) state.selectedIds.add(company.id);
      else state.selectedIds.delete(company.id);
      if (company.id === 'microsoft' && !state.githubCarveoutTouched) {
        state.githubCarveout = input.checked;
      }
      renderAll();
    });

    const iconWrap = document.createElement('span');
    iconWrap.className = 'b-icon';
    iconWrap.innerHTML = vis.svg + slashSvg;

    const body = document.createElement('span');
    body.className = 'b-body';

    const name = document.createElement('span');
    name.className = 'b-name';
    name.textContent = company.shortName || company.name;

    const sub = document.createElement('span');
    sub.className = 'b-sub';
    sub.textContent = company.trainingBots[0] || company.products[0] || company.id;

    body.append(name, sub);

    const code = document.createElement('span');
    code.className = 'b-code';
    code.textContent = company.code;

    label.append(input, iconWrap, body, code);

    if (stat && stat.count > 0) {
      const pct = document.createElement('span');
      pct.className = 'b-pct';
      pct.textContent = `${stat.percent}%`;
      const heat = document.createElement('span');
      heat.className = 'b-heat';
      heat.style.width = `${Math.min(100, stat.percent)}%`;
      label.append(pct, heat);
    }

    el.brandGrid.appendChild(label);
  }
}

// ---------- Render Smart Lamps & Highlighted Output ----------

function renderHighlightedLicense(text, excluded, spdx) {
  let html = escapeHtml(text);
  const terms = new Set([spdx]);
  for (const e of excluded) {
    for (const legal of e.legalEntities || []) {
      if (legal.length >= 3) terms.add(legal);
    }
  }
  const sorted = [...terms].sort((a, b) => b.length - a.length);
  for (const term of sorted) {
    const esc = escapeHtml(term)
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/\s+/g, '\\s+');
    html = html.replace(new RegExp(esc, 'g'), `<span class="hl-ban">$&</span>`);
  }
  return html;
}

function switchTab(tabName) {
  state.activeTab = tabName;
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
  const botsCount = countBlockedBots(config);
  const shareUrl = buildShareUrl(config);
  const isPure = excluded.length === 0;

  renderStatement(config, excluded, compact, spdx);

  // Smart Status Lamps
  if (isPure) {
    el.lampScope.className = 'lamp lamp-ok';
    el.lampScopeV.textContent = '✓ Allowed';
  } else if (config.scope === 'ai-only') {
    el.lampScope.className = 'lamp lamp-ok';
    el.lampScopeV.textContent = '✓ Allowed';
  } else {
    el.lampScope.className = 'lamp lamp-red';
    el.lampScopeV.textContent = '⊘ Blocked';
  }

  el.lampBots.className = botsCount > 0 ? 'lamp lamp-red' : 'lamp';
  el.lampBotsV.textContent = botsCount > 0 ? `⊘ ${botsCount} bots` : '0 bots';

  el.lampTdm.className = config.includeTdm && !isPure ? 'lamp lamp-ok' : 'lamp';
  el.lampTdmV.textContent = config.includeTdm ? '✓ Opt-out' : 'Off';

  const msftChecked = state.selectedIds.has('microsoft');
  if (config.githubCarveout) {
    el.lampGh.className = 'lamp lamp-ok';
    el.lampGhV.textContent = '✓ Safe';
  } else if (msftChecked) {
    el.lampGh.className = 'lamp lamp-red';
    el.lampGhV.textContent = '! Conflict';
  } else {
    el.lampGh.className = 'lamp';
    el.lampGhV.textContent = 'Auto';
  }

  // Sheet content
  const licenseText = generateLicense(config, state.communityEntities);
  const robotsText = generateRobotsTxt(config, state.communityEntities);
  const badge = generateBadge(config, state.communityEntities);
  const cliText = generateCliCommand(config, state.communityEntities);

  const isBadgeTab = state.activeTab === 'badge';
  el.panelCode.hidden = isBadgeTab;
  el.panelBadge.hidden = !isBadgeTab;
  el.inlineMeta.hidden = state.activeTab === 'badge' || state.activeTab === 'cli';
  el.strictToolToggle.hidden = state.activeTab !== 'license' || isPure;
  el.searchBotToggle.hidden = state.activeTab !== 'robots';

  // Badge mockup
  const ownerPreview = (state.holder || 'you')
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
  } else if (state.activeTab === 'robots') {
    el.btnCopy.textContent = 'Copy';
    el.btnDownload.hidden = false;
    el.outputCode.textContent = robotsText;
  } else if (state.activeTab === 'cli') {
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

  el.osiIndicator.textContent = isPure ? 'OSI Open Source' : 'Source-Available';
  el.osiIndicator.classList.toggle('pure', isPure);

  const spoken = buildSpokenName(config, state.communityEntities);
  const xText = isPure
    ? 'MIT License (0 companies banned):'
    : `${buildEquation(config, state.communityEntities)} — ${spoken}:`;
  el.shareXLink.href = `https://x.com/intent/tweet?text=${encodeURIComponent(xText)}&url=${encodeURIComponent(shareUrl)}`;

  syncUrl(config);
}

// ---------- Community Stats Pulse ----------

function renderStatsStrip() {
  const stats = state.stats;
  const { map } = getRegistry();

  if (!stats || stats.totalSamples === 0) {
    el.statsStrip.classList.add('pulse-compact');
    el.statsMeta.textContent = '0 votes yet · Auto-promotes custom bans at 3 votes';
    el.topStatsLabel.textContent = 'Record ban';
    el.statsBars.innerHTML = '';
    el.statsRisingInline.innerHTML = '';
    return;
  }

  el.statsStrip.classList.remove('pulse-compact');
  el.statsMeta.textContent = `${stats.totalSamples} recorded`;
  el.topStatsLabel.textContent = `${stats.totalSamples} tallied`;

  el.statsBars.innerHTML = '';
  const ranked = Object.entries(stats.entities || {})
    .sort((a, b) => a[1].rank - b[1].rank)
    .slice(0, 6);

  for (const [id, info] of ranked) {
    const entity = map.get(id);
    if (!entity) continue;
    const bar = document.createElement('div');
    bar.className = 'p-bar';
    bar.innerHTML = `
      <div class="p-bar-top">
        <span>[${escapeHtml(entity.code)}] ${escapeHtml(entity.shortName || entity.name)}</span>
        <span class="p-bar-pct">${info.percent}%</span>
      </div>
      <div class="p-track"><div class="p-fill" style="width:${Math.min(100, info.percent)}%"></div></div>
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
  renderBrandGrid();
  updatePresetHighlight();
  renderOutputs();
  renderStatsStrip();
}

// ---------- Obsidian Share Card PNG ----------

function drawStampCard() {
  const canvas = el.stampCanvas;
  const ctx = canvas.getContext('2d');
  const config = currentConfig();
  const excluded = resolveExcluded(config, state.communityEntities);
  const compact = buildCompactCode(config, state.communityEntities);
  const spdx = buildSpdxId(config, state.communityEntities);
  const botsCount = countBlockedBots(config);

  ctx.fillStyle = '#09090B';
  ctx.fillRect(0, 0, 1200, 630);

  const grad = ctx.createRadialGradient(600, 0, 40, 600, 0, 680);
  grad.addColorStop(0, 'rgba(255, 51, 75, 0.25)');
  grad.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 630);

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, 1136, 566);

  ctx.fillStyle = '#F4F4F6';
  ctx.font = '400 112px "Instrument Serif", Georgia, serif';
  ctx.fillText('MIT', 76, 180);

  ctx.fillStyle = '#9CA0AD';
  ctx.font = '500 44px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Free for everyone.', 266, 168);

  const opText = excluded.length === 0 ? 'NO BANS' : 'EXCEPT';
  ctx.fillStyle = excluded.length === 0 ? '#22C55E' : '#FF334B';
  ctx.fillRect(76, 224, 152, 48);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(opText, 104, 256);

  if (compact.code) {
    ctx.fillStyle = '#FF334B';
    ctx.font = '700 72px "JetBrains Mono", monospace';
    ctx.fillText(`\\ ${compact.code}`, 254, 270);
  }

  let x = 76;
  let y = 324;
  ctx.font = '700 20px "JetBrains Mono", monospace';
  for (const item of excluded.slice(0, 10)) {
    const label = `[${item.code}] ${item.shortName || item.name}`;
    const boxW = ctx.measureText(label).width + 34;
    if (x + boxW > 1120) {
      x = 76;
      y += 56;
      if (y > 460) break;
    }
    ctx.fillStyle = 'rgba(255, 51, 75, 0.14)';
    ctx.fillRect(x, y, boxW, 44);
    ctx.strokeStyle = 'rgba(255, 51, 75, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, boxW, 44);
    ctx.fillStyle = '#F4F4F6';
    ctx.fillText(label, x + 17, y + 29);
    x += boxW + 12;
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(76, 524);
  ctx.lineTo(1124, 524);
  ctx.stroke();

  ctx.fillStyle = '#9CA0AD';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(`ctannh.github.io/mit-minus  •  ${botsCount} bots blocked`, 76, 562);

  ctx.fillStyle = '#FF334B';
  ctx.textAlign = 'right';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText(spdx, 1124, 562);
  ctx.textAlign = 'left';
}

// ---------- Events ----------

el.formulaBadge.addEventListener('click', () => {
  copyText(el.fbSpdx.textContent, 'Copied SPDX ID');
});

el.companySearch.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  renderBrandGrid();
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
        .split(',')
        .map((b) => b.trim())
        .filter(Boolean)
    : [];
  if (state.customEntities.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
    showToast('Already banned');
    return;
  }
  state.customEntities.push({ name, bots });
  el.customInput.value = '';
  renderAll();
  showToast(`Banned ${name}`);
});

// Interactive Status Lamps
el.lampScope.addEventListener('click', () => {
  state.scope = state.scope === 'full' ? 'ai-only' : 'full';
  renderOutputs();
  showToast(state.scope === 'ai-only' ? 'Engineers allowed · AI training banned' : 'Full entity ban');
});

el.lampBots.addEventListener('click', () => {
  switchTab('robots');
});

el.lampTdm.addEventListener('click', () => {
  state.includeTdm = !state.includeTdm;
  renderOutputs();
  showToast(state.includeTdm ? 'EU TDM opt-out enabled' : 'EU TDM opt-out disabled');
});

el.lampGh.addEventListener('click', () => {
  state.githubCarveout = !state.githubCarveout;
  state.githubCarveoutTouched = true;
  renderOutputs();
  showToast(state.githubCarveout ? 'GitHub hosting carve-out enabled' : 'GitHub hosting carve-out disabled');
});

el.inputHolder.value = state.holder;
el.inputYear.value = state.year;
el.optStrictTools.checked = state.strictTools;
el.optSearchBots.checked = state.blockSearchBots;

el.optStrictTools.addEventListener('change', (e) => {
  state.strictTools = e.target.checked;
  renderOutputs();
  showToast(state.strictTools ? 'Strict mode: excluded AI tools blocked' : 'Independent users keep their tools');
});

el.inputHolder.addEventListener('input', (e) => {
  state.holder = e.target.value;
  renderOutputs();
});

el.inputYear.addEventListener('input', (e) => {
  state.year = e.target.value;
  renderOutputs();
});

el.optSearchBots.addEventListener('change', (e) => {
  state.blockSearchBots = e.target.checked;
  renderOutputs();
});

for (const tab of el.tabs) {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
}

el.btnCopy.addEventListener('click', () => {
  const cfg = currentConfig();
  if (state.activeTab === 'badge') {
    copyText(generateBadge(cfg, state.communityEntities).markdown, 'Copied badge MD');
  } else if (state.activeTab === 'robots') {
    copyText(generateRobotsTxt(cfg, state.communityEntities), 'Copied robots.txt');
  } else if (state.activeTab === 'cli') {
    copyText(generateCliCommand(cfg, state.communityEntities), 'Copied CLI');
  } else {
    copyText(generateLicense(cfg, state.communityEntities), 'Copied LICENSE');
  }
});

el.btnDownload.addEventListener('click', () => {
  const cfg = currentConfig();
  if (state.activeTab === 'robots') {
    downloadFile('robots.txt', generateRobotsTxt(cfg, state.communityEntities) + '\n');
  } else {
    downloadFile('LICENSE', generateLicense(cfg, state.communityEntities) + '\n');
  }
});

el.btnCopyLink.addEventListener('click', () => {
  copyText(buildShareUrl(currentConfig()), 'Copied link');
});

el.btnRecordTop.addEventListener('click', openChoiceSubmission);
el.btnRecordBottom.addEventListener('click', openChoiceSubmission);
el.btnFootVote.addEventListener('click', openChoiceSubmission);

el.btnCopyMd.addEventListener('click', () => copyText(el.badgeMd.textContent, 'Copied MD'));
el.btnCopyHtml.addEventListener('click', () => copyText(el.badgeHtml.textContent, 'Copied HTML'));

el.btnStampCard.addEventListener('click', () => {
  drawStampCard();
  el.cardModal.showModal();
});

el.modalClose.addEventListener('click', () => el.cardModal.close());
el.cardModal.addEventListener('click', (e) => {
  if (e.target === el.cardModal) el.cardModal.close();
});

el.btnDownloadPng.addEventListener('click', () => {
  const link = document.createElement('a');
  const compact = buildCompactCode(currentConfig(), state.communityEntities);
  link.download = compact.code ? `mit-no-${compact.code.toLowerCase()}.png` : 'mit-license.png';
  link.href = el.stampCanvas.toDataURL('image/png');
  link.click();
  showToast('Saved PNG');
});

el.btnCopyPng.addEventListener('click', async () => {
  try {
    const blob = await new Promise((resolve) => el.stampCanvas.toBlob(resolve, 'image/png'));
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    showToast('Copied PNG');
  } catch {
    showToast('Use Download PNG');
  }
});

// Default dark obsidian studio; allow switching to crisp light studio
const savedTheme = localStorage.getItem('mit-minus-theme-v2') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
el.themeToggle.textContent = savedTheme === 'dark' ? '☀' : '◐';

el.themeToggle.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  el.themeToggle.textContent = next === 'dark' ? '☀' : '◐';
  localStorage.setItem('mit-minus-theme-v2', next);
});

// ---------- Boot ----------

renderPresets();
renderAll();
loadTelemetry();
