import { useAtlasStore, type MultiverseMode } from '../store/useAtlasStore'

let sharedCtx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!useAtlasStore.getState().soundEnabled) return null
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  try {
    if (!sharedCtx) sharedCtx = new Ctor()
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {})
    }
    return sharedCtx
  } catch {
    return null
  }
}

export function playTone(
  freq: number,
  duration = 0.08,
  type: OscillatorType = 'sine',
  gainPeak = 0.045,
  endFreq?: number
): void {
  const ctx = getCtx()
  if (!ctx) return
  try {
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration)
    }
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  } catch {
    // ignore Web Audio failure silently
  }
}

export function playNavClick(): void {
  playTone(540, 0.045, 'triangle', 0.03, 320)
}

export function playMorphHarmonic(mode: MultiverseMode): void {
  const chords: Record<MultiverseMode, number[]> = {
    globe: [220, 329.63, 440],
    subregions: [261.63, 392, 523.25],
    clusters: [293.66, 440, 587.33],
  }
  const notes = chords[mode]
  notes.forEach((n, idx) => {
    window.setTimeout(() => playTone(n, 0.36, 'sine', 0.026), idx * 55)
  })
}

export function playEvmBeep(): void {
  // Short authentic EVM confirmation tone (~1180 Hz)
  playTone(1180, 0.28, 'square', 0.03)
}

export function playBallotStamp(): void {
  playTone(165, 0.09, 'triangle', 0.06, 72)
  window.setTimeout(() => playTone(880, 0.03, 'sine', 0.018, 420), 40)
}

export function playQuizFeedback(correct: boolean): void {
  if (correct) {
    playTone(523.25, 0.12, 'sine', 0.04)
    window.setTimeout(() => playTone(659.25, 0.18, 'sine', 0.04), 80)
  } else {
    playTone(246.94, 0.18, 'triangle', 0.038, 185)
  }
}

export function playCurtainWhoosh(): void {
  playTone(180, 0.42, 'sine', 0.022, 420)
}
