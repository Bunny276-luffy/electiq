import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, Cpu, FileCheck2, Layers, ShieldCheck, Stamp } from 'lucide-react'
import { formatVotingAge, getSystemArchetype } from '../../data/electoralData'
import { playBallotStamp, playEvmBeep, playNavClick } from '../../utils/webAudio'
import { useMotion } from '../../context/MotionContext'
import type { CountryRecord } from '../../types/electiq'

interface VotingHardwareSandboxProps {
  country: CountryRecord
}

function EvmVvpatSimulator({ country }: { country: CountryRecord }) {
  const { reduced } = useMotion()
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null)
  const [status, setStatus] = useState<'ready' | 'printing' | 'recorded'>('ready')

  const slots = [
    { id: 1, name: 'Candidate A', symbol: 'Sun' },
    { id: 2, name: 'Candidate B', symbol: 'Tree' },
    { id: 3, name: 'Candidate C', symbol: 'River' },
    { id: 4, name: 'NOTA (None of Above)', symbol: '—' },
  ]

  const castVote = (id: number) => {
    if (status === 'printing') return
    setSelectedSlot(id)
    setStatus('printing')
    playEvmBeep()
    window.setTimeout(() => setStatus('recorded'), reduced ? 50 : 750)
  }

  const chosen = slots.find((s) => s.id === selectedSlot)

  return (
    <div className="sandbox-card" data-sandbox="evm-vvpat">
      <div className="sandbox-head">
        <div>
          <div className="story-kicker"><Cpu size={12} style={{ verticalAlign: -1, marginRight: 4 }} /> Interactive Hardware Sandbox</div>
          <h4 className="sandbox-title">EVM Ballot Unit &amp; VVPAT Paper Slip Simulator</h4>
          <p className="story-muted" style={{ marginTop: 4 }}>
            Educational demo matching {country.name}’s electronic voting + visible paper audit trail (not real candidates).
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setSelectedSlot(null)
            setStatus('ready')
            playNavClick()
          }}
        >
          Reset Unit
        </button>
      </div>

      <div className="evm-rig">
        <div className="evm-ballot-unit">
          <div className="evm-unit-bar">
            <span>BALLOT UNIT</span>
            <span className={`evm-led ${status === 'ready' ? 'is-green' : 'is-amber'}`}>
              {status === 'ready' ? 'READY' : status === 'printing' ? 'BUSY' : 'CAST'}
            </span>
          </div>
          {slots.map((s) => {
            const active = selectedSlot === s.id
            return (
              <div key={s.id} className={`evm-row ${active ? 'is-selected' : ''}`}>
                <span className="evm-slot-num tabular-nums">{s.id}</span>
                <div className="evm-slot-info">
                  <strong>{s.name}</strong>
                  <span>Symbol: {s.symbol}</span>
                </div>
                <span className={`evm-row-led ${active ? 'is-lit' : ''}`} aria-hidden="true" />
                <button
                  type="button"
                  className="evm-press-btn"
                  aria-label={`Cast demo EVM vote for ${s.name}`}
                  aria-pressed={active}
                  onClick={() => castVote(s.id)}
                >
                  Press
                </button>
              </div>
            )
          })}
        </div>

        <div className="vvpat-window">
          <div className="evm-unit-bar">
            <span>VVPAT GLASS</span>
            <span>7-SEC VERIFY</span>
          </div>
          <div className="vvpat-glass-bay">
            {chosen ? (
              <motion.div
                key={`slip-${chosen.id}`}
                className="vvpat-paper-slip"
                initial={reduced ? undefined : { y: -64, opacity: 0.4 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: reduced ? 0 : 0.48, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="vvpat-slip-kicker">VERIFIED PAPER SLIP</div>
                <div className="vvpat-slip-name">{chosen.name}</div>
                <div className="vvpat-slip-sym">Symbol: {chosen.symbol} · Slot #{chosen.id}</div>
                <div className="vvpat-slip-foot">
                  <CheckCircle2 size={12} /> {status === 'recorded' ? 'Dropped in sealed box' : 'Printing slip…'}
                </div>
              </motion.div>
            ) : (
              <div className="vvpat-empty">Press any blue button to view the printed verification slip behind glass.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function PaperBallotSandbox({ country }: { country: CountryRecord }) {
  const { reduced } = useMotion()
  const [stage, setStage] = useState<'blank' | 'stamped' | 'folded' | 'deposited'>('blank')
  const [pick, setPick] = useState<string>('List A — Demo Slate')

  const advance = () => {
    playBallotStamp()
    setStage((s) => (s === 'blank' ? 'stamped' : s === 'stamped' ? 'folded' : s === 'folded' ? 'deposited' : 'blank'))
  }

  return (
    <div className="sandbox-card" data-sandbox="paper-ballot">
      <div className="sandbox-head">
        <div>
          <div className="story-kicker"><Stamp size={12} style={{ verticalAlign: -1, marginRight: 4 }} /> Tactile Paper Ballot Physics</div>
          <h4 className="sandbox-title">Stamp, Fold &amp; Drop Ballot Box Sandbox</h4>
          <p className="story-muted" style={{ marginTop: 4 }}>
            Step through {country.name}’s physical ballot workflow: mark/stamp choice, fold for secrecy, drop in the sealed box.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={advance}>
          {stage === 'blank' && '1. Stamp Ballot'}
          {stage === 'stamped' && '2. Fold Paper'}
          {stage === 'folded' && '3. Drop in Box'}
          {stage === 'deposited' && 'Reset Paper Ballot'}
        </button>
      </div>

      <div className="paper-arena">
        <div className="paper-options">
          {['List A — Demo Slate', 'List B — Demo Slate', 'Independent — Local'].map((opt) => (
            <button
              key={opt}
              type="button"
              className={`paper-opt-chip ${pick === opt ? 'is-active' : ''}`}
              disabled={stage !== 'blank'}
              onClick={() => {
                setPick(opt)
                playNavClick()
              }}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="paper-stage-wrap">
          <motion.div
            className={`paper-sheet stage-${stage}`}
            animate={
              reduced
                ? undefined
                : stage === 'folded'
                  ? { scaleY: 0.42, rotateX: 48, y: 8 }
                  : stage === 'deposited'
                    ? { scaleY: 0.34, y: 74, opacity: 0.15 }
                    : { scaleY: 1, rotateX: 0, y: 0, opacity: 1 }
            }
            transition={{ duration: reduced ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="paper-sheet-kicker">DEMO BALLOT · {country.iso2}</div>
            <div className="paper-sheet-pick">{pick}</div>
            {stage !== 'blank' && (
              <div className="paper-stamp-mark" aria-label="Ballot stamped">
                ✓ STAMPED
              </div>
            )}
          </motion.div>

          <div className="ballot-box-slot">
            <div className="ballot-box-slit" />
            <span>{stage === 'deposited' ? 'Ballot Safely Deposited ✓' : 'Translucent Sealed Ballot Box'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function DualVoteSandbox({ country }: { country: CountryRecord }) {
  const [localVote, setLocalVote] = useState<'A' | 'B' | 'C'>('A')
  const [partyVote, setPartyVote] = useState<'A' | 'B' | 'C'>('B')

  const isSplit = localVote !== partyVote

  return (
    <div className="sandbox-card" data-sandbox="dual-vote">
      <div className="sandbox-head">
        <div>
          <div className="story-kicker"><Layers size={12} style={{ verticalAlign: -1, marginRight: 4 }} /> Mixed / Dual-Ballot Sandbox</div>
          <h4 className="sandbox-title">Split-Ticket Constituency + Party-List Simulator</h4>
          <p className="story-muted" style={{ marginTop: 4 }}>
            In {country.name}’s mixed framework, voters cast two separate choices. Try splitting your ticket below.
          </p>
        </div>
      </div>

      <div className="dual-vote-grid">
        <div className="dual-vote-col">
          <div className="story-kicker">Ballot 1 · Local Constituency Seat</div>
          <div className="dual-vote-btns">
            {(['A', 'B', 'C'] as const).map((k) => (
              <button
                key={k}
                type="button"
                className={`paper-opt-chip ${localVote === k ? 'is-active' : ''}`}
                aria-pressed={localVote === k}
                onClick={() => {
                  setLocalVote(k)
                  playNavClick()
                }}
              >
                Local Candidate {k}
              </button>
            ))}
          </div>
        </div>

        <div className="dual-vote-col">
          <div className="story-kicker">Ballot 2 · National Party-List PR</div>
          <div className="dual-vote-btns">
            {(['A', 'B', 'C'] as const).map((k) => (
              <button
                key={k}
                type="button"
                className={`paper-opt-chip ${partyVote === k ? 'is-active' : ''}`}
                aria-pressed={partyVote === k}
                onClick={() => {
                  setPartyVote(k)
                  playNavClick()
                }}
              >
                Party List {k}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="dual-vote-result">
        <FileCheck2 size={15} style={{ color: 'var(--country-primary)', flexShrink: 0 }} />
        <span>
          <strong>{isSplit ? 'Split Ticket Cast:' : 'Straight Ticket Cast:'}</strong> Local district vote goes to{' '}
          <strong>Candidate {localVote}</strong> <ArrowRight size={12} style={{ verticalAlign: -2 }} /> PR pool credit goes to{' '}
          <strong>Party {partyVote}</strong>.
        </span>
      </div>
    </div>
  )
}

function ConsultativeSwitchboard({ country }: { country: CountryRecord }) {
  const [age, setAge] = useState(22)
  const [isCitizen, setIsCitizen] = useState(true)

  const checkResult = () => {
    if (!isCitizen) return { ok: false, text: 'Citizenship is required for national/municipal civic rolls.' }
    if (country.iso2 === 'AE') {
      return age >= 25
        ? { ok: true, text: 'Meets 25+ age threshold if selected to an Emirate Electoral College (20 of 40 seats).' }
        : { ok: false, text: 'Under 25 — Emirate Electoral College rules require age 25+.' }
    }
    if (country.iso2 === 'SA' || country.iso2 === 'QA') {
      return age >= 18
        ? { ok: true, text: 'No direct national parliament ballot; meets 18+ age threshold for local municipal council votes when held.' }
        : { ok: false, text: 'Under 18 — municipal voting begins at age 18.' }
    }
    if (country.iso2 === 'CN') {
      return age >= 18
        ? { ok: true, text: 'Eligible to vote directly for township/county congresses, which indirectly elect higher assemblies up to the NPC.' }
        : { ok: false, text: 'Under 18 — direct local congress voting begins at age 18.' }
    }
    return {
      ok: false,
      text: `${country.name} currently operates under an appointed, suspended, or transitional framework with no active direct national ballot.`,
    }
  }

  const res = checkResult()

  return (
    <div className="sandbox-card" data-sandbox="consultative-switchboard">
      <div className="sandbox-head">
        <div>
          <div className="story-kicker"><ShieldCheck size={12} style={{ verticalAlign: -1, marginRight: 4 }} /> Eligibility &amp; Council Switchboard</div>
          <h4 className="sandbox-title">Interactive Civic Participation Check</h4>
          <p className="story-muted" style={{ marginTop: 4 }}>
            Reference age: <strong>{formatVotingAge(country)}</strong>. Adjust citizen status to verify how {country.name}’s council framework applies.
          </p>
        </div>
      </div>

      <div className="switchboard-controls">
        <label className="switchboard-field">
          <span>Age: <strong className="tabular-nums">{age}</strong></span>
          <input
            type="range"
            min={16}
            max={45}
            value={age}
            onChange={(e) => setAge(Number(e.target.value))}
            aria-label="Test citizen age eligibility"
            className="story-range"
          />
        </label>

        <button
          type="button"
          className={`paper-opt-chip ${isCitizen ? 'is-active' : ''}`}
          aria-pressed={isCitizen}
          onClick={() => {
            setIsCitizen((v) => !v)
            playNavClick()
          }}
        >
          {isCitizen ? 'Citizen: Yes' : 'Citizen: No'}
        </button>
      </div>

      <div className={`story-sim-outcome tone-${res.ok ? 'mid' : 'low'}`} style={{ marginTop: 12 }}>
        <strong>{res.text}</strong>
      </div>
    </div>
  )
}

export function VotingHardwareSandbox({ country }: VotingHardwareSandboxProps) {
  const arch = getSystemArchetype(country)
  const isEvm = country.iso2 === 'IN' || country.iso2 === 'BT'
  const isConsultative =
    ['SA', 'AE', 'BN', 'QA', 'CN', 'AF', 'SY', 'KP', 'MM', 'KW', 'PS', 'YE'].includes(country.iso2) ||
    country.emb.emb_model === 'Consultative / Municipal Framework'
  const isDual =
    arch === 'parallel' || ['JP', 'KR', 'TH', 'NP', 'PH', 'UZ', 'TJ', 'MN', 'JO'].includes(country.iso2)

  if (isEvm) return <EvmVvpatSimulator country={country} />
  if (isConsultative) return <ConsultativeSwitchboard country={country} />
  if (isDual) {
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <DualVoteSandbox country={country} />
        <PaperBallotSandbox country={country} />
      </div>
    )
  }
  return <PaperBallotSandbox country={country} />
}
