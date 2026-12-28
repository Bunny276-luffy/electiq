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

## Showcase Screenshots

| View | Capture |
| --- | --- |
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

# Frontend typecheck, hardened Vitest suite (16/16), and code-split build (0 >500 KB warnings)
cd frontend
npx tsc --noEmit
npm test
npm run build
npm run dev -- --host 127.0.0.1 --port 5173
```

## Provenance & Deployment

Root [`vercel.json`](vercel.json) and [`frontend/vercel.json`](frontend/vercel.json) both support zero-config SPA deployment. Data curated from **IPU Parline** (`CC BY-NC-SA 4.0`), **Wikidata** (`CC0 1.0`), **Natural Earth 50m** (`world-atlas`), **International IDEA** references, and **96 HTTP-verified Wikimedia Commons** assets (full attributions in [`CREDITS.md`](CREDITS.md)).
