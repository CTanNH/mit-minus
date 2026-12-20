<p align="center">
  <a href="https://ctannh.github.io/mit-minus/">
    <img src="./assets/og-card.svg" alt="MIT− (MIT-MINUS) — The MIT License, except not for you." width="820" />
  </a>
</p>

<p align="center">
  <a href="https://ctannh.github.io/mit-minus/"><strong>Interactive Web Generator ↗</strong></a>
  &nbsp;•&nbsp;
  <a href="#cli-usage">CLI</a>
  &nbsp;•&nbsp;
  <a href="#why-mit">Why MIT−?</a>
  &nbsp;•&nbsp;
  <a href="#honest-fine-print">Legal Fine Print</a>
</p>

<p align="center">
  <a href="https://ctannh.github.io/mit-minus/?ban=anthropic,openai"><img src="https://img.shields.io/badge/MIT%E2%88%92-Anthropic%2C%20OpenAI-D62828?style=flat-square&labelColor=111110" alt="MIT-MINUS Example Badge" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/Tool%20License-Pure%20MIT-111110?style=flat-square" alt="Tool License: MIT" /></a>
  <img src="https://img.shields.io/badge/Dependencies-0-1f6b43?style=flat-square" alt="Zero Dependencies" />
</p>

---

# MIT− (`mit-minus`)

**The MIT License, except not for you.**

Inspired by [`the-shop/mitnc`](https://github.com/the-shop/mitnc), **MIT−** lets you check off *any* combination of major AI labs, Big Tech hyperscalers, classic developer nemeses, or custom entities—and instantly generates:

- A structured **`LICENSE`** file referencing up-to-date 2026 corporate legal entities (e.g., `OpenAI Group PBC`, `Anthropic, PBC`, `SpaceX Super Intelligence LLC`), affiliate & anti-circumvention clauses, and an **EU Directive 2019/790 Art. 4(3) TDM opt-out**.
- Two selectable scopes: **Full Entity Ban** (MITNC-style) or **AI Training & Scraping Only** (lets human engineers at those companies use your library while barring ML training, evaluation, and distillation).
- An automatic **Platform Hosting Carve-Out** whenever Microsoft is selected—because GitHub is a Microsoft subsidiary and its ToS still governs public hosting.
- A matching **`robots.txt`** AI crawler blocklist split cleanly between training crawlers (`ClaudeBot`, `GPTBot`, `Google-Extended`, `meta-externalagent`, `Bytespider`, `CCBot`, …) and optional search/retrieval bots (`OAI-SearchBot`, `Claude-SearchBot`, `Perplexity-User`).
- A **Shields.io README badge** linking straight back to your exact checkbox configuration, plus a **1200×630 shareable PNG stamp card**.

### Try it live: **[ctannh.github.io/mit-minus](https://ctannh.github.io/mit-minus/)**

---

## Why MIT−?

| | Pure MIT | MITNC-1.0 | **MIT− (MIT-MINUS)** |
| :--- | :---: | :---: | :---: |
| OSI-Approved Open Source | Yes | No | Only when 0 boxes checked |
| Exclude Anthropic | No | Yes | Checkbox |
| Exclude OpenAI / Google / Meta / xAI / Oracle / Custom | No | No | Checkboxes + custom input |
| Choose Full Ban vs. AI-Training-Only Scope | — | Full ban only | Both |
| Matching `robots.txt` AI Crawler Blocklist | No | No | Generated automatically |
| GitHub Hosting ToS Carve-Out (for Microsoft) | — | — | Auto-enabled |
| Zero-dependency CLI + Shareable URLs | — | — | Yes |

---

## CLI Usage

No installation required (Node 18+):

```bash
# Exclude Anthropic and OpenAI, write LICENSE + robots.txt to current directory
npx github:CTanNH/mit-minus --ban anthropic,openai --holder "Your Name" --robots --write

# Use a built-in preset with AI-Training-Only scope (still allows human dev use)
npx github:CTanNH/mit-minus --preset closed-ai --scope ai-only --holder "Your Name" --write

# Exclude a custom company + custom crawler token
npx github:CTanNH/mit-minus --ban oracle --custom "Acme AI, Inc.|AcmeBot" --robots --write

# List all supported company IDs and presets
npx github:CTanNH/mit-minus --list
```

---

## Supported Built-in Entities

- **Frontier AI Labs:** Anthropic (`anthropic`), OpenAI (`openai`), Google / DeepMind (`google`), Meta (`meta`), xAI / SpaceXSI (`xai`), Mistral AI (`mistral`), DeepSeek (`deepseek`), Perplexity (`perplexity`), Cohere (`cohere`)
- **Big Tech & Cloud:** Microsoft (`microsoft`), Amazon / AWS (`amazon`), Apple (`apple`), ByteDance (`bytedance`), NVIDIA (`nvidia`)
- **Classics & Scrapers:** Oracle (`oracle`), Palantir (`palantir`), Common Crawl (`commoncrawl`)
- **Plus:** Unlimited custom entities & crawler user-agents via the UI or `--custom`.

Notice an outdated corporate restructuring or a new AI scraper bot? [Open an issue](https://github.com/CTanNH/mit-minus/issues/new?template=add-entity.yml) or send a PR editing [`src/companies.js`](./src/companies.js)!

---

## Honest Fine Print

1. **Not OSI Open Source:** Any license that excludes specific companies or fields of endeavor violates Sections 5 and 6 of the [Open Source Definition](https://opensource.org/osd). GitHub displays generated MIT− files as a custom *"Other"* license, and strict OSI-only package registries or enterprise compliance gates may reject them. (If you uncheck every box, MIT− outputs the standard OSI MIT License.)
2. **Not Legal Advice (IANAL):** MIT− is a community protest and conditional-licensing generator, not attorney-drafted legal counsel. Copyright enforceability against AI training and fair-use boundaries remain actively litigated across jurisdictions.
3. **Voluntary `robots.txt`:** Polite crawlers honor `robots.txt`; aggressive scrapers may ignore it. For hard enforcement on web properties, pair `robots.txt` with CDN/WAF IP validation.
4. **This Tool Is Pure MIT:** Ironically and deliberately, the `mit-minus` codebase itself is licensed under the standard OSI [MIT License](./LICENSE). Fork it, self-host it, and remix it freely.

---

## Local Development & Tests

Zero dependencies. Zero build step.

```bash
# Run unit tests
npm test

# Serve the web UI locally
npx serve .
```
