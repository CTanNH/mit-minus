import { CATEGORIES, COMPANIES, PRESETS } from './src/companies.js';
import {
  buildEquation,
  buildShareUrl,
  buildSpdxId,
  DEFAULT_SITE_URL,
  generateBadge,
  generateCliCommand,
  generateLicense,
  generateRobotsTxt,
  normalizeConfig,
  parseShareParams,
  resolveExcluded
} from './src/generator.js';

// ---------- Initial State ----------

const hasQueryParams = window.location.search.length > 1;
const parsed = hasQueryParams ? parseShareParams(window.location.search) : {};

const state = {
  selectedIds: new Set(
    hasQueryParams ? parsed.selectedIds || [] : ['anthropic', 'openai']
  ),
  customEntities: parsed.customEntities || [],
  holder: parsed.holder || '',
  year: parsed.year || String(new Date().getFullYear()),
  scope: parsed.scope || 'full',
  includeTdm: parsed.includeTdm !== false,
  githubCarveout:
    parsed.githubCarveout !== undefined
      ? parsed.githubCarveout
      : (parsed.selectedIds || []).includes('microsoft'),
  githubCarveoutTouched: parsed.githubCarveout !== undefined,
  blockSearchBots: Boolean(parsed.blockSearchBots),
  activeTab: 'license',
  searchQuery: ''
};

// ---------- DOM Elements ----------

const el = {
  themeToggle: document.getElementById('theme-toggle'),
  themeLabel: document.getElementById('theme-label'),
  osiPill: document.getElementById('osi-pill'),
  liveEquation: document.getElementById('live-equation'),
  liveSpdx: document.getElementById('live-spdx'),
  liveCount: document.getElementById('live-count'),
  liveBots: document.getElementById('live-bots'),
  liveScope: document.getElementById('live-scope'),
  presetsContainer: document.getElementById('presets-container'),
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

function getSiteUrl() {
  if (window.location.protocol.startsWith('http') && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `${window.location.origin}${window.location.pathname}`;
  }
  return DEFAULT_SITE_URL;
}

function currentConfig() {
  // Preserve deterministic company registry order
  const orderedIds = COMPANIES.map((c) => c.id).filter((id) => state.selectedIds.has(id));
  return normalizeConfig({
    selectedIds: orderedIds,
    customEntities: state.customEntities,
    holder: state.holder || '<COPYRIGHT HOLDER>',
    year: state.year || String(new Date().getFullYear()),
    scope: state.scope,
    includeTdm: state.includeTdm,
    githubCarveout: state.githubCarveout,
    blockSearchBots: state.blockSearchBots,
    siteUrl: getSiteUrl()
  });
}

let toastTimer;
function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2200);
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
    const shareUrl = buildShareUrl({ ...config, siteUrl: `${window.location.origin}${window.location.pathname}` });
    const urlObj = new URL(shareUrl);
    const nextPath = urlObj.pathname + urlObj.search;
    window.history.replaceState(null, '', nextPath);
  } catch {
    // Ignore on file:// origins
  }
}

function countBlockedBots(config) {
  const excluded = resolveExcluded(config);
  const bots = new Set();
  for (const e of excluded) {
    for (const b of e.trainingBots || []) bots.add(b);
    if (config.blockSearchBots) {
      for (const b of e.searchBots || []) bots.add(b);
    }
  }
  return bots.size;
}

// ---------- Render Presets ----------

function renderPresets() {
  el.presetsContainer.innerHTML = '';
  for (const preset of PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-btn';
    btn.dataset.preset = preset.id;
    btn.title = preset.description;
    btn.textContent = preset.label;
    btn.addEventListener('click', () => {
      state.selectedIds = new Set(preset.ids);
      if (preset.ids.length === 0) {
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
  const currentArr = [...state.selectedIds].sort().join(',');
  for (const btn of el.presetsContainer.querySelectorAll('.preset-btn')) {
    const preset = PRESETS.find((p) => p.id === btn.dataset.preset);
    const match =
      preset &&
      state.customEntities.length === 0 &&
      [...preset.ids].sort().join(',') === currentArr;
    btn.classList.toggle('active', Boolean(match));
  }
}

// ---------- Render Company Checkboxes ----------

function renderCompanyGroups() {
  const q = state.searchQuery.trim().toLowerCase();
  el.companyGroups.innerHTML = '';
  let renderedTotal = 0;

  for (const cat of CATEGORIES) {
    const matches = COMPANIES.filter((c) => {
      if (c.category !== cat.id) return false;
      if (!q) return true;
      const hay = [
        c.name,
        c.id,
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

      const box = document.createElement('span');
      box.className = 'check-box';
      box.setAttribute('aria-hidden', 'true');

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
      } else if (company.trainingBots.length === 0) {
        const pill = document.createElement('span');
        pill.className = 'bot-pill';
        pill.textContent = 'Legal clause only';
        botsWrap.appendChild(pill);
      }

      info.append(top, tag, botsWrap);

      const stamp = document.createElement('span');
      stamp.className = 'excluded-stamp';
      stamp.setAttribute('aria-hidden', 'true');
      stamp.textContent = 'EXCLUDED';

      label.append(input, box, info, stamp);
      grid.appendChild(label);
    }

    section.appendChild(grid);
    el.companyGroups.appendChild(section);
  }

  if (renderedTotal === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-search';
    empty.textContent = `No built-in entity matched "${state.searchQuery}". Add it as a custom exclusion below!`;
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
}

// ---------- Render Live Output & Dossier ----------

function renderOutputs() {
  const config = currentConfig();
  const excluded = resolveExcluded(config);
  const equation = buildEquation(config);
  const spdx = buildSpdxId(config);
  const botsCount = countBlockedBots(config);
  const shareUrl = buildShareUrl(config);

  el.liveEquation.textContent = equation;
  el.liveSpdx.textContent = spdx;
  el.liveCount.textContent = String(excluded.length);
  el.liveBots.textContent = String(botsCount);
  el.liveScope.textContent = config.scope === 'ai-only' ? 'AI Only' : 'Full Ban';

  if (excluded.length === 0) {
    el.osiPill.textContent = 'OSI OPEN SOURCE';
    el.osiPill.className = 'status-pill status-pill-osi';
  } else {
    el.osiPill.textContent = 'SOURCE-AVAILABLE';
    el.osiPill.className = 'status-pill status-pill-excluded';
  }

  el.microsoftWarning.hidden = !state.selectedIds.has('microsoft');

  const licenseText = generateLicense(config);
  const robotsText = generateRobotsTxt(config);
  const badge = generateBadge(config);
  const cliText = generateCliCommand(config);

  const isBadgeTab = state.activeTab === 'badge';
  el.tabPanelText.hidden = isBadgeTab;
  el.tabPanelBadge.hidden = !isBadgeTab;

  // Keep badge image & snippets synced so tab switches paint instantaneously
  el.badgePreviewLink.href = shareUrl;
  if (el.badgePreviewImg.getAttribute('src') !== badge.imgUrl) {
    el.badgePreviewImg.src = badge.imgUrl;
  }
  el.badgeMd.textContent = badge.markdown;
  el.badgeHtml.textContent = badge.html;

  if (isBadgeTab) {
    el.btnCopy.textContent = 'Copy Markdown';
    el.btnDownload.hidden = true;
    el.outputStats.textContent = 'Dynamic Shields.io badge • Links back to your exact config';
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
        '# List all supported company IDs and presets:',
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

  // Share on X intent
  const xText =
    excluded.length === 0
      ? 'Configured a custom MIT− license (and ended up back at pure MIT):'
      : `Just stamped my custom ${equation} license + AI crawler robots.txt with MIT-MINUS:`;
  el.shareXLink.href = `https://x.com/intent/tweet?text=${encodeURIComponent(xText)}&url=${encodeURIComponent(shareUrl)}`;

  syncUrl(config);
}

function renderAll() {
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
  const excluded = resolveExcluded(config);
  const spdx = buildSpdxId(config);
  const botsCount = countBlockedBots(config);

  // Archival paper base
  ctx.fillStyle = '#F3EFE6';
  ctx.fillRect(0, 0, 1200, 630);

  // Double legal border
  ctx.strokeStyle = '#141311';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, 1136, 566);
  ctx.lineWidth = 1;
  ctx.strokeRect(42, 42, 1116, 546);

  // Folio header
  ctx.fillStyle = '#5A544C';
  ctx.font = '600 17px "IBM Plex Mono", monospace';
  ctx.fillText(
    excluded.length === 0
      ? 'MIT-MINUS 1.0  •  PURE OSI OPEN SOURCE'
      : `MIT-MINUS 1.0  •  SOURCE-AVAILABLE  •  ${config.scope === 'ai-only' ? 'AI TRAINING BAN' : 'FULL ENTITY BAN'}`,
    76,
    92
  );

  ctx.strokeStyle = '#141311';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(76, 112);
  ctx.lineTo(1124, 112);
  ctx.stroke();

  // Giant MIT − wordmark
  ctx.fillStyle = '#141311';
  ctx.font = '400 144px "Instrument Serif", Georgia, serif';
  ctx.fillText('MIT', 72, 248);
  const mitW = ctx.measureText('MIT').width;
  ctx.fillStyle = '#CE2424';
  ctx.fillRect(72 + mitW + 18, 190, 82, 19);

  // Tagline
  ctx.fillStyle = '#141311';
  ctx.font = 'italic 40px "Instrument Serif", Georgia, serif';
  ctx.fillText('The MIT License, except not for you.', 76, 304);

  // Excluded badge pills on canvas
  ctx.fillStyle = '#5A544C';
  ctx.font = '700 16px "IBM Plex Mono", monospace';
  ctx.fillText(
    excluded.length === 0 ? 'EXCLUDED ENTITIES: NONE (PURE MIT)' : `EXCLUDED ENTITIES (${excluded.length}):`,
    76,
    364
  );

  if (excluded.length === 0) {
    ctx.strokeStyle = '#1F6B43';
    ctx.lineWidth = 2;
    ctx.strokeRect(76, 384, 340, 52);
    ctx.fillStyle = '#1F6B43';
    ctx.font = '700 21px "IBM Plex Mono", monospace';
    ctx.fillText('∅  NO EXCLUSIONS', 98, 417);
  } else {
    let x = 76;
    let y = 386;
    const maxW = 1048;
    const maxShown = 10;
    const shown = excluded.slice(0, maxShown);
    const items = shown.map((e) => e.name);
    if (excluded.length > maxShown) {
      items.push(`+${excluded.length - maxShown} more`);
    }

    ctx.font = '700 20px "IBM Plex Mono", monospace';
    for (const name of items) {
      const textW = ctx.measureText(name).width;
      const boxW = textW + 46;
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

      // Red checkbox square
      ctx.fillStyle = '#CE2424';
      ctx.fillRect(x + 12, y + 13, 18, 18);
      ctx.strokeStyle = '#FAF7F0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + 16, y + 22);
      ctx.lineTo(x + 20, y + 26);
      ctx.lineTo(x + 27, y + 17);
      ctx.stroke();

      ctx.fillStyle = '#141311';
      ctx.fillText(name, x + 38, y + 29);

      x += boxW + 12;
    }
  }

  // Angled giant crimson stamp on upper right
  ctx.save();
  ctx.translate(975, 215);
  ctx.rotate((-7 * Math.PI) / 180);
  const stampColor = excluded.length === 0 ? '#1F6B43' : '#CE2424';
  ctx.strokeStyle = stampColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(-140, -48, 280, 96);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-133, -41, 266, 82);
  ctx.fillStyle = stampColor;
  ctx.textAlign = 'center';
  ctx.font = '700 28px "IBM Plex Mono", monospace';
  ctx.fillText(excluded.length === 0 ? 'PURE MIT' : 'EXCLUDED', 0, -2);
  ctx.font = '600 16px "IBM Plex Mono", monospace';
  ctx.fillText(
    excluded.length === 0
      ? 'OSI APPROVED'
      : `${excluded.length} ENTITIES • ${botsCount} BOTS`,
    0,
    26
  );
  ctx.restore();

  // Footer rule
  ctx.textAlign = 'left';
  ctx.strokeStyle = '#141311';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(76, 524);
  ctx.lineTo(1124, 524);
  ctx.stroke();

  ctx.fillStyle = '#141311';
  ctx.font = '700 19px "IBM Plex Mono", monospace';
  ctx.fillText('ctannh.github.io/mit-minus', 76, 562);

  ctx.fillStyle = '#CE2424';
  ctx.textAlign = 'right';
  ctx.font = '600 17px "IBM Plex Mono", monospace';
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
    showToast(`${name} is already excluded`);
    return;
  }
  state.customEntities.push({ name, bots });
  el.customName.value = '';
  el.customBots.value = '';
  renderAll();
  showToast(`Added exclusion: ${name}`);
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
    copyText(generateBadge(cfg).markdown, 'Copied badge Markdown');
  } else if (state.activeTab === 'robots') {
    copyText(generateRobotsTxt(cfg), 'Copied robots.txt');
  } else if (state.activeTab === 'cli') {
    copyText(generateCliCommand(cfg), 'Copied CLI command');
  } else {
    copyText(generateLicense(cfg), 'Copied LICENSE');
  }
});

el.btnDownload.addEventListener('click', () => {
  const cfg = currentConfig();
  if (state.activeTab === 'robots') {
    downloadFile('robots.txt', generateRobotsTxt(cfg) + '\n');
  } else {
    downloadFile('LICENSE', generateLicense(cfg) + '\n');
  }
});

el.btnCopyLink.addEventListener('click', () => {
  const shareUrl = buildShareUrl(currentConfig());
  copyText(shareUrl, 'Copied shareable link');
});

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
  link.download = `mit-minus-card.png`;
  link.href = el.stampCanvas.toDataURL('image/png');
  link.click();
  showToast('Downloaded mit-minus-card.png');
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

// Theme toggle (Archival Paper light default vs Redacted Dossier dark)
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
