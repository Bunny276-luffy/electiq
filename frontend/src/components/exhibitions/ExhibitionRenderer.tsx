import { AccordionLouverGallery } from './AccordionLouverGallery'
import { HoverIndexMorphStage } from './HoverIndexMorphStage'
import { FloatingArtSpreadCanvas } from './FloatingArtSpreadCanvas'
import { TriptychParallaxWindows } from './TriptychParallaxWindows'
import { FannedDepthDeck } from './FannedDepthDeck'
import { EditorialBentoShowcase } from './EditorialBentoShowcase'
import { Orbital3DRingStage } from './Orbital3DRingStage'
import type { ExhibitionStageProps } from './types'
import './exhibitions.css'

export type MultiImageMethod =
  | 'accordion_louver'
  | 'hover_index'
  | 'floating_spread'
  | 'triptych_windows'
  | 'fanned_deck'
  | 'editorial_bento'
  | 'orbital_ring'

export type PageVisualMethod = MultiImageMethod | 'split_horizon'

export interface ExhibitionRendererProps extends ExhibitionStageProps {
  method: MultiImageMethod
}

/**
 * Dispatches the assigned non-slider Awwwards exhibition engine for Pages 03–06.
 * Within every country, all 5 methods (Page 02–06) are strictly distinct!
 */
export function ExhibitionRenderer({ method, ...props }: ExhibitionRendererProps) {
  switch (method) {
    case 'accordion_louver':
      return <AccordionLouverGallery {...props} />
    case 'hover_index':
      return <HoverIndexMorphStage {...props} />
    case 'floating_spread':
      return <FloatingArtSpreadCanvas {...props} />
    case 'triptych_windows':
      return <TriptychParallaxWindows {...props} />
    case 'fanned_deck':
      return <FannedDepthDeck {...props} />
    case 'editorial_bento':
      return <EditorialBentoShowcase {...props} />
    case 'orbital_ring':
      return <Orbital3DRingStage {...props} />
    default:
      return <AccordionLouverGallery {...props} />
  }
}
