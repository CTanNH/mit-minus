# MIT minus — `MITNC-1.0` for Any Company (Periodic Table License Builder)

[![Interactive Builder](https://img.shields.io/badge/Builder-ctannh.github.io%2Fmit--minus-d9291c?style=flat-square&labelColor=141413)](https://ctannh.github.io/mit-minus/)
[![Example: MIT minus AGMO](https://img.shields.io/badge/MIT%20minus-AGMO-d9291c?style=flat-square&labelColor=141413)](https://ctannh.github.io/mit-minus/?ban=anthropic,google,microsoft,openai)
[![Mixed Rules Demo](https://img.shields.io/badge/Per--Company-Granular%20Rules-3730a3?style=flat-square&labelColor=141413)](https://ctannh.github.io/mit-minus/?ban=anthropic,google,microsoft,openai&rules=google:ai,microsoft:nc,openai:c:No%20Codex%20ingestion)
[![License: MIT](https://img.shields.io/badge/Tool%20License-Pure%20MIT-147a42?style=flat-square&labelColor=141413)](./LICENSE)

**`MITNC-1.0` generalized for any company and 8 open-source base licenses (`MIT`, `Apache-2.0`, `BSD-3`, `BSD-2`, `ISC`, `Unlicense`, `MPL-2.0`, `CC-BY-4.0`) — with per-company permissions and one-click repository deployment.**

[`MITNC-1.0`](https://github.com/the-shop/mitnc) excluded **Anthropic, PBC** from MIT. **`mit-minus`** organizes **40 major AI labs, hyperscalers, chipmakers, data scrapers, and media platforms** into a true 2D **Periodic Table of License Exclusions**:

- **Columns (`I`–`X`)** group entities strictly by business category (`AI·US`, `AI·OPEN`, `CN·MEGA`, `CN·CLOUD`, `AI·DATA`, `B2B·SaaS`, `IP·GOV`, `SILICON`, `CLOUD`, `CONSUMER`) plus a 10-element bottom series (`31–40`) for Dev Tools, Emerging AI & Media.
- **Rows (`P1`–`P4`)** order companies top-to-bottom by valuation/scale (displayed as atomic-mass figures like `3.5T`, `300B`, `62B`).
- **Symbols follow real chemistry (`C` vs `Ca`) + front-multiplier formulas for 9+ exclusions:** For 1–8 selections, flagship targets own single letters (`O` OpenAI, `A` Anthropic, `G` Google, `M` Microsoft → **`MIT minus AGMO`** / `LicenseRef-MIT-minus-A-G-M-O`) while same-initial peers take 2-letter symbols (`Ap` Apple, `Am` Amazon, `Al` Alibaba, `Or` Oracle, `Me` Meta, `Mi` Mistral) with zero case-insensitive collisions. Once you select 9+ entities, the notation automatically folds into a compact front-multiplier chemical formula without subscripts (e.g. all 40 companies → **`MIT minus 6A2B3C2DG2H2I5M3N2O2PR4S2TWXZ`** with a 4-hex SPDX collision-guard hash), and no misleading `ALL` alias is ever emitted.

**[Open the Interactive Periodic Table Builder → ctannh.github.io/mit-minus](https://ctannh.github.io/mit-minus/)**

---

## Key Capabilities

- **8 Open-Source Base Licenses:** Switch cleanly between **MIT**, **Apache-2.0** (patent grant for non-excluded licensees), **BSD-3**, **BSD-2**, **ISC**, **Unlicense**, **MPL-2.0** (file-level weak copyleft), and **CC-BY-4.0** (art, prose, papers, datasets). Starts neutral (pure OSI license) until you click an element.
- **Per-Company Granular Permissions & Custom Clauses:** Click the permission badge (`− ▾`) on any excluded element, click a top formula chip, or right-click any tile to assign independent rules per company — **Ban All (`−`)**, **No AI Training (`AI✕`)**, **Non-Commercial (`$✕`)**, or **Custom (`§`)** with your own editable legal condition. Every per-company rule is reflected in the `LICENSE` header, Section 2's Entity-Specific Permission Schedule, and shareable `?rules=` URLs.
- **One-Click Deploy (`⚡ Deploy`):**
  1. **Direct GitHub Commit:** Enter `owner/repo` and branch to open GitHub's web editor with `LICENSE` pre-filled and ready to commit.
  2. **Zero-Dependency `.zip` Repo Kit:** Client-side instant archive containing `LICENSE`, `AGENTS.md`, `.well-known/tdmrep.json`, `robots.txt`, and `SETUP.md`.
  3. **1-Line CLI (`Node 18+`):** Run `npx github:CTanNH/mit-minus ... --write` directly in your project directory.
- **Live Compliance Simulator (`Test It`):** Instantly test 6 real-world scenarios (independent devs, AI pipelines, non-AI engineers, Claude Code / Copilot coding agents, funded third-party evals, and GitHub hosting) against your active switches (`All` vs `AI only`, `Strict AI tools`, `GitHub carve-out`).
- **Searchable Catalog (`/` shortcut):** Filter all 40 companies by name, symbol, product, legal entity, or crawler bot token (`GPTBot`, `ClaudeBot`, `Bytespider`, etc.), or add any custom company on the fly.
- **Concise & Hardened Legal Engine:** Preserves `MITNC-1.0` readability in **Concise** mode, or upgrades to **Hardened** mode with global TDM opt-outs (EU DSM Directive Art. 4(3), Japan Copyright Act Art. 30-4 proviso, Singapore Copyright Act ss. 243–244, US `17 U.S.C. § 107(4)` commercial market anchor, EU/UK database rights, worldwide patent reservation, and `17 U.S.C. § 1202` CMI protection). Always closes sponsored third-party evaluation loopholes, preserves **No Pass-Through / Independent Users**, includes a 30-day cure period, and auto-enables a GitHub Hosting Carve-Out when Microsoft is excluded.
- **Live Community Ban Stats & Auto-Promotion:** [`scripts/aggregate-stats.mjs`](./scripts/aggregate-stats.mjs) tallies deduplicated choices (1 vote per GitHub account) plus public GitHub `LICENSE` adoption every 6 hours, and automatically promotes any custom entity reaching **3+ unique users** into [`data/community-entities.json`](./data/community-entities.json).

---

## How to Apply to Your Repo

### 1. Generate `LICENSE` via Web Deploy or CLI

Use **⚡ Deploy** in the [web builder](https://ctannh.github.io/mit-minus/) (GitHub direct commit or `.zip` kit), or run the zero-dependency CLI directly (Node 18+):

```bash
# MITNC-compatible (Anthropic only -> LicenseRef-MIT-minus-A)
npx github:CTanNH/mit-minus --preset mitnc --holder "YOUR NAME" --write

# Big 4 AI (Anthropic, Google, Microsoft, OpenAI -> LicenseRef-MIT-minus-A-G-M-O)
npx github:CTanNH/mit-minus --preset agmo --holder "YOUR NAME" --write

# Big Five (GAFAM) on Apache-2.0 with AI-Training-Only scope (LicenseRef-Apache-2.0-minus-GAFAM-train)
npx github:CTanNH/mit-minus --base apache-2.0 --preset gafam --scope ai-only --holder "YOUR NAME" --write

# Per-company granular rules (Ban Anthropic, No AI for Google, Non-Commercial for Microsoft, custom clause for OpenAI)
npx github:CTanNH/mit-minus --preset agmo --rule google:ai --rule microsoft:nc --rule "openai:custom:No Codex ingestion" --write

# Multiple A-companies stay compact and unambiguous (Anthropic + Alibaba + Amazon + Apple -> AAlAmAp)
npx github:CTanNH/mit-minus --ban anthropic,apple,amazon,alibaba --holder "YOUR NAME" --write
```

### 2. Update Package Metadata

Use the generated custom SPDX identifier (e.g. `LicenseRef-MIT-minus-A-G-M-O` — never put bare `MIT-minus-AGMO` in strict SPDX fields):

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
  license = "LicenseRef-MIT-minus-A-G-M-O"
  license-files = ["LICENSE"]
  ```

### 3. Add a README Badge (Optional)

```markdown
[![License: MIT minus AGMO](https://img.shields.io/badge/MIT%20minus-AGMO-d9291c?style=flat-square&labelColor=141413)](https://ctannh.github.io/mit-minus/?ban=anthropic,google,microsoft,openai)
```

---

## Important Notes

- **Source-available, not OSI Open Source or FSF Free Software:** Excluding named entities violates [Open Source Definition §5](https://opensource.org/osd). GitHub displays generated licenses as `Other`. Click **Clear** if you want a pure OSI license.
- **License compatibility (GPLv3):** Because Section 1's flow-down imposes an additional restriction, generated exclusion licenses are **not compatible with GPLv3** (GPLv3 §7 forbids additional restrictions).
- **Third-party & upstream code:** Only apply generated licenses to work where you hold copyright or have permission to relicense. Relicensing governs prospectively and never strips upstream notices from dependencies or forks.
- **Not legal advice:** Provided as-is without legal representation. Consult qualified counsel for formal legal advice in your jurisdiction.

## License

This generator, CLI, ZIP builder, and stats engine are themselves licensed under the standard OSI [**MIT License**](./LICENSE).
