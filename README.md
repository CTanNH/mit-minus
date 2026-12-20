# MIT minus — `MITNC` for Any Company

[![Interactive Builder](https://img.shields.io/badge/Builder-ctannh.github.io%2Fmit--minus-d92d20?style=flat-square&labelColor=101828)](https://ctannh.github.io/mit-minus/)
[![Example: MIT minus AnGMsOa](https://img.shields.io/badge/MIT%20minus-AnGMsOa-d92d20?style=flat-square&labelColor=101828)](https://ctannh.github.io/mit-minus/?ban=anthropic,google,microsoft,openai)
[![License: MIT](https://img.shields.io/badge/Tool%20License-Pure%20MIT-067647?style=flat-square&labelColor=101828)](./LICENSE)

**Permissive license terms (`MIT`, `Apache-2.0`, or `BSD-3`) for everyone — except the companies you pick.**

[`MITNC-1.0`](https://github.com/the-shop/mitnc) excluded **Anthropic, PBC** from MIT. **`mit-minus`** generalizes `MITNC-1.0` across **any base license** (`MIT`, `Apache-2.0`, `BSD-3`) and **any combination of companies**, using compact **1–2 character periodic-table element symbols** (`An` Anthropic, `Oa` OpenAI, `G` Google, `Ms` Microsoft, `Me` Meta, `Ap` Apple, `Am` Amazon, `Al` Alibaba/Qwen, `N` NVIDIA, `D` DeepSeek, `B` ByteDance, `X` xAI, `Mi` Mistral, `Px` Perplexity, `Co` Cohere, `Or` Oracle, `Pl` Palantir, `Cc` Common Crawl) — starting neutral (pure OSI license) until you choose whom to exclude.

**[Open the Interactive License Builder → ctannh.github.io/mit-minus](https://ctannh.github.io/mit-minus/)**

---

## Why This Exists (Beyond Single-Target `MITNC-1.0`)

On December 18, 2026, [`the-shop/mitnc`](https://github.com/the-shop/mitnc) introduced `MITNC-1.0` after Anthropic tightened public AI research safeguards while keeping internal models uncapped.

In practice, public builders rarely want to block only one frontier lab while handing free training data to every other closed-weight lab, hyperscaler, or scraper. `mit-minus` preserves the complete legal structure of `MITNC-1.0` — flow-down, EU DSM Directive Art. 4(3) TDM opt-out, **No Pass-Through / Independent Users** (so independent devs can still use their own tools), and **30-day cure & severability** — and upgrades it with:

- **Multi-base & Concise/Hardened drafts:** Pick **MIT**, **Apache-2.0** (patent grant for non-excluded users), or **BSD-3** as your base, and switch between **Concise** (tight 1-page license matching `MITNC-1.0` readability) and **Hardened** (global TDM across EU DSM Art. 4(3), Japan Art. 30-4 proviso, Singapore Copyright Act ss. 243–244, US `17 U.S.C. § 107(4)` commercial licensing market anchor, EU/UK database rights, worldwide patent reservation, and `17 U.S.C. § 1202` CMI/RMI protection).
- **Periodic-table 1–2 char element notation:** Unique-initial companies use a single letter (`G`, `N`, `D`, `B`, `X`), while shared initials add a lowercase disambiguator (`An` Anthropic, `Am` Amazon, `Ap` Apple, `Al` Alibaba, `Oa` OpenAI, `Or` Oracle, `Ms` Microsoft, `Me` Meta, `Mi` Mistral, `Px` Perplexity, `Pl` Palantir, `Co` Cohere, `Cc` Common Crawl). Because symbols are prefix-free and CamelCase, they concatenate cleanly with zero hyphens and zero collisions across repos — e.g. `MIT minus An` (`LicenseRef-MIT-minus-An`), `MIT minus AnGMsOa` (`LicenseRef-MIT-minus-AnGMsOa`), `MIT minus AlAmAnAp`, `Apache-2.0 minus GAFAM`, or `BSD-3 minus MAG7`.
- **Two exclusion scopes + optional Strict AI-Tool Ban:** Choose **Full Entity Ban** (`LicenseRef-*-minus-*`), **AI Training & Scraping Only** (`LicenseRef-*-noAI-*`), or toggle **Block AI tools** (`--strict-tools`) to also bar third-party processing through excluded models/agents like Claude Code or Codex.
- **Closes `MITNC-1.0` loopholes cleanly:** Adds project-specific sponsored/indirect evaluation coverage (closing funded third-party eval loopholes), No Pass-Through / Independent Users, 30-day cure & severability, and automatic GitHub Hosting Carve-Out when Microsoft is excluded.
- **Honest engineering bundle:** Generates `LICENSE` (72-column RFC-indented), exact `package.json` / `Cargo.toml` / `pyproject.toml` snippets, optional `AGENTS.md` / `CLAUDE.md` agent guard, `/.well-known/tdmrep.json`, and an optional self-hosted-site `robots.txt` using **only officially documented crawler tokens** (no guessed bot names).
- **Live community ban stats & auto-promotion:** [`scripts/aggregate-stats.mjs`](./scripts/aggregate-stats.mjs) tallies deduplicated choices (1 vote per GitHub user) plus public GitHub `LICENSE` adoption every 6 hours, displays live ban-rate `%` tags, and automatically promotes any custom company banned by **3+ unique users** into [`data/community-entities.json`](./data/community-entities.json).

---

## How to Apply to Your Repo

### 1. Generate `LICENSE` (and optional `robots.txt`)

Use the [web builder](https://ctannh.github.io/mit-minus/) or run the zero-dependency CLI directly (Node 18+):

```bash
# MITNC-compatible (Anthropic only -> LicenseRef-MIT-minus-An)
npx github:CTanNH/mit-minus --preset mitnc --holder "YOUR NAME" --write

# Big 4 AI (Anthropic, Google, Microsoft, OpenAI -> LicenseRef-MIT-minus-AnGMsOa)
npx github:CTanNH/mit-minus --preset agmo --holder "YOUR NAME" --write

# Big Five (GAFAM) on Apache-2.0 with AI-Training-Only scope (LicenseRef-Apache-2.0-noAI-GAFAM)
npx github:CTanNH/mit-minus --base apache-2.0 --preset gafam --scope ai-only --holder "YOUR NAME" --write

# Multiple A-companies stay compact and unambiguous (Alibaba + Amazon + Anthropic + Apple -> AlAmAnAp)
npx github:CTanNH/mit-minus --ban anthropic,apple,amazon,alibaba --holder "YOUR NAME" --write
```

### 2. Update Package Metadata

Use the generated custom SPDX identifier (e.g. `LicenseRef-MIT-minus-AnGMsOa` — never put bare `MIT-minus-AnGMsOa` in strict SPDX fields):

- **`package.json` (npm / Node / TypeScript):**
  ```json
  "license": "SEE LICENSE IN LICENSE"
  ```
- **`Cargo.toml` (Rust):**
  ```toml
  license-file = "LICENSE"
  ```
  *(Remove any `license = "..."` key — Cargo treats `license` and `license-file` as mutually exclusive.)*
- **`pyproject.toml` (Python, PEP 639):**
  ```toml
  license = "LicenseRef-MIT-minus-AnGMsOa"
  license-files = ["LICENSE"]
  ```

### 3. Add a README Badge (Optional)

```markdown
[![License: MIT minus AnGMsOa](https://img.shields.io/badge/MIT%20minus-AnGMsOa-d92d20?style=flat-square&labelColor=101828)](https://ctannh.github.io/mit-minus/?ban=anthropic,google,microsoft,openai)
```

---

## Live Ban Statistics & Auto-Promotion

Click **Record choice** in the web builder to open a pre-filled `ban-choice` issue. [`.github/workflows/update-stats.yml`](./.github/workflows/update-stats.yml) automatically:

1. Deduplicates votes by GitHub account (latest choice replaces previous vote).
2. Scans public GitHub repositories adopting `LicenseRef-MIT-minus-*` / `LicenseRef-*-minus-*` every 6 hours.
3. Updates [`data/stats.json`](./data/stats.json) and closes the issue cleanly.
4. Clusters spelling/suffix variants of custom companies (`"Adobe Inc."` = `"adobe"`) and auto-promotes any custom entity reaching **3 unique voters** into [`data/community-entities.json`](./data/community-entities.json).

Want zero-click anonymous stats without GitHub login? An optional free-tier Cloudflare Worker is included in [`worker/telemetry-worker.js`](./worker/telemetry-worker.js).

---

## Important Notes

- **Source-available, not OSI Open Source or FSF Free Software:** Excluding named entities violates [Open Source Definition §5](https://opensource.org/osd). GitHub displays generated licenses as `Other`. Clear all selections (`∅`) if you want pure OSI MIT.
- **License compatibility (GPLv3):** Because Section 1's flow-down imposes an additional restriction, generated exclusion licenses are **not compatible with GPLv3** (GPLv3 §7 forbids additional restrictions).
- **Third-party & upstream code:** Only apply generated licenses to work where you hold copyright or have permission to relicense. Relicensing governs prospectively and never waives prior MIT notice violations; never strip upstream MIT, Apache-2.0, BSD, or GPL notices from dependencies or forks.
- **Not legal advice:** Provided as-is without legal representation. Consult qualified counsel for formal legal advice in your jurisdiction.

## License

This generator, CLI, and stats engine are themselves licensed under the standard OSI [**MIT License**](./LICENSE).
