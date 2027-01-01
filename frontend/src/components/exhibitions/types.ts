export interface ExhibitionPlate {
  id: string
  kicker: string
  title: string
  description: string
  url: string
  alt: string
  badge?: string
  credit?: string
}

export interface ExhibitionStageProps {
  items: ExhibitionPlate[]
  accentHex: string
  secondaryHex?: string
  stageKey: string
  reduced?: boolean
  nativeHint?: string
}
