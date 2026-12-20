<p align="center">
  <a href="https://ctannh.github.io/mit-minus/">
    <img src="./assets/og-card.svg" alt="MIT minus CGMO — The MIT License, minus the companies you check off." width="820" />
  </a>
</p>

<p align="center">
  <a href="https://ctannh.github.io/mit-minus/"><strong>Interactive Web Generator ↗</strong></a>
  &nbsp;•&nbsp;
  <a href="#naming--subtraction">Naming (CGMO / GAFAM / MAG7)</a>
  &nbsp;•&nbsp;
  <a href="#live-ban-statistics--auto-promotion">Live Stats &amp; Auto-Promotion</a>
  &nbsp;•&nbsp;
  <a href="#cli-usage">CLI</a>
</p>

<p align="center">
  <a href="https://ctannh.github.io/mit-minus/?ban=anthropic,google,microsoft,openai"><img src="https://img.shields.io/badge/MIT%20minus-CGMO-CE2424?style=flat-square&labelColor=141311" alt="License: MIT minus CGMO" /></a>
  <a href="https://ctannh.github.io/mit-minus/?ban=google,apple,meta,amazon,microsoft"><img src="https://img.shields.io/badge/MIT%20minus-GAFAM-CE2424?style=flat-square&labelColor=141311" alt="License: MIT minus GAFAM" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/Tool%20License-Pure%20MIT-141311?style=flat-square" alt="Tool License: MIT" /></a>
  <img src="https://img.shields.io/badge/Dependencies-0-1f6b43?style=flat-square" alt="Zero Dependencies" />
</p>

---

# MIT \ (`mit-minus`)

**The MIT License, minus the companies you check off.**

Inspired by [`the-shop/mitnc`](https://github.com/the-shop/mitnc), **MIT−** gives every major tech & AI company a single-letter periodic-table tile—so checking **C**laude, **G**oogle, **M**icrosoft, and **O**penAI mints **`MIT \ CGMO`** (`LicenseRef-MIT-NO-CGMO`), while checking the Big Five mints **`MIT \ GAFAM`**.

### Try it live: **[ctannh.github.io/mit-minus](https://ctannh.github.io/mit-minus/)**

---

## Naming & Subtraction

Why not a bare hyphen like `MIT-CGMO`? Because in license names (`Apache-2.0`, `MIT-0`), a plain hyphen reads like a variant or endorsement—people can misread `MIT-CGMO` as *"MIT for CGMO."* Instead, MIT− makes subtraction unmistakable at every layer without redundant prefixes:

| Selected Companies | Set Notation | Plain-Text SPDX ID | README Badge |
| :--- | :--- | :--- | :--- |
| Claude / Anthropic | `MIT \ C` | `LicenseRef-MIT-NO-C` | `MIT minus \| C` |
| Claude, Google, Microsoft, OpenAI | `MIT \ CGMO` | `LicenseRef-MIT-NO-CGMO` | `MIT minus \| CGMO` |
| Claude, Google, Microsoft, OpenAI *(AI training only)* | `MIT \ CGMO` | `LicenseRef-MIT-NOAI-CGMO` | `MIT no-AI \| CGMO` |
| Google, Apple, Meta (Facebook), Amazon, Microsoft | `MIT \ GAFAM` | `LicenseRef-MIT-NO-GAFAM` | `MIT minus \| GAFAM` |
| Apple, Amazon, Google, Meta, Microsoft, NVIDIA, xAI | `MIT \ MAG7` | `LicenseRef-MIT-NO-MAG7` | `MIT minus \| MAG7` |
| Everything unchecked | `MIT \ ∅` | `MIT` | `License \| MIT` |

### Periodic-Table Letter Codes

| Code | Entity | Code | Entity | Code | Entity |
| :---: | :--- | :---: | :--- | :---: | :--- |
| **`C`** | Claude / Anthropic (`anthropic`) | **`A`** | Apple (`apple`) | **`D`** | DeepSeek (`deepseek`) |
| **`G`** | Google / DeepMind (`google`) | **`Z`** | Amazon / AWS (`amazon`) | **`B`** | ByteDance (`bytedance`) |
| **`M`** | Microsoft (`microsoft`) | **`N`** | NVIDIA (`nvidia`) | **`P`** | Perplexity (`perplexity`) |
| **`O`** | OpenAI (`openai`) | **`I`** | Mistral AI (`mistral`) | **`H`** | Cohere (`cohere`) |
| **`F`** | Meta / Facebook (`meta`) | **`R`** | Oracle (`oracle`) | **`L`** | Palantir (`palantir`) |
| **`X`** | xAI / SpaceXSI (`xai`) | **`W`** | Common Crawl (`commoncrawl`) | **`+`** | Unlimited custom + auto-promoted |

---

## Live Ban Statistics & Auto-Promotion

This repository ships an automated choice-checking, statistics, and entity-promotion program ([`scripts/aggregate-stats.mjs`](./scripts/aggregate-stats.mjs)) powered by GitHub Actions ([`.github/workflows/update-stats.yml`](./.github/workflows/update-stats.yml)):

1. **Records real community choices (Sybil-resistant):** Clicking **Record My Choice to Stats** opens a 1-click pre-filled GitHub Issue (`ban-choice`). The workflow deduplicates votes per GitHub account (1 vote per user; latest submission updates your vote), recalculates [`data/stats.json`](./data/stats.json), and closes the issue automatically.
2. **Scans live GitHub repo adoption:** Every 6 hours, the program also scans public GitHub `LICENSE` files carrying `LicenseRef-MIT-NO-*` so real-world repository usage feeds directly into the ban-rate tags shown on every card (e.g., `#1 · 84% ban`).
3. **Auto-promotes popular custom companies:** Whenever users subtract a custom company (folding suffix/case variations like `"Adobe Inc."` and `"adobe"` together), it appears in the **Rising Custom Bans** queue. Once **3 unique GitHub users** ban the same custom entity, `scripts/aggregate-stats.mjs` automatically assigns it a clean code and promotes it into [`data/community-entities.json`](./data/community-entities.json)—turning it into a permanent checkbox across the web UI and CLI automatically!
4. **Optional zero-click Cloudflare Worker:** Want silent anonymous telemetry without GitHub sign-in? Deploy [`worker/telemetry-worker.js`](./worker/telemetry-worker.js) on Cloudflare Workers + KV (free tier).

---

## CLI Usage

No installation required (Node 18+):

```bash
# Mint MIT \ CGMO (Claude, Google, Microsoft, OpenAI) + matching robots.txt
npx github:CTanNH/mit-minus --preset cgmo --holder "Your Name" --robots --write

# Mint MIT \ GAFAM (the Big Five) with AI-Training-Only scope (LicenseRef-MIT-NOAI-GAFAM)
npx github:CTanNH/mit-minus --preset gafam --scope ai-only --holder "Your Name" --write

# Subtract a custom entity + bot token
npx github:CTanNH/mit-minus --ban anthropic,openai --custom "Acme AI, Inc.|AcmeBot" --robots --write

# List all letter codes, famous blocs, and community-promoted entities
npx github:CTanNH/mit-minus --list
```

---

## Honest Fine Print

1. **Not OSI Open Source:** Excluding named companies violates Sections 5 & 6 of the [Open Source Definition](https://opensource.org/osd). Uncheck everything (`∅`) to emit the standard OSI MIT License.
2. **Not Legal Advice (IANAL):** Community protest & EU Directive 2019/790 Art. 4(3) TDM opt-out generator, not attorney-drafted counsel.
3. **GitHub / Microsoft Carve-Out:** Checking Microsoft automatically enables a Platform Hosting Carve-Out so hosting a public repo on GitHub does not contradict GitHub's Terms of Service.
4. **Tool Licensed Pure MIT:** The generator, CLI, and stats engine themselves are licensed under the standard OSI [MIT License](./LICENSE).

---

## Local Development & Tests

```bash
npm test
node scripts/aggregate-stats.mjs --help
```
