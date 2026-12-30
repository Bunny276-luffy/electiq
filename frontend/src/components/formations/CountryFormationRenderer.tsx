import './formations.css'
import { AxialColonnadeLayout } from './AxialColonnadeLayout'
import { EastAsianScrollShojiLayout } from './EastAsianScrollShojiLayout'
import { CeremonialArchDiwanLayout } from './CeremonialArchDiwanLayout'
import { SteppeHorizonReformLayout } from './SteppeHorizonReformLayout'
import { SwissCivicCatalogueLayout } from './SwissCivicCatalogueLayout'
import { TerracedSanctuaryCascadeLayout } from './TerracedSanctuaryCascadeLayout'
import { PersianIwanChronicleLayout } from './PersianIwanChronicleLayout'
import { ArtisanDiptychCourtyardLayout } from './ArtisanDiptychCourtyardLayout'
import { NabataeanColonnadeLayout } from './NabataeanColonnadeLayout'
import type { FormationProps } from './formationShared'

/**
 * Dispatches each of the 48 sovereign Asian nations to its assigned
 * real React JSX page architecture (Formations 01..09).
 */
export function CountryFormationRenderer(props: FormationProps) {
  switch (props.blueprint.formationId) {
    case 1:
      return <AxialColonnadeLayout {...props} />
    case 2:
      return <EastAsianScrollShojiLayout {...props} />
    case 3:
      return <CeremonialArchDiwanLayout {...props} />
    case 4:
      return <SteppeHorizonReformLayout {...props} />
    case 5:
      return <SwissCivicCatalogueLayout {...props} />
    case 6:
      return <TerracedSanctuaryCascadeLayout {...props} />
    case 7:
      return <PersianIwanChronicleLayout {...props} />
    case 8:
      return <ArtisanDiptychCourtyardLayout {...props} />
    case 9:
      return <NabataeanColonnadeLayout {...props} />
    default:
      return <AxialColonnadeLayout {...props} />
  }
}
