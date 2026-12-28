# ElectIQ — The Living Atlas

An interactive spatial digital museum and cited constitutional atlas exploring how all **48 sovereign Asian nations** (47 UN Member States plus the State of Palestine) choose or appoint those who govern.

Built with a **"dramatic at the entrance, calm & quiet where people read"** visual architecture:
- **Entrance, Hologram Overture, Map & Gallery Plates:** Deep Midnight Navy (`#070B14`), Rich Charcoal (`#111622`), Antique Gold (`#C9A45C`), Warm Ivory (`#F6F3EB`), and Subtle Jade (`#2E7D6B`).
- **Country Reading Surfaces:** Calm Warm Museum Ivory (`#F7F4EC`) with Ink Charcoal (`#141821`), editorial hairline rules, and WCAG AA (`>= 4.5:1`) civic accents (full Midnight Dark Mode toggle included; governance badges verified at **`8.70:1 – 11.28:1`** in Dark Mode).
- **Typography:** `Cormorant Garamond` (lining tabular numerals) + `Inter` (`>= 12px` floor).

## Spatial OS & Interactive Layers

1. **Unified Globe-to-Map Landing Stage (`/`)**
   - One continuous stage toggling between the **3D Golden-Boundary Earth (`Three.js`)**—with **explicit `Pause / Auto-Rotate`**, Natural Earth `50m` Antique-Gold borders, and Fresnel rim glow—and the **Interactive 2D Vector Map of Asia**, sharing the **4-Governance-Model Color Key** and clickable **Small-State Pins**.
   - **Mobile Touch Preview Sheet (`<= 900px`):** Single opaque `#0D1320` bottom-sheet preview card (zero duplicate card, eager-loaded crisp flag SVG).
2. **Country Overture Hero & Sticky-Chapter Dossier (`/country/:iso2/*`)**
   - **`TopNav` Morphing:** Floating dark smoked-glass over ALL dark `CountryOvertureHero` stages, morphing smoothly into Warm Ivory once scrolled into the dossier below.
   - **Engraved Cartographic Map Plates (`CountryBorderDraw`):** Natural Earth `50m` outlines drawn like *National Geographic / NYT* print cartography — crisp `1.25px` coastline stroke, delicate diagonal hatch fill pattern (`<pattern>`), degree ticks (`°N` / `°E`), and square capital marker with hairline leader (zero neon blur, zero radar circles, zero bokeh).
   - **4 Distinct Uncovered-Photo Editorial Spreads (`CountryOvertureHero`):** Sharp, bright, 100% uncovered Parliament / Civic photographs with single-numeral hairline stat strips (`543`, `18`, `1950`, `36`) and zero meta-template labels:
     - **Federal Split Spread** (`IN`, `ID`, `PK`, `MY`, `PH`, `BD`): Tricolor spot-ink top rule (`IN`), masthead + cartographic plate left, crisp Sansad Bhavan plate right.
     - **Panorama Spread** (`JP`, `KR`, `MN`, `TH`, `NP`): Vertical *tategaki* calligraphy (`日本`), cartographic plate right, full-width National Diet panorama below.
     - **Swiss Hairline Grid** (`KZ`, `UZ`, `VN`, `SG`, `LK`, `TR`, `IL`, `BT`): Open 3-column `1px` hairline layout uniting masthead, architectural plate, and cartographic plate.
     - **Archival Diptych** (`AE`, `SA`, `QA`, `OM`, `KW`, `BN`, `JO`, `CN`): Double-hairline archival masthead over uncovered civic landmark + cartographic plate diptych.
   - **Chapter I — Open Hairline `ConstitutionalProfileInstrument`:** Radial arc gauge rings, sharp `0px` comparison bars with sub-region median tick, `EMB Independence Architecture` spectrum, and editorial verification stamp (`Verified Dec 2026`).
   - **Chapter II — Open Hairline Hemicycle & Bicameral Toggle:** Interactive **`Lower Chamber | Upper Chamber`** sharp toggle, crisp `50% + 1` ink threshold hairline computed from `elected_seats` (e.g., India Lok Sabha `543` → **`272`**), row-pulsing seat inspection, and flat hairline `ProportionalSeatBars`.
   - **Chapter III & IV — Architectural Horizontal/Stepped Schematics (`FormationFlowSVG` & `VoterJourneyGraph`):** Sharp numbered editorial tabs (**`I · II · III · IV`**), orthogonal stepped hairline connectors with a subtle traveling ink-dot indicator, and open 3-column serif/sans-serif typographic prose below. Includes adaptive timelines for **`SA`, `BN`, `AE`, `QA`, `CN`, `AF`**.
   - **Dramatic Country-Switch Curtain Transition:** Golden horizon scanline sweep + scale crossfade on route switches.
3. **Alive Knowledge Hub (`/knowledge`) & 5-Slide Keynote Deck (`/presentation`)**
   - Lazy-loaded **48-Flag Living Governance FLIP Cluster** (`stiffness: 260, damping: 26`), proportional summary bar (`26/48`, `13/48`, `3/48`, `6/48`), hover-preview tooltip bar, **Visual Side-by-Side Comparator** (including Kazakhstan's 2026 **145-seat unicameral Kurultai**), deterministic 15-question cited quiz (`0` `Math.random()`), offline cited search, and 5-slide keynote deck.

## The Printed Atlas Comes Alive (7 Native Animations)

1. **Ink-Press Lithograph Globe Entrance (`AsiaGlobe3D.tsx`):** 3-pass entrance (`I. Paper & Graticule` → `II. Nibbed Ink Coastline Draw` via `setDrawRange` → `III. Spot-Color Plate Registration`) framed with printer crop-marks (`+`).
2. **National Geographic Folded-Insert Paper Unfold (`UnifiedGlobeAtlas.tsx`):** 4-panel directional crease shadow overlay settling gently as the flat 2D Asian Vector Map unfolds.
3. **Cartographic Lift-Off & Pure-TS Polygon Morph (`CountryBorderDraw.tsx`, `pathMorph.ts`):** Clicked country lifts cleanly off the map and morphs smoothly from a neutral frame into its hatched Natural Earth `50m` plate.
4. **Interactive Hypothetical Majority Simulator (`SeatHemicycleInteractive.tsx`):** Editorial slider clearly badged **`HYPOTHETICAL SEAT SIMULATION (NOT PARTY RESULTS)`** sweeping across both **`50% + 1` Simple Majority** (`272` in India) and **`2/3` Supermajority** (`362`) thresholds (hidden automatically for consultative/non-elected councils).
5. **Scroll-Driven Single-Ink-Dot Ballot Journey (`VoterJourneyGraph.tsx`):** `useScroll` + `path.getPointAtLength()` glides one crisp ink dot from `I → II → III → IV`, drawing the trail behind it.
6. **Showpiece — Kazakhstan 2026 Bicameral-to-Kurultai Merger (`KazakhstanMergerShowpiece.tsx`):** Interactive scrubber & play button regrouping **98 Mäjilis + 50 Senate (148)** into the unified **145-seat unicameral Kurultai** (3 dissolved seats fade out as hollow rings), also linked from `/knowledge`.
7. **Directional Script-First Kinetic Headlines (`CountryOvertureHero.tsx`):** Native scripts reveal authentically along their writing direction (`LTR` Devanagari/Hangul/Cyrillic, `Vertical` Japanese/Chinese *tategaki*, `RTL` Arabic/Persian/Urdu) before the monumental English title settles.

## 4-State Physical Motion Engine & Uncovered Cinema Portals

- **48/48 National Specialties (`scripts/curate_national_specialties.py`):** Iconic power fauna (*Royal Bengal Tiger*, *Golden Steppe Eagle*, *Giant Panda*) plus world heritage & natural wonders (*Mount Fuji & Sakura*, *Angkor Wat*, *Ha Long Bay*, *Registan of Samarkand*, *Sheikh Zayed Grand Mosque*, *Al-Ula Hegra*, *Petra*, *Socotra*), fully attributed in [`CREDITS.md`](CREDITS.md).
- **Uncovered Center-80% Cinema Portal (`CountryTheaterCurtain.tsx`):** Lower-left letterbox bar keeps the specialty photo completely unobstructed before a radial iris camera push-through unveil (`Skip Opening` & `Replay Curtain` controls included).
- **4 Physical States (`frontend/src/components/physics/`):**
  - **GAS** (`AtmosphericVaporCanvas.tsx`) — drifting mist plumes & buoyant motes reacting to scroll/cursor
  - **LIQUID** (`LiquidWaveGauge.tsx` + liquid-light conduit streams + SVG `<feDisplacementMap>` photo hover ripples)
  - **SEMI-LIQUID** (`ViscousMetaballStage.tsx`) — SVG `feGaussianBlur + feColorMatrix` gooey metaball Governance Autonomy Core
  - **SOLID** (`TectonicSlabCard.tsx`) — 3D tilted rigid architectural slabs with specular bevel sheen

## Unified Refractive Glassmorphism & Fluid Morph Pass

- **3D Spatial Glass Bento Country Hero (`CountryOvertureHero.tsx`):** Left column unites floating glass EMB/provenance pills, animated gradient-ink native script (`LTR` / `Vertical` / `RTL`), pill CTAs, and 4 translucent glass stat capsules; right column showcases a 3D-tilted layered glass media deck with Parliament photo, clickable **National Specialty Glass Lens** (swaps Parliament ↔ Specialty live), and a glowing **Holo-Glass Mini-Territory Hologram** (`CountryBorderDraw.tsx`) that morphs its SVG path shape-to-shape between countries (zero diagonal-striped `35.5°N / 68.2°E` PPT maps).
- **Floating Centered Frosted-Glass Pill Dock (`CountryExhibitionPage.tsx`):** `border-radius: 999px` sticky glass dock with a spring-animated `layoutId="floating-dock-pill"` `color-mix` indicator behind the active chapter, plus morphing pill chamber switcher (`Lower Chamber` ↔ `Upper Chamber`).
- **Glowing Fluid-Glass Node Capsules (`FormationFlowSVG.tsx` & `VoterJourneyGraph.tsx`):** Connected by animated Gradient-Light Bezier streams, frosted `layoutId` spotlight halos, and cross-dissolving detail lenses (both Dark Vivid Cinema & Light Mode).

| View | Capture |
| --- | --- |
| Global 3D Earth (`/` — Refractive Glass HUD & Controls) | [`glass-01-home.png`](docs/screenshots/glass-01-home.png) |
| India — 3D Spatial Glass Bento Hero, Holo-Glass Map & Pill Dock (Dark) | [`glass-02-india-hero.png`](docs/screenshots/glass-02-india-hero.png) |
| Japan — Crimson *Hinomaru* Spatial Glass Hero & Mount Fuji Lens | [`glass-03-japan-hero.png`](docs/screenshots/glass-03-japan-hero.png) |
| Kazakhstan — Steppe-Cyan Glass Hero & 145-Seat Kurultai | [`glass-04-kazakhstan-hero.png`](docs/screenshots/glass-04-kazakhstan-hero.png) |
| UAE — Emerald-Crimson Glass Hero & Sheikh Zayed Grand Mosque Lens | [`glass-05-uae-hero.png`](docs/screenshots/glass-05-uae-hero.png) |
| India Chapter III — Fluid-Glass Conduit & Morphing Evolution Rail | [`glass-06-india-chapters.png`](docs/screenshots/glass-06-india-chapters.png) |
| Knowledge Hub (`/knowledge`) — Rounded Glass 48-Flag FLIP Cluster | [`glass-07-knowledge.png`](docs/screenshots/glass-07-knowledge.png) |
| India — Frosted Light Mode (`data-theme="light"`, `0px` Overflow) | [`glass-08-india-light.png`](docs/screenshots/glass-08-india-light.png) |
| Mobile (`390×844`) — India Spatial Glass Hero (`0px` Overflow) | [`glass-09-mobile-india.png`](docs/screenshots/glass-09-mobile-india.png) |
| India — Uncovered Royal Bengal Tiger Cinema Portal | [`physics-01-india-tiger-uncovered-portal.png`](docs/screenshots/physics-01-india-tiger-uncovered-portal.png) |
| Japan — Uncovered Mount Fuji & Sakura Portal (`1920×938`) | [`physics-02-japan-fuji-sakura-portal.png`](docs/screenshots/physics-02-japan-fuji-sakura-portal.png) |
| Uzbekistan — Uncovered Registan of Samarkand Portal | [`physics-03-uzbekistan-registan-portal.png`](docs/screenshots/physics-03-uzbekistan-registan-portal.png) |
| Chapter I — 4-State `ConstitutionalPulseBoard` & Comparison Meters | [`physics-04-pulse-board-4-states.png`](docs/screenshots/physics-04-pulse-board-4-states.png) |
| Chapter III — Flowing Liquid-Light Conduit & 3D `Past → Present` Rail | [`physics-05-liquid-conduit-and-timeline.png`](docs/screenshots/physics-05-liquid-conduit-and-timeline.png) |
| Global 3D Earth (`144` Verified Media) & Dual-Row Specialty Ribbon | [`physics-06-global-vapor-globe-and-specialty-ribbon.png`](docs/screenshots/physics-06-global-vapor-globe-and-specialty-ribbon.png) |
| India — Royal Bengal Tiger Dual-Wing Theatrical Curtain | [`01-india-bengal-tiger-curtain-stage.png`](docs/screenshots/01-india-bengal-tiger-curtain-stage.png) |
| India — Vivid Indigo/Saffron Country Arena Revealed (Uncovered Sansad Bhavan) | [`02-india-vivid-country-arena-revealed.png`](docs/screenshots/02-india-vivid-country-arena-revealed.png) |
| Japan — Red-crowned Crane Curtain & Crimson Seam | [`03-japan-crane-curtain-and-crimson-arena.png`](docs/screenshots/03-japan-crane-curtain-and-crimson-arena.png) |
| Kazakhstan — Vivid Cyan Dark Arena & 145-Seat Kurultai Merger | [`04-kazakhstan-eagle-and-kurultai-merger.png`](docs/screenshots/04-kazakhstan-eagle-and-kurultai-merger.png) |
| 3D Past → Present Constitutional Evolution Rail | [`05-past-to-present-kinetic-timeline-and-ballot.png`](docs/screenshots/05-past-to-present-kinetic-timeline-and-ballot.png) |
| Global 3D Earth & Dual-Row Flag + National Wildlife Ribbon | [`06-global-3d-earth-and-dual-ribbon.png`](docs/screenshots/06-global-3d-earth-and-dual-ribbon.png) |
| Folded-Insert 2D Asia Map Unfold & Registration Marks (`+`) | [`alive-01-folded-map.png`](docs/screenshots/alive-01-folded-map.png) |
| India Chapter II — Hypothetical Seat Simulator (`310/543`, `272` & `362` ticks) | [`alive-02-india-simulator.png`](docs/screenshots/alive-02-india-simulator.png) |
| India Chapter IV — Scroll-Driven Single-Ink-Dot Ballot Journey | [`alive-03-india-ballot-journey.png`](docs/screenshots/alive-03-india-ballot-journey.png) |
| Kazakhstan 2026 Merger Showpiece — Before (`98 + 50 = 148`) | [`alive-04-kz-merger-before.png`](docs/screenshots/alive-04-kz-merger-before.png) |
| Kazakhstan 2026 Merger Showpiece — Mid-Flight (`50%`) | [`alive-06-kz-merger-mid.png`](docs/screenshots/alive-06-kz-merger-mid.png) |
| Kazakhstan 2026 Merger Showpiece — After (`145-Seat Kurultai`, 3 hollow rings) | [`alive-05-kz-merger-after.png`](docs/screenshots/alive-05-kz-merger-after.png) |
| Landing (`/`) — Sharp Hairline 3D Globe & Cartographic Legend | [`editorial-01-home.png`](docs/screenshots/editorial-01-home.png) |
| India — Federal Split Spread, Tricolor Rule & Uncovered Sansad Bhavan | [`editorial-02-india.png`](docs/screenshots/editorial-02-india.png) |
| Japan — Crimson *Tategaki* Panorama & Hatched Archipelago Plate | [`editorial-03-japan.png`](docs/screenshots/editorial-03-japan.png) |
| Kazakhstan — Swiss Hairline Grid & `145`-Seat Kurultai Strip | [`editorial-04-kazakhstan.png`](docs/screenshots/editorial-04-kazakhstan.png) |
| UAE — Archival Emerald Diptych & Uncovered Abu Dhabi Landmark | [`editorial-05-uae.png`](docs/screenshots/editorial-05-uae.png) |
| India Chapter II — Open Hairline Hemicycle & `50% + 1 (272)` Threshold | [`editorial-06-chapter2-hemicycle.png`](docs/screenshots/editorial-06-chapter2-hemicycle.png) |
| India Chapter III — Architectural Stepped Schematic (`I · II · III · IV`) | [`editorial-07-chapter3-schematic.png`](docs/screenshots/editorial-07-chapter3-schematic.png) |
| Knowledge Hub (`/knowledge`) — Flat Hairline 48-Flag FLIP Cluster | [`editorial-08-knowledge.png`](docs/screenshots/editorial-08-knowledge.png) |
| Mobile (`390×844`) — India Editorial Spread (`0px` Overflow) | [`editorial-09-mobile-india.png`](docs/screenshots/editorial-09-mobile-india.png) |

## Verification & Local Development

```powershell
# Verify 48-country dataset, integer seats, data_as_of persistence, clean captions & WCAG AA
python -m pytest scripts/test_asia_dataset.py -v

# Frontend typecheck, hardened Vitest suite (18/18), and code-split build (0 >500 KB warnings)
cd frontend
npx tsc --noEmit
npm test
npm run build
npm run dev -- --host 127.0.0.1 --port 5173
```

## Provenance & Deployment

Root [`vercel.json`](vercel.json) and [`frontend/vercel.json`](frontend/vercel.json) both support zero-config SPA deployment. Data curated from **IPU Parline** (`CC BY-NC-SA 4.0`), **Wikidata** (`CC0 1.0`), **Natural Earth 50m** (`world-atlas`), **International IDEA** references, and **96 HTTP-verified Wikimedia Commons** assets (full attributions in [`CREDITS.md`](CREDITS.md)).
