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
  generateRobotsTxt,
  normalizeConfig,
  parseShareParams,
  resolveExcluded
} from './src/generator.js';

const RAW_DATA_BASE =
  'https://raw.githubusercontent.com/CTanNH/mit-minus/main/data';

const BRAND_COLORS = {
  anthropic: '#C96442',
  openai: '#0D8A6A',
  google: '#2563EB',
  meta: '#0866FF',
  xai: '#52525B',
  mistral: '#E8590C',
  deepseek: '#3B5BDB',
  alibaba: '#EA580C',
  perplexity: '#1C7ED6',
  cohere: '#2F6F5E',
  microsoft: '#0284C7',
  apple: '#57534E',
  amazon: '#D97706',
  bytedance: '#0EA5E9',
  nvidia: '#5C940D',
  oracle: '#C92A2A',
  palantir: '#495057',
  commoncrawl: '#7950F2'
};

// ---------- State (defaults to CGMO: Claude, Google, Microsoft, OpenAI) ----------

const hasQueryParams = window.location.search.length > 1;
const parsed = hasQueryParams ? parseShareParams(window.location.search) : {};
const defaultIds = ['anthropic', 'google', 'microsoft', 'openai'];

const state = {
  selectedIds: new Set(hasQueryParams ? parsed.selectedIds || [] : defaultIds),
  customEntities: parsed.customEntities || [],
  holder: parsed.holder || '',
  year: parsed.year || String(new Date().getFullYear()),
  scope: parsed.scope || 'full',
  includeTdm: parsed.includeTdm !== false,
  githubCarveout:
    parsed.githubCarveout !== undefined
      ? parsed.githubCarveout
      : (hasQueryParams ? parsed.selectedIds || [] : defaultIds).includes('microsoft'),
  githubCarveoutTouched: parsed.githubCarveout !== undefined,
  blockSearchBots: Boolean(parsed.blockSearchBots),
  activeTab: 'license',
  activeCat: 'all',
  searchQuery: '',
  communityEntities: [],
  stats: null
};

// ---------- Elements ----------

const el = {
  topStatsPill: document.getElementById('top-stats-pill'),
  btnRecordTop: document.getElementById('btn-record-top'),
  themeToggle: document.getElementById('theme-toggle'),
  fOp: document.getElementById('f-op'),
  fCode: document.getElementById('f-code'),
  fSpdx: document.getElementById('f-spdx'),
  presetsContainer: document.getElementById('presets-container'),
  metaCount: document.getElementById('meta-count'),
  metaBots: document.getElementById('meta-bots'),
  catTabs: document.querySelectorAll('.cat-tab'),
  tabCommunity: document.getElementById('tab-community'),
  companySearch: document.getElementById('company-search'),
  tileGrid: document.getElementById('tile-grid'),
  customForm: document.getElementById('custom-form'),
  customName: document.getElementById('custom-name'),
  customBots: document.getElementById('custom-bots'),
  customRow: document.getElementById('custom-row'),
  customChips: document.getElementById('custom-chips'),
  btnSubmitCustom: document.getElementById('btn-submit-custom'),
  scopeButtons: document.querySelectorAll('.scope-pill'),
  inputHolder: document.getElementById('input-holder'),
  inputYear: document.getElementById('input-year'),
  optTdm: document.getElementById('opt-tdm'),
  optGithub: document.getElementById('opt-github'),
  ghToggleLabel: document.getElementById('gh-toggle-label'),
  optSearchBots: document.getElementById('opt-search-bots'),
  tabButtons: document.querySelectorAll('.tab-btn'),
  tabPanelText: document.getElementById('tab-panel-text'),
  tabPanelBadge: document.getElementById('tab-panel-badge'),
  outputCode: document.getElementById('output-code'),
  btnCopy: document.getElementById('btn-copy'),
  btnDownload: document.getElementById('btn-download'),
  btnCopyLink: document.getElementById('btn-copy-link'),
  btnStampCard: document.getElementById('btn-stamp-card'),
  badgePreviewLink: document.getElementById('badge-preview-link'),
  badgePreviewImg: document.getElementById('badge-preview-img'),
  badgeMd: document.getElementById('badge-md'),
  badgeHtml: document.getElementById('badge-html'),
  btnCopyMd: document.getElementById('btn-copy-md'),
  btnCopyHtml: document.getElementById('btn-copy-html'),
  osiTag: document.getElementById('osi-tag'),
  btnFootVote: document.getElementById('btn-foot-vote'),
  shareXLink: document.getElementById('share-x-link'),
  statsCountLabel: document.getElementById('stats-count-label'),
  statsVisual: document.getElementById('stats-visual'),
  statsRisingRow: document.getElementById('stats-rising-row'),
  statsRising: document.getElementById('stats-rising'),
  statsThreshold: document.getElementById('stats-threshold'),
  btnRecordChoice: document.getElementById('btn-record-choice'),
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
  showToast('Opened GitHub vote — click Create');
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
    el.tabCommunity.hidden = state.communityEntities.length === 0;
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

// ---------- Render Presets ----------

const SHORT_PRESETS = [
  { id: 'cgmo', label: 'CGMO' },
  { id: 'mitnc', label: 'C (MITNC)' },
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

  for (const sp of SHORT_PRESETS) {
    const full = PRESETS.find((p) => p.id === sp.id);
    if (!full) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-btn';
    btn.dataset.preset = sp.id;
    btn.title = full.description;
    btn.textContent = sp.label;
    btn.addEventListener('click', () => {
      const ids = sp.id === 'all' ? list.map((c) => c.id) : full.ids;
      state.selectedIds = new Set(ids);
      if (ids.length === 0) state.customEntities = [];
      if (!state.githubCarveoutTouched) {
        state.githubCarveout = state.selectedIds.has('microsoft');
        el.optGithub.checked = state.githubCarveout;
      }
      renderAll();
    });
    el.presetsContainer.appendChild(btn);
  }
}

function updatePresetHighlight() {
  const { list } = getRegistry();
  const currentArr = [...state.selectedIds].sort().join(',');
  for (const btn of el.presetsContainer.querySelectorAll('.preset-btn')) {
    const full = PRESETS.find((p) => p.id === btn.dataset.preset);
    const targetIds = full?.id === 'all' ? list.map((c) => c.id) : full?.ids || [];
    const match =
      full &&
      state.customEntities.length === 0 &&
      [...targetIds].sort().join(',') === currentArr;
    btn.classList.toggle('active', Boolean(match));
  }
}

// ---------- Render Keycap Tile Grid ----------

function renderTiles() {
  const { list } = getRegistry();
  const q = state.searchQuery.trim().toLowerCase();
  const entityStats = state.stats?.entities || {};

  const filtered = list.filter((c) => {
    if (state.activeCat !== 'all' && c.category !== state.activeCat) return false;
    if (!q) return true;
    const hay = [c.name, c.shortName, c.id, c.code, ...c.trainingBots, ...c.products]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });

  el.tileGrid.innerHTML = '';

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'tile-empty';
    empty.textContent = `No match for "${state.searchQuery}" — add it below`;
    el.tileGrid.appendChild(empty);
    return;
  }

  for (const company of filtered) {
    const checked = state.selectedIds.has(company.id);
    const stat = entityStats[company.id];

    const label = document.createElement('label');
    label.className = `tile${checked ? ' selected' : ''}`;
    label.dataset.companyId = company.id;
    label.title = company.legalEntities.join(', ');
    if (BRAND_COLORS[company.id]) {
      label.style.setProperty('--brand', BRAND_COLORS[company.id]);
    }

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = checked;
    input.addEventListener('change', () => {
      if (input.checked) state.selectedIds.add(company.id);
      else state.selectedIds.delete(company.id);
      if (company.id === 'microsoft' && !state.githubCarveoutTouched) {
        state.githubCarveout = input.checked;
        el.optGithub.checked = state.githubCarveout;
      }
      renderAll();
    });

    const key = document.createElement('span');
    key.className = 'tile-key';
    key.textContent = company.code;

    const meta = document.createElement('span');
    meta.className = 'tile-meta';

    const name = document.createElement('span');
    name.className = 'tile-name';
    name.textContent = company.shortName || company.name;

    const sub = document.createElement('span');
    sub.className = 'tile-sub';
    if (company.trainingBots.length > 0) {
      sub.textContent = company.trainingBots[0];
    } else if (company.isPromoted) {
      sub.textContent = 'Community';
    } else {
      sub.textContent = company.products[0] || company.id;
    }

    meta.append(name, sub);
    label.append(input, key, meta);

    if (stat && stat.count > 0) {
      const pct = document.createElement('span');
      pct.className = 'tile-pct';
      pct.textContent = `${stat.percent}%`;
      const heat = document.createElement('span');
      heat.className = 'tile-heat';
      heat.style.width = `${Math.min(100, stat.percent)}%`;
      label.append(pct, heat);
    }

    el.tileGrid.appendChild(label);
  }
}

// ---------- Render Custom Chips ----------

function renderCustomChips() {
  el.customChips.innerHTML = '';
  state.customEntities.forEach((entry, index) => {
    const chip = document.createElement('span');
    chip.className = 'custom-chip';
    const text = document.createElement('span');
    text.textContent = entry.bots.length
      ? `${entry.name} · ${entry.bots.join(', ')}`
      : entry.name;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.setAttribute('aria-label', `Remove ${entry.name}`);
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', () => {
      state.customEntities.splice(index, 1);
      renderAll();
    });

    chip.append(text, removeBtn);
    el.customChips.appendChild(chip);
  });
  el.customRow.hidden = state.customEntities.length === 0;
}

// ---------- Live Highlighted LICENSE Renderer ----------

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
    const esc = escapeHtml(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    html = html.replace(new RegExp(esc, 'g'), `<span class="hl-ban">$&</span>`);
  }
  return html;
}

// ---------- Render Visual Outputs ----------

function renderOutputs() {
  const config = currentConfig();
  const excluded = resolveExcluded(config, state.communityEntities);
  const compact = buildCompactCode(config, state.communityEntities);
  const spdx = buildSpdxId(config, state.communityEntities);
  const botsCount = countBlockedBots(config);
  const shareUrl = buildShareUrl(config);

  const isPure = !compact.code;

  el.fOp.textContent = isPure ? '✓' : '−';
  el.fOp.classList.toggle('pure', isPure);
  el.fCode.textContent = isPure ? 'Pure MIT' : compact.code;
  el.fCode.classList.toggle('pure', isPure);
  el.fSpdx.textContent = spdx;

  el.metaCount.textContent = `${excluded.length} banned`;
  el.metaBots.textContent = `${botsCount} bots`;

  el.osiTag.textContent = isPure ? 'OSI Open Source' : 'Source-Available';
  el.osiTag.classList.toggle('osi-ok', isPure);

  // Subtle amber tint on GitHub ToS pill when Microsoft is selected
  el.ghToggleLabel.classList.toggle('warn-active', state.selectedIds.has('microsoft'));

  const licenseText = generateLicense(config, state.communityEntities);
  const robotsText = generateRobotsTxt(config, state.communityEntities);
  const badge = generateBadge(config, state.communityEntities);
  const cliText = generateCliCommand(config, state.communityEntities);

  const isBadgeTab = state.activeTab === 'badge';
  el.tabPanelText.hidden = isBadgeTab;
  el.tabPanelBadge.hidden = !isBadgeTab;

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
    el.outputCode.textContent = `${cliText}\n\n# Also write robots.txt:\n${cliText} --robots`;
  } else {
    el.btnCopy.textContent = 'Copy';
    el.btnDownload.hidden = false;
    if (excluded.length > 0) {
      el.outputCode.innerHTML = renderHighlightedLicense(licenseText, excluded, spdx);
    } else {
      el.outputCode.textContent = licenseText;
    }
  }

  const spoken = buildSpokenName(config, state.communityEntities);
  const xText = isPure
    ? 'MIT License (0 companies subtracted):'
    : `${buildEquation(config, state.communityEntities)} (${spoken}):`;
  el.shareXLink.href = `https://x.com/intent/tweet?text=${encodeURIComponent(xText)}&url=${encodeURIComponent(shareUrl)}`;

  syncUrl(config);
}

// ---------- Render Compact Visual Ban Stats Bar ----------

function renderStatsBar() {
  const stats = state.stats;
  const { map } = getRegistry();
  const statsSection = el.statsVisual.closest('.stats-bar');

  if (!stats || stats.totalSamples === 0) {
    statsSection.classList.add('stats-compact');
    el.statsCountLabel.textContent = '0 votes — be the first';
    el.topStatsPill.textContent = 'Tally my ban';
    el.statsVisual.innerHTML = '';
    el.statsRisingRow.hidden = true;
    return;
  }

  statsSection.classList.remove('stats-compact');

  el.statsCountLabel.textContent = `${stats.totalSamples} recorded`;
  el.topStatsPill.textContent = `${stats.totalSamples} bans tallied`;
  el.statsThreshold.textContent = String(stats.promotionThreshold || 3);

  el.statsVisual.innerHTML = '';
  const ranked = Object.entries(stats.entities || {})
    .sort((a, b) => a[1].rank - b[1].rank)
    .slice(0, 6);

  for (const [id, info] of ranked) {
    const entity = map.get(id);
    if (!entity) continue;
    const item = document.createElement('div');
    item.className = 'stat-bar-item';
    item.innerHTML = `
      <div class="stat-bar-top">
        <span class="stat-bar-name">[${escapeHtml(entity.code)}] ${escapeHtml(entity.shortName || entity.name)}</span>
        <span class="stat-bar-pct">${info.percent}%</span>
      </div>
      <div class="stat-track"><div class="stat-fill" style="width:${Math.min(100, info.percent)}%"></div></div>
    `;
    el.statsVisual.appendChild(item);
  }

  const rising = stats.trendingCustom || [];
  el.statsRisingRow.hidden = rising.length === 0;
  el.statsRising.innerHTML = '';
  for (const item of rising.slice(0, 6)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rising-pill';
    btn.textContent = `${item.name} ${item.count}/${item.threshold} +`;
    btn.addEventListener('click', () => {
      if (!state.customEntities.some((c) => c.name.toLowerCase() === item.name.toLowerCase())) {
        state.customEntities.push({ name: item.name, bots: item.bots || [] });
        renderAll();
      }
      openChoiceSubmission();
    });
    el.statsRising.appendChild(btn);
  }
}

function renderAll() {
  renderTiles();
  renderCustomChips();
  updatePresetHighlight();
  renderOutputs();
  renderStatsBar();
}

// ---------- 1200x630 Share Card Canvas ----------

function drawStampCard() {
  const canvas = el.stampCanvas;
  const ctx = canvas.getContext('2d');
  const config = currentConfig();
  const excluded = resolveExcluded(config, state.communityEntities);
  const compact = buildCompactCode(config, state.communityEntities);
  const spdx = buildSpdxId(config, state.communityEntities);
  const botsCount = countBlockedBots(config);

  ctx.fillStyle = '#F6F4EF';
  ctx.fillRect(0, 0, 1200, 630);
  ctx.strokeStyle = '#111110';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 1136, 566);

  ctx.fillStyle = '#111110';
  ctx.font = '400 132px "Instrument Serif", Georgia, serif';
  ctx.fillText('MIT', 76, 215);
  const mitW = ctx.measureText('MIT').width;

  const opText = excluded.length === 0 ? 'PURE' : config.scope === 'ai-only' ? 'NO AI' : 'MINUS';
  ctx.font = '700 24px "IBM Plex Mono", monospace';
  const opW = ctx.measureText(opText).width + 32;
  ctx.fillStyle = excluded.length === 0 ? '#168049' : '#E0202B';
  ctx.fillRect(76 + mitW + 24, 152, opW, 46);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(opText, 76 + mitW + 40, 183);

  if (compact.code) {
    const codeX = 76 + mitW + 24 + opW + 24;
    ctx.fillStyle = '#E0202B';
    ctx.font = '700 84px "IBM Plex Mono", monospace';
    ctx.fillText(compact.code, codeX, 208);
    const codeW = Math.min(ctx.measureText(compact.code).width, 1100 - codeX);
    ctx.strokeStyle = '#111110';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(codeX - 6, 180);
    ctx.lineTo(codeX + codeW + 6, 180);
    ctx.stroke();
  }

  let x = 76;
  let y = 290;
  ctx.font = '700 20px "IBM Plex Mono", monospace';
  for (const item of excluded.slice(0, 10)) {
    const text = item.shortName || item.name;
    const tileW = Math.max(36, ctx.measureText(item.code).width + 18);
    const boxW = tileW + ctx.measureText(text).width + 34;
    if (x + boxW > 1120) {
      x = 76;
      y += 58;
      if (y > 460) break;
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, boxW, 46);
    ctx.strokeStyle = '#E0202B';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, boxW, 46);

    ctx.fillStyle = '#E0202B';
    ctx.fillRect(x, y, tileW, 46);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(item.code, x + tileW / 2, y + 30);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#111110';
    ctx.fillText(text, x + tileW + 14, y + 30);
    x += boxW + 12;
  }

  ctx.strokeStyle = 'rgba(17,17,16,0.18)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(76, 524);
  ctx.lineTo(1124, 524);
  ctx.stroke();

  ctx.fillStyle = '#111110';
  ctx.font = '700 19px "IBM Plex Mono", monospace';
  ctx.fillText(`ctannh.github.io/mit-minus  •  ${botsCount} bots`, 76, 562);

  ctx.fillStyle = '#E0202B';
  ctx.textAlign = 'right';
  ctx.fillText(spdx, 1124, 562);
  ctx.textAlign = 'left';
}

// ---------- Events ----------

el.fSpdx.addEventListener('click', () => {
  copyText(el.fSpdx.textContent, 'Copied SPDX ID');
});

for (const tab of el.catTabs) {
  tab.addEventListener('click', () => {
    state.activeCat = tab.dataset.cat;
    for (const t of el.catTabs) t.classList.toggle('active', t === tab);
    renderTiles();
  });
}

el.companySearch.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  renderTiles();
});

el.customForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = el.customName.value.trim();
  if (!name) return;
  const bots = el.customBots.value
    .split(',')
    .map((b) => b.trim())
    .filter(Boolean);
  if (state.customEntities.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
    showToast('Already added');
    return;
  }
  state.customEntities.push({ name, bots });
  el.customName.value = '';
  el.customBots.value = '';
  renderAll();
});

el.inputHolder.value = state.holder;
el.inputYear.value = state.year;
el.optTdm.checked = state.includeTdm;
el.optGithub.checked = state.githubCarveout;
el.optSearchBots.checked = state.blockSearchBots;

el.inputHolder.addEventListener('input', (e) => {
  state.holder = e.target.value;
  renderOutputs();
});

el.inputYear.addEventListener('input', (e) => {
  state.year = e.target.value;
  renderOutputs();
});

for (const btn of el.scopeButtons) {
  btn.classList.toggle('active', btn.dataset.scope === state.scope);
  btn.setAttribute('aria-pressed', String(btn.dataset.scope === state.scope));
  btn.addEventListener('click', () => {
    state.scope = btn.dataset.scope;
    for (const other of el.scopeButtons) {
      const active = other.dataset.scope === state.scope;
      other.classList.toggle('active', active);
      other.setAttribute('aria-pressed', String(active));
    }
    renderOutputs();
  });
}

el.optTdm.addEventListener('change', (e) => {
  state.includeTdm = e.target.checked;
  renderOutputs();
});

el.optGithub.addEventListener('change', (e) => {
  state.githubCarveout = e.target.checked;
  state.githubCarveoutTouched = true;
  renderOutputs();
});

el.optSearchBots.addEventListener('change', (e) => {
  state.blockSearchBots = e.target.checked;
  renderOutputs();
});

for (const tab of el.tabButtons) {
  tab.addEventListener('click', () => {
    state.activeTab = tab.dataset.tab;
    for (const t of el.tabButtons) {
      const active = t.dataset.tab === state.activeTab;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    }
    renderOutputs();
  });
}

el.btnCopy.addEventListener('click', () => {
  const cfg = currentConfig();
  if (state.activeTab === 'badge') {
    copyText(generateBadge(cfg, state.communityEntities).markdown, 'Copied badge');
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
el.btnRecordChoice.addEventListener('click', openChoiceSubmission);
el.btnFootVote.addEventListener('click', openChoiceSubmission);
el.btnSubmitCustom.addEventListener('click', openChoiceSubmission);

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

const savedTheme = localStorage.getItem('mit-minus-theme');
if (savedTheme === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark');
}

el.themeToggle.addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  if (isDark) {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('mit-minus-theme', 'light');
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('mit-minus-theme', 'dark');
  }
});

// ---------- Boot ----------

renderPresets();
renderAll();
loadTelemetry();
