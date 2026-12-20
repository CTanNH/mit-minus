import { buildRegistry, CATEGORIES, PRESETS } from './src/companies.js';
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

// ---------- Initial State (defaults to CGMO: Claude, Google, Microsoft, OpenAI) ----------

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
  searchQuery: '',
  communityEntities: [],
  stats: null
};

// ---------- DOM Elements ----------

const el = {
  themeToggle: document.getElementById('theme-toggle'),
  themeLabel: document.getElementById('theme-label'),
  heroCode: document.getElementById('hero-code'),
  osiPill: document.getElementById('osi-pill'),
  liveEquation: document.getElementById('live-equation'),
  liveLegend: document.getElementById('live-legend'),
  liveSpdx: document.getElementById('live-spdx'),
  liveCount: document.getElementById('live-count'),
  liveBots: document.getElementById('live-bots'),
  liveScope: document.getElementById('live-scope'),
  presetsContainer: document.getElementById('presets-container'),
  statsSummaryMeta: document.getElementById('stats-summary-meta'),
  statsLeaderboard: document.getElementById('stats-leaderboard'),
  statsCombos: document.getElementById('stats-combos'),
  statsRising: document.getElementById('stats-rising'),
  statsThreshold: document.getElementById('stats-threshold'),
  btnRecordChoice: document.getElementById('btn-record-choice'),
  btnFooterRecord: document.getElementById('btn-footer-record'),
  btnSubmitCustom: document.getElementById('btn-submit-custom'),
  customPromoteBar: document.getElementById('custom-promote-bar'),
  companySearch: document.getElementById('company-search'),
  companyGroups: document.getElementById('company-groups'),
  microsoftWarning: document.getElementById('microsoft-warning'),
  customForm: document.getElementById('custom-form'),
  customName: document.getElementById('custom-name'),
  customBots: document.getElementById('custom-bots'),
  customChips: document.getElementById('custom-chips'),
  inputHolder: document.getElementById('input-holder'),
  inputYear: document.getElementById('input-year'),
  scopeButtons: document.querySelectorAll('.seg-btn'),
  optTdm: document.getElementById('opt-tdm'),
  optGithub: document.getElementById('opt-github'),
  optSearchBots: document.getElementById('opt-search-bots'),
  tabButtons: document.querySelectorAll('.tab-btn'),
  tabPanelText: document.getElementById('tab-panel-text'),
  tabPanelBadge: document.getElementById('tab-panel-badge'),
  outputCode: document.getElementById('output-code'),
  outputStats: document.getElementById('output-stats'),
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
  shareXLink: document.getElementById('share-x-link'),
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
  toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2300);
}

async function copyText(text, label = 'Copied to clipboard') {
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

function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Downloaded ${filename}`);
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
    // Ignore on file:// origins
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
  // Optional silent ping if user deploys the Cloudflare Worker endpoint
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
  const issueUrl = buildChoiceIssueUrl(cfg, state.communityEntities);
  window.open(issueUrl, '_blank', 'noopener,noreferrer');
  showToast('Opened 1-click GitHub tally — click Create to record your vote!');
}

// ---------- Live Stats & Auto-Promoted Entities Loader ----------

async function fetchJsonWithFallback(filename) {
  const urls = isLocalhost()
    ? [`./data/${filename}`]
    : [`${RAW_DATA_BASE}/${filename}?t=${Date.now()}`, `./data/${filename}`];

  for (const url of urls) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) return await res.json();
    } catch {
      // Try next fallback
    }
  }
  return null;
}

async function loadTelemetryAndPromoted() {
  const [statsData, communityData] = await Promise.all([
    fetchJsonWithFallback('stats.json'),
    fetchJsonWithFallback('community-entities.json')
  ]);

  if (communityData && Array.isArray(communityData.entities)) {
    state.communityEntities = communityData.entities;
    // Re-apply URL params in case a promoted community ID was in ?ban=...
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

// ---------- Render Community Ban Index ----------

function renderStatsStrip() {
  const stats = state.stats;
  const { map } = getRegistry();

  if (!stats) {
    el.statsSummaryMeta.textContent = 'Stats offline (local preview)';
    el.statsLeaderboard.innerHTML =
      '<div class="stats-empty">Run <code>scripts/aggregate-stats.mjs</code> to populate stats.</div>';
    el.statsCombos.innerHTML = '';
    el.statsRising.innerHTML = '';
    return;
  }

  const threshold = stats.promotionThreshold || 3;
  el.statsThreshold.textContent = String(threshold);

  if (stats.totalSamples === 0) {
    el.statsSummaryMeta.textContent =
      '0 recorded choices yet • Auto-tallied via GitHub Actions every vote & 6h repo scan';
    el.statsLeaderboard.innerHTML =
      '<div class="stats-empty">No community bans tallied yet — hit <strong>Record My Choice to Stats</strong> to cast vote #1 and light up the ban-rate tags!</div>';
    el.statsCombos.innerHTML =
      '<div class="stats-empty">Popular codes like <code>MIT \\ CGMO</code> and <code>MIT \\ GAFAM</code> will rank here automatically.</div>';
    el.statsRising.innerHTML =
      `<div class="stats-empty">Add any custom company below and vote — once ${threshold} unique GitHub users ban it, it auto-promotes into an official checkbox!</div>`;
    return;
  }

  const repoNote =
    stats.totalRepoAdoptions > 0
      ? ` + ${stats.totalRepoAdoptions} GitHub repos`
      : '';
  el.statsSummaryMeta.textContent = `${stats.totalVoters} voters${repoNote} • ${stats.promotedCount || 0} auto-promoted`;

  // Leaderboard (Top 5)
  el.statsLeaderboard.innerHTML = '';
  const ranked = Object.entries(stats.entities || {})
    .sort((a, b) => a[1].rank - b[1].rank)
    .slice(0, 5);

  for (const [id, info] of ranked) {
    const entity = map.get(id);
    if (!entity) continue;
    const row = document.createElement('div');
    row.className = 'leader-row';
    row.innerHTML = `
      <span class="leader-rank">#${info.rank}</span>
      <div class="leader-bar-wrap">
        <span class="leader-name">[${entity.code}] ${entity.shortName || entity.name}</span>
        <div class="leader-track"><div class="leader-fill" style="width:${Math.min(100, info.percent)}%"></div></div>
      </div>
      <span class="leader-pct">${info.percent}% (${info.count})</span>
    `;
    el.statsLeaderboard.appendChild(row);
  }

  // Popular Combos
  el.statsCombos.innerHTML = '';
  for (const combo of (stats.topCombos || []).slice(0, 6)) {
    const chip = document.createElement('span');
    chip.className = 'combo-chip';
    chip.textContent =
      combo.code === 'PURE-MIT'
        ? `Pure MIT · ${combo.percent}%`
        : `MIT \\ ${combo.code} · ${combo.percent}%`;
    el.statsCombos.appendChild(chip);
  }

  // Rising Custom Entities
  el.statsRising.innerHTML = '';
  const rising = stats.trendingCustom || [];
  if (rising.length === 0) {
    el.statsRising.innerHTML = `<div class="stats-empty">No pending custom bans yet. Add one below — ${threshold} votes auto-promotes it!</div>`;
  } else {
    for (const item of rising.slice(0, 4)) {
      const row = document.createElement('div');
      row.className = 'rising-row';

      const left = document.createElement('span');
      left.innerHTML = `<strong>${escapeHtml(item.name)}</strong> <span class="rising-progress">${item.count}/${item.threshold}</span>`;

      const voteBtn = document.createElement('button');
      voteBtn.type = 'button';
      voteBtn.className = 'btn-mini';
      voteBtn.textContent = '+1 Ban';
      voteBtn.addEventListener('click', () => {
        const exists = state.customEntities.some(
          (c) => c.name.toLowerCase() === item.name.toLowerCase()
        );
        if (!exists) {
          state.customEntities.push({ name: item.name, bots: item.bots || [] });
          renderAll();
        }
        openChoiceSubmission();
      });

      row.append(left, voteBtn);
      el.statsRising.appendChild(row);
    }
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------- Render Presets ----------

function renderPresets() {
  el.presetsContainer.innerHTML = '';
  const { list } = getRegistry();

  for (const preset of PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-btn';
    btn.dataset.preset = preset.id;
    btn.title = preset.description;
    btn.textContent = preset.label;
    btn.addEventListener('click', () => {
      const ids = preset.id === 'all' ? list.map((c) => c.id) : preset.ids;
      state.selectedIds = new Set(ids);
      if (ids.length === 0) {
        state.customEntities = [];
      }
      if (!state.githubCarveoutTouched) {
        state.githubCarveout = state.selectedIds.has('microsoft');
        el.optGithub.checked = state.githubCarveout;
      }
      renderAll();
      showToast(`Preset applied: ${preset.label}`);
    });
    el.presetsContainer.appendChild(btn);
  }
}

function updatePresetHighlight() {
  const { list } = getRegistry();
  const currentArr = [...state.selectedIds].sort().join(',');
  for (const btn of el.presetsContainer.querySelectorAll('.preset-btn')) {
    const preset = PRESETS.find((p) => p.id === btn.dataset.preset);
    const targetIds = preset?.id === 'all' ? list.map((c) => c.id) : preset?.ids || [];
    const match =
      preset &&
      state.customEntities.length === 0 &&
      [...targetIds].sort().join(',') === currentArr;
    btn.classList.toggle('active', Boolean(match));
  }
}

// ---------- Render Company Cards with Letter Tiles & Ban-Rate Tags ----------

function renderCompanyGroups() {
  const { list } = getRegistry();
  const q = state.searchQuery.trim().toLowerCase();
  const entityStats = state.stats?.entities || {};
  el.companyGroups.innerHTML = '';
  let renderedTotal = 0;

  for (const cat of CATEGORIES) {
    const matches = list.filter((c) => {
      if (c.category !== cat.id) return false;
      if (!q) return true;
      const hay = [
        c.name,
        c.shortName,
        c.id,
        c.code,
        c.tagline,
        ...c.legalEntities,
        ...c.products,
        ...c.trainingBots,
        ...c.searchBots
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    if (matches.length === 0) continue;
    renderedTotal += matches.length;

    const section = document.createElement('div');
    section.className = 'category-block';

    const allChecked = matches.every((c) => state.selectedIds.has(c.id));
    const head = document.createElement('div');
    head.className = 'category-head';

    const title = document.createElement('h3');
    title.className = 'category-title';
    title.textContent = `${cat.label} (${matches.filter((c) => state.selectedIds.has(c.id)).length}/${matches.length})`;

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'category-toggle';
    toggleBtn.textContent = allChecked ? 'Uncheck group' : 'Check entire group';
    toggleBtn.addEventListener('click', () => {
      if (allChecked) {
        for (const c of matches) state.selectedIds.delete(c.id);
      } else {
        for (const c of matches) state.selectedIds.add(c.id);
      }
      if (!state.githubCarveoutTouched) {
        state.githubCarveout = state.selectedIds.has('microsoft');
        el.optGithub.checked = state.githubCarveout;
      }
      renderAll();
    });

    head.append(title, toggleBtn);
    section.appendChild(head);

    const grid = document.createElement('div');
    grid.className = 'company-grid';

    for (const company of matches) {
      const checked = state.selectedIds.has(company.id);
      const label = document.createElement('label');
      label.className = `company-card${checked ? ' selected' : ''}`;
      label.dataset.companyId = company.id;

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = checked;
      input.addEventListener('change', () => {
        if (input.checked) {
          state.selectedIds.add(company.id);
        } else {
          state.selectedIds.delete(company.id);
        }
        if (company.id === 'microsoft' && !state.githubCarveoutTouched) {
          state.githubCarveout = input.checked;
          el.optGithub.checked = state.githubCarveout;
        }
        renderAll();
      });

      const tile = document.createElement('span');
      tile.className = 'code-tile';
      tile.title = `Short code: ${company.code}`;
      tile.textContent = company.code;

      const info = document.createElement('div');
      info.className = 'company-info';

      const top = document.createElement('div');
      top.className = 'company-top';
      const nameEl = document.createElement('span');
      nameEl.className = 'company-name';
      nameEl.textContent = company.name;
      top.appendChild(nameEl);

      const tag = document.createElement('div');
      tag.className = 'company-tag';
      tag.textContent = company.tagline;

      const botsWrap = document.createElement('div');
      botsWrap.className = 'bot-pills';

      // Live ban-frequency stat tag when data exists!
      const stat = entityStats[company.id];
      if (stat && stat.count > 0) {
        const statPill = document.createElement('span');
        statPill.className = 'bot-pill bot-pill-stat';
        statPill.textContent =
          stat.rank <= 3
            ? `#${stat.rank} · ${stat.percent}% ban (${stat.count}×)`
            : `${stat.percent}% ban (${stat.count}×)`;
        botsWrap.appendChild(statPill);
      }

      if (company.isPromoted) {
        const promoPill = document.createElement('span');
        promoPill.className = 'bot-pill bot-pill-promoted';
        promoPill.textContent = 'COMMUNITY PROMOTED';
        botsWrap.appendChild(promoPill);
      }

      for (const bot of company.trainingBots.slice(0, 2)) {
        const pill = document.createElement('span');
        pill.className = 'bot-pill';
        pill.textContent = bot;
        botsWrap.appendChild(pill);
      }
      if (company.triggersGithubCarveout) {
        const warnPill = document.createElement('span');
        warnPill.className = 'bot-pill bot-pill-warn';
        warnPill.textContent = 'GitHub ToS note';
        botsWrap.appendChild(warnPill);
      } else if (company.trainingBots.length === 0 && !company.isPromoted) {
        const pill = document.createElement('span');
        pill.className = 'bot-pill';
        pill.textContent = 'Legal clause';
        botsWrap.appendChild(pill);
      }

      info.append(top, tag, botsWrap);

      const stamp = document.createElement('span');
      stamp.className = 'excluded-stamp';
      stamp.setAttribute('aria-hidden', 'true');
      stamp.textContent = 'SUBTRACTED';

      label.append(input, tile, info, stamp);
      grid.appendChild(label);
    }

    section.appendChild(grid);
    el.companyGroups.appendChild(section);
  }

  if (renderedTotal === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-search';
    empty.textContent = `No entity matched "${state.searchQuery}". Subtract it as a custom company below!`;
    el.companyGroups.appendChild(empty);
  }
}

// ---------- Render Custom Chips ----------

function renderCustomChips() {
  el.customChips.innerHTML = '';
  state.customEntities.forEach((entry, index) => {
    const chip = document.createElement('span');
    chip.className = 'custom-chip';
    const label = entry.bots.length
      ? `${entry.name} (${entry.bots.join(', ')})`
      : entry.name;
    const text = document.createElement('span');
    text.textContent = label;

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

  el.customPromoteBar.hidden = state.customEntities.length === 0;
}

// ---------- Render Live Output & Subtraction Dossier ----------

function renderOutputs() {
  const config = currentConfig();
  const excluded = resolveExcluded(config, state.communityEntities);
  const compact = buildCompactCode(config, state.communityEntities);
  const spdx = buildSpdxId(config, state.communityEntities);
  const botsCount = countBlockedBots(config);
  const shareUrl = buildShareUrl(config);

  // Hero wordmark updates live!
  if (!compact.code) {
    el.heroCode.textContent = '∅';
    el.heroCode.classList.add('pure');
  } else {
    el.heroCode.textContent = compact.code;
    el.heroCode.classList.remove('pure');
  }

  // Unambiguous visual subtraction equation
  if (!compact.code) {
    el.liveEquation.innerHTML =
      '<span class="eq-base">MIT</span><span class="eq-op eq-op-ok">PURE</span><span class="eq-removed eq-removed-ok">∅</span>';
    el.liveLegend.textContent = 'Nothing subtracted — standard OSI-approved MIT License.';
  } else {
    const opWord = config.scope === 'ai-only' ? 'NO AI' : 'MINUS';
    el.liveEquation.innerHTML = `<span class="eq-base">MIT</span><span class="eq-op">${opWord}</span><span class="eq-removed">${escapeHtml(compact.code)}</span>`;
    el.liveLegend.textContent = compact.blocLabel
      ? `${compact.blocLabel}: ${compact.legend.map((x) => `${x.code}·${x.name}`).join(' · ')}`
      : compact.legend.map((x) => `${x.code}·${x.name}`).join(' · ');
  }

  el.liveSpdx.textContent = spdx;
  el.liveCount.textContent = String(excluded.length);
  el.liveBots.textContent = String(botsCount);
  el.liveScope.textContent = config.scope === 'ai-only' ? 'NOAI' : 'Full Ban';

  if (excluded.length === 0) {
    el.osiPill.textContent = 'OSI OPEN SOURCE';
    el.osiPill.className = 'status-pill status-pill-osi';
  } else {
    el.osiPill.textContent = 'SOURCE-AVAILABLE';
    el.osiPill.className = 'status-pill status-pill-excluded';
  }

  el.microsoftWarning.hidden = !state.selectedIds.has('microsoft');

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
    el.btnCopy.textContent = 'Copy Markdown';
    el.btnDownload.hidden = true;
    el.outputStats.textContent = 'Explicit "MIT minus" Shields.io badge • Links back to your exact config';
  } else {
    el.btnDownload.hidden = false;
    let activeText = licenseText;
    if (state.activeTab === 'robots') {
      activeText = robotsText;
      el.btnCopy.textContent = 'Copy robots.txt';
      el.btnDownload.textContent = 'Download robots.txt';
    } else if (state.activeTab === 'cli') {
      activeText = [
        '# Run directly with Node 18+ (no global install needed):',
        cliText,
        '',
        '# Also write a matching robots.txt in the same command:',
        `${cliText} --robots`,
        '',
        '# List all supported company codes, famous blocs, and presets:',
        'npx github:CTanNH/mit-minus --list'
      ].join('\n');
      el.btnCopy.textContent = 'Copy Command';
      el.btnDownload.hidden = true;
    } else {
      el.btnCopy.textContent = 'Copy LICENSE';
      el.btnDownload.textContent = 'Download LICENSE';
    }

    el.outputCode.textContent = activeText;
    const words = activeText.trim().split(/\s+/).filter(Boolean).length;
    const lines = activeText.split('\n').length;
    el.outputStats.textContent = `${words} words • ${lines} lines`;
  }

  const spoken = buildSpokenName(config, state.communityEntities);
  const xText =
    excluded.length === 0
      ? 'Tried MIT-MINUS and came back to pure MIT:'
      : `Just minted my custom ${buildEquation(config, state.communityEntities)} (${spoken}) license + AI crawler robots.txt:`;
  el.shareXLink.href = `https://x.com/intent/tweet?text=${encodeURIComponent(xText)}&url=${encodeURIComponent(shareUrl)}`;

  syncUrl(config);
}

function renderAll() {
  renderStatsStrip();
  renderCompanyGroups();
  renderCustomChips();
  updatePresetHighlight();
  renderOutputs();
}

// ---------- Shareable 1200x630 Stamp Card Canvas ----------

function drawStampCard() {
  const canvas = el.stampCanvas;
  const ctx = canvas.getContext('2d');
  const config = currentConfig();
  const excluded = resolveExcluded(config, state.communityEntities);
  const compact = buildCompactCode(config, state.communityEntities);
  const spdx = buildSpdxId(config, state.communityEntities);
  const botsCount = countBlockedBots(config);

  ctx.fillStyle = '#F3EFE6';
  ctx.fillRect(0, 0, 1200, 630);

  ctx.strokeStyle = '#141311';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, 1136, 566);
  ctx.lineWidth = 1;
  ctx.strokeRect(42, 42, 1116, 546);

  ctx.fillStyle = '#5A544C';
  ctx.font = '600 17px "IBM Plex Mono", monospace';
  ctx.fillText(
    excluded.length === 0
      ? 'MIT-MINUS  •  PURE OSI OPEN SOURCE'
      : `MIT SET-DIFFERENCE  •  ${config.scope === 'ai-only' ? 'AI TRAINING BAN (NOAI)' : 'FULL ENTITY BAN (NO)'}`,
    76,
    92
  );

  ctx.strokeStyle = '#141311';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(76, 112);
  ctx.lineTo(1124, 112);
  ctx.stroke();

  // Unambiguous MIT [MINUS] ~~CGMO~~
  ctx.fillStyle = '#141311';
  ctx.font = '400 128px "Instrument Serif", Georgia, serif';
  ctx.fillText('MIT', 72, 240);
  const mitW = ctx.measureText('MIT').width;

  const opText = excluded.length === 0 ? 'PURE' : config.scope === 'ai-only' ? 'NO AI' : 'MINUS';
  ctx.font = '700 26px "IBM Plex Mono", monospace';
  const opW = ctx.measureText(opText).width + 34;
  ctx.fillStyle = excluded.length === 0 ? '#1F6B43' : '#CE2424';
  ctx.fillRect(72 + mitW + 22, 178, opW, 48);
  ctx.fillStyle = '#FAF7F0';
  ctx.fillText(opText, 72 + mitW + 39, 211);

  if (compact.code) {
    const codeX = 72 + mitW + 22 + opW + 24;
    ctx.fillStyle = '#CE2424';
    ctx.font = '700 84px "IBM Plex Mono", monospace';
    ctx.fillText(compact.code, codeX, 234);
    const codeW = Math.min(ctx.measureText(compact.code).width, 1100 - codeX);
    // Bold ink strikethrough across the subtracted code
    ctx.strokeStyle = '#141311';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(codeX - 6, 206);
    ctx.lineTo(codeX + codeW + 6, 206);
    ctx.stroke();
  }

  ctx.fillStyle = '#141311';
  ctx.font = 'italic 36px "Instrument Serif", Georgia, serif';
  ctx.fillText(
    excluded.length === 0
      ? 'Nothing subtracted — pure OSI MIT License.'
      : compact.blocLabel
        ? `The MIT License, minus ${compact.blocLabel}.`
        : 'The MIT License, minus the companies below.',
    76,
    296
  );

  // Subtracted entity tiles
  if (excluded.length > 0) {
    let x = 76;
    let y = 342;
    const maxW = 1048;
    const shown = excluded.slice(0, 10);
    ctx.font = '700 19px "IBM Plex Mono", monospace';

    for (const item of shown) {
      const text = `${item.shortName || item.name}`;
      const tileW = Math.max(32, ctx.measureText(item.code).width + 16);
      const boxW = tileW + ctx.measureText(text).width + 34;
      if (x + boxW > 76 + maxW) {
        x = 76;
        y += 56;
        if (y > 460) break;
      }
      ctx.fillStyle = 'rgba(206, 36, 36, 0.08)';
      ctx.fillRect(x, y, boxW, 44);
      ctx.strokeStyle = '#CE2424';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, boxW, 44);

      ctx.fillStyle = '#CE2424';
      ctx.fillRect(x, y, tileW, 44);
      ctx.fillStyle = '#FAF7F0';
      ctx.textAlign = 'center';
      ctx.fillText(item.code, x + tileW / 2, y + 29);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#141311';
      ctx.fillText(text, x + tileW + 14, y + 29);

      x += boxW + 12;
    }
    if (excluded.length > shown.length) {
      ctx.fillStyle = '#5A544C';
      ctx.fillText(`+${excluded.length - shown.length} more`, x + 6, y + 29);
    }
  }

  // Footer
  ctx.textAlign = 'left';
  ctx.strokeStyle = '#141311';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(76, 524);
  ctx.lineTo(1124, 524);
  ctx.stroke();

  ctx.fillStyle = '#141311';
  ctx.font = '700 19px "IBM Plex Mono", monospace';
  ctx.fillText(`ctannh.github.io/mit-minus  •  ${botsCount} bots blocked`, 76, 562);

  ctx.fillStyle = '#CE2424';
  ctx.textAlign = 'right';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.fillText(spdx, 1124, 562);
  ctx.textAlign = 'left';
}

// ---------- Event Bindings ----------

el.companySearch.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  renderCompanyGroups();
});

el.customForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = el.customName.value.trim();
  if (!name) return;
  const bots = el.customBots.value
    .split(',')
    .map((b) => b.trim())
    .filter(Boolean);
  const exists = state.customEntities.some(
    (c) => c.name.toLowerCase() === name.toLowerCase()
  );
  if (exists) {
    showToast(`${name} is already subtracted`);
    return;
  }
  state.customEntities.push({ name, bots });
  el.customName.value = '';
  el.customBots.value = '';
  renderAll();
  showToast(`Subtracted ${name} — click Vote to help auto-promote it!`);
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
      const isActive = other.dataset.scope === state.scope;
      other.classList.toggle('active', isActive);
      other.setAttribute('aria-pressed', String(isActive));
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
    copyText(generateBadge(cfg, state.communityEntities).markdown, 'Copied badge Markdown');
  } else if (state.activeTab === 'robots') {
    copyText(generateRobotsTxt(cfg, state.communityEntities), 'Copied robots.txt');
  } else if (state.activeTab === 'cli') {
    copyText(generateCliCommand(cfg, state.communityEntities), 'Copied CLI command');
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
  copyText(buildShareUrl(currentConfig()), 'Copied shareable link');
});

el.btnRecordChoice.addEventListener('click', openChoiceSubmission);
el.btnFooterRecord.addEventListener('click', openChoiceSubmission);
el.btnSubmitCustom.addEventListener('click', openChoiceSubmission);

el.btnCopyMd.addEventListener('click', () => {
  copyText(el.badgeMd.textContent, 'Copied Markdown badge');
});

el.btnCopyHtml.addEventListener('click', () => {
  copyText(el.badgeHtml.textContent, 'Copied HTML badge');
});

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
  showToast('Downloaded Stamp PNG');
});

el.btnCopyPng.addEventListener('click', async () => {
  try {
    const blob = await new Promise((resolve) =>
      el.stampCanvas.toBlob(resolve, 'image/png')
    );
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    showToast('Stamp Card PNG copied to clipboard');
  } catch {
    showToast('Clipboard image copy not supported here — use Download PNG');
  }
});

// Theme toggle
const savedTheme = localStorage.getItem('mit-minus-theme');
if (savedTheme === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark');
  el.themeLabel.textContent = 'Archival Paper';
}

el.themeToggle.addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  if (isDark) {
    document.documentElement.removeAttribute('data-theme');
    el.themeLabel.textContent = 'Dossier Dark';
    localStorage.setItem('mit-minus-theme', 'light');
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    el.themeLabel.textContent = 'Archival Paper';
    localStorage.setItem('mit-minus-theme', 'dark');
  }
});

// ---------- Boot ----------

renderPresets();
renderAll();
loadTelemetryAndPromoted();
