import { BASE_LICENSE_MAP, buildRegistry, PRESETS } from './src/companies.js';
import {
  buildChoiceIssueUrl,
  buildCompactCode,
  buildEquation,
  buildShareUrl,
  buildSpdxId,
  buildSpokenName,
  DEFAULT_SITE_URL,
  formatValuationShort,
  generateBadge,
  generateLicense,
  generatePackageSnippets,
  generateRobotsTxt,
  normalizeConfig,
  parseShareParams,
  resolveExcluded,
  sumValuationB
} from './src/generator.js';
import { BRAND_VISUALS, FALLBACK_SVG } from './src/icons.js';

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
  showCap: rawParams.get('cap') === '1', // Opt-in only, OFF by default
  activeTab: 'license',
  communityEntities: [],
  stats: null
};

// ---------- Elements ----------

const el = {
  ptable: document.getElementById('ptable'),
  customRow: document.getElementById('custom-row'),
  btnRecordTop: document.getElementById('btn-record-top'),
  topStatsLabel: document.getElementById('top-stats-label'),
  heroBase: document.getElementById('hero-base'),
  heroMinus: document.getElementById('hero-minus'),
  heroTerms: document.getElementById('hero-terms'),
  heroSummary: document.getElementById('hero-summary'),
  btnCopyHero: document.getElementById('btn-copy-hero'),
  btnDownloadHero: document.getElementById('btn-download-hero'),
  spdxPill: document.getElementById('spdx-pill'),
  spdxText: document.getElementById('spdx-text'),
  presetsContainer: document.getElementById('presets-container'),
  customForm: document.getElementById('custom-form'),
  customInput: document.getElementById('custom-input'),
  baseButtons: document.querySelectorAll('[data-base]'),
  modeButtons: document.querySelectorAll('[data-mode]'),
  scopeButtons: document.querySelectorAll('[data-scope]'),
  btnMore: document.getElementById('btn-more'),
  moreDot: document.getElementById('more-dot'),
  morePopover: document.getElementById('more-popover'),
  chkStrict: document.getElementById('chk-strict'),
  chkTdm: document.getElementById('chk-tdm'),
  chkGh: document.getElementById('chk-gh'),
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
  cardModal: document.getElementById('card-modal'),
  modalClose: document.getElementById('modal-close'),
  stampCanvas: document.getElementById('stamp-canvas'),
  btnDownloadPng: document.getElementById('btn-download-png'),
  btnCopyPng: document.getElementById('btn-copy-png'),
  hoverTooltip: document.getElementById('hover-tooltip'),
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
    if (state.showCap) urlObj.searchParams.set('cap', '1');
    window.history.replaceState(null, '', urlObj.pathname + urlObj.search);
  } catch {
    // Ignore on file://
  }
}

function getBrandVisual(id) {
  return BRAND_VISUALS[id] || { color: '#52504a', svg: FALLBACK_SVG };
}

function formatHumanNames(names) {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  if (names.length <= 4) return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
  return `${names.slice(0, 3).join(', ')}, and ${names.length - 3} others`;
}

// ---------- Bi-Directional Hover Spotlight + Tooltip ----------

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

function setSpotlight(companyIds = []) {
  const activeSet = new Set(companyIds);
  const on = activeSet.size > 0;
  el.ptable.classList.toggle('has-spotlight', on);
  for (const tile of el.ptable.querySelectorAll('.el-cell[data-company-id]')) {
    tile.classList.toggle('is-spotlight', activeSet.has(tile.dataset.companyId));
  }
  for (const chip of el.heroTerms.querySelectorAll('[data-token-ids]')) {
    const ids = chip.dataset.tokenIds.split(',').filter(Boolean);
    chip.classList.toggle('is-spotlight', on && ids.some((id) => activeSet.has(id)));
  }
}

function applyPresetById(presetId) {
  const preset = PRESETS.find((p) => p.id === presetId);
  if (!preset) return;
  state.selectedIds = new Set(preset.ids);
  if (preset.ids.length === 0) state.customEntities = [];
  if (!state.githubCarveoutTouched) {
    state.githubCarveout = state.selectedIds.has('microsoft');
  }
  setSpotlight([]);
  hideTooltip();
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
      btn.classList.remove('active');
      btn.disabled = state.selectedIds.size === 0 && state.customEntities.length === 0;
      continue;
    }
    const match =
      preset &&
      state.customEntities.length === 0 &&
      [...preset.ids].sort().join(',') === currentArr;
    btn.classList.toggle('active', Boolean(match));
  }
}

// ---------- Periodic Table Element Renderer ----------

function renderPeriodicTable(excluded) {
  const { list } = getRegistry();
  const entityStats = state.stats?.entities || {};

  // Remove previous element tiles while keeping the 2 valley slots intact
  for (const old of el.ptable.querySelectorAll('.el-cell')) {
    old.remove();
  }

  const builtin = list.slice(0, 18);
  const extraCommunity = list.slice(18);

  builtin.forEach((company, idx) => {
    const banned = state.selectedIds.has(company.id);
    const stat = entityStats[company.id];
    const vis = getBrandVisual(company.id);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `el-cell${banned ? ' banned' : ''}`;
    btn.dataset.companyId = company.id;
    btn.setAttribute('aria-pressed', String(banned));
    if (company.gridCol) btn.style.gridColumn = String(company.gridCol);
    if (company.gridRow) btn.style.gridRow = String(company.gridRow);

    const num = String(company.atomic || idx + 1).padStart(2, '0');
    btn.innerHTML = `
      <span class="el-top">
        <span class="el-num">${banned ? `−${num}` : num}</span>
        <span class="el-glyph">${vis.svg}</span>
      </span>
      <span class="el-sym">${escapeHtml(company.code)}</span>
      <span class="el-name">${escapeHtml(company.shortName || company.name)}</span>
      ${stat && stat.count > 0 ? `<span class="el-stat">${stat.percent}%</span>` : ''}
    `;

    btn.addEventListener('click', () => {
      if (state.selectedIds.has(company.id)) state.selectedIds.delete(company.id);
      else state.selectedIds.add(company.id);
      if (company.id === 'microsoft' && !state.githubCarveoutTouched) {
        state.githubCarveout = state.selectedIds.has('microsoft');
      }
      setSpotlight([]);
      hideTooltip();
      renderAll();
    });

    btn.addEventListener('mouseenter', () => {
      el.hoverReadout.textContent = `${company.code} · ${company.legalEntities[0]}`;
      if (state.selectedIds.has(company.id)) {
        setSpotlight([company.id]);
      }
    });
    btn.addEventListener('mouseleave', () => {
      el.hoverReadout.textContent = '';
      setSpotlight([]);
    });

    el.ptable.appendChild(btn);
  });

  // Render Lanthanide-style custom / community promoted row when present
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
      btn.style.borderColor = 'rgba(20,20,19,0.2)';
    }
    btn.innerHTML = `<strong>${escapeHtml(c.code)}</strong><span>${escapeHtml(c.shortName)}</span>`;
    btn.addEventListener('click', () => {
      if (state.selectedIds.has(c.id)) state.selectedIds.delete(c.id);
      else state.selectedIds.add(c.id);
      renderAll();
    });
    el.customRow.appendChild(btn);
  }

  for (const item of customItems) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'custom-el-tag';
    btn.title = `Remove ${item.name}`;
    btn.innerHTML = `<strong>${escapeHtml(item.code)}</strong><span>${escapeHtml(item.name)}</span><span>×</span>`;
    btn.addEventListener('click', () => {
      state.customEntities = state.customEntities.filter(
        (c) => c.name.toLowerCase() !== item.name.toLowerCase()
      );
      renderAll();
    });
    el.customRow.appendChild(btn);
  }
}

// ---------- Valley Formula Renderer ----------

function renderHero(config, excluded, compact, spdx) {
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const isPure = excluded.length === 0;

  document.body.classList.toggle('is-pure', isPure);
  el.heroBase.textContent = baseInfo.label;

  el.heroMinus.classList.toggle('pure', isPure);
  el.heroMinus.textContent = isPure
    ? 'pure'
    : config.scope === 'ai-only'
      ? 'no-AI'
      : 'minus';

  el.heroTerms.classList.toggle('pure', isPure);
  el.heroTerms.innerHTML = '';

  if (isPure) {
    el.heroSummary.textContent = `Free for everyone. Click any element to subtract it from ${baseInfo.label}.`;
  } else {
    const names = compact.legend.map((x) => x.name);
    const lead = config.scope === 'ai-only' ? 'No AI training for' : 'Free for everyone except';
    el.heroSummary.innerHTML = `${lead} <strong>${escapeHtml(formatHumanNames(names))}</strong>.`;

    for (const tok of compact.tokens || []) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'eq-el';
      chip.dataset.tokenIds = (tok.ids || []).join(',');
      chip.textContent = tok.text;

      const tipTitle = tok.label
        ? `${tok.text} (${tok.tickers.join(' · ')})`
        : `${tok.text} — ${tok.names.join(', ')}`;
      const tipSub = tok.label
        ? tok.names.join(', ')
        : tok.legal && tok.legal !== tok.names[0]
          ? `${tok.legal} · Click to remove`
          : 'Click to remove';

      chip.addEventListener('mouseenter', () => {
        setSpotlight(tok.ids || []);
        showTooltip(chip, tipTitle, tipSub);
      });
      chip.addEventListener('mouseleave', () => {
        setSpotlight([]);
        hideTooltip();
      });
      chip.addEventListener('click', () => {
        if (tok.isCustom) {
          state.customEntities = state.customEntities.filter(
            (c) => c.name.toLowerCase() !== tok.names[0].toLowerCase()
          );
        } else {
          for (const id of tok.ids || []) state.selectedIds.delete(id);
          if ((tok.ids || []).includes('microsoft') && !state.githubCarveoutTouched) {
            state.githubCarveout = false;
          }
        }
        setSpotlight([]);
        hideTooltip();
        renderAll();
      });
      el.heroTerms.appendChild(chip);
    }
  }

  el.spdxText.textContent = spdx;
  el.spdxPill.dataset.spdx = spdx;
}

// ---------- Controls & Document Output ----------

function renderControls() {
  for (const b of el.baseButtons) b.classList.toggle('active', b.dataset.base === state.base);
  for (const b of el.modeButtons) b.classList.toggle('active', b.dataset.mode === state.legalMode);
  for (const b of el.scopeButtons) b.classList.toggle('active', b.dataset.scope === state.scope);

  el.chkStrict.checked = state.strictTools;
  el.chkTdm.checked = state.includeTdm;
  el.chkGh.checked = state.githubCarveout;
  el.chkCap.checked = state.showCap;

  const hasNonDefault =
    state.legalMode === 'hardened' ||
    state.strictTools ||
    !state.includeTdm ||
    state.showCap;
  el.moreDot.hidden = !hasNonDefault;

  el.togSearchBots.classList.toggle('on', state.blockSearchBots);
  el.togSearchBots.setAttribute('aria-pressed', String(state.blockSearchBots));
}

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
    html = html.replace(new RegExp(esc, 'g'), '<span class="hl-ban">$&</span>');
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

  renderPeriodicTable(excluded);
  renderHero(config, excluded, compact, spdx);
  renderControls();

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

  el.osiIndicator.textContent = isPure
    ? 'OSI Open Source'
    : `Source-Available · ${excluded.length}`;
  el.osiIndicator.classList.toggle('pure', isPure);

  // Quiet opt-in corner valuation (OFF by default, zero explanatory text)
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

// ---------- Share Card Canvas (Periodic Table Style!) ----------

function drawStampCard() {
  const canvas = el.stampCanvas;
  const ctx = canvas.getContext('2d');
  const config = currentConfig();
  const baseInfo = BASE_LICENSE_MAP.get(config.base) || BASE_LICENSE_MAP.get('mit');
  const excluded = resolveExcluded(config, state.communityEntities);
  const compact = buildCompactCode(config, state.communityEntities);
  const spdx = buildSpdxId(config, state.communityEntities);
  const isPure = excluded.length === 0;

  ctx.fillStyle = '#F3F1EB';
  ctx.fillRect(0, 0, 1200, 630);

  ctx.strokeStyle = 'rgba(20, 20, 19, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, 1128, 558);

  // Header
  ctx.fillStyle = '#838078';
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.fillText('MIT-MINUS  ·  PERIODIC TABLE OF LICENSE EXCLUSIONS', 76, 86);

  // Main Formula
  ctx.fillStyle = '#141413';
  ctx.font = '400 112px "Instrument Serif", Georgia, serif';
  ctx.fillText(baseInfo.label, 76, 224);

  const op = isPure ? 'pure' : config.scope === 'ai-only' ? 'no-AI' : 'minus';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  const opW = ctx.measureText(op).width + 38;
  ctx.fillStyle = isPure ? '#147A42' : '#D9291C';
  ctx.fillRect(280, 166, opW, 50);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(op, 299, 200);

  if (compact.code) {
    ctx.fillStyle = '#D9291C';
    ctx.font = '700 72px "Space Grotesk", sans-serif';
    ctx.fillText(compact.code, 280 + opW + 24, 218);
  }

  // Element squares row
  let x = 76;
  const y = 278;
  for (const item of compact.legend.slice(0, 7)) {
    ctx.fillStyle = '#D9291C';
    ctx.fillRect(x, y, 138, 138);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText('−', x + 14, y + 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 48px "Space Grotesk", sans-serif';
    ctx.fillText(item.code, x + 14, y + 84);
    ctx.font = '600 15px "Space Grotesk", sans-serif';
    ctx.fillText(item.name.slice(0, 14), x + 14, y + 118);
    x += 150;
  }

  ctx.strokeStyle = 'rgba(20, 20, 19, 0.14)';
  ctx.beginPath();
  ctx.moveTo(76, 502);
  ctx.lineTo(1124, 502);
  ctx.stroke();

  ctx.fillStyle = '#52504A';
  ctx.font = '600 19px "JetBrains Mono", monospace';
  ctx.fillText('ctannh.github.io/mit-minus', 76, 548);
  ctx.fillStyle = '#141413';
  ctx.textAlign = 'right';
  ctx.fillText(spdx, 1124, 548);
  ctx.textAlign = 'left';
}

// ---------- Event Listeners ----------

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
  if (!state.customEntities.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
    state.customEntities.push({ name, bots });
  }
  el.customInput.value = '';
  renderAll();
  showToast(`Excluded ${name}`);
});

for (const btn of el.baseButtons) {
  btn.addEventListener('click', () => {
    state.base = btn.dataset.base;
    renderAll();
  });
}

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

function setPopover(open) {
  el.morePopover.hidden = !open;
  el.btnMore.setAttribute('aria-expanded', String(open));
}

el.btnMore.addEventListener('click', (e) => {
  e.stopPropagation();
  setPopover(el.morePopover.hidden);
});

document.addEventListener('click', (e) => {
  if (!el.morePopover.hidden && !el.morePopover.contains(e.target) && !el.btnMore.contains(e.target)) {
    setPopover(false);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !el.morePopover.hidden) {
    setPopover(false);
  }
});

el.chkStrict.addEventListener('change', () => {
  state.strictTools = el.chkStrict.checked;
  renderOutputs();
});
el.chkTdm.addEventListener('change', () => {
  state.includeTdm = el.chkTdm.checked;
  renderOutputs();
});
el.chkGh.addEventListener('change', () => {
  state.githubCarveoutTouched = true;
  state.githubCarveout = el.chkGh.checked;
  renderOutputs();
});
el.chkCap.addEventListener('change', () => {
  state.showCap = el.chkCap.checked;
  renderOutputs();
});

el.togSearchBots.addEventListener('click', () => {
  state.blockSearchBots = !state.blockSearchBots;
  renderOutputs();
});

el.inputYear.value = state.year;
el.inputHolder.value = state.holder;
el.inputYear.addEventListener('input', () => {
  state.year = el.inputYear.value;
  renderOutputs();
});
el.inputHolder.addEventListener('input', () => {
  state.holder = el.inputHolder.value;
  renderOutputs();
});

for (const tab of el.tabs) {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
}

el.spdxPill.addEventListener('click', () => {
  copyText(el.spdxPill.dataset.spdx || 'MIT', 'Copied SPDX ID');
});

el.btnCopyHero.addEventListener('click', () => {
  copyText(generateLicense(currentConfig(), state.communityEntities), 'Copied LICENSE');
});

el.btnDownloadHero.addEventListener('click', () => {
  downloadFile('LICENSE', generateLicense(currentConfig(), state.communityEntities));
});

el.btnCopy.addEventListener('click', () => {
  const cfg = currentConfig();
  if (state.activeTab === 'badge') {
    copyText(generateBadge(cfg, state.communityEntities).markdown, 'Copied badge Markdown');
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
    downloadFile('robots.txt', generateRobotsTxt(cfg, state.communityEntities));
  } else {
    downloadFile('LICENSE', generateLicense(cfg, state.communityEntities));
  }
});

el.btnCopyLink.addEventListener('click', () => {
  copyText(buildShareUrl(currentConfig()), 'Copied permalink');
});

el.btnCopyMd.addEventListener('click', () => copyText(el.badgeMd.textContent, 'Copied Markdown'));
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
  const cfg = currentConfig();
  const compact = buildCompactCode(cfg, state.communityEntities);
  const a = document.createElement('a');
  a.download = `mit-minus-${compact.code || 'pure'}.png`;
  a.href = el.stampCanvas.toDataURL('image/png');
  a.click();
  showToast('Saved share card');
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

el.btnRecordTop.addEventListener('click', openChoiceSubmission);
el.btnFootVote.addEventListener('click', openChoiceSubmission);
el.btnRecordBottom.addEventListener('click', openChoiceSubmission);

// ---------- Init ----------

renderPresets();
renderAll();
loadTelemetry();
