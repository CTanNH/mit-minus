# MIT minus — `MITNC-1.0` for Any Company (Periodic Table License Builder)

[![Interactive Builder](https://img.shields.io/badge/Builder-ctannh.github.io%2Fmit--minus-d9291c?style=flat-square&labelColor=141413)](https://ctannh.github.io/mit-minus/)
[![Example: MIT minus AGMO](https://img.shields.io/badge/MIT%20minus-AGMO-d9291c?style=flat-square&labelColor=141413)](https://ctannh.github.io/mit-minus/?ban=anthropic,google,microsoft,openai)
[![Mixed Rules Demo](https://img.shields.io/badge/Per--Company-Granular%20Rules-3730a3?style=flat-square&labelColor=141413)](https://ctannh.github.io/mit-minus/?ban=anthropic,google,microsoft,openai&rules=google:ai,microsoft:nc,openai:c:No%20Codex%20ingestion)
[![License: MIT](https://img.shields.io/badge/Tool%20License-Pure%20MIT-147a42?style=flat-square&labelColor=141413)](./LICENSE)

**English** · [简体中文](./README.zh-CN.md) · [Français](./README.fr.md)

[![MIT minus — Periodic Table of Excluded Companies](./assets/og-card.png)](https://ctannh.github.io/mit-minus/)

**`MITNC-1.0` generalized for any company and 9 base licenses (`MIT`, `Apache-2.0` → `Permissive-P`, `BSD-3`, `BSD-2`, `ISC`, `Unlicense`, `MPL-2.0`, `Net-Copyleft` → `Affero-Derived`, `CC-BY-4.0`) — with collapsible per-company permission checklists and one-click repository deployment.**

[`MITNC-1.0`](https://github.com/the-shop/mitnc) excluded **Anthropic, PBC** from MIT. **`mit-minus`** organizes **40 major AI labs, hyperscalers, chipmakers, data scrapers, and media platforms** into a true 2D **Periodic Table of License Exclusions**:

- **Columns (`I`–`X`)** group entities strictly by business category (`AI·US`, `AI·OPEN`, `CN·MEGA`, `CN·CLOUD`, `AI·DATA`, `B2B·SaaS`, `IP·GOV`, `SILICON`, `CLOUD`, `CONSUMER`) plus a 10-element bottom series (`31–40`) for Dev Tools, Emerging AI & Media.
- **Rows (`P1`–`P4`)** order companies top-to-bottom by valuation/scale (displayed as atomic-mass figures like `3.5T`, `300B`, `62B`).
- **Symbols follow real chemistry (`C` vs `Ca`) + automatic front-multiplier formulas (`3AO`, `2A`):** Single-company initials keep their exact collision-free 1–2 char Periodic Table symbol (`O` OpenAI, `A` Anthropic, `Ap` Apple, `Am` Amazon, `G` Google, `M` Microsoft → **`MIT minus AGMO`** / `LicenseRef-MIT-minus-A-G-M-O`). Whenever 2 or more selected companies share the same initial, they immediately fold into front-multiplier chemical notation without subscripts (e.g. Anthropic + Alibaba + Apple + OpenAI → **`MIT minus 3AO`**, all 40 companies → **`MIT minus 6A2B3C2DG2H2I5M3N2O2PRd4S2TWnXZ`**) paired with a deterministic 4-hex SPDX collision-guard hash, and no misleading `ALL` alias is ever emitted.

**[Open the Interactive Periodic Table Builder → ctannh.github.io/mit-minus](https://ctannh.github.io/mit-minus/)**

---

## Key Capabilities

- **Blanket No-AI Training (`No AI (Any)` / `--no-ai`):** Prohibit AI/ML model training, candidate/staging corpora, scraping, and distillation by **any party worldwide** — regardless of company, funding, or open-weight status (`MIT minus AI` / `LicenseRef-MIT-minus-AI`) — while explicitly protecting normal human software engineering, compiling, code search, and commercial non-AI apps. Can be used standalone or stacked with named company exclusions (`MIT minus AI + AGMO`).
- **9 Base Licenses (Trademark-Clean & Independent Copyleft):** Switch cleanly between **MIT**, **Apache-2.0** (pure OSI when 0 excluded; cleanly renamed to **`Permissive-P`** per ASF trademark guidance with full patent grant, retaliation & `NOTICE` preservation when excluding entities), **BSD-3**, **BSD-2**, **ISC**, **Unlicense**, **MPL-2.0** (file-level weak copyleft), **Net-Copyleft** (independent non-FSF **`Affero-Derived`** SaaS/network copyleft closing the AGPLv3 §7 strip-out loophole), and **CC-BY-4.0** (art, prose, papers, datasets, weights). Starts neutral (pure OSI license) until you click an element.
- **Collapsible Per-Company Permission Checklists:** Click the badge (`− ▾`) on any excluded tile, click a top formula chip, or right-click any tile to open quick presets (`Ban All`, `No AI`, `Non-Comm`, `Custom`) plus **4 collapsible dropdown menus** (`AI & Data Restrictions`, `Usage & Endpoints`, `Permitted Carve-Outs`, `Custom Clause`) with individual allow/disallow checkboxes and per-group bulk `Block all` / `Allow all` / `Clear` toggles. Every selection updates the `LICENSE` Section 2(d) schedule, `AGENTS.md`, `Test It` verdicts, CLI `--rule id:g:<10bits>`, `mit-minus.json`, and shareable `?rules=` URLs live.
- **Auto-Sync Bot (Dependabot + Filter Lists for `LICENSE`):** Don't manually update `LICENSE` across 10 repos every time another lab shifts policy. Drop a declarative [`mit-minus.json`](./schemas/mit-minus.schema.json) subscribing to auditable feeds ([`feeds/`](./feeds/index.json): `frontier-ai`, `ai-scrapers`, `big-tech`, `china-ai`, `ai-coders`, live `community-top-5`, or **your own self-hosted HTTPS JSON feed**), keep a personal `allow` whitelist veto so no feed can ever override your exceptions, and let the zero-3rd-party-action GitHub Workflow automatically open/update a Pull Request whenever your subscribed list changes.
- **One-Click Deploy (`⚡ Deploy`):**
  1. **Direct GitHub Commit:** Enter `owner/repo` and branch to open GitHub's web editor with `LICENSE` pre-filled and ready to commit.
  2. **Zero-Dependency `.zip` Repo Kit:** Client-side instant archive containing `LICENSE`, `AGENTS.md`, `.well-known/tdmrep.json`, `robots.txt`, `SETUP.md`, plus optional `mit-minus.json` + `.github/workflows/mit-minus-sync.yml`.
  3. **1-Line CLI (`Node 18+`):** Run `npx github:CTanNH/mit-minus ... --write` directly in your project directory, or `init --subscribe ... --workflow` to install the Auto-Sync Bot.
- **Live Compliance Simulator (`Test It`):** Instantly test 6 real-world scenarios (independent devs, AI pipelines, non-AI engineers, Claude Code / Copilot coding agents, funded third-party evals, and GitHub hosting) against your active switches (`All` vs `AI only`, `Strict AI tools`, `GitHub carve-out`).
- **Searchable Catalog (`/` shortcut):** Filter all 40 companies by name, symbol, product, legal entity, or crawler bot token (`GPTBot`, `ClaudeBot`, `Bytespider`, etc.), or add any custom company on the fly.
- **Hardened & Concise Legal Engine:** Includes an explicit `Status: Source-Available License` header, candidate/staging training corpus closure (even if later filtered or discarded), clear employee off-duty personal use boundary (personal devices do not make work tasks private), strict content-transmission endpoint rules with no ZDR exception paired with explicit carve-outs for non-content auth/telemetry and local models in IDEs, automatic M&A / change-of-control termination, strict first-unintentional-breach 30-day cure limits, and explicit No Trademark Grant / Liability clauses. **Hardened** mode adds formal `0. DEFINITIONS.` plus global TDM opt-outs (EU DSM Art. 4(3), Japan Copyright Act Art. 30-4 proviso, Singapore Copyright Act ss. 243–244, US `17 U.S.C. § 107(4)`, EU/UK database rights, patent reservation, and `17 U.S.C. § 1202` CMI protection).
- **Live Community Ban Stats & Auto-Promotion:** [`scripts/aggregate-stats.mjs`](./scripts/aggregate-stats.mjs) tallies deduplicated choices (1 vote per GitHub account) plus public GitHub `LICENSE` adoption every 6 hours, and automatically promotes any custom entity reaching **3+ unique users** into [`data/community-entities.json`](./data/community-entities.json).

---

## How to Apply to Your Repo

### 1. Generate `LICENSE` via Web Deploy or CLI

Use **⚡ Deploy** in the [web builder](https://ctannh.github.io/mit-minus/) (GitHub direct commit or `.zip` kit), or run the zero-dependency CLI directly (Node 18+):

```bash
# blanket no-ai training by anyone -> MIT minus AI
npx github:CTanNH/mit-minus --no-ai --holder "YOUR NAME" --write

# anthropic only (MITNC-1.0 style)
npx github:CTanNH/mit-minus --preset mitnc --holder "YOUR NAME" --write

# big 4 ai -> MIT minus AGMO
npx github:CTanNH/mit-minus --preset agmo --holder "YOUR NAME" --write

# net-copyleft (non-fsf affero-derived) + hardened draft
npx github:CTanNH/mit-minus --base agpl-derived --preset agmo --hardened --holder "YOUR NAME" --write

# apache-2.0 -> Permissive-P (trademark-clean), closed-weight AI labs, ai training only
npx github:CTanNH/mit-minus --base apache-2.0 --preset closed-ai --scope ai-only --holder "YOUR NAME" --write

# all 14 entities with documented training crawlers + matching robots.txt
npx github:CTanNH/mit-minus --preset scrapers --robots --holder "YOUR NAME" --write

# mix rules per company
npx github:CTanNH/mit-minus --preset agmo --rule google:ai --rule microsoft:nc --rule "openai:custom:No Codex ingestion" --write

# duplicate initials fold automatically -> 4A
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

### 4. Auto-Sync Across All Your Repos (Dependabot for `LICENSE`)

Subscribe to an official feed (`frontier-ai`, `ai-scrapers`, `big-tech`, `china-ai`, `ai-coders`, live `community-top-5`) — or host **one personal JSON feed** and sync every repo you maintain automatically via Pull Request:

```bash
# init mit-minus.json + weekly PR workflow
npx github:CTanNH/mit-minus init --subscribe frontier-ai --allow microsoft --holder "YOUR NAME" --workflow

# check diff or write locally
npx github:CTanNH/mit-minus sync
npx github:CTanNH/mit-minus sync --write

# list built-in feeds
npx github:CTanNH/mit-minus feeds
```

Because the default workflow opens a **Pull Request** instead of pushing straight to `main`, you always review the diff and source rationale before merging. Add `"allow": ["company-id"]` in `mit-minus.json` to veto any entity even if a feed adds it later.

---

## Roadmap

License exclusions tend to move in cycles as labs and platforms change policies. Rather than forcing maintainers to rewrite `LICENSE` by hand across every repo, `mit-minus` is being built around declarative, periodic license syncing:

- **Done — 40-Company Periodic Table, 9 Bases & Collapsible Rule Menus:** 9 base licenses (with trademark-clean `Permissive-P` and independent non-FSF `Affero-Derived`), collapsible per-company allow/disallow dropdown checklists, hardened legal clauses, compliance simulator, and 1-click deploy.
- **Done — `mit-minus sync` v1 (Subscribable Feeds + PR Bot):** Declarative `mit-minus.json` with JSON Schema, 6 auditable feeds (`frontier-ai`, `ai-scrapers`, `big-tech`, `china-ai`, `ai-coders`, live `community-top-5`), personal `allow` vetoes, custom HTTPS feed URLs, and zero-3rd-party-action GitHub PR workflows.
- **Next — Signed / Version-Pinned Feeds & Lockfile (`mit-minus.lock`):** Pin feeds by commit SHA or signed manifest so CI verifies feed integrity before opening a PR.
- **Next — Multi-Repo Org Sync & Personal Feed Studio:** Web editor to host and publish your own personal/org blocklist JSON feed in one repo and automatically sync all of your projects from a single source of truth.
- **Planned — Community Feed Governance & Changelog RSS:** Transparent PR-based criteria for adding/removing entities from official feeds, with dated incident references and an RSS/JSON changelog feed.

---

## Important Notes

- **Source-available, not OSI Open Source or FSF Free Software:** Excluding named entities violates [Open Source Definition §5](https://opensource.org/osd). GitHub displays generated licenses as `Other`. Click **Clear** if you want a pure OSI license.
- **License compatibility (GPLv3):** Because Section 1's flow-down imposes an additional restriction, generated exclusion licenses are **not compatible with GPLv3** (GPLv3 §7 forbids additional restrictions).
- **Third-party & upstream code:** Only apply generated licenses to work where you hold copyright or have permission to relicense. Relicensing governs prospectively and never strips upstream notices from dependencies or forks.
- **Not legal advice:** Provided as-is without legal representation. Consult qualified counsel for formal legal advice in your jurisdiction.

## Community

Shared with and supported by the [LINUX DO](https://linux.do/) open-source developer community.

## License

This generator, CLI, ZIP builder, and stats engine are themselves licensed under the standard OSI [**MIT License**](./LICENSE).
