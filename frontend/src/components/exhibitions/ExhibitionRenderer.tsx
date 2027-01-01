import { StickyMonographGallery } from './StickyMonographGallery'
import { ZigZagBroadsheetGallery } from './ZigZagBroadsheetGallery'
import { PanoramicMuseumGallery } from './PanoramicMuseumGallery'
import { CinemaReelGallery } from './CinemaReelGallery'
import { SteppedSpreadGallery } from './SteppedSpreadGallery'
import type { ExhibitionStageProps } from './types'
import './exhibitions.css'

export type MultiImageMethod =
  | 'sticky_monograph'
  | 'zigzag_broadsheet'
  | 'panoramic_museum'
  | 'cinema_reel'
  | 'stepped_spread'

export type PageVisualMethod = MultiImageMethod | 'split_horizon'

export interface ExhibitionRendererProps extends ExhibitionStageProps {
  method: MultiImageMethod
}

/**
 * Dispatches one of 5 image-safe, unobstructed, full-frame editorial flows.
 * Zero squished slivers, zero tilted overlaps, zero truncated titles!
 */
export function ExhibitionRenderer({ method, ...props }: ExhibitionRendererProps) {
  switch (method) {
    case 'sticky_monograph':
      return <StickyMonographGallery {...props} />
    case 'zigzag_broadsheet':
      return <ZigZagBroadsheetGallery {...props} />
    case 'panoramic_museum':
      return <PanoramicMuseumGallery {...props} />
    case 'cinema_reel':
      return <CinemaReelGallery {...props} />
    case 'stepped_spread':
      return <SteppedSpreadGallery {...props} />
    default:
      return <ZigZagBroadsheetGallery {...props} />
  }
}
