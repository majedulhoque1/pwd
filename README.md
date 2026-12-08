# PWD Estimator

Offline construction **BOQ & estimating** tool for Bangladesh PWD works, built to replace a
PIN-locked commercial program. Owns its own rate data (PWD Schedule of Rates 2026) and project
files — no activation, no vendor, works fully offline. Installable on desktop, Android and iOS (PWA).

## Features
- **Rate library** — search 1,990 costable items from the PWD Schedule of Rates 2026 (4 regional rates).
- **BOQ builder** — add items, enter quantity × rate, live amounts and a count-up **Grand Total**.
- **Import a tender BOQ** (.xlsx / .xls / .csv) — auto-matches each line to the schedule and fills
  descriptions + rates; flags unmatched items for review.
- **Chapter sections** with sub-totals and a cost **composition bar**.
- **Export** a priced BOQ to **PDF** and **Excel**.
- **Mobile-first** (segmented Library/BOQ, sticky total bar) and installable as a **PWA** (iOS/Android).

## Stack
Vite + React + TypeScript + Tailwind v4 + lucide-react. Offline rate data bundled as JSON.
SheetJS (xlsx) for import/export, jsPDF for PDF. PWA via vite-plugin-pwa. System fonts (no network).

## Develop
```bash
npm install
npm run dev        # dev server
npm run test       # vitest (measurement engine + BOQ import/grouping)
npm run build      # production build (generates PWA service worker + manifest)
```

## Project data
- `data/source/PWD-2026.csv` — raw Schedule of Rates (Windows-1252).
- `scripts/clean_rates.py` — one-off cleaner → `src/data/rates.json` (verified vs the source abstract).
- Core quantity engine (feet-inch + metric, deductions, unit conversion): `src/lib/`.

See `TASK-LEDGER.md` for build status and roadmap (measurement sheet, desktop installer).
