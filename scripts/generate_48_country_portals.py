#!/usr/bin/env python3
"""
Generate 48 individual React.lazy() country portal chunk files inside
frontend/src/asiatica/portals/<ISO2>.tsx plus lazyPortalRegistry.ts so every
single sovereign Asian nation loads instantaneously in its own code-split chunk.
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "frontend" / "src" / "data" / "asia48TechManifest.ts"
OUT_DIR = ROOT / "frontend" / "src" / "asiatica" / "portals"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def main():
    txt = MANIFEST_PATH.read_text(encoding="utf-8")
    matches = re.findall(r"\[(\d+),'([A-Z]{2})','([^']+)'", txt)
    assert len(matches) == 48, f"Expected 48 entries, got {len(matches)}"

    for order_str, iso, name in matches:
        code = f"""import {{ getCountryByIso2 }} from '../../data/electoralData'
import {{ getCountryTechManifest }} from '../../data/asia48TechManifest'
import {{ AsiaticaCountryPortal }} from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #{int(order_str):02d}: {name} ({iso})
 */
export default function Portal{iso}() {{
  const country = getCountryByIso2('{iso}')
  const manifest = getCountryTechManifest('{iso}')
  if (!country) return null
  return <AsiaticaCountryPortal country={{country}} manifest={{manifest}} />
}}
"""
        (OUT_DIR / f"{iso}.tsx").write_text(code, encoding="utf-8")

    # Write lazy registry
    lines = [
        "import { lazy, type ComponentType, type LazyExoticComponent } from 'react'",
        "",
        "/**",
        " * Declarative React.lazy() registry for all 48 sovereign Asian country portals.",
        " * Guarantees every country ships as its own zero-backend Vite code-split chunk.",
        " */",
        "export const LAZY_PORTAL_REGISTRY: Record<string, LazyExoticComponent<ComponentType>> = {",
    ]
    for _, iso, _ in matches:
        lines.append(f"  {iso}: lazy(() => import('./portals/{iso}')),")
    lines.append("}")
    lines.append("")
    lines.append("export function getLazyPortal(iso2: string | undefined): LazyExoticComponent<ComponentType> | null {")
    lines.append("  if (!iso2) return null")
    lines.append("  return LAZY_PORTAL_REGISTRY[iso2.toUpperCase()] ?? null")
    lines.append("}")
    lines.append("")

    (ROOT / "frontend" / "src" / "asiatica" / "lazyPortalRegistry.ts").write_text(
        "\n".join(lines), encoding="utf-8"
    )
    print(f"Generated {len(matches)} lazy country portal chunks + lazyPortalRegistry.ts")


if __name__ == "__main__":
    main()
