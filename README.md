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
  - `CountryOvertureHero.tsx` — Brightened full-bleed architectural hero toggling between the Parliamentary/Civic Seat and the nation's verified Cultural Monument/Heritage Place.
  - `CulturalMandateBackdrop.tsx` (`Act 02 · Architectural Soul & Constitutional Referee`) — Full-bleed `100vw` parallax Cultural Monument photography behind 3 masked `Cormorant Garamond` reveals (*Founding Epoch & Constitutional Anchor*, *Official Authority & Governance Model*, and a clean 3-node *Leadership Appointment Line*). 100% verified statutory fields only—zero invented scores or animal photos.
  - `SovereignGeographyStage.tsx` (`Act 03 · Living Territory & Legislative Scale`) — Frameless illuminated **SVG GeoJSON border silhouette** (`asia_geo.json`) with capital beacon and administrative territory callout, paired with colossal chamber numerals, razor-sharp horizontal proportion rules (`50%+1` / `2/3` suppressed on consultative/appointed chambers), and **Kazakhstan Aug-2026 `148 → 145` Kurultai dual-horizon morph**.
  - `CivicBallotFilmstrip.tsx` (`Act 04 · The Citizen Franchise`) — Magazine-grade 4-frame Roman-numeral storyboard (`I–IV`) with scroll-driven progress beam, honest framing for consultative/indirect/transitional states, and direct official commission portal links.
  - `NationFilmstrip.tsx` (`Continue the Atlas`) — Curated 5-sub-region portrait gallery with auto-hiding right-edge `FilmProgressRail`.
- **Home Page (`/`) & Responsive Navigation:**
  - `ArchitecturalGalleryStrip.tsx` — Full **48-country** horizontal `scroll-snap` architectural gallery with live sub-region filter pills (`All 48`, `South (9)`, `East (5)`, `Southeast (11)`, `Central (5)`, `West (18)`) and `01 / 48` counter.
  - `FlagMarqueeRibbon.tsx` — Dual infinite ribbon pairing all **48 Flags** with all **48 Verified Cultural Monuments & Sacred Places** (zero wildlife/animals anywhere in ElectIQ).
  - `TopNav.tsx` — Borderless desktop links (`Atlas`, `Presentation`, `Compare & Quiz`) plus a responsive slide-down hamburger drawer below `960px`.
- **Knowledge Hub (`/knowledge`) & Keynote Deck (`/presentation`):**
  - **Dual-Viewport Meridian Split Comparator (`MeridianSplitComparator.tsx`)** — drag the vertical center handle to collide two nations' material worlds, `SeatPowerCrest` crystalline bar crests, and log seat scales (plus 3-nation matrix view with `Country C` hidden in 2-country mode).
  - **Matter.js Physics Quiz Arena (`PhysicsQuizArena.tsx`)** — 2D rigid-body physics token tray paired with the deterministic 15-question cited assessment (`0` `Math.random()`).
  - Offline cited handbook search with optional `/api/chat` (`gemini-2.5-flash`) synthesis fallback, 48-Flag FLIP cluster, and 5-slide briefing deck.

## Verification & Local Development

```powershell
# Verify 48-country dataset, 0 animal/wildlife slots, 48/48 heritage architecture monuments (>=1200px), CREDITS.md & WCAG AA
python -m pytest scripts/test_asia_dataset.py -v

# Frontend typecheck, Vitest suite (9 tests), and build
cd frontend
npx tsc --noEmit
npm test
npm run build
npm run dev -- --host 0.0.0.0 --port 5173
```

## Showcase Screenshots

5 definitive final captures verified on `http://localhost:5173/` live in [`docs/screenshots/`](docs/screenshots/):
- [`01-home-48-gallery.png`](docs/screenshots/01-home-48-gallery.png) — Full 48-country `All 48 Chambers & Monuments` slider with sub-region filter pills & `01 / 48` counter (`/`).
- [`02-india-mandate-backdrop.png`](docs/screenshots/02-india-mandate-backdrop.png) — Full-bleed parallax Taj Mahal `CulturalMandateBackdrop` with Article 324, ECI & 3-node appointment line (`/country/IN`).
- [`03-india-geography-stage.png`](docs/screenshots/03-india-geography-stage.png) — Illuminated GeoJSON silhouette of India, `NEW DELHI` beacon, colossal `543` & `272 / 362 / 543` optical rule (`/country/IN`).
- [`04-india-ballot-filmstrip.png`](docs/screenshots/04-india-ballot-filmstrip.png) — Magazine-grade 4-frame Roman-numeral `CivicBallotFilmstrip` (`I–IV`) & ECI portal (`/country/IN`).
- [`05-kz-geography-kurultai.png`](docs/screenshots/05-kz-geography-kurultai.png) — Kazakhstan `SovereignGeographyStage` border silhouette & 2026 `145` Kurultai dual-horizon morph (`/country/KZ/divisions`).

## Provenance & Deployment

Root [`vercel.json`](vercel.json) and [`frontend/vercel.json`](frontend/vercel.json) both preserve `/api/` serverless routing (`gemini-2.5-flash` in `api/chat.js` / `frontend/api/chat.js` with seamless offline fallback). Data is curated from **IPU Parline** (`CC BY-NC-SA 4.0`), **Wikidata** (`CC0 1.0`), **Natural Earth 50m** (`world-atlas`), and **192** Wikimedia Commons media entries (full attributions in [`CREDITS.md`](CREDITS.md)).
