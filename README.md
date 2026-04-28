# Ganja

`ganja` is a privacy-first, local-first application for comparing cannabis product prices across dispensaries while including travel overhead such as fuel and time.

## Current capabilities

- Compare the same product at different stores with normalized matching keys
- Calculate shelf price, tax-adjusted price, drive cost, time cost, and all-in trip cost
- Calculate THC milligrams, THC milligrams per gram, and THC milligrams per dollar
- Import real menu exports locally from:
  - generic CSV
  - Jane-style JSON exports
  - Dutchie-style JSON payloads
- Export your local working set back to CSV
- Mask product and store names with privacy mode
- Keep all persistence local to the browser unless you explicitly export

## Privacy and safety posture

- No account system
- No analytics, trackers, or third-party scripts
- No required backend for the current feature set
- Local parsing for imported files and pasted payloads
- Security headers served by the local Node server, including CSP and frame blocking
- Optional local storage with one-click clearing

This is a strong privacy baseline, but not “totally secure” in an absolute sense. Production-grade security still depends on threat modeling, secure deployment, secrets handling, and careful review of any future API integrations.

## Run

From the repo root:

```powershell
node server.js
```

Then open [http://localhost:4173](http://localhost:4173).

## File map

- [index.html](C:\Users\tvidu\Documents\Codex\2026-04-27\create-an-application-that-can-compare-2\ganja\index.html)
- [styles.css](C:\Users\tvidu\Documents\Codex\2026-04-27\create-an-application-that-can-compare-2\ganja\styles.css)
- [server.js](C:\Users\tvidu\Documents\Codex\2026-04-27\create-an-application-that-can-compare-2\ganja\server.js)
- [src/main.js](C:\Users\tvidu\Documents\Codex\2026-04-27\create-an-application-that-can-compare-2\ganja\src\main.js)
- [src/providers](C:\Users\tvidu\Documents\Codex\2026-04-27\create-an-application-that-can-compare-2\ganja\src\providers)
- [TASKS.md](C:\Users\tvidu\Documents\Codex\2026-04-27\create-an-application-that-can-compare-2\ganja\TASKS.md)

## Next work

The remaining roadmap for live route lookup, stronger automated product normalization, production deployment, and deeper security work is tracked in [TASKS.md](C:\Users\tvidu\Documents\Codex\2026-04-27\create-an-application-that-can-compare-2\ganja\TASKS.md).
