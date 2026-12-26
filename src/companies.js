/**
 * MIT minus — Strictly Organized 2D Periodic Table of Tech & AI Exclusions (40 Elements)
 *
 * True Periodic Table Structure:
 * - COLUMNS (Groups I–X) = Strict business category / industry family
 * - ROWS (Periods 1–4)   = Strictly descending valuation / scale tier within each group
 * - BOTTOM SERIES (Row 5)= Specialized Dev Tools, Open AI & Media Platforms (f-block)
 *
 * Symbols follow real chemistry rules (C vs Ca, O vs Os):
 * - Flagship targets own single letters (A, O, G, M, N, D, B, X, P, C, T, Z).
 * - Same-initial peers take 2 letters (Ap, Am, Al, Ad, Ab, Or, Me, Mi, Mn, Mm, Pl, Cc, Cu...).
 * - All 40 symbols are 100% unique case-insensitively.
 */

export const BASE_LICENSES = [
  { id: 'mit', label: 'MIT', spdxPure: 'MIT', spdxPrefix: 'MIT', summary: 'Short permissive license' },
  {
    id: 'apache-2.0',
    label: 'Apache-2.0',
    excludedLabel: 'Permissive-P',
    spdxPure: 'Apache-2.0',
    spdxPrefix: 'PermissiveP',
    derivedFrom: 'Apache 2.0 (renamed per ASF trademark guidance)',
    summary: 'Permissive + patent grant & NOTICE'
  },
  { id: 'bsd-3', label: 'BSD-3', spdxPure: 'BSD-3-Clause', spdxPrefix: 'BSD-3', summary: '3-Clause BSD' },
  { id: 'bsd-2', label: 'BSD-2', spdxPure: 'BSD-2-Clause', spdxPrefix: 'BSD-2', summary: '2-Clause BSD' },
  { id: 'isc', label: 'ISC', spdxPure: 'ISC', spdxPrefix: 'ISC', summary: 'Minimalist permissive' },
  { id: 'unlicense', label: 'Unlicense', spdxPure: 'Unlicense', spdxPrefix: 'Unlicense', summary: 'Public domain minus excluded' },
  { id: 'mpl-2.0', label: 'MPL-2.0', spdxPure: 'MPL-2.0', spdxPrefix: 'MPL-2.0', summary: 'File-level weak copyleft' },
  {
    id: 'agpl-derived',
    label: 'Net-Copyleft',
    excludedLabel: 'Affero-Derived',
    spdxPure: 'AGPL-3.0-or-later',
    spdxPrefix: 'AfferoDerived',
    derivedFrom: 'Independent non-FSF network copyleft (closes AGPLv3 §7 strip-out)',
    summary: 'SaaS / network copyleft + patent grant'
  },
  { id: 'cc-by-4.0', label: 'CC-BY-4.0', spdxPure: 'CC-BY-4.0', spdxPrefix: 'CC-BY-4.0', summary: 'Art, prose, papers & datasets' }
];

export const BASE_LICENSE_MAP = new Map(BASE_LICENSES.map((b) => [b.id, b]));

export const FAMILIES = [
  { id: 'ai', label: 'AI Labs', color: '#c84b31' },
  { id: 'china', label: 'China Tech', color: '#0f766e' },
  { id: 'data', label: 'Enterprise', color: '#b45309' },
  { id: 'chips', label: 'Silicon', color: '#4d7c0f' },
  { id: 'bigtech', label: 'Mega-Caps', color: '#2b59c3' },
  { id: 'tools', label: 'Dev & Media', color: '#6d28d9' }
];

export const FAMILY_MAP = new Map(FAMILIES.map((f) => [f.id, f]));

/**
 * Column group headers (like IUPAC Groups 1–10) explaining what each vertical column represents.
 */
export const COLUMN_GROUPS = [
  { col: 1, roman: 'I', label: 'AI · US', family: 'ai' },
  { col: 2, roman: 'II', label: 'AI · OPEN', family: 'ai' },
  { col: 3, roman: 'III', label: 'CN · MEGA', family: 'china' },
  { col: 4, roman: 'IV', label: 'CN · CLOUD', family: 'china' },
  { col: 5, roman: 'V', label: 'AI · DATA', family: 'data' },
  { col: 6, roman: 'VI', label: 'B2B · SaaS', family: 'data' },
  { col: 7, roman: 'VII', label: 'IP · GOV', family: 'data' },
  { col: 8, roman: 'VIII', label: 'SILICON', family: 'chips' },
  { col: 9, roman: 'IX', label: 'CLOUD', family: 'bigtech' },
  { col: 10, roman: 'X', label: 'CONSUMER', family: 'bigtech' }
];

export const PERMISSION_MODES = [
  { id: 'full', short: 'Ban All', tag: '−', color: '#d9291c', desc: 'No access, use, products, or training' },
  { id: 'ai-only', short: 'No AI', tag: 'AI✕', color: '#c2410c', desc: 'Regular coding OK; no AI training or scraping' },
  { id: 'non-commercial', short: 'Non-Comm', tag: '$✕', color: '#3730a3', desc: 'Research/eval OK; no commercial products' },
  { id: 'custom', short: 'Custom', tag: '§', color: '#141413', desc: 'Mix granular checkboxes or custom clause' }
];

export const PERMISSION_MAP = new Map(PERMISSION_MODES.map((m) => [m.id, m]));

/**
 * Fine-grained per-company condition checkboxes grouped into collapsible dropdown menus.
 * - `kind: 'deny'`  => checked means PROHIBITED for this entity
 * - `kind: 'allow'` => checked means EXPRESSLY PERMITTED (carve-out) for this entity
 */
export const RULE_FLAG_GROUPS = [
  {
    id: 'ai',
    title: 'AI & Data Restrictions',
    kind: 'deny',
    items: [
      {
        key: 'noTrain',
        label: 'Model training & fine-tuning',
        desc: 'Pretraining, post-training, RL, distillation',
        legal: 'model pretraining, post-training, fine-tuning, reinforcement learning, or distillation',
        permittedLegal: 'model training and fine-tuning'
      },
      {
        key: 'noCorpus',
        label: 'Candidate & staging corpora',
        desc: 'Including datasets later filtered or discarded',
        legal: 'inclusion in any candidate, staging, or intermediate training corpus (even if later discarded)',
        permittedLegal: 'staging or candidate datasets'
      },
      {
        key: 'noEval',
        label: 'AI evals & sponsored benchmarks',
        desc: 'Model evaluation, scoring, or funded 3rd-party evals',
        legal: 'AI/ML evaluation, safety/alignment benchmarking, or sponsored third-party evaluations',
        permittedLegal: 'non-training AI/ML evaluation and benchmarking'
      },
      {
        key: 'noScrape',
        label: 'Scraping, indexing & RAG',
        desc: 'Automated crawlers, retrieval, synthetic data',
        legal: 'automated crawling, scraping, RAG indexing, or synthetic training-data generation',
        permittedLegal: 'automated indexing and retrieval'
      }
    ]
  },
  {
    id: 'usage',
    title: 'Usage & Endpoints',
    kind: 'deny',
    items: [
      {
        key: 'noCommercial',
        label: 'Commercial products & APIs',
        desc: 'Paid services, hosted offerings, commercial distribution',
        legal: 'commercial products, paid services, or hosted APIs',
        permittedLegal: 'commercial non-AI products and hosted APIs'
      },
      {
        key: 'noInternal',
        label: 'Internal non-AI engineering',
        desc: 'Compiling, running, or modifying in regular apps',
        legal: 'internal software engineering, compilation, execution, or non-AI use',
        permittedLegal: 'internal non-AI software engineering'
      },
      {
        key: 'noEndpoints',
        label: 'Restricted AI tools & endpoints',
        desc: 'Block transmitting content via APIs, proxies, ZDR',
        legal: 'transmitting any content of the Work (including excerpts, summaries, tokens, or embeddings) to its endpoints, proxies, or resellers (no ZDR exception)',
        permittedLegal: 'independent third-party use of its endpoints (without granting training rights)'
      }
    ]
  },
  {
    id: 'allow',
    title: 'Permitted Carve-Outs',
    kind: 'allow',
    items: [
      {
        key: 'allowAcademic',
        label: 'Academic / non-commercial research',
        desc: 'Open scientific study without commercial deployment',
        legal: 'strictly non-commercial academic or public-interest research (no commercial products or weights)'
      },
      {
        key: 'allowPrivateEmp',
        label: 'Employee off-duty private use',
        desc: 'Strictly non-work personal use (personal device != private work)',
        legal: 'strictly private, non-work personal use by individual employees (personal accounts/devices do not make work tasks private)'
      },
      {
        key: 'allowNonContent',
        label: 'Non-content telemetry & local models',
        desc: 'Auth/updates sending zero code; local models in IDE',
        legal: 'non-content network calls (auth, updates, telemetry sending zero part of the Work) and running non-Excluded local/third-party models inside client tools'
      }
    ]
  }
];

export const ALL_RULE_FLAG_KEYS = RULE_FLAG_GROUPS.flatMap((g) => g.items.map((i) => i.key));

export const PRESET_RULE_FLAGS = {
  full: {
    noTrain: true,
    noCorpus: true,
    noEval: true,
    noScrape: true,
    noCommercial: true,
    noInternal: true,
    noEndpoints: false,
    allowAcademic: false,
    allowPrivateEmp: true,
    allowNonContent: true
  },
  'ai-only': {
    noTrain: true,
    noCorpus: true,
    noEval: true,
    noScrape: true,
    noCommercial: false,
    noInternal: false,
    noEndpoints: false,
    allowAcademic: false,
    allowPrivateEmp: true,
    allowNonContent: true
  },
  'non-commercial': {
    noTrain: true,
    noCorpus: true,
    noEval: false,
    noScrape: true,
    noCommercial: true,
    noInternal: false,
    noEndpoints: false,
    allowAcademic: true,
    allowPrivateEmp: true,
    allowNonContent: true
  }
};

export function getDefaultFlagsForMode(mode, strictTools = false) {
  const base = PRESET_RULE_FLAGS[mode] || PRESET_RULE_FLAGS.full;
  return { ...base, noEndpoints: mode === 'full' ? Boolean(strictTools) : base.noEndpoints };
}

export function normalizeRuleFlags(flags, fallbackMode = 'full', strictTools = false) {
  const def = getDefaultFlagsForMode(fallbackMode, strictTools);
  if (!flags || typeof flags !== 'object') return def;
  const out = {};
  for (const key of ALL_RULE_FLAG_KEYS) {
    out[key] = typeof flags[key] === 'boolean' ? flags[key] : def[key];
  }
  return out;
}

export function flagsEqual(a, b) {
  if (!a || !b) return false;
  return ALL_RULE_FLAG_KEYS.every((k) => Boolean(a[k]) === Boolean(b[k]));
}

export function encodeRuleFlagsBits(flags) {
  const norm = normalizeRuleFlags(flags);
  return ALL_RULE_FLAG_KEYS.map((k) => (norm[k] ? '1' : '0')).join('');
}

export function decodeRuleFlagsBits(bits) {
  const str = String(bits || '').trim();
  if (str.length !== ALL_RULE_FLAG_KEYS.length || !/^[01]+$/.test(str)) return null;
  const out = {};
  ALL_RULE_FLAG_KEYS.forEach((k, i) => {
    out[k] = str[i] === '1';
  });
  return out;
}

export function inferModeFromFlags(flags, customText = '', strictTools = false) {
  if (String(customText || '').trim()) return 'custom';
  for (const presetMode of ['full', 'ai-only', 'non-commercial']) {
    if (flagsEqual(flags, getDefaultFlagsForMode(presetMode, strictTools))) {
      return presetMode;
    }
  }
  return 'custom';
}

export const COMPANIES = [
  // ========= COL 1 · GROUP I: US Frontier AI Labs (descending: 300B -> 62B -> 9B -> 6B) =========
  {
    id: 'openai',
    code: 'O',
    atomic: 1,
    gridCol: 1,
    gridRow: 1,
    family: 'ai',
    valuationB: 300,
    mass: '300B',
    name: 'OpenAI',
    shortName: 'OpenAI',
    subtitle: 'ChatGPT · GPT · Codex',
    legalEntities: [
      'OpenAI Group PBC',
      'OpenAI Foundation',
      'OpenAI, L.L.C.',
      'OpenAI OpCo, LLC',
      'OpenAI Ireland Ltd.'
    ],
    products: ['ChatGPT', 'GPT', 'Codex', 'Sora'],
    trainingBots: ['GPTBot'],
    searchBots: ['OAI-SearchBot', 'ChatGPT-User']
  },
  {
    id: 'anthropic',
    code: 'A',
    atomic: 5,
    gridCol: 1,
    gridRow: 2,
    family: 'ai',
    valuationB: 62,
    mass: '62B',
    name: 'Anthropic (Claude)',
    shortName: 'Anthropic',
    subtitle: 'Claude · Claude Code',
    legalEntities: ['Anthropic, PBC'],
    products: ['Claude', 'Claude Code'],
    trainingBots: ['ClaudeBot', 'anthropic-ai'],
    searchBots: ['Claude-Web', 'Claude-User', 'Claude-SearchBot']
  },
  {
    id: 'perplexity',
    code: 'P',
    atomic: 11,
    gridCol: 1,
    gridRow: 3,
    family: 'ai',
    valuationB: 9,
    mass: '9B',
    name: 'Perplexity',
    shortName: 'Perplexity',
    subtitle: 'AI Search · Comet',
    legalEntities: ['Perplexity AI, Inc.'],
    products: ['Perplexity', 'Comet'],
    trainingBots: ['PerplexityBot'],
    searchBots: ['Perplexity-User']
  },
  {
    id: 'cohere',
    code: 'C',
    atomic: 21,
    gridCol: 1,
    gridRow: 4,
    family: 'ai',
    valuationB: 6,
    mass: '6B',
    name: 'Cohere',
    shortName: 'Cohere',
    subtitle: 'Command · Embed',
    legalEntities: ['Cohere Inc.'],
    products: ['Command', 'Embed', 'Rerank'],
    trainingBots: ['cohere-ai', 'cohere-training-data-crawler'],
    searchBots: []
  },

  // ========= COL 2 · GROUP II: Challenger / Open-Weight AI (80B -> 10B -> 6B -> 4B) =========
  {
    id: 'xai',
    code: 'X',
    atomic: 2,
    gridCol: 2,
    gridRow: 1,
    family: 'ai',
    valuationB: 80,
    mass: '80B',
    name: 'xAI / SpaceXSI',
    shortName: 'xAI',
    subtitle: 'Grok · SpaceXSI',
    legalEntities: [
      'X.AI Holdings Corp.',
      'X.AI Corp.',
      'SpaceX Super Intelligence LLC (d/b/a SpaceXSI)'
    ],
    products: ['Grok', 'X AI'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'deepseek',
    code: 'D',
    atomic: 6,
    gridCol: 2,
    gridRow: 2,
    family: 'ai',
    valuationB: 10,
    mass: '10B',
    name: 'DeepSeek',
    shortName: 'DeepSeek',
    subtitle: 'DeepSeek-R1',
    legalEntities: [
      'Hangzhou DeepSeek Artificial Intelligence Basic Technology Research Co., Ltd.'
    ],
    products: ['DeepSeek', 'DeepSeek-R1', 'DeepSeek-Coder'],
    trainingBots: ['DeepSeekBot'],
    searchBots: []
  },
  {
    id: 'mistral',
    code: 'Mi',
    atomic: 12,
    gridCol: 2,
    gridRow: 3,
    family: 'ai',
    valuationB: 6,
    mass: '6B',
    name: 'Mistral AI',
    shortName: 'Mistral',
    subtitle: 'Codestral · Le Chat',
    legalEntities: ['Mistral AI SAS'],
    products: ['Mistral', 'Le Chat', 'Codestral'],
    trainingBots: ['MistralAI-Index'],
    searchBots: ['MistralAI-User']
  },
  {
    id: 'moonshot',
    code: 'Mn',
    atomic: 22,
    gridCol: 2,
    gridRow: 4,
    family: 'ai',
    valuationB: 4,
    mass: '4B',
    name: 'Moonshot AI (Kimi)',
    shortName: 'Moonshot',
    subtitle: 'Kimi',
    legalEntities: ['Beijing Moonshot AI Technology Co., Ltd.'],
    products: ['Kimi'],
    trainingBots: [],
    searchBots: []
  },

  // ========= COL 3 · GROUP III: China Mega Tech (520B -> 300B -> 260B) =========
  {
    id: 'tencent',
    code: 'T',
    atomic: 7,
    gridCol: 3,
    gridRow: 2,
    family: 'china',
    valuationB: 520,
    mass: '520B',
    name: 'Tencent',
    shortName: 'Tencent',
    subtitle: 'Hunyuan · WeChat',
    legalEntities: ['Tencent Holdings Limited', 'Shenzhen Tencent Computer Systems Co., Ltd.'],
    products: ['Hunyuan', 'Tencent Cloud'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'bytedance',
    code: 'B',
    atomic: 13,
    gridCol: 3,
    gridRow: 3,
    family: 'china',
    valuationB: 300,
    mass: '300B',
    name: 'ByteDance',
    shortName: 'ByteDance',
    subtitle: 'Doubao · Seed · Trae',
    legalEntities: ['ByteDance Ltd.', 'Beijing ByteDance Technology Co., Ltd.'],
    products: ['Doubao', 'Seed', 'Trae'],
    trainingBots: ['Bytespider'],
    searchBots: []
  },
  {
    id: 'alibaba',
    code: 'Al',
    atomic: 23,
    gridCol: 3,
    gridRow: 4,
    family: 'china',
    valuationB: 260,
    mass: '260B',
    name: 'Alibaba / Qwen',
    shortName: 'Alibaba',
    subtitle: 'Qwen · Cloud',
    legalEntities: ['Alibaba Group Holding Limited', 'Alibaba Cloud Computing Ltd.'],
    products: ['Qwen', 'Alibaba Cloud'],
    trainingBots: [],
    searchBots: []
  },

  // ========= COL 4 · GROUP IV: China Cloud & Search (150B -> 32B) =========
  {
    id: 'huawei',
    code: 'Hw',
    atomic: 14,
    gridCol: 4,
    gridRow: 3,
    family: 'china',
    valuationB: 150,
    mass: '150B',
    name: 'Huawei',
    shortName: 'Huawei',
    subtitle: 'Pangu · Ascend',
    legalEntities: ['Huawei Technologies Co., Ltd.'],
    products: ['Pangu', 'Huawei Cloud', 'Ascend'],
    trainingBots: ['PetalBot'],
    searchBots: []
  },
  {
    id: 'baidu',
    code: 'Bd',
    atomic: 24,
    gridCol: 4,
    gridRow: 4,
    family: 'china',
    valuationB: 32,
    mass: '32B',
    name: 'Baidu',
    shortName: 'Baidu',
    subtitle: 'ERNIE · Wenxin',
    legalEntities: ['Baidu, Inc.', 'Beijing Baidu Netcom Science Technology Co., Ltd.'],
    products: ['ERNIE Bot', 'Wenxin'],
    trainingBots: ['Baiduspider'],
    searchBots: []
  },

  // ========= COL 5 · GROUP V: AI Data & Infra (62B -> 14B) =========
  {
    id: 'databricks',
    code: 'Db',
    atomic: 15,
    gridCol: 5,
    gridRow: 3,
    family: 'data',
    valuationB: 62,
    mass: '62B',
    name: 'Databricks',
    shortName: 'Databricks',
    subtitle: 'Mosaic AI · DBRX',
    legalEntities: ['Databricks, Inc.'],
    products: ['Mosaic AI', 'DBRX'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'scale',
    code: 'Sc',
    atomic: 25,
    gridCol: 5,
    gridRow: 4,
    family: 'data',
    valuationB: 14,
    mass: '14B',
    name: 'Scale AI',
    shortName: 'Scale AI',
    subtitle: 'Data Foundry · SEAL',
    legalEntities: ['Scale AI, Inc.'],
    products: ['Scale Data Engine', 'SEAL'],
    trainingBots: [],
    searchBots: []
  },

  // ========= COL 6 · GROUP VI: Enterprise SaaS & DB (460B -> 290B) =========
  {
    id: 'oracle',
    code: 'Or',
    atomic: 16,
    gridCol: 6,
    gridRow: 3,
    family: 'data',
    valuationB: 460,
    mass: '460B',
    name: 'Oracle',
    shortName: 'Oracle',
    subtitle: 'Cloud · Java',
    legalEntities: ['Oracle Corporation'],
    products: ['Oracle Cloud', 'OCI Generative AI'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'salesforce',
    code: 'Sf',
    atomic: 26,
    gridCol: 6,
    gridRow: 4,
    family: 'data',
    valuationB: 290,
    mass: '290B',
    name: 'Salesforce',
    shortName: 'Salesforce',
    subtitle: 'Agentforce · Einstein',
    legalEntities: ['Salesforce, Inc.'],
    products: ['Agentforce', 'Einstein AI'],
    trainingBots: [],
    searchBots: []
  },

  // ========= COL 7 · GROUP VII: Creative IP & Defense (210B -> 200B) =========
  {
    id: 'adobe',
    code: 'Ab',
    atomic: 17,
    gridCol: 7,
    gridRow: 3,
    family: 'data',
    valuationB: 210,
    mass: '210B',
    name: 'Adobe',
    shortName: 'Adobe',
    subtitle: 'Firefly · Creative Cloud',
    legalEntities: ['Adobe Inc.'],
    products: ['Adobe Firefly', 'Creative Cloud'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'palantir',
    code: 'Pl',
    atomic: 27,
    gridCol: 7,
    gridRow: 4,
    family: 'data',
    valuationB: 200,
    mass: '200B',
    name: 'Palantir',
    shortName: 'Palantir',
    subtitle: 'Foundry · AIP · Gotham',
    legalEntities: ['Palantir Technologies Inc.'],
    products: ['AIP', 'Foundry', 'Gotham'],
    trainingBots: [],
    searchBots: []
  },

  // ========= COL 8 · GROUP VIII: Silicon & Hardware (3.2T -> 320B -> 220B) =========
  {
    id: 'nvidia',
    code: 'N',
    atomic: 8,
    gridCol: 8,
    gridRow: 2,
    family: 'chips',
    valuationB: 3200,
    mass: '3.2T',
    name: 'NVIDIA',
    shortName: 'NVIDIA',
    subtitle: 'CUDA · Nemotron',
    legalEntities: ['NVIDIA Corporation'],
    products: ['Nemotron', 'NVIDIA NIM', 'NeMo'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'samsung',
    code: 'Sm',
    atomic: 18,
    gridCol: 8,
    gridRow: 3,
    family: 'chips',
    valuationB: 320,
    mass: '320B',
    name: 'Samsung',
    shortName: 'Samsung',
    subtitle: 'Gauss · Galaxy AI',
    legalEntities: ['Samsung Electronics Co., Ltd.'],
    products: ['Samsung Gauss', 'Galaxy AI'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'amd',
    code: 'Ad',
    atomic: 28,
    gridCol: 8,
    gridRow: 4,
    family: 'chips',
    valuationB: 220,
    mass: '220B',
    name: 'AMD',
    shortName: 'AMD',
    subtitle: 'ROCm · Instinct',
    legalEntities: ['Advanced Micro Devices, Inc.'],
    products: ['ROCm', 'AMD Instinct'],
    trainingBots: [],
    searchBots: []
  },

  // ========= COL 9 · GROUP IX: Cloud Hyperscalers (3.1T -> 2.3T -> 2.2T -> 210B) =========
  {
    id: 'microsoft',
    code: 'M',
    atomic: 3,
    gridCol: 9,
    gridRow: 1,
    family: 'bigtech',
    valuationB: 3100,
    mass: '3.1T',
    name: 'Microsoft',
    shortName: 'Microsoft',
    subtitle: 'Copilot · Azure',
    legalEntities: ['Microsoft Corporation'],
    products: ['Microsoft Copilot', 'Azure AI', 'GitHub Copilot'],
    trainingBots: [],
    searchBots: [],
    triggersGithubCarveout: true
  },
  {
    id: 'google',
    code: 'G',
    atomic: 9,
    gridCol: 9,
    gridRow: 2,
    family: 'bigtech',
    valuationB: 2300,
    mass: '2.3T',
    name: 'Google / DeepMind',
    shortName: 'Google',
    subtitle: 'Gemini · DeepMind',
    legalEntities: ['Alphabet Inc.', 'Google LLC', 'YouTube, LLC', 'Google DeepMind'],
    products: ['Gemini', 'Vertex AI', 'NotebookLM', 'YouTube'],
    trainingBots: ['Google-Extended', 'GoogleOther', 'GoogleCloudVertexBot'],
    searchBots: []
  },
  {
    id: 'amazon',
    code: 'Am',
    atomic: 19,
    gridCol: 9,
    gridRow: 3,
    family: 'bigtech',
    valuationB: 2200,
    mass: '2.2T',
    name: 'Amazon / AWS',
    shortName: 'Amazon',
    subtitle: 'AWS · Bedrock',
    legalEntities: ['Amazon.com, Inc.', 'Amazon Web Services, Inc.'],
    products: ['Amazon Bedrock', 'Amazon Nova', 'Amazon Q'],
    trainingBots: ['Amazonbot'],
    searchBots: []
  },
  {
    id: 'ibm',
    code: 'Ib',
    atomic: 29,
    gridCol: 9,
    gridRow: 4,
    family: 'bigtech',
    valuationB: 210,
    mass: '210B',
    name: 'IBM',
    shortName: 'IBM',
    subtitle: 'watsonx · Granite',
    legalEntities: ['International Business Machines Corporation'],
    products: ['watsonx', 'Granite'],
    trainingBots: [],
    searchBots: []
  },

  // ========= COL 10 · GROUP X: Consumer Mega-Caps (3.5T -> 1.6T -> 1.1T -> 390B) =========
  {
    id: 'apple',
    code: 'Ap',
    atomic: 4,
    gridCol: 10,
    gridRow: 1,
    family: 'bigtech',
    valuationB: 3500,
    mass: '3.5T',
    name: 'Apple',
    shortName: 'Apple',
    subtitle: 'Apple Intelligence',
    legalEntities: ['Apple Inc.'],
    products: ['Apple Intelligence', 'Apple Foundation Models'],
    trainingBots: ['Applebot-Extended'],
    searchBots: []
  },
  {
    id: 'meta',
    code: 'Me',
    atomic: 10,
    gridCol: 10,
    gridRow: 2,
    family: 'bigtech',
    valuationB: 1600,
    mass: '1.6T',
    name: 'Meta (Facebook)',
    shortName: 'Meta',
    subtitle: 'Llama · Meta AI',
    legalEntities: ['Meta Platforms, Inc.'],
    products: ['Llama', 'Meta AI'],
    trainingBots: ['meta-externalagent', 'FacebookBot'],
    searchBots: ['meta-externalfetcher']
  },
  {
    id: 'tesla',
    code: 'Ts',
    atomic: 20,
    gridCol: 10,
    gridRow: 3,
    family: 'bigtech',
    valuationB: 1100,
    mass: '1.1T',
    name: 'Tesla',
    shortName: 'Tesla',
    subtitle: 'FSD · Dojo · Optimus',
    legalEntities: ['Tesla, Inc.'],
    products: ['Tesla FSD', 'Dojo', 'Optimus'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'netflix',
    code: 'Nt',
    atomic: 30,
    gridCol: 10,
    gridRow: 4,
    family: 'bigtech',
    valuationB: 390,
    mass: '390B',
    name: 'Netflix',
    shortName: 'Netflix',
    subtitle: 'Streaming · Studio',
    legalEntities: ['Netflix, Inc.'],
    products: ['Netflix'],
    trainingBots: [],
    searchBots: []
  },

  // ========= F-BLOCK SERIES (Row 5): Dev Tools, Emerging AI & Media Platforms =========
  {
    id: 'cursor',
    code: 'Cu',
    atomic: 31,
    gridCol: 1,
    gridRow: 5,
    family: 'tools',
    valuationB: 9,
    mass: '9B',
    name: 'Cursor (Anysphere)',
    shortName: 'Cursor',
    subtitle: 'AI Code Editor',
    legalEntities: ['Anysphere, Inc.'],
    products: ['Cursor'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'windsurf',
    code: 'Wn',
    atomic: 32,
    gridCol: 2,
    gridRow: 5,
    family: 'tools',
    valuationB: 3,
    mass: '3B',
    name: 'Windsurf (Codeium)',
    shortName: 'Windsurf',
    subtitle: 'Cascade · Codeium',
    legalEntities: ['Exafunction, Inc. (d/b/a Windsurf / Codeium)'],
    products: ['Windsurf', 'Codeium'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'huggingface',
    code: 'Hf',
    atomic: 33,
    gridCol: 3,
    gridRow: 5,
    family: 'tools',
    valuationB: 5,
    mass: '5B',
    name: 'Hugging Face',
    shortName: 'Hugging Face',
    subtitle: 'Hub · Datasets',
    legalEntities: ['Hugging Face, Inc.'],
    products: ['Hugging Face Hub', 'Transformers'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'zhipu',
    code: 'Z',
    atomic: 34,
    gridCol: 4,
    gridRow: 5,
    family: 'china',
    valuationB: 3,
    mass: '3B',
    name: 'Zhipu AI (GLM)',
    shortName: 'Zhipu',
    subtitle: 'GLM · ChatGLM',
    legalEntities: ['Beijing Zhipu Huazhang Technology Co., Ltd.'],
    products: ['GLM', 'ChatGLM', 'CodeGeeX'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'minimax',
    code: 'Mm',
    atomic: 35,
    gridCol: 5,
    gridRow: 5,
    family: 'china',
    valuationB: 3,
    mass: '3B',
    name: 'MiniMax',
    shortName: 'MiniMax',
    subtitle: 'MiniMax · Hailuo',
    legalEntities: ['Shanghai Xiyu Technology Co., Ltd. (MiniMax)'],
    products: ['MiniMax', 'Hailuo AI'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'intel',
    code: 'In',
    atomic: 36,
    gridCol: 6,
    gridRow: 5,
    family: 'chips',
    valuationB: 100,
    mass: '100B',
    name: 'Intel',
    shortName: 'Intel',
    subtitle: 'Gaudi · Xeon',
    legalEntities: ['Intel Corporation'],
    products: ['Intel Gaudi', 'OpenVINO'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'commoncrawl',
    code: 'Cc',
    atomic: 37,
    gridCol: 7,
    gridRow: 5,
    family: 'data',
    valuationB: 0,
    mass: 'NPO',
    name: 'Common Crawl',
    shortName: 'Common Crawl',
    subtitle: 'Open Web Corpus',
    legalEntities: ['Common Crawl Foundation'],
    products: ['Common Crawl Web Archive'],
    trainingBots: ['CCBot'],
    searchBots: []
  },
  {
    id: 'reddit',
    code: 'Rd',
    atomic: 38,
    gridCol: 8,
    gridRow: 5,
    family: 'tools',
    valuationB: 28,
    mass: '28B',
    name: 'Reddit',
    shortName: 'Reddit',
    subtitle: 'Data Licensing API',
    legalEntities: ['Reddit, Inc.'],
    products: ['Reddit', 'Reddit Data API'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'spotify',
    code: 'Sp',
    atomic: 39,
    gridCol: 9,
    gridRow: 5,
    family: 'tools',
    valuationB: 110,
    mass: '110B',
    name: 'Spotify',
    shortName: 'Spotify',
    subtitle: 'Audio · AI DJ',
    legalEntities: ['Spotify Technology S.A.', 'Spotify AB'],
    products: ['Spotify'],
    trainingBots: [],
    searchBots: []
  },
  {
    id: 'nintendo',
    code: 'Ni',
    atomic: 40,
    gridCol: 10,
    gridRow: 5,
    family: 'tools',
    valuationB: 75,
    mass: '75B',
    name: 'Nintendo',
    shortName: 'Nintendo',
    subtitle: 'Switch · IP',
    legalEntities: ['Nintendo Co., Ltd.', 'Nintendo of America Inc.'],
    products: ['Nintendo Switch'],
    trainingBots: [],
    searchBots: []
  }
];

export const NAMED_BLOCS = [
  {
    code: 'GAFAM',
    label: 'Big Five Tech (GAFAM)',
    ids: ['google', 'apple', 'meta', 'amazon', 'microsoft']
  },
  {
    code: 'MAG7',
    label: 'Magnificent 7',
    ids: ['apple', 'amazon', 'google', 'meta', 'microsoft', 'nvidia', 'tesla']
  }
];

export const COMPANY_MAP = new Map(COMPANIES.map((c) => [c.id, c]));

export function buildRegistry(communityEntities = []) {
  const list = [...COMPANIES];
  const map = new Map(COMPANY_MAP);

  for (const item of communityEntities || []) {
    if (!item || !item.id || !item.name || map.has(item.id)) continue;
    const entry = {
      id: String(item.id).toLowerCase(),
      code: String(item.code || item.id[0].toUpperCase() + (item.id[1] || '').toLowerCase()).trim(),
      atomic: list.length + 1,
      family: 'tools',
      valuationB: 0,
      mass: '—',
      name: String(item.name),
      shortName: String(item.shortName || item.name),
      subtitle: item.subtitle || 'Community',
      legalEntities:
        Array.isArray(item.legalEntities) && item.legalEntities.length
          ? item.legalEntities
          : [String(item.name)],
      products: Array.isArray(item.products) ? item.products : [],
      trainingBots: Array.isArray(item.trainingBots) ? item.trainingBots : [],
      searchBots: Array.isArray(item.searchBots) ? item.searchBots : [],
      isPromoted: true,
      promotedAt: item.promotedAt || null,
      promotedByVotes: item.promotedByVotes || null
    };
    list.push(entry);
    map.set(entry.id, entry);
  }

  return { list, map };
}

const SCRAPER_IDS = COMPANIES.filter((c) => Array.isArray(c.trainingBots) && c.trainingBots.length > 0).map(
  (c) => c.id
);

// Six distinct, non-overlapping developer presets (GAFAM stays auto-recognized in NAMED_BLOCS)
export const PRESETS = [
  { id: 'mitnc', label: 'MITNC', description: 'Anthropic only → MIT minus A', ids: ['anthropic'] },
  {
    id: 'agmo',
    label: 'Big 4 AI',
    description: 'Anthropic, Google, Microsoft, OpenAI → MIT minus AGMO',
    ids: ['anthropic', 'google', 'microsoft', 'openai']
  },
  {
    id: 'closed-ai',
    label: 'Closed AI',
    description: 'Anthropic, Cohere, Google, OpenAI, Perplexity, xAI',
    ids: ['anthropic', 'cohere', 'google', 'openai', 'perplexity', 'xai']
  },
  {
    id: 'scrapers',
    label: 'Scrapers',
    description: `All ${SCRAPER_IDS.length} entities with documented AI training crawlers (robots.txt)`,
    ids: SCRAPER_IDS
  },
  {
    id: 'ai-coders',
    label: 'AI Coders',
    description: 'Anthropic, Cursor, Microsoft, OpenAI, Windsurf',
    ids: ['anthropic', 'cursor', 'microsoft', 'openai', 'windsurf']
  },
  {
    id: 'mag7',
    label: 'MAG7',
    description: 'Magnificent 7 mega-caps',
    ids: ['apple', 'amazon', 'google', 'meta', 'microsoft', 'nvidia', 'tesla']
  },
  { id: 'none', label: 'Clear', description: 'Reset to pure license', ids: [] }
];

// Legacy CLI preset aliases kept for backward compatibility
export const PRESET_ALIASES = {
  gafam: ['google', 'apple', 'meta', 'amazon', 'microsoft'],
  'china-ai': ['alibaba', 'bytedance', 'deepseek', 'minimax', 'moonshot', 'tencent', 'zhipu']
};
