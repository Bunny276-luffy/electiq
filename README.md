# ElectIQ // SOVEREIGN 48 — Spatial Civic Atlas of Asia

A politically neutral, pure-frontend 50-route spatial digital museum and cited constitutional atlas exploring how all **48 sovereign Asian nations** (47 UN Member States plus the State of Palestine) choose or appoint those who govern.

## Visual & Engineering Architecture

- **Persistent WebGL 3D Globe & 2D Vector Atlas (`AsiaGlobe3D.tsx`, `UnifiedGlobeAtlas.tsx`):** Single shared Three.js WebGL context (plus real 3D Canvas-2D spherical fallback when GPU WebGL is unavailable, ANGLE D3D11 safe Fresnel shader, `ResizeObserver` mount safety, stationary 3D fallback on reduced motion) showing ONLY the **3D Rotating Globe** (`Natural Earth 50m` golden borders) + Pause/Rotate toggle and the synchronized **2D Vector Atlas** below.
- **Canonical 4-Color Election Commission Coding (`EMB_MODEL_COLORS`):** One single source of truth shared across both the 3D Globe, the 2D Vector Atlas, and the clickable filter legend bar:
  - **Independent Commission (26):** `#10B981` (Vivid Emerald)
  - **Governmental / Ministry (13):** `#F59E0B` (Luminous Amber)
  - **Mixed Supervisory (3):** `#A855F7` (Electric Violet)
  - **Consultative / Municipal / Indirect (6):** `#F43F5E` (Coral Rose)
- **Per-Country National & Regional Language Switcher (`CountryLanguageBar.tsx`, `countryLanguagesManifest.ts`, `LanguageMenuPopover.tsx`):** Maps all 48 sovereign Asian nations to `en` plus their official national, co-official, and constitutional regional languages — **70 unique verified language codes** (`38` global/national + `32` added regional/co-official codes including all 22 Indian Eighth-Schedule languages + Bhojpuri, Balochi, Cebuano, Ilocano, Javanese, Sundanese, Kurdish Sorani/Kurmanji, French, Tetum, Cantonese, Tibetan, Uyghur, Karakalpak, Shan, and Abkhaz) with **11 RTL script codes** (`ar, ur, fa, ps, he, dv, ckb, ug, ks, sd, bal`). Zero English legal/section leaks across all 69 non-English lazy-loaded code-split bundles; TopNav popover pins the active country's official & regional languages at the top.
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
  - `TopNav.tsx` — Borderless desktop links (`Atlas`, `Learn & Quiz`), custom frosted-glass language popover (`LanguageMenuPopover.tsx`), country switcher, and a responsive slide-down hamburger drawer below `960px` (`/presentation` cleanly redirects to `/`).
- **Knowledge Hub (`/knowledge` — `"Learn & Quiz"`):**
  - Strictly neutral, non-comparative educational hub with **3 tabs** (`48 Countries` 48-Flag FLIP governance cluster, `Quick Quiz` deterministic 15-question cited assessment with Matter.js physics token tray, and `Ask & Search` offline cited handbook search with optional `/api/chat` `gemini-2.5-flash` synthesis fallback). Country-vs-country side-by-side comparison tabs have been completely removed.

## Verification & Local Development

```powershell
# Verify 48-country dataset, 0 animal/party-office/crop slots, 240 full-frame 1080p+ UNESCO & civic images (AR 1.30–2.35), 70 locales, CREDITS.md & WCAG AA
python -m pytest scripts/test_asia_dataset.py -v

# Frontend typecheck, Vitest suite (12 tests), and build
cd frontend
npx tsc --noEmit
npm test
npm run build
npm run dev -- --host 0.0.0.0 --port 5173
```

## Showcase Screenshots

5 definitive final captures verified on `http://localhost:5173/` live in [`docs/screenshots/`](docs/screenshots/):
- [`01-learn-and-quiz.png`](docs/screenshots/01-learn-and-quiz.png) — `/knowledge` `"Learn & Quiz"` with strictly 3 politically neutral tabs (`48 Countries`, `Quick Quiz`, `Ask & Search`) and zero country-vs-country comparison.
- [`02-jp-unesco-vault.png`](docs/screenshots/02-jp-unesco-vault.png) — Japan archival civic & UNESCO plates (`Himeji Castle`, `Supreme Court of Japan, Tokyo`, `Itsukushima Shrine, Miyajima`) — zero partisan offices, zero crowds, zero trailing camera digits.
- [`03-in-parliament-full.png`](docs/screenshots/03-in-parliament-full.png) — India full-frame `Sansad Bhavan, New Delhi` hero with `CountryLanguageBar` (`English | हिन्दी | বাংলা | తెలుగు | मराठी | +19 Regional ▾`).
- [`04-id-borobudur-full.png`](docs/screenshots/04-id-borobudur-full.png) — Indonesia hero showcasing the person-free `1920×1371` `Borobudur Temple Stupas` photo & `[ English | Bahasa Indonesia | Basa Jawa | Basa Sunda ]` bar.
- [`05-sa-heritage-vault.png`](docs/screenshots/05-sa-heritage-vault.png) — Saudi Arabia archival plates (`Al Masmak Palace, Riyadh`, `Riyadh Civic Skyline, Saudi Arabia`, `Al-Balad, Jeddah (UNESCO)`).

## Provenance & Deployment

Root [`vercel.json`](vercel.json) and [`frontend/vercel.json`](frontend/vercel.json) both preserve `/api/` serverless routing (`gemini-2.5-flash` in `api/chat.js` / `frontend/api/chat.js` with seamless offline fallback). Data is curated from **IPU Parline** (`CC BY-NC-SA 4.0`), **Wikidata** (`CC0 1.0`), **Natural Earth 50m** (`world-atlas`), and **240** verified full-frame `1080p+` zero-person, non-partisan Wikimedia Commons architectural & UNESCO heritage entries (full attributions in [`CREDITS.md`](CREDITS.md)).
