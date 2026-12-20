# MIT \ minus — `MITNC` for Any Company

[![Interactive Builder](https://img.shields.io/badge/Builder-ctannh.github.io%2Fmit--minus-ff334b?style=flat-square&labelColor=09090b)](https://ctannh.github.io/mit-minus/)
[![Example: MIT minus CGMO](https://img.shields.io/badge/MIT%20minus-CGMO-ff334b?style=flat-square&labelColor=09090b)](https://ctannh.github.io/mit-minus/?ban=anthropic,google,microsoft,openai)
[![License: MIT](https://img.shields.io/badge/Tool%20License-Pure%20MIT-16a34a?style=flat-square&labelColor=09090b)](./LICENSE)

**Permissive MIT-style terms for everyone — except the companies you pick.**

[`MITNC-1.0`](https://github.com/the-shop/mitnc) excluded **Anthropic, PBC**. **`mit-minus`** generalizes `MITNC-1.0` to **any combination of companies** (`C` Claude/Anthropic, `O` OpenAI, `G` Google, `M` Microsoft, `F` Meta, `X` xAI, `A` Apple, `Z` Amazon, `Q` Qwen/Alibaba, `D` DeepSeek, `I` Mistral, `R` Oracle, `L` Palantir, `W` Common Crawl, or any custom entity) — keeping all of MITNC's legal protections while fixing its single-lab limitation, adding an AI-training-only mode, generating exact `robots.txt` and package metadata, and tracking live community ban rankings.

**[Open the Interactive License Builder → ctannh.github.io/mit-minus](https://ctannh.github.io/mit-minus/)**

---

## Why This Exists (Beyond Single-Target `MITNC-1.0`)

On December 18, 2026, [`the-shop/mitnc`](https://github.com/the-shop/mitnc) introduced `MITNC-1.0` after Anthropic tightened public AI research safeguards while keeping internal models uncapped.

In practice, public builders rarely want to block only one frontier lab while handing free training data to every other closed-weight lab, hyperscaler, or scraper. `mit-minus` preserves the complete legal structure of `MITNC-1.0` — flow-down, EU DSM Directive Art. 4(3) TDM opt-out, **No Pass-Through / Independent Users** (so independent devs can still use their own tools), and **30-day cure & severability** — and upgrades it with:

- **Composable, non-redundant naming:** Single-letter tiles combine into short set-difference names (`MIT \ C` for MITNC, `MIT \ CGMO` for Claude + Google + Microsoft + OpenAI, `MIT \ GAFAM` for the Big Five, `MIT \ MAG7` for the Magnificent 7) with unambiguous plain-text SPDX IDs (`LicenseRef-MIT-NO-CGMO`, never a confusing bare hyphen).
- **Two exclusion scopes + optional Strict AI-Tool Ban:** Choose **Full Entity Ban** (`LicenseRef-MIT-NO-*`), **AI Training & Scraping Only** (`LicenseRef-MIT-NOAI-*`, allowing human engineers to compile and use your library), or toggle **Block AI tools** (`--strict-tools`) to also bar third-party processing through excluded models/agents like Claude Code or Codex.
- **Closes real legal gaps raised against `MITNC-1.0`:** Adds project-specific sponsored/indirect evaluation coverage (closing funded third-party eval loopholes), a commercial-licensing market anchor (`17 U.S.C. § 107(4)`), multi-jurisdiction TDM opt-out (EU DSM Art. 4(3), Japan Art. 30-4 proviso, Singapore Copyright Act ss. 243–244), worldwide patent + EU/UK database rights reservation, CMI/RMI protection (`17 U.S.C. § 1202`, WIPO WCT Art. 12), prior-MIT notice non-waiver, and automatic GitHub Hosting Carve-Out when Microsoft is excluded.
- **Complete drop-in defense kit:** Generates `LICENSE` (72-column RFC-indented), split `robots.txt` (training vs. search crawlers), `/.well-known/tdmrep.json`, `X-Robots-Tag: noai, noimageai`, `AGENTS.md` / `CLAUDE.md` agent-guard notice, and exact `package.json` / `Cargo.toml` / `pyproject.toml` snippets.
- **Live community ban stats & auto-promotion:** [`scripts/aggregate-stats.mjs`](./scripts/aggregate-stats.mjs) tallies deduplicated choices (1 vote per GitHub user) plus public GitHub `LICENSE` adoption every 6 hours, displays live ban-rate `%` tags, and automatically promotes any custom company banned by **3+ unique users** into [`data/community-entities.json`](./data/community-entities.json).

---

## How to Apply to Your Repo

### 1. Generate `LICENSE` (and optional `robots.txt`)

Use the [web builder](https://ctannh.github.io/mit-minus/) or run the zero-dependency CLI directly (Node 18+):

```bash
# MITNC-compatible (Claude / Anthropic only -> LicenseRef-MIT-NO-C)
npx github:CTanNH/mit-minus --preset mitnc --holder "YOUR NAME" --write

# Big 4 AI (Claude, Google, Microsoft, OpenAI -> LicenseRef-MIT-NO-CGMO) + robots.txt
npx github:CTanNH/mit-minus --preset cgmo --holder "YOUR NAME" --robots --write

# Big Five (GAFAM) with AI-Training-Only scope (LicenseRef-MIT-NOAI-GAFAM)
npx github:CTanNH/mit-minus --preset gafam --scope ai-only --holder "YOUR NAME" --write

# Add any custom company and crawler token
npx github:CTanNH/mit-minus --ban anthropic,openai --custom "Acme AI, Inc.|AcmeBot" --robots --write
```

### 2. Update Package Metadata

Use the generated custom SPDX identifier (e.g. `LicenseRef-MIT-NO-CGMO` — never put bare `MIT-NO-CGMO` in strict SPDX fields):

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
  license = "LicenseRef-MIT-NO-CGMO"
  license-files = ["LICENSE"]
  ```

### 3. Add a README Badge (Optional)

```markdown
[![License: MIT minus CGMO](https://img.shields.io/badge/MIT%20minus-CGMO-ff334b?style=flat-square&labelColor=09090b)](https://ctannh.github.io/mit-minus/?ban=anthropic,google,microsoft,openai)
```

---

## Live Ban Statistics & Auto-Promotion

Click **Record ban** in the web builder to open a pre-filled `ban-choice` issue. [`.github/workflows/update-stats.yml`](./.github/workflows/update-stats.yml) automatically:

1. Deduplicates votes by GitHub account (latest choice replaces previous vote).
2. Scans public GitHub repositories adopting `LicenseRef-MIT-NO-*` every 6 hours.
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
