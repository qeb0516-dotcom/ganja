# Tasks

## Highest priority

- Add a trusted dispensary data ingestion layer with explicit source allowlists, per-source parsers, and legal review for state-by-state compliance.
- Build product normalization so the app can automatically match the same item across stores despite name variation, package formatting, and brand aliases.
- Add optional route integration that computes real travel distance and drive time locally or through a privacy-preserving proxy instead of manual inputs.
- Define a canonical THC/value model for non-flower products where percentage alone is not the right comparison dimension.

## Security and privacy

- Keep the application local-first by default, with sync disabled unless the user explicitly turns it on.
- If a backend is introduced later, use encrypted-at-rest records, short retention windows, audit logs, secret rotation, and region-aware deployment.
- Add an import/export flow that encrypts backup files with a user-provided passphrase before writing them to disk.
- Add a privacy mode that hides store names and product labels on screen and blocks local persistence for shared devices.
- Add dependency scanning, SAST, CSP regression tests, and a release checklist covering third-party script bans.

## Data quality and product logic

- Support comparisons for flower, concentrates, vapes, edibles, tinctures, and pre-rolls with product-type-specific potency models.
- Add metrics for price per gram, price per milligram THC, and weighted rankings that consider all-in trip cost.
- Distinguish advertised THC from lab-tested THC when source data exposes both.
- Add support for tax-inclusive versus pre-tax store pricing and state/local fee structures.

## UX and operations

- Add CSV import/export for manually collected store menus.
- Add saved comparison sets for neighborhoods or recurring shopping trips.
- Add accessibility review for keyboard-only workflows, screen readers, and low-vision contrast adjustments.
- Add tests for metric calculations, sorting, filters, local storage behavior, and hostile input handling.
