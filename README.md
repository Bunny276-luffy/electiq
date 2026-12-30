# ElectIQ // SOVEREIGN 48

A pure-frontend **Spatial Civic Atlas of all 48 Sovereign Asian Nations**, presenting verified constitutional charters, legislative chambers, electoral governance models, 70-language localized interfaces (with full RTL support), bespoke 48-country cultural atmospheric canvas animations, and 240+ Wikimedia Commons architectural photographs with zero backend dependencies.

## Architecture

- **Global Living Atlas (`/`)**
  - Solid opaque **`60-second` (`60,000ms` = `1.25s/nation`) Full-Bleed "The Living Atlas" Editorial Cinema Opening Film (`100vw × 100vh`)**: edge-to-edge architectural photography with double-buffered GPU crossfade + subtle slow Ken-Burns drift (zero rounded card box, zero neon badges, zero audio-equalizer bars), monotonic non-resetting `Date.now()` timer anchored on mount, delicate `1px` inset museum border frame, live coordinates, `Cormorant Garamond` serif country plate + native script + embedded golden SVG country border silhouette (`asia_geo.json`), razor-thin horizon hairline progress rule (`01 / 48 · 01% -> 100%`), `ArrowLeft`/`ArrowRight` scrubbing, `Skip Intro`, and **3-layer ref-counted scroll isolation** (`useOverlayScrollLock`) with `650ms` post-exit trackpad-inertia absorber so `window.scrollY === 0` is guaranteed.
  - Photorealistic **NASA-Textured 3D Planetary Earth** rendered identically in **both WebGL (`Three.js`) and high-speed `Uint32Array` Canvas-2D fallback** with `0.0°` spherical UV-to-border alignment, **zero pointer dots/pins/rings**, glowing luminous golden/accent border outlines on hover/selection/filter (`findAsiaCountryAtLatLon` `NaN`-safe raycasting), stable non-reinitializing renderer refs (`0` hover blackout frames), and `IntersectionObserver` + `document.hidden` sleep.
  - Hero backdrop enriched with concentric **celestial meridian/astrolabe rings**, coordinate tick hairlines, and deep-space starlight particles.
  - Clean dark-cinema `TopNav` (`Search`, `LanguageMenuPopover` for 70 languages, `Countries` dropdown, sound & motion controls).
  - Shake-free **2-Column Interactive 2D Asia Vector Map** with locked dimensions (`0px` layout shift), `75ms` hover hysteresis, clickable sovereign capital pins, and a docked side country inspector.
  - Sleek single-row **48-Flag Sovereign Ribbon** (`98s` linear glide, compact `3px 8px` pills, pauses on hover).
  - **True 3D Curved Cylindrical Ring Carousel** (`perspective: 2200px`, modular `47 <-> 0` wrap, drag-to-spin, shift+scroll, click-to-center, compositor-friendly zero-`backdrop-filter` cards, search, sub-region/EMB filters, `← / →` spin controls, and per-country border mini-maps).
- **48 Individual Country Exhibitions (`/country/:iso2`)**
  - 9 distinct React page architectures (`AxialColonnadeLayout`, `EastAsianScrollShojiLayout`, `CeremonialArchDiwanLayout`, `SteppeHorizonReformLayout`, `SwissCivicCatalogueLayout`, `TerracedSanctuaryCascadeLayout`, `PersianIwanChronicleLayout`, `ArtisanDiptychCourtyardLayout`, `NabataeanColonnadeLayout`).
  - Solid cultural-surface `3.2s` `0% -> 100%` scroll-gated title preloader and scroll-gated Opening Monument Screen.
  - 48 unique 3–4 layer `60 FPS` HTML5 `<canvas>` cultural atmospheric overlays (`countryAtmospherics48.ts`).
  - Sculpted architectural chamber visualizations (bicameral amphitheaters, 360° majlis rosette, Kazakhstan 2026 `98+50 -> 145` Kurultai morph, precision rotunda ring).
  - 70 locale JSON bundles including 11 RTL languages with LTR-isolated geographic borders and `CountryLanguageBar`.

## Local Development

```powershell
cd frontend
npm install
npm run dev
```

## Verification

```powershell
python -m pytest scripts/test_asia_dataset.py -v
cd frontend
npx tsc --noEmit
npm test
npm run build
```

## Current Screenshots

- [`docs/screenshots/01-living-atlas-start-1440.png`](./docs/screenshots/01-living-atlas-start-1440.png) — Full-bleed Living Atlas opening film (`Cambodia — Angkor Wat`, `05 / 48`, golden border silhouette, `1440×900`)
- [`docs/screenshots/01b-living-atlas-jo-1440.png`](./docs/screenshots/01b-living-atlas-jo-1440.png) — Jordan zero-person `Wadi Rum Protected Area` frame (`03 / 48`, `1440×900`)
- [`docs/screenshots/01c-living-atlas-after12s-1440.png`](./docs/screenshots/01c-living-atlas-after12s-1440.png) — Continuous playback proof past 12s (`Armenia`, `17 / 48 · 35%`, zero reset glitch)
- [`docs/screenshots/01d-living-atlas-cn-1440.png`](./docs/screenshots/01d-living-atlas-cn-1440.png) — China zero-person `Great Wall of China (Jinshanling)` frame (`04 / 48`, `1440×900`)
- [`docs/screenshots/02-globe-webgl-borders-1440.png`](./docs/screenshots/02-globe-webgl-borders-1440.png) — WebGL NASA 3D Earth with zero pointer dots and luminous golden border hover (`Turkey`, `1440×900`)
- [`docs/screenshots/03-globe-canvas2d-borders-1440.png`](./docs/screenshots/03-globe-canvas2d-borders-1440.png) — Forced Canvas-2D `Uint32Array` NASA 3D Earth with zero pointer dots and golden border hover (`India`, `1440×900`)
- [`docs/screenshots/04-living-atlas-mobile-360.png`](./docs/screenshots/04-living-atlas-mobile-360.png) — Mobile `360×800` full-bleed Living Atlas opening film

Media provenance and attributions are documented in [`CREDITS.md`](./CREDITS.md).
