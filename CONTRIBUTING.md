# Contributing to MIT-MINUS

Contributions are super welcome—especially keeping corporate legal entities and AI crawler User-Agent tokens accurate as companies restructure or launch new bots.

## Adding or Updating a Company

1. Edit [`src/companies.js`](./src/companies.js).
2. Add or update the entry with:
   - Accurate official legal entity name(s) (cite SEC filings, ToS, or official docs in your PR).
   - Separate `trainingBots` vs. `searchBots` arrays so publishers can keep search citation traffic if they choose.
   - Any important ecosystem caveats (like preserving standard search bots or platform ToS nuances).
3. Run `npm test` to verify all SPDX identifiers, URL serialization, and CLI outputs pass.
4. Open a pull request!

## Keeping the Project Clean

- Zero runtime dependencies: keep `src/`, `bin/`, and the browser app pure standard JS/HTML/CSS so GitHub Pages deploys straight from `main` without a build pipeline.
- Stay candid about legal boundaries: do not claim generated licenses are OSI-approved or guaranteed enforceable in court.
