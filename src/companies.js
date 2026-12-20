/**
 * MIT− (MIT-MINUS) Entity & Crawler Registry (2026 Edition)
 *
 * Every built-in company carries a single-letter periodic-table code so multi-company
 * exclusions compose cleanly into iconic short names:
 *   C = Claude / Anthropic, G = Google, M = Microsoft, O = OpenAI  ->  MIT \ CGMO
 *
 * Famous Big Tech blocs (GAFAM / Big Five, MAG7 / Magnificent 7) are also recognized
 * automatically when their exact constituent companies are selected.
 *
 * Frequently added custom companies are auto-promoted into data/community-entities.json
 * by scripts/aggregate-stats.mjs and merged at runtime via buildRegistry().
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
    description: 'Hyperscalers, platform giants, and silicon leaders.'
  },
  {
    id: 'classics',
    label: 'Classics & Scrapers',
    description: 'Traditional developer nemeses and upstream web-archive crawlers.'
  },
  {
    id: 'community',
    label: 'Community Promoted',
    description: 'Custom entities auto-promoted once enough users exclude them.'
  }
];

export const COMPANIES = [
  // --- Frontier AI Labs ---
  {
    id: 'anthropic',
    code: 'C',
    name: 'Claude / Anthropic',
    shortName: 'Anthropic',
    category: 'frontier',
    legalEntities: ['Anthropic, PBC'],
    products: ['Claude', 'Claude Code'],
    trainingBots: ['ClaudeBot', 'anthropic-ai'],
    searchBots: ['Claude-Web', 'Claude-User', 'Claude-SearchBot'],
    tagline: 'Anthropic, PBC • Claude, ClaudeBot'
  },
  {
    id: 'openai',
    code: 'O',
    name: 'OpenAI',
    shortName: 'OpenAI',
    category: 'frontier',
    legalEntities: ['OpenAI Group PBC', 'OpenAI Foundation', 'OpenAI, L.L.C.'],
    products: ['ChatGPT', 'GPT', 'Codex', 'Sora'],
    trainingBots: ['GPTBot'],
    searchBots: ['OAI-SearchBot', 'ChatGPT-User'],
    tagline: 'OpenAI Group PBC / Foundation • GPTBot, ChatGPT'
  },
  {
    id: 'google',
    code: 'G',
    name: 'Google / DeepMind',
    shortName: 'Google',
    category: 'frontier',
    legalEntities: ['Alphabet Inc.', 'Google LLC', 'Google DeepMind'],
    products: ['Gemini', 'Vertex AI', 'NotebookLM'],
    trainingBots: ['Google-Extended', 'GoogleOther', 'GoogleCloudVertexBot'],
    searchBots: [],
    tagline: 'Alphabet, DeepMind, Gemini (preserves Googlebot SEO)',
    botNote:
      'Blocks Google-Extended & GoogleOther while leaving standard Googlebot untouched so web search indexing is preserved.'
  },
  {
    id: 'meta',
    code: 'F',
    name: 'Meta (Facebook)',
    shortName: 'Meta',
    category: 'frontier',
    legalEntities: ['Meta Platforms, Inc.'],
    products: ['Llama', 'Meta AI'],
    trainingBots: ['meta-externalagent', 'FacebookBot'],
    searchBots: ['meta-externalfetcher'],
    tagline: 'Meta Platforms • Llama, meta-externalagent'
  },
  {
    id: 'xai',
    code: 'X',
    name: 'xAI / SpaceXSI',
    shortName: 'xAI',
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
    botNote:
      'xAI crawler tokens have changed over time; pair robots.txt with WAF or IP rules for strict scraping defense.'
  },
  {
    id: 'mistral',
    code: 'I',
    name: 'Mistral AI',
    shortName: 'Mistral',
    category: 'frontier',
    legalEntities: ['Mistral AI SAS'],
    products: ['Mistral', 'Le Chat', 'Codestral'],
    trainingBots: ['MistralAI-Index'],
    searchBots: ['MistralAI-User'],
    tagline: 'Mistral AI SAS • Codestral, MistralAI-Index'
  },
  {
    id: 'deepseek',
    code: 'D',
    name: 'DeepSeek',
    shortName: 'DeepSeek',
    category: 'frontier',
    legalEntities: [
      'Hangzhou DeepSeek Artificial Intelligence Basic Technology Research Co., Ltd.'
    ],
    products: ['DeepSeek', 'DeepSeek-R1', 'DeepSeek-Coder'],
    trainingBots: ['DeepSeekBot'],
    searchBots: [],
    tagline: 'Hangzhou DeepSeek AI Research • DeepSeekBot'
  },
  {
    id: 'alibaba',
    code: 'Q',
    name: 'Alibaba / Qwen',
    shortName: 'Qwen / Alibaba',
    category: 'frontier',
    legalEntities: ['Alibaba Group Holding Limited', 'Alibaba Cloud Computing Ltd.'],
    products: ['Qwen', 'Alibaba Cloud'],
    trainingBots: ['AlibabaBot'],
    searchBots: [],
    tagline: 'Alibaba Cloud • Qwen models'
  },
  {
    id: 'perplexity',
    code: 'P',
    name: 'Perplexity',
    shortName: 'Perplexity',
    category: 'frontier',
    legalEntities: ['Perplexity AI, Inc.'],
    products: ['Perplexity', 'Comet'],
    trainingBots: ['PerplexityBot'],
    searchBots: ['Perplexity-User'],
    tagline: 'Perplexity AI • PerplexityBot, Perplexity-User'
  },
  {
    id: 'cohere',
    code: 'H',
    name: 'Cohere',
    shortName: 'Cohere',
    category: 'frontier',
    legalEntities: ['Cohere Inc.'],
    products: ['Command', 'Embed', 'Rerank'],
    trainingBots: ['cohere-ai', 'cohere-training-data-crawler'],
    searchBots: [],
    tagline: 'Cohere Inc. • cohere-ai training crawler'
  },

  // --- Big Tech & Cloud ---
  {
    id: 'microsoft',
    code: 'M',
    name: 'Microsoft',
    shortName: 'Microsoft',
    category: 'bigtech',
    legalEntities: ['Microsoft Corporation'],
    products: ['Microsoft Copilot', 'Azure AI', 'GitHub Copilot'],
    trainingBots: [],
    searchBots: [],
    tagline: 'Microsoft Corp. • Copilot, Azure AI',
    triggersGithubCarveout: true,
    caveat:
      "GitHub is a Microsoft subsidiary. Public repos on GitHub remain subject to GitHub Terms of Service for hosting and display; keep the GitHub Hosting Carve-Out enabled if you host there.",
    botNote:
      'Microsoft does not publish a separate AI-only robots.txt token distinct from Bingbot. Manage GitHub Copilot exposure via repository settings and GitHub Copilot Content Exclusions.'
  },
  {
    id: 'apple',
    code: 'A',
    name: 'Apple',
    shortName: 'Apple',
    category: 'bigtech',
    legalEntities: ['Apple Inc.'],
    products: ['Apple Intelligence', 'Apple Foundation Models'],
    trainingBots: ['Applebot-Extended'],
    searchBots: [],
    tagline: 'Apple Inc. • Applebot-Extended (preserves Applebot search)',
    botNote:
      'Blocks Applebot-Extended AI training without blocking Applebot web/Spotlight search.'
  },
  {
    id: 'amazon',
    code: 'Z',
    name: 'Amazon / AWS',
    shortName: 'Amazon',
    category: 'bigtech',
    legalEntities: ['Amazon.com, Inc.', 'Amazon Web Services, Inc.'],
    products: ['Amazon Bedrock', 'Amazon Nova', 'Amazon Q'],
    trainingBots: ['Amazonbot'],
    searchBots: [],
    tagline: 'Amazon & AWS • Amazonbot, Bedrock, Nova'
  },
  {
    id: 'bytedance',
    code: 'B',
    name: 'ByteDance',
    shortName: 'ByteDance',
    category: 'bigtech',
    legalEntities: ['ByteDance Ltd.', 'Beijing ByteDance Technology Co., Ltd.'],
    products: ['Doubao', 'Seed', 'Trae'],
    trainingBots: ['Bytespider'],
    searchBots: [],
    tagline: 'ByteDance Ltd. • Bytespider, Doubao & Seed'
  },
  {
    id: 'nvidia',
    code: 'N',
    name: 'NVIDIA',
    shortName: 'NVIDIA',
    category: 'bigtech',
    legalEntities: ['NVIDIA Corporation'],
    products: ['Nemotron', 'NVIDIA NIM', 'NeMo'],
    trainingBots: [],
    searchBots: [],
    tagline: 'NVIDIA Corp. • Nemotron & NeMo training pipelines',
    botNote: 'NVIDIA does not operate a documented public web-training User-Agent token.'
  },

  // --- Classics & Scrapers ---
  {
    id: 'oracle',
    code: 'R',
    name: 'Oracle',
    shortName: 'Oracle',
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
    code: 'L',
    name: 'Palantir',
    shortName: 'Palantir',
    category: 'classics',
    legalEntities: ['Palantir Technologies Inc.'],
    products: ['AIP', 'Foundry', 'Gotham'],
    trainingBots: [],
    searchBots: [],
    tagline: 'Palantir Technologies • AIP, Foundry, Gotham',
    botNote: 'Palantir does not operate a documented public AI crawler User-Agent token.'
  },
  {
    id: 'commoncrawl',
    code: 'W',
    name: 'Common Crawl',
    shortName: 'Common Crawl',
    category: 'classics',
    legalEntities: ['Common Crawl Foundation'],
    products: ['Common Crawl Web Archive'],
    trainingBots: ['CCBot'],
    searchBots: [],
    tagline: 'Upstream web archive ingested by nearly every AI lab'
  }
];

/**
 * Recognized iconic multi-company acronyms (exact-set match).
 */
export const NAMED_BLOCS = [
  {
    code: 'GAFAM',
    label: 'Big Five Tech (GAFAM / MAMAA)',
    ids: ['google', 'apple', 'meta', 'amazon', 'microsoft']
  },
  {
    code: 'MAG7',
    label: 'Magnificent 7',
    ids: ['apple', 'amazon', 'google', 'meta', 'microsoft', 'nvidia', 'xai']
  },
  {
    code: 'BIGAI',
    label: 'All Major AI Labs + Common Crawl',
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
  }
];

export const COMPANY_MAP = new Map(COMPANIES.map((c) => [c.id, c]));

/**
 * Merge built-in companies with auto-promoted community entities cleanly.
 */
export function buildRegistry(communityEntities = []) {
  const list = [...COMPANIES];
  const map = new Map(COMPANY_MAP);

  for (const item of communityEntities || []) {
    if (!item || !item.id || !item.name || map.has(item.id)) continue;
    const entry = {
      id: String(item.id).toLowerCase(),
      code: String(item.code || item.id.slice(0, 2)).toUpperCase(),
      name: String(item.name),
      shortName: String(item.shortName || item.name),
      category: 'community',
      legalEntities:
        Array.isArray(item.legalEntities) && item.legalEntities.length
          ? item.legalEntities
          : [String(item.name)],
      products: Array.isArray(item.products) ? item.products : [],
      trainingBots: Array.isArray(item.trainingBots) ? item.trainingBots : [],
      searchBots: Array.isArray(item.searchBots) ? item.searchBots : [],
      tagline:
        item.tagline ||
        `Community-promoted exclusion (${item.promotedByVotes || 3}+ votes)`,
      isPromoted: true,
      promotedAt: item.promotedAt || null,
      promotedByVotes: item.promotedByVotes || null
    };
    list.push(entry);
    map.set(entry.id, entry);
  }

  return { list, map };
}

export const PRESETS = [
  {
    id: 'cgmo',
    label: 'CGMO (Big 4 AI)',
    description: 'Claude/Anthropic, Google, Microsoft, OpenAI → MIT \\ CGMO',
    ids: ['anthropic', 'google', 'microsoft', 'openai']
  },
  {
    id: 'mitnc',
    label: 'C (MITNC)',
    description: 'Just Claude / Anthropic → MIT \\ C',
    ids: ['anthropic']
  },
  {
    id: 'gafam',
    label: 'GAFAM (Big 5)',
    description: 'Google, Apple, Meta (Facebook), Amazon, Microsoft → MIT \\ GAFAM',
    ids: ['google', 'apple', 'meta', 'amazon', 'microsoft']
  },
  {
    id: 'mag7',
    label: 'MAG7',
    description: 'Magnificent 7: Apple, Amazon, Google, Meta, Microsoft, NVIDIA, xAI',
    ids: ['apple', 'amazon', 'google', 'meta', 'microsoft', 'nvidia', 'xai']
  },
  {
    id: 'cgmox',
    label: 'CGMOX (Frontier 5)',
    description: 'Claude, Google, Microsoft, OpenAI, xAI → MIT \\ CGMOX',
    ids: ['anthropic', 'google', 'microsoft', 'openai', 'xai']
  },
  {
    id: 'bigai',
    label: 'BIGAI (All AI Labs)',
    description: 'All 10 AI labs + Common Crawl → MIT \\ BIGAI',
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
    label: 'R (Just Oracle)',
    description: 'A timeless developer tradition → MIT \\ R',
    ids: ['oracle']
  },
  {
    id: 'all',
    label: 'ALL (Petty Mode)',
    description: 'Subtract every listed entity → MIT \\ ALL',
    ids: COMPANIES.map((c) => c.id)
  },
  {
    id: 'none',
    label: '∅ (Pure MIT)',
    description: 'Subtract nothing — standard OSI-approved MIT License',
    ids: []
  }
];
