import { BASE_LICENSE_MAP, buildRegistry, PRESETS } from './src/companies.js';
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

// ---------- State (Neutral 0-selected Pure MIT by default!) ----------

const hasQueryParams = window.location.search.length > 1;
const parsed = hasQueryParams ? parseShareParams(window.location.search) : {};
const initialIds = hasQueryParams ? parsed.selectedIds || [] : [];

const state = {
  base: parsed.base || 'mit',
  selectedIds: new Set(initialIds),
  customEntities: parsed.customEntities || [],
  holder: parsed.holder || '',
  year: parsed.year || String(new Date().getFullYear()),
  scope: parsed.scope || 'full',
  legalMode: parsed.legalMode || 'concise',
  strictTools: Boolean(parsed.strictTools),
  includeTdm: parsed.includeTdm !== false,
  githubCarveout:
    parsed.githubCarveout !== undefined
      ? parsed.githubCarveout
      : initialIds.includes('microsoft'),
  githubCarveoutTouched: parsed.githubCarveout !== undefined,
  blockSearchBots: Boolean(parsed.blockSearchBots),
  activeTab: 'license',
  searchQuery: '',
  communityEntities: [],
  stats: null
};

// ---------- Elements ----------

const el = {
  ambientGlow: document.getElementById('ambient-glow'),
  btnRecordTop: document.getElementById('btn-record-top'),
  topStatsLabel: document.getElementById('top-stats-label'),
  themeToggle: document.getElementById('theme-toggle'),
  heroBase: document.getElementById('hero-base'),
  exceptWord: document.getElementById('except-word'),
  exceptChips: document.getElementById('except-chips'),
  formulaBadge: document.getElementById('formula-badge'),
  fbBase: document.getElementById('fb-base'),
  fbOp: document.getElementById('fb-op'),
  fbLetters: document.getElementById('fb-letters'),
  fbSpdx: document.getElementById('fb-spdx'),
  presetsContainer: document.getElementById('presets-container'),
  companySearch: document.getElementById('company-search'),
  brandGrid: document.getElementById('brand-grid'),
  customForm: document.getElementById('custom-form'),
  customInput: document.getElementById('custom-input'),
  baseButtons: document.querySelectorAll('[data-base]'),
  modeButtons: document.querySelectorAll('[data-mode]'),
  scopeButtons: document.querySelectorAll('[data-scope]'),
  togStrict: document.getElementById('tog-strict'),
  togTdm: document.getElementById('tog-tdm'),
  togGh: document.getElementById('tog-gh'),
  togSearchBots: document.getElementById('tog-search-bots'),
  tabs: document.querySelectorAll('.s-tab'),
  btnCopy: document.getElementById('btn-copy'),
  btnDownload: document.getElementById('btn-download'),
  btnCopyLink: document.getElementById('btn-copy-link'),
  btnStampCard: document.getElementById('btn-stamp-card'),
  inlineMeta: document.getElementById('inline-meta'),
  inputYear: document.getElementById('input-year'),
  inputHolder: document.getElementById('input-holder'),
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
      base: state.base,
      selectedIds: orderedIds,
      customEntities: state.customEntities,
      holder: state.holder || '<COPYRIGHT HOLDER>',
      year: state.year || String(new Date().getFullYear()),
      scope: state.scope,
      legalMode: state.legalMode,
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

function getBrandVisual(id) {
  return BRAND_VISUALS[id] || { color: '#ff5266', svg: FALLBACK_SVG };
}

function applyPresetById(presetId) {
  const { list } = getRegistry();
  const preset = PRESETS.find((p) => p.id === presetId);
  if (!preset) return;
  const ids = preset.id === 'all' ? list.map((c) => c.id) : preset.ids;
  state.selectedIds = new Set(ids);
  if (ids.length === 0) state.customEntities = [];
  if (!state.githubCarveoutTouched) {
    state.githubCarveout = state.selectedIds.has('microsoft');
  }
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

// ---------- Presets ----------

function renderPresets() {
  el.presetsContainer.innerHTML = '';
  for (const preset of PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset';
    btn.dataset.preset = preset.id;
    btn.title = preset.description;
    btn.textContent = preset.label;
    btn.addEventListener('click', () => applyPresetById(preset.id));
    el.presetsContainer.appendChild(btn);
  }
}

function updatePresetHighlight() {
  const { list } = getRegistry();
  const currentArr = [...state.selectedIds].sort().join(',');
  for (const btn of el.presetsContainer.querySelectorAll('.preset')) {
    const preset = PRESETS.find((p) => p.id === btn.dataset.preset);
    const targetIds = preset?.id === 'all' ? list.map((c) => c.id) : preset?.ids || [];
    const match =
      preset &&
      state.customEntities.length === 0 &&
      [...targetIds].sort().join(',') === currentArr;
    btn.classList.toggle('active', Boolean(match));
  }
}

// ---------- Hero Statement + Hover-Linked Formula ----------

function renderStatement(config, excluded, compact, spdx) {
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const isPure = excluded.length === 0;

  el.ambientGlow.classList.toggle('pure', isPure);
  el.heroBase.textContent = baseInfo.label;
  el.fbBase.textContent = baseInfo.label;

  el.exceptWord.classList.toggle('pure', isPure);
  el.exceptWord.textContent = isPure ? 'NO EXCLUSIONS' : 'EXCEPT';

  el.exceptChips.innerHTML = '';
  if (isPure) {
    const prompt = document.createElement('span');
    prompt.className = 'empty-prompt';
    prompt.innerHTML = '<span>Click any company below — or try</span>';
    for (const quick of [
      { id: 'mitnc', label: 'MITNC' },
      { id: 'agmo', label: 'AGMO' },
      { id: 'gafam', label: 'GAFAM' }
    ]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'try-pill';
      b.textContent = quick.label;
      b.addEventListener('click', () => applyPresetById(quick.id));
      prompt.appendChild(b);
    }
    el.exceptChips.appendChild(prompt);
  } else {
    const maxVisible = 6;
    for (const item of excluded.slice(0, maxVisible)) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'ex-chip';
      chip.title = `Click to remove ${item.shortName || item.name}`;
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

  el.fbOp.classList.toggle('pure', isPure);
  el.fbOp.textContent = isPure ? '✓' : '−';
  el.fbLetters.classList.toggle('pure', isPure);
  el.fbLetters.innerHTML = '';

  if (isPure) {
    el.fbLetters.textContent = 'PURE';
    el.fbSpdx.textContent = `Standard OSI ${baseInfo.spdxPure}`;
  } else {
    for (const tok of compact.tokens || []) {
      const span = document.createElement('span');
      span.className = 'fb-tok';
      if (tok.count && tok.count > 1) {
        span.innerHTML = `<span class="fb-num">${tok.count}</span>${escapeHtml(tok.letter)}`;
      } else {
        span.textContent = tok.text;
      }
      if (tok.ids && tok.ids.length > 0) {
        span.addEventListener('mouseenter', () => {
          for (const id of tok.ids) highlightTile(id, true);
        });
        span.addEventListener('mouseleave', () => {
          for (const id of tok.ids) highlightTile(id, false);
        });
      }
      el.fbLetters.appendChild(span);
    }

    const names = excluded.map((e) => e.shortName || e.name);
    el.fbSpdx.textContent =
      compact.blocLabel ||
      (names.length <= 4 ? names.join(' · ') : `${names.slice(0, 3).join(' · ')} +${names.length - 3}`);
  }
  el.formulaBadge.dataset.spdx = spdx;
}

function highlightTile(companyId, on) {
  const tile = el.brandGrid.querySelector(`[data-company-id="${companyId}"]`);
  if (tile) tile.classList.toggle('linked-hover', on);
}

// ---------- Visual Brand Grid (Real Company Identity, Zero *Bot Clutter!) ----------

function renderBrandGrid() {
  const { list } = getRegistry();
  const q = state.searchQuery.trim().toLowerCase();
  const entityStats = state.stats?.entities || {};

  const filtered = list.filter((c) => {
    if (!q) return true;
    const hay = [
      c.name,
      c.shortName,
      c.subtitle,
      c.id,
      c.code,
      ...c.legalEntities,
      ...c.products
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });

  el.brandGrid.innerHTML = '';
  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'b-empty';
    empty.textContent = `No match for "${state.searchQuery}" — press Enter below to exclude it`;
    el.brandGrid.appendChild(empty);
    return;
  }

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
    iconWrap.innerHTML = vis.svg;

    const body = document.createElement('span');
    body.className = 'b-body';

    const name = document.createElement('span');
    name.className = 'b-name';
    name.textContent = company.shortName || company.name;

    const sub = document.createElement('span');
    sub.className = 'b-sub';
    sub.textContent = company.subtitle || company.products[0] || '';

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

// ---------- Sync Unified Control Dock ----------

function renderControlDock() {
  for (const b of el.baseButtons) {
    b.classList.toggle('active', b.dataset.base === state.base);
  }
  for (const b of el.modeButtons) {
    b.classList.toggle('active', b.dataset.mode === state.legalMode);
  }
  for (const b of el.scopeButtons) {
    b.classList.toggle('active', b.dataset.scope === state.scope);
  }

  el.togStrict.classList.toggle('active-red', state.strictTools);
  el.togStrict.setAttribute('aria-pressed', String(state.strictTools));

  el.togTdm.classList.toggle('active-ok', state.includeTdm);
  el.togTdm.setAttribute('aria-pressed', String(state.includeTdm));

  const msftSelected = state.selectedIds.has('microsoft');
  el.togGh.classList.toggle('active-ok', state.githubCarveout);
  el.togGh.classList.toggle('active-red', msftSelected && !state.githubCarveout);
  el.togGh.setAttribute('aria-pressed', String(state.githubCarveout));

  el.togSearchBots.classList.toggle('active-red', state.blockSearchBots);
  el.togSearchBots.setAttribute('aria-pressed', String(state.blockSearchBots));
}

// ---------- Render Live Highlighted Output ----------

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
  const shareUrl = buildShareUrl(config);
  const isPure = excluded.length === 0;

  renderStatement(config, excluded, compact, spdx);
  renderControlDock();

  const licenseText = generateLicense(config, state.communityEntities);
  const robotsText = generateRobotsTxt(config, state.communityEntities);
  const badge = generateBadge(config, state.communityEntities);

  const isBadgeTab = state.activeTab === 'badge';
  el.panelCode.hidden = isBadgeTab;
  el.panelBadge.hidden = !isBadgeTab;
  el.inlineMeta.hidden = state.activeTab === 'badge' || state.activeTab === 'setup';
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

  el.osiIndicator.textContent = isPure ? 'OSI Open Source' : 'Source-Available';
  el.osiIndicator.classList.toggle('pure', isPure);

  const spoken = buildSpokenName(config, state.communityEntities);
  const xText = isPure
    ? `${spoken}:`
    : `${buildEquation(config, state.communityEntities)} — ${spoken}:`;
  el.shareXLink.href = `https://x.com/intent/tweet?text=${encodeURIComponent(xText)}&url=${encodeURIComponent(shareUrl)}`;

  syncUrl(config);
}

// ---------- Community Stats (Hidden when 0 votes — zero dead space!) ----------

function renderStatsStrip() {
  const stats = state.stats;
  const { map } = getRegistry();

  if (!stats || stats.totalSamples === 0) {
    el.statsStrip.hidden = true;
    el.topStatsLabel.textContent = 'Record choice';
    return;
  }

  el.statsStrip.hidden = false;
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
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const excluded = resolveExcluded(config, state.communityEntities);
  const compact = buildCompactCode(config, state.communityEntities);
  const spdx = buildSpdxId(config, state.communityEntities);

  ctx.fillStyle = '#09090B';
  ctx.fillRect(0, 0, 1200, 630);

  const grad = ctx.createRadialGradient(600, 0, 40, 600, 0, 680);
  grad.addColorStop(
    0,
    excluded.length === 0 ? 'rgba(52, 211, 117, 0.22)' : 'rgba(217, 30, 54, 0.28)'
  );
  grad.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 630);

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, 1136, 566);

  ctx.fillStyle = '#F4F5F7';
  ctx.font = '400 106px "Instrument Serif", Georgia, serif';
  ctx.fillText(baseInfo.label, 76, 178);
  const baseW = ctx.measureText(baseInfo.label).width;

  ctx.fillStyle = '#B4B9C8';
  ctx.font = '500 40px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Free for everyone.', 76 + baseW + 28, 166);

  const opText = excluded.length === 0 ? 'NO EXCLUSIONS' : 'EXCEPT';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  const opW = ctx.measureText(opText).width + 44;
  ctx.fillStyle = excluded.length === 0 ? '#15803D' : '#D91E36';
  ctx.fillRect(76, 224, opW, 48);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(opText, 98, 256);

  if (compact.code) {
    ctx.fillStyle = '#FF5266';
    ctx.font = '700 68px "JetBrains Mono", monospace';
    ctx.fillText(`\\ ${compact.code}`, 76 + opW + 24, 268);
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
    ctx.fillStyle = 'rgba(217, 30, 54, 0.16)';
    ctx.fillRect(x, y, boxW, 44);
    ctx.strokeStyle = 'rgba(255, 82, 102, 0.52)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, boxW, 44);
    ctx.fillStyle = '#F4F5F7';
    ctx.fillText(label, x + 17, y + 29);
    x += boxW + 12;
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(76, 524);
  ctx.lineTo(1124, 524);
  ctx.stroke();

  ctx.fillStyle = '#B4B9C8';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('ctannh.github.io/mit-minus', 76, 562);

  ctx.fillStyle = excluded.length === 0 ? '#34D375' : '#FF5266';
  ctx.textAlign = 'right';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText(spdx, 1124, 562);
  ctx.textAlign = 'left';
}

// ---------- Events ----------

el.formulaBadge.addEventListener('click', () => {
  const spdx = el.formulaBadge.dataset.spdx || buildSpdxId(currentConfig(), state.communityEntities);
  copyText(spdx, `Copied ${spdx}`);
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
    showToast('Already excluded');
    return;
  }
  state.customEntities.push({ name, bots });
  el.customInput.value = '';
  renderAll();
  showToast(`Excluded ${name}`);
});

for (const btn of el.baseButtons) {
  btn.addEventListener('click', () => {
    state.base = btn.dataset.base;
    renderOutputs();
  });
}

for (const btn of el.modeButtons) {
  btn.addEventListener('click', () => {
    state.legalMode = btn.dataset.mode;
    renderOutputs();
  });
}

for (const btn of el.scopeButtons) {
  btn.addEventListener('click', () => {
    state.scope = btn.dataset.scope;
    renderOutputs();
  });
}

el.togStrict.addEventListener('click', () => {
  state.strictTools = !state.strictTools;
  renderOutputs();
});

el.togTdm.addEventListener('click', () => {
  state.includeTdm = !state.includeTdm;
  renderOutputs();
});

el.togGh.addEventListener('click', () => {
  state.githubCarveout = !state.githubCarveout;
  state.githubCarveoutTouched = true;
  renderOutputs();
});

el.togSearchBots.addEventListener('click', () => {
  state.blockSearchBots = !state.blockSearchBots;
  renderOutputs();
});

el.inputHolder.value = state.holder;
el.inputYear.value = state.year;

el.inputHolder.addEventListener('input', (e) => {
  state.holder = e.target.value;
  renderOutputs();
});

el.inputYear.addEventListener('input', (e) => {
  state.year = e.target.value;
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
  } else if (state.activeTab === 'setup') {
    copyText(generatePackageSnippets(cfg, state.communityEntities), 'Copied setup snippets');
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
  link.download = compact.code
    ? `${state.base}-no-${compact.code.toLowerCase()}.png`
    : `${state.base}-license.png`;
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

const savedTheme = localStorage.getItem('mit-minus-theme-v3') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
el.themeToggle.textContent = savedTheme === 'dark' ? '☀' : '◐';

el.themeToggle.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  el.themeToggle.textContent = next === 'dark' ? '☀' : '◐';
  localStorage.setItem('mit-minus-theme-v3', next);
});

// ---------- Boot ----------

renderPresets();
renderAll();
loadTelemetry();
