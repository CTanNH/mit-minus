/**
 * MIT-MINUS Entity & Crawler Registry (2026 Edition)
 *
 * Each entry maps a major company or dataset harvester to its current legal
 * entity names, flagship AI/platform products, and documented robots.txt
 * crawler tokens (split between model-training bots and search/retrieval bots).
 *
 * Contributions welcome via PR: https://github.com/CTanNH/mit-minus
 */

export const CATEGORIES = [
  {
    id: 'frontier',
    label: 'Frontier AI Labs',
    description: 'Foundation-model labs, AI search engines, and training pipelines.'
  },
  {
    id: 'bigtech',
    label: 'Big Tech & Cloud',
    description: 'Hyperscalers, platform monopolies, and hardware giants.'
  },
  {
    id: 'classics',
    label: 'Classics & Scrapers',
    description: 'Traditional developer nemeses and upstream web-archive crawlers.'
  }
];

export const COMPANIES = [
  // --- Frontier AI Labs ---
  {
    id: 'anthropic',
    name: 'Anthropic',
    shortCode: 'ANTHR',
    category: 'frontier',
    legalEntities: ['Anthropic, PBC'],
    products: ['Claude', 'Claude Code'],
    trainingBots: ['ClaudeBot', 'anthropic-ai'],
    searchBots: ['Claude-Web', 'Claude-User', 'Claude-SearchBot'],
    tagline: 'Claude, ClaudeBot, and internal research models'
  },
  {
    id: 'openai',
    name: 'OpenAI',
    shortCode: 'OAI',
    category: 'frontier',
    legalEntities: ['OpenAI Group PBC', 'OpenAI Foundation', 'OpenAI, L.L.C.'],
    products: ['ChatGPT', 'GPT', 'Codex', 'Sora'],
    trainingBots: ['GPTBot'],
    searchBots: ['OAI-SearchBot', 'ChatGPT-User'],
    tagline: 'OpenAI Group PBC / Foundation, GPTBot, ChatGPT'
  },
  {
    id: 'google',
    name: 'Google / DeepMind',
    shortCode: 'GOOG',
    category: 'frontier',
    legalEntities: ['Alphabet Inc.', 'Google LLC', 'Google DeepMind'],
    products: ['Gemini', 'Vertex AI', 'NotebookLM'],
    trainingBots: ['Google-Extended', 'GoogleOther', 'GoogleCloudVertexBot'],
    searchBots: [],
    tagline: 'Alphabet, DeepMind, Gemini (preserves Googlebot SEO)',
    botNote: 'Blocks Google-Extended & GoogleOther while leaving standard Googlebot untouched so web search indexing is preserved.'
  },
  {
    id: 'meta',
    name: 'Meta',
    shortCode: 'META',
    category: 'frontier',
    legalEntities: ['Meta Platforms, Inc.'],
    products: ['Llama', 'Meta AI'],
    trainingBots: ['meta-externalagent', 'FacebookBot'],
    searchBots: ['meta-externalfetcher'],
    tagline: 'Meta Platforms, Llama pipelines, meta-externalagent'
  },
  {
    id: 'xai',
    name: 'xAI / SpaceXSI',
    shortCode: 'XAI',
    category: 'frontier',
    legalEntities: [
      'X.AI Holdings Corp.',
      'X.AI Corp.',
      'SpaceX Super Intelligence LLC (d/b/a SpaceXSI)'
    ],
    products: ['Grok', 'X AI'],
    trainingBots: ['GrokBot', 'xAI-Bot'],
    searchBots: [],
    tagline: 'Grok, X.AI Holdings, SpaceX Super Intelligence',
    botNote: 'xAI crawler tokens have changed over time; pair robots.txt with WAF or IP rules for strict scraping defense.'
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    shortCode: 'MIST',
    category: 'frontier',
    legalEntities: ['Mistral AI SAS'],
    products: ['Mistral', 'Le Chat', 'Codestral'],
    trainingBots: ['MistralAI-Index'],
    searchBots: ['MistralAI-User'],
    tagline: 'Mistral AI SAS, Codestral, MistralAI-Index'
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    shortCode: 'DSEEK',
    category: 'frontier',
    legalEntities: [
      'Hangzhou DeepSeek Artificial Intelligence Basic Technology Research Co., Ltd.'
    ],
    products: ['DeepSeek', 'DeepSeek-R1', 'DeepSeek-Coder'],
    trainingBots: ['DeepSeekBot'],
    searchBots: [],
    tagline: 'Hangzhou DeepSeek AI Research, DeepSeekBot'
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    shortCode: 'PPLX',
    category: 'frontier',
    legalEntities: ['Perplexity AI, Inc.'],
    products: ['Perplexity', 'Comet'],
    trainingBots: ['PerplexityBot'],
    searchBots: ['Perplexity-User'],
    tagline: 'Perplexity AI, PerplexityBot, Perplexity-User'
  },
  {
    id: 'cohere',
    name: 'Cohere',
    shortCode: 'COH',
    category: 'frontier',
    legalEntities: ['Cohere Inc.'],
    products: ['Command', 'Embed', 'Rerank'],
    trainingBots: ['cohere-ai', 'cohere-training-data-crawler'],
    searchBots: [],
    tagline: 'Cohere Inc., cohere-ai training crawler'
  },

  // --- Big Tech & Cloud ---
  {
    id: 'microsoft',
    name: 'Microsoft',
    shortCode: 'MSFT',
    category: 'bigtech',
    legalEntities: ['Microsoft Corporation'],
    products: ['Microsoft Copilot', 'Azure AI', 'GitHub Copilot'],
    trainingBots: [],
    searchBots: [],
    tagline: 'Microsoft Corp., Copilot, Azure AI',
    triggersGithubCarveout: true,
    caveat: 'GitHub is a Microsoft subsidiary. Public repos on GitHub remain subject to GitHub Terms of Service for hosting and display; keep the GitHub Hosting Carve-Out enabled if you host there.',
    botNote: 'Microsoft does not publish a separate AI-only robots.txt token distinct from Bingbot. Manage GitHub Copilot exposure via repository settings and GitHub Copilot Content Exclusions.'
  },
  {
    id: 'amazon',
    name: 'Amazon / AWS',
    shortCode: 'AMZN',
    category: 'bigtech',
    legalEntities: ['Amazon.com, Inc.', 'Amazon Web Services, Inc.'],
    products: ['Amazon Bedrock', 'Amazon Nova', 'Amazon Q'],
    trainingBots: ['Amazonbot'],
    searchBots: [],
    tagline: 'Amazon, AWS, Amazonbot, Bedrock & Nova'
  },
  {
    id: 'apple',
    name: 'Apple',
    shortCode: 'AAPL',
    category: 'bigtech',
    legalEntities: ['Apple Inc.'],
    products: ['Apple Intelligence', 'Apple Foundation Models'],
    trainingBots: ['Applebot-Extended'],
    searchBots: [],
    tagline: 'Apple Inc., Applebot-Extended (preserves Applebot search)',
    botNote: 'Blocks Applebot-Extended AI training without blocking Applebot web/Spotlight search.'
  },
  {
    id: 'bytedance',
    name: 'ByteDance',
    shortCode: 'BYTE',
    category: 'bigtech',
    legalEntities: ['ByteDance Ltd.', 'Beijing ByteDance Technology Co., Ltd.'],
    products: ['Doubao', 'Seed', 'Trae'],
    trainingBots: ['Bytespider'],
    searchBots: [],
    tagline: 'ByteDance Ltd., Bytespider, Doubao & Seed'
  },
  {
    id: 'nvidia',
    name: 'NVIDIA',
    shortCode: 'NVDA',
    category: 'bigtech',
    legalEntities: ['NVIDIA Corporation'],
    products: ['Nemotron', 'NVIDIA NIM', 'NeMo'],
    trainingBots: [],
    searchBots: [],
    tagline: 'NVIDIA Corp., Nemotron & NeMo training pipelines',
    botNote: 'NVIDIA does not operate a documented public web-training User-Agent token.'
  },

  // --- Classics & Scrapers ---
  {
    id: 'oracle',
    name: 'Oracle',
    shortCode: 'ORCL',
    category: 'classics',
    legalEntities: ['Oracle Corporation'],
    products: ['Oracle Cloud Infrastructure', 'OCI Generative AI'],
    trainingBots: [],
    searchBots: [],
    tagline: 'Because developers never forget.',
    botNote: 'Oracle does not operate a documented public AI crawler User-Agent token.'
  },
  {
    id: 'palantir',
    name: 'Palantir',
    shortCode: 'PLTR',
    category: 'classics',
    legalEntities: ['Palantir Technologies Inc.'],
    products: ['AIP', 'Foundry', 'Gotham'],
    trainingBots: [],
    searchBots: [],
    tagline: 'Palantir Technologies, AIP, Foundry, Gotham',
    botNote: 'Palantir does not operate a documented public AI crawler User-Agent token.'
  },
  {
    id: 'commoncrawl',
    name: 'Common Crawl',
    shortCode: 'CCBOT',
    category: 'classics',
    legalEntities: ['Common Crawl Foundation'],
    products: ['Common Crawl Web Archive'],
    trainingBots: ['CCBot'],
    searchBots: [],
    tagline: 'Upstream web corpus ingested by nearly every AI lab'
  }
];

export const COMPANY_MAP = new Map(COMPANIES.map((c) => [c.id, c]));

export const PRESETS = [
  {
    id: 'mitnc',
    label: 'MITNC Classic',
    description: 'Just Anthropic — homage to the-shop/mitnc',
    ids: ['anthropic']
  },
  {
    id: 'closed-ai',
    label: 'No Closed AI',
    description: 'Major closed-weight frontier labs',
    ids: ['anthropic', 'openai', 'google', 'xai', 'perplexity']
  },
  {
    id: 'all-ai',
    label: 'No Big AI',
    description: 'Every major AI lab + Common Crawl',
    ids: [
      'anthropic',
      'openai',
      'google',
      'meta',
      'xai',
      'mistral',
      'deepseek',
      'perplexity',
      'cohere',
      'bytedance',
      'commoncrawl'
    ]
  },
  {
    id: 'oracle',
    label: 'Just No Oracle',
    description: 'A timeless developer tradition',
    ids: ['oracle']
  },
  {
    id: 'megacorps',
    label: 'No Megacorps',
    description: 'Big Tech hyperscalers + Oracle & Palantir',
    ids: ['google', 'meta', 'microsoft', 'amazon', 'apple', 'nvidia', 'oracle', 'palantir']
  },
  {
    id: 'all',
    label: 'Petty Mode (All)',
    description: 'Check every single box',
    ids: COMPANIES.map((c) => c.id)
  },
  {
    id: 'none',
    label: 'Clear (Pure MIT)',
    description: 'Reset to standard OSI-approved MIT',
    ids: []
  }
];
