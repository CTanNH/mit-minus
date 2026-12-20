/**
 * MIT \ minus — Entity, Base-License & Documented-Crawler Registry (2026)
 *
 * - Ordered cleanly by developer recognition (3x6 = 18 balanced tiles).
 * - `subtitle` reflects the company's real product/identity (not crawler bots).
 * - `trainingBots` / `searchBots` include ONLY officially documented User-Agent
 *   tokens; companies without a documented public AI crawler token leave these
 *   empty with an explicit `botNote`.
 */

export const BASE_LICENSES = [
  {
    id: 'mit',
    label: 'MIT',
    spdxPure: 'MIT',
    spdxPrefix: 'MIT',
    summary: 'Short permissive license'
  },
  {
    id: 'apache-2.0',
    label: 'Apache-2.0',
    spdxPure: 'Apache-2.0',
    spdxPrefix: 'Apache-2.0',
    summary: 'Permissive + explicit patent grant to non-excluded users'
  },
  {
    id: 'bsd-3',
    label: 'BSD-3',
    spdxPure: 'BSD-3-Clause',
    spdxPrefix: 'BSD-3',
    summary: '3-Clause BSD + explicit non-endorsement'
  }
];

export const BASE_LICENSE_MAP = new Map(BASE_LICENSES.map((b) => [b.id, b]));

export const CATEGORIES = [
  { id: 'frontier', label: 'AI Labs' },
  { id: 'bigtech', label: 'Big Tech' },
  { id: 'classics', label: 'Classics' },
  { id: 'community', label: 'Community' }
];

export const COMPANIES = [
  // Row 1: Top 3 Frontier AI
  {
    id: 'anthropic',
    code: 'A',
    name: 'Anthropic (Claude)',
    shortName: 'Anthropic',
    subtitle: 'Claude',
    category: 'frontier',
    legalEntities: ['Anthropic, PBC'],
    products: ['Claude', 'Claude Code'],
    trainingBots: ['ClaudeBot', 'anthropic-ai'],
    searchBots: ['Claude-Web', 'Claude-User', 'Claude-SearchBot']
  },
  {
    id: 'openai',
    code: 'O',
    name: 'OpenAI',
    shortName: 'OpenAI',
    subtitle: 'ChatGPT · GPT',
    category: 'frontier',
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
    id: 'google',
    code: 'G',
    name: 'Google / DeepMind',
    shortName: 'Google',
    subtitle: 'DeepMind · Gemini',
    category: 'frontier',
    legalEntities: ['Alphabet Inc.', 'Google LLC', 'Google DeepMind'],
    products: ['Gemini', 'Vertex AI', 'NotebookLM'],
    trainingBots: ['Google-Extended', 'GoogleOther', 'GoogleCloudVertexBot'],
    searchBots: [],
    botNote:
      'Blocks Google-Extended & GoogleOther while leaving standard Googlebot untouched so web search indexing is preserved.'
  },

  // Row 2: Big Tech AI & Frontier
  {
    id: 'microsoft',
    code: 'M',
    name: 'Microsoft',
    shortName: 'Microsoft',
    subtitle: 'Copilot · Azure',
    category: 'bigtech',
    legalEntities: ['Microsoft Corporation'],
    products: ['Microsoft Copilot', 'Azure AI', 'GitHub Copilot'],
    trainingBots: [],
    searchBots: [],
    triggersGithubCarveout: true,
    botNote:
      'Microsoft does not publish an AI-only robots.txt token separate from Bingbot. Manage GitHub Copilot exposure via repository settings.'
  },
  {
    id: 'meta',
    code: 'M',
    name: 'Meta (Facebook)',
    shortName: 'Meta',
    subtitle: 'Llama · Meta AI',
    category: 'frontier',
    legalEntities: ['Meta Platforms, Inc.'],
    products: ['Llama', 'Meta AI'],
    trainingBots: ['meta-externalagent', 'FacebookBot'],
    searchBots: ['meta-externalfetcher']
  },
  {
    id: 'xai',
    code: 'X',
    name: 'xAI / SpaceXSI',
    shortName: 'xAI',
    subtitle: 'Grok · SpaceXSI',
    category: 'frontier',
    legalEntities: [
      'X.AI Holdings Corp.',
      'X.AI Corp.',
      'SpaceX Super Intelligence LLC (d/b/a SpaceXSI)'
    ],
    products: ['Grok', 'X AI'],
    trainingBots: [],
    searchBots: [],
    botNote:
      'xAI does not publish a fixed public AI-training robots.txt token; rely on license terms and WAF/IP rules for web scraping.'
  },

  // Row 3: Hyperscalers & Hardware
  {
    id: 'apple',
    code: 'A',
    name: 'Apple',
    shortName: 'Apple',
    subtitle: 'Apple Intelligence',
    category: 'bigtech',
    legalEntities: ['Apple Inc.'],
    products: ['Apple Intelligence', 'Apple Foundation Models'],
    trainingBots: ['Applebot-Extended'],
    searchBots: [],
    botNote: 'Blocks Applebot-Extended AI training while preserving Applebot search.'
  },
  {
    id: 'amazon',
    code: 'A',
    name: 'Amazon / AWS',
    shortName: 'Amazon',
    subtitle: 'AWS · Bedrock',
    category: 'bigtech',
    legalEntities: ['Amazon.com, Inc.', 'Amazon Web Services, Inc.'],
    products: ['Amazon Bedrock', 'Amazon Nova', 'Amazon Q'],
    trainingBots: ['Amazonbot'],
    searchBots: []
  },
  {
    id: 'nvidia',
    code: 'N',
    name: 'NVIDIA',
    shortName: 'NVIDIA',
    subtitle: 'CUDA · Nemotron',
    category: 'bigtech',
    legalEntities: ['NVIDIA Corporation'],
    products: ['Nemotron', 'NVIDIA NIM', 'NeMo'],
    trainingBots: [],
    searchBots: [],
    botNote: 'NVIDIA does not publish a public web-training User-Agent token.'
  },

  // Row 4: Open-Weight & Global AI Labs
  {
    id: 'deepseek',
    code: 'D',
    name: 'DeepSeek',
    shortName: 'DeepSeek',
    subtitle: 'DeepSeek-R1',
    category: 'frontier',
    legalEntities: [
      'Hangzhou DeepSeek Artificial Intelligence Basic Technology Research Co., Ltd.'
    ],
    products: ['DeepSeek', 'DeepSeek-R1', 'DeepSeek-Coder'],
    trainingBots: ['DeepSeekBot'],
    searchBots: []
  },
  {
    id: 'alibaba',
    code: 'A',
    name: 'Alibaba / Qwen',
    shortName: 'Qwen / Alibaba',
    subtitle: 'Qwen · Cloud',
    category: 'frontier',
    legalEntities: ['Alibaba Group Holding Limited', 'Alibaba Cloud Computing Ltd.'],
    products: ['Qwen', 'Alibaba Cloud'],
    trainingBots: [],
    searchBots: [],
    botNote:
      'Alibaba / Qwen does not publish a dedicated AI-training robots.txt token.'
  },
  {
    id: 'mistral',
    code: 'M',
    name: 'Mistral AI',
    shortName: 'Mistral',
    subtitle: 'Codestral · Le Chat',
    category: 'frontier',
    legalEntities: ['Mistral AI SAS'],
    products: ['Mistral', 'Le Chat', 'Codestral'],
    trainingBots: ['MistralAI-Index'],
    searchBots: ['MistralAI-User']
  },

  // Row 5: Search, Enterprise AI & Social
  {
    id: 'bytedance',
    code: 'B',
    name: 'ByteDance',
    shortName: 'ByteDance',
    subtitle: 'Doubao · Seed',
    category: 'bigtech',
    legalEntities: ['ByteDance Ltd.', 'Beijing ByteDance Technology Co., Ltd.'],
    products: ['Doubao', 'Seed', 'Trae'],
    trainingBots: ['Bytespider'],
    searchBots: []
  },
  {
    id: 'perplexity',
    code: 'P',
    name: 'Perplexity',
    shortName: 'Perplexity',
    subtitle: 'AI Search · Comet',
    category: 'frontier',
    legalEntities: ['Perplexity AI, Inc.'],
    products: ['Perplexity', 'Comet'],
    trainingBots: ['PerplexityBot'],
    searchBots: ['Perplexity-User']
  },
  {
    id: 'cohere',
    code: 'C',
    name: 'Cohere',
    shortName: 'Cohere',
    subtitle: 'Command · Embed',
    category: 'frontier',
    legalEntities: ['Cohere Inc.'],
    products: ['Command', 'Embed', 'Rerank'],
    trainingBots: ['cohere-ai', 'cohere-training-data-crawler'],
    searchBots: []
  },

  // Row 6: Classic Dev Nemeses & Open Web Corpus
  {
    id: 'oracle',
    code: 'O',
    name: 'Oracle',
    shortName: 'Oracle',
    subtitle: 'Cloud · Java',
    category: 'classics',
    legalEntities: ['Oracle Corporation'],
    products: ['Oracle Cloud', 'OCI Generative AI'],
    trainingBots: [],
    searchBots: [],
    botNote: 'Oracle does not publish a public AI crawler User-Agent token.'
  },
  {
    id: 'palantir',
    code: 'P',
    name: 'Palantir',
    shortName: 'Palantir',
    subtitle: 'Foundry · AIP',
    category: 'classics',
    legalEntities: ['Palantir Technologies Inc.'],
    products: ['AIP', 'Foundry', 'Gotham'],
    trainingBots: [],
    searchBots: [],
    botNote: 'Palantir does not publish a public AI crawler User-Agent token.'
  },
  {
    id: 'commoncrawl',
    code: 'C',
    name: 'Common Crawl',
    shortName: 'Common Crawl',
    subtitle: 'Web Archive',
    category: 'classics',
    legalEntities: ['Common Crawl Foundation'],
    products: ['Common Crawl Web Archive'],
    trainingBots: ['CCBot'],
    searchBots: []
  }
];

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
    label: 'Major AI Labs + Common Crawl',
    ids: [
      'anthropic',
      'openai',
      'google',
      'meta',
      'xai',
      'mistral',
      'deepseek',
      'alibaba',
      'perplexity',
      'cohere',
      'bytedance',
      'commoncrawl'
    ]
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
      code: String(item.code || item.id.slice(0, 2)).toUpperCase(),
      name: String(item.name),
      shortName: String(item.shortName || item.name),
      subtitle: item.subtitle || 'Community promoted',
      category: 'community',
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

export const PRESETS = [
  {
    id: 'mitnc',
    label: 'MITNC',
    description: 'Anthropic only → MIT minus A',
    ids: ['anthropic']
  },
  {
    id: 'agmo',
    label: 'AGMO',
    description: 'Anthropic, Google, Microsoft, OpenAI → MIT minus A-G-M-O',
    ids: ['anthropic', 'google', 'microsoft', 'openai']
  },
  {
    id: 'gafam',
    label: 'GAFAM',
    description: 'Google, Apple, Meta, Amazon, Microsoft → MIT minus GAFAM',
    ids: ['google', 'apple', 'meta', 'amazon', 'microsoft']
  },
  {
    id: 'mag7',
    label: 'MAG7',
    description: 'Apple, Amazon, Google, Meta, Microsoft, NVIDIA, xAI → MIT minus MAG7',
    ids: ['apple', 'amazon', 'google', 'meta', 'microsoft', 'nvidia', 'xai']
  },
  {
    id: 'bigai',
    label: 'All AI',
    description: 'All 11 AI labs + Common Crawl → MIT minus BIGAI',
    ids: [
      'anthropic',
      'openai',
      'google',
      'meta',
      'xai',
      'mistral',
      'deepseek',
      'alibaba',
      'perplexity',
      'cohere',
      'bytedance',
      'commoncrawl'
    ]
  },
  {
    id: 'oracle',
    label: 'Oracle',
    description: 'Just Oracle → MIT minus O',
    ids: ['oracle']
  },
  {
    id: 'all',
    label: 'All',
    description: 'Subtract every listed entity → MIT minus ALL',
    ids: COMPANIES.map((c) => c.id)
  },
  {
    id: 'none',
    label: 'Clear',
    description: 'Reset to pure OSI license',
    ids: []
  }
];
