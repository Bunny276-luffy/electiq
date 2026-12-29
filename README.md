# ElectIQ — The Living Atlas

An interactive spatial digital museum and cited constitutional atlas exploring how all **48 sovereign Asian nations** (47 UN Member States plus the State of Palestine) choose or appoint those who govern.

## Visual & Engineering Architecture

- **Persistent WebGL 3D Globe (`AsiaGlobe3D.tsx`):** Three.js golden-boundary Earth (`Natural Earth 50m`) with ANGLE-safe Fresnel rim glow, `ResizeObserver` sizing, clamped `dt` rotation, `Pause / Auto-Rotate`, and ref-driven marker updates without recreating the WebGL context on country selection. Falls back automatically to an interactive Natural Earth `50m` SVG map when WebGL is unavailable.
- **Interactive 2D Vector Map of Asia (`UnifiedGlobeAtlas.tsx`):** Always-visible below the hero with clickable small-state pins, shared **4-Governance-Model Color Key**, and a single mobile bottom-sheet preview card (`<= 900px`).
- **Spatial Glass Country Hero (`CountryOvertureHero.tsx`) & Cinema Portal (`CountryTheaterCurtain.tsx`):** Uncovered `100%` sharp civic landmark and national specialty photography (`48 × 4 = 192` media slots), directional native scripts (`LTR`, `Vertical`, `RTL`), standalone flag, and morphing territory silhouette (`CountryBorderDraw.tsx`).
- **Simple Visual Story Modules (`frontend/src/components/story/`):**
  - `AtAGlanceVisualGrid.tsx` — Referee independence meter, accurate voting participation status (distinguishing active polls, compulsory/voluntary, indirect congresses, electoral colleges, and suspended legislatures), and `√`-scaled Asia comparisons.
  - `ParliamentVisualBuilder.tsx` — Zero-lag SVG seat arc, per-chamber majority slider (automatically hidden on appointed/indirect upper chambers and single-party/suspended assemblies), and Kazakhstan's **Before vs. After 2026 Kurultai Merger** (`148 seats in 2 houses` → `145 seats in 1 house`).
  - `RefereeAndHistoryVisual.tsx` — Interactive **3-Step Power Chain** (`1. Legal Rule` → `2. Who Appoints Them` → `3. Oversight & Election Cycle`).
  - `CitizenVoteStory.tsx` — Clickable **4-Step Everyday Story** tailored accurately for appointed, indirect, transitional, and suspended states (`SA`, `AE`, `BN`, `QA`, `CN`, `AF`, `KP`, `MM`, `KW`, `PS`, `SY`, `YE`), plus a collapsed **`Official Sources & Verified Notes (Dec 2026)`** drawer (`SourcesList.tsx`).
- **Knowledge Hub (`/knowledge`) & Keynote Deck (`/presentation`):** Lazy-loaded **48-Flag Living Governance FLIP Cluster**, **Visual Side-by-Side Comparator**, deterministic 15-question cited quiz (`0` `Math.random()`), offline cited handbook search with optional `/api/chat` (`gemini-2.5-flash`) synthesis fallback, and responsive 5-slide briefing deck.
- **60 FPS GPU-Composited Styling (`index.css`):** `backdrop-filter: blur(10px)` restricted strictly to `.top-nav` and `.floating-glass-dock`, `>= 12px` typography floor, and verified WCAG AA (`>= 4.5:1`) contrast across Light and Dark modes.

## Verification & Local Development

```powershell
# Verify 48-country dataset, 192 media slots, integer seats, CREDITS.md & WCAG AA
python -m pytest scripts/test_asia_dataset.py -v

# Frontend typecheck, Vitest suite (including mocked WebGL & WCAG checks), and build
cd frontend
npx tsc --noEmit
npm test
npm run build
npm run dev -- --host 127.0.0.1 --port 5173
```

## Provenance & Deployment

Root [`vercel.json`](vercel.json) and [`frontend/vercel.json`](frontend/vercel.json) both preserve `/api/` serverless routing (`gemini-2.5-flash` in `api/chat.js` / `frontend/api/chat.js` with seamless offline fallback). Data is curated from **IPU Parline** (`CC BY-NC-SA 4.0`), **Wikidata** (`CC0 1.0`), **Natural Earth 50m** (`world-atlas`), and **192** Wikimedia Commons media entries (`48` flags + `48` landmarks + `48` wildlife + `48` national specialties; full attributions in [`CREDITS.md`](CREDITS.md)).
