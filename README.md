# ElectIQ // SOVEREIGN 48 — Spatial Civic Atlas of Asia

A politically neutral, pure-frontend 50-route spatial digital museum and cited constitutional atlas exploring how all **48 sovereign Asian nations** (47 UN Member States plus the State of Palestine) choose or appoint those who govern.

## Visual & Engineering Architecture

- **Persistent WebGL 3D Multiverse Globe (`AsiaGlobe3D.tsx`):** Single shared Three.js WebGL context (ANGLE D3D11 safe Fresnel shader, `ResizeObserver` mount safety, stationary 3D fallback on reduced motion, zero teardown on country click or morph switch) smoothly morphing all **48 glowing sovereign nodes** between:
  - **3D Cartographic Globe** (`Natural Earth 50m` golden borders)
  - **5 Extruded Sub-Region Spatial Plates** (`South`, `East`, `Southeast`, `Central`, `West Asia`)
  - **4 EMB Governance Cluster Rings** (`26 Independent`, `13 Governmental/Ministry`, `3 Mixed Supervisory`, `6 Consultative/Municipal/Indirect`)
- **48 Distinct Visual Worlds & 12 Governance Topologies (`countryArtManifest.ts`):** Every country has a unique architectural material, heritage color palette (intentionally avoiding naive flag colors so neighboring states like `PK` vs `SA` or `ID` vs `JP` vs `SG` vs `BH` look unmistakably distinct), typography mood, and layout topology (`1–4` Independent, `5–7` Governmental, `8–9` Mixed Supervisory, `10–12` Consultative/Municipal/Indirect). Verified WCAG-AA (`>= 4.5:1`) contrast across Light & Dark backgrounds.
- **5 Sub-Regional Procedural Cultural Backdrops (`SubregionBackdrop.tsx`):** GPU-lightweight SVG motifs with zero competing WebGL canvases (`Jaali` South Asia, `Sumi-e` + `Tategaki` East Asia, `Wayang/Kawung` Southeast Asia, `Ikat/Shyrdak` Central Asia, `Muqarnas/Girih` West Asia).
- **Cultural Curtain Wipes, Magnetic Cursor & Procedural Web Audio (`useAtlasStore.ts`, `webAudio.ts`):** Zustand-coordinated `0.8s` GPU transitions (`origami_shoji`, `star_iris_12`, `jaali_diamond`, `silk_wave`), desktop velocity-stretching cursor ring (hidden on touch devices), and zero-MP3 Web Audio API synthesis (muted by default with a top-bar Sound HUD toggle + `Cinema / Quiet Editorial` motion switch).
- **Country Exhibition Deep Chapters (`/country/:iso2`, `/divisions`, `/formation`, `/rules`):**
  - `AtAGlanceVisualGrid.tsx` — Referee independence meter, voting participation status, and `√`-scaled Asia comparisons.
  - `ParliamentVisualBuilder.tsx` — Hemicycle seat arc with per-chamber majority slider (suppressed on appointed/consultative/single-party/suspended chambers), **Kazakhstan Aug-2026 `148 → 145` Kurultai Merger**, and extruded interactive **Territory Division Plates**.
  - `RefereeAndHistoryVisual.tsx` — **GSAP `ScrollTrigger`** + `Lenis` scrollytelling formation timeline with an interactive SVG circuit pipeline.
  - `CitizenVoteStory.tsx` + `VotingHardwareSandbox.tsx` — Tactile voting micro-simulations matched to each country: **EVM + VVPAT Paper Slip Simulator** (`IN`, `BT`), **Stamp-and-Fold Paper Ballot Physics**, **Split Dual-Vote Constituency + PR Sandbox** (`JP`, `KR`, `TH`, `NP`, `PH`, etc.), and **Eligibility & Consultative Council Switchboard** (`SA`, `AE`, `BN`, `QA`, `CN`, `AF`, etc.).
- **Knowledge Hub (`/knowledge`) & Keynote Deck (`/presentation`):**
  - **Dual-Viewport Meridian Split Comparator (`MeridianSplitComparator.tsx`)** — drag the vertical center handle to collide two nations' material worlds, SVG hemicycles, and log seat scales (plus 3-nation matrix view).
  - **Matter.js Physics Quiz Arena (`PhysicsQuizArena.tsx`)** — 2D rigid-body physics token tray paired with the deterministic 15-question cited assessment (`0` `Math.random()`).
  - Offline cited handbook search with optional `/api/chat` (`gemini-2.5-flash`) synthesis fallback, 48-Flag FLIP cluster, and 5-slide briefing deck.

## Verification & Local Development

```powershell
# Verify 48-country dataset, 192 media slots, integer seats, CREDITS.md & WCAG AA
python -m pytest scripts/test_asia_dataset.py -v

# Frontend typecheck, Vitest suite (18 tests incl. countryArtManifest WCAG, Multiverse morph, Meridian & Sandboxes), and build
cd frontend
npx tsc --noEmit
npm test
npm run build
npm run dev -- --host 127.0.0.1 --port 5173
```

## Showcase Screenshots

5 definitive final captures verified on `http://localhost:5173/` live in [`docs/screenshots/`](docs/screenshots/):
- [`01-home-unobstructed.png`](docs/screenshots/01-home-unobstructed.png) — Asymmetric unobstructed `"The Living Atlas"` hero, 3D Globe & borderless `TopNav` (`/`).
- [`02-india-bright-hero.png`](docs/screenshots/02-india-bright-hero.png) — Brightened New Parliament House hero, clean 3-column bottom bar & compact numeric rail (`/country/IN`).
- [`03-india-lore-and-emb.png`](docs/screenshots/03-india-lore-and-emb.png) — Act 02 `# 1950` Commission & `# 543` Lok Sabha legislature summary with active rail tick `02` (`/country/IN`).
- [`04-india-filmstrip-diverse.png`](docs/screenshots/04-india-filmstrip-diverse.png) — Curated 5-sub-region `"Continue the Atlas"` filmstrip (`BT`, `JP`, `ID`, `KZ`, `SA`) + `"All 48 Sovereign States →"` (`/country/IN`).
- [`05-knowledge-meridian-clean.png`](docs/screenshots/05-knowledge-meridian-clean.png) — 2-country Meridian Split Comparator (no `COUNTRY C` dropdown, unclipped height) (`/knowledge`).

## Provenance & Deployment

Root [`vercel.json`](vercel.json) and [`frontend/vercel.json`](frontend/vercel.json) both preserve `/api/` serverless routing (`gemini-2.5-flash` in `api/chat.js` / `frontend/api/chat.js` with seamless offline fallback). Data is curated from **IPU Parline** (`CC BY-NC-SA 4.0`), **Wikidata** (`CC0 1.0`), **Natural Earth 50m** (`world-atlas`), and **192** Wikimedia Commons media entries (full attributions in [`CREDITS.md`](CREDITS.md)).
