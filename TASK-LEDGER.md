# Task Ledger — PWD Estimator (independent replacement)

**Goal:** Offline desktop PWD construction-estimating app for Shakil Enterprise, replacing
the PIN-locked `PWD_Estimate.exe`. Own rate data + project format. Plan: see
`C:\Users\ONE COM BD\.claude\plans\d-miv-all-shakil-enterprise-...md`.

**Stack:** Vite + React + TS + Tailwind + shadcn/ui. Desktop wrapper (Tauri vs Electron)
deferred to packaging — Rust/cargo NOT installed; Node 24 present. Responsive from day one.

## Status
- [x] 1. Data cleaner `scripts/clean_rates.py`: PWD-2026.csv (cp1252) -> `data/rates.json`.
      1990 costable items; 5 known rates cross-checked vs 1.pdf = all OK. **DONE 2026-12-09**
- [ ] 2. Scaffold Vite+React+TS+Tailwind+shadcn; bundle rates.json; dev server runs.
- [x] 3. Core lib (TDD) `src/lib/`: dimension.ts, units.ts, measure.ts. 19 tests pass; parity
      recomputes EVERY geometric item qty in both sample estimates exactly. tsc clean. **DONE 2026-12-09**
      Fixed 2 real bugs: (a) `15'-5"` hyphen was read as minus; (b) blank dim cells must be
      skipped not zeroed (direct lump-qty rows). NOTE: rebar bar-bending rows ('rft/kg',
      kg = length x bars x unit-weight) are a distinct item type -> deferred to v2.
- [x] 2+4. UI shell + rate-picker BUILT: Vite+React+Tailwind v4 + lucide icons. Design = "Engineering
      Instrument": teal/paper palette, system fonts (offline), chapter color-coding + icons, live
      count-up Grand Total, cost **composition bar**, mobile segmented Library/Estimate + sticky total
      bar. Responsive verified desktop(1280) + mobile(390). Fixed: non-unique item_no -> _id key;
      line-clamp conflict. tsc+build+19 tests green. Screenshots in docs/screenshots/. **DONE 2026-12-09**
- [ ] 5. Project + measurement-sheet UI.
- [x] 6. BOQ view: chapter sections + sub-totals + composition bar + count-up grand total. **DONE**
- [~] 7. BOQ IMPORT built (.xlsx/.xls/.csv -> auto-match to schedule, fill desc+rate, review modal).
      Verified in-browser: 7-row tender BOQ, 6 matched/1 flagged, grouped + priced. Tests green.
      TODO: save/load our own project .json + import legacy PWD_Estimate .json.
- [x] 8. Export: PDF (jsPDF, sectioned BOQ + subtotals + grand total) + Excel (SheetJS). Verified. **DONE**
- [~] 9. PWA added (installable iOS/Android via Add-to-Home-Screen; offline SW). Needs HTTPS hosting
      to install on devices. Desktop installer (Electron/Tauri) still optional/later.

## Key facts
- rates.json shape: {items:[{item_no,desc,unit,rates:{dhaka,chattogram,khulna,rajshahi},costable}]}
- Old project JSON: name_of_work, estimate_id, main_unit(Meter/Govt Meter/Feet), items[{dsr_id,desc,qty,rate,unit,measurements,...}]
- measurements appear as {rows:[...]} OR bare [...]; rate strings: "Tk.20.00","9,394.00","51706.0"
- feet-inch dims like 15'-5"; cft->cum x0.0283168
- Source files: D:\MIV ALL\Shakil Enterprise\update PWD Software\update PWD\PWD\

## v2 backlog (discovered)
- Rebar / bar-bending schedule item type (kg via length x bar-count x unit-weight).

## Next action
1) Deploy to an HTTPS URL (Vercel/Cloudflare Pages, noindex) so iOS/Android can install the PWA.
2) Measurement sheet behind the 'Measure' button (engine in src/lib/measure.ts ready+tested).
3) Save/load own project .json + import legacy PWD_Estimate .json.
PREVIOUS notes:
Step 5 (measurement sheet): tap "Measure" on an item -> modal/sheet grid (feet-inch & metric rows,
deductions) driving qty via src/lib/measure.ts (engine already built+tested). Then step 6 abstract,
7 save/load+import, 8 PDF/Excel export, 9 package (Electron likely). Dev server: `npm run dev`.
ORIGINAL next action (kept):
Step 2 remainder: add Vite + React + Tailwind + shadcn UI shell (deps installed: TS+vitest only
so far). Then step 4 rate-picker over data/rates.json (1990 items). Core lib + rates.json are
ready to wire in. Desktop wrapper still deferred (Electron likely; Node ready, Rust not).
