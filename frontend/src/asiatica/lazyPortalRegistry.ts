import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

/**
 * Declarative React.lazy() registry for all 48 sovereign Asian country portals.
 * Guarantees every country ships as its own zero-backend Vite code-split chunk.
 */
export const LAZY_PORTAL_REGISTRY: Record<string, LazyExoticComponent<ComponentType>> = {
  IN: lazy(() => import('./portals/IN')),
  NP: lazy(() => import('./portals/NP')),
  BT: lazy(() => import('./portals/BT')),
  LK: lazy(() => import('./portals/LK')),
  MV: lazy(() => import('./portals/MV')),
  BD: lazy(() => import('./portals/BD')),
  PK: lazy(() => import('./portals/PK')),
  AF: lazy(() => import('./portals/AF')),
  IR: lazy(() => import('./portals/IR')),
  JP: lazy(() => import('./portals/JP')),
  CN: lazy(() => import('./portals/CN')),
  KR: lazy(() => import('./portals/KR')),
  KP: lazy(() => import('./portals/KP')),
  MN: lazy(() => import('./portals/MN')),
  ID: lazy(() => import('./portals/ID')),
  TH: lazy(() => import('./portals/TH')),
  VN: lazy(() => import('./portals/VN')),
  MY: lazy(() => import('./portals/MY')),
  SG: lazy(() => import('./portals/SG')),
  PH: lazy(() => import('./portals/PH')),
  KH: lazy(() => import('./portals/KH')),
  MM: lazy(() => import('./portals/MM')),
  LA: lazy(() => import('./portals/LA')),
  BN: lazy(() => import('./portals/BN')),
  TL: lazy(() => import('./portals/TL')),
  KZ: lazy(() => import('./portals/KZ')),
  UZ: lazy(() => import('./portals/UZ')),
  TM: lazy(() => import('./portals/TM')),
  KG: lazy(() => import('./portals/KG')),
  TJ: lazy(() => import('./portals/TJ')),
  TR: lazy(() => import('./portals/TR')),
  SA: lazy(() => import('./portals/SA')),
  AE: lazy(() => import('./portals/AE')),
  QA: lazy(() => import('./portals/QA')),
  OM: lazy(() => import('./portals/OM')),
  KW: lazy(() => import('./portals/KW')),
  BH: lazy(() => import('./portals/BH')),
  JO: lazy(() => import('./portals/JO')),
  LB: lazy(() => import('./portals/LB')),
  SY: lazy(() => import('./portals/SY')),
  IQ: lazy(() => import('./portals/IQ')),
  YE: lazy(() => import('./portals/YE')),
  PS: lazy(() => import('./portals/PS')),
  IL: lazy(() => import('./portals/IL')),
  CY: lazy(() => import('./portals/CY')),
  GE: lazy(() => import('./portals/GE')),
  AM: lazy(() => import('./portals/AM')),
  AZ: lazy(() => import('./portals/AZ')),
}

export function getLazyPortal(iso2: string | undefined): LazyExoticComponent<ComponentType> | null {
  if (!iso2) return null
  return LAZY_PORTAL_REGISTRY[iso2.toUpperCase()] ?? null
}
