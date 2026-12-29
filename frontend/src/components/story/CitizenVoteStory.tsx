import { useState } from 'react'
import { CheckCircle2, ClipboardList, ExternalLink, Landmark, Vote } from 'lucide-react'
import {
  formatCompulsory,
  formatPrimarySeats,
  formatTermYears,
  formatVotingAge,
  getSystemArchetype,
} from '../../data/electoralData'
import { VotingHardwareSandbox } from './VotingHardwareSandbox'
import type { CountryRecord } from '../../types/electiq'

interface VoteStep {
  num: string
  title: string
  summary: string
  detail: string
}

const APPOINTED_FLOWS: Record<string, { heading: string; intro: string; steps: VoteStep[] }> = {
  SA: {
    heading: 'How Representatives Are Chosen in Saudi Arabia',
    intro: 'Saudi Arabia has no national parliament ballot. The King appoints the national advisory council, while adults 18+ vote in local city councils.',
    steps: [
      { num: '1', title: 'National Rulebook', summary: '1992 Basic Law', detail: 'Establishes an appointed advisory council instead of national party elections.' },
      { num: '2', title: 'Royal Appointment', summary: '150 members + Speaker', detail: 'The King selects every member of the Majlis Ash-Shura.' },
      { num: '3', title: 'Local City Voting', summary: 'Age 18+ citizens', detail: 'Men and women vote in municipal council elections when held.' },
      { num: '4', title: 'Announcing & Review', summary: 'Advisory council', detail: 'Reviews proposed laws, budgets, and treaties.' },
    ],
  },
  BN: {
    heading: 'How Representatives Are Chosen in Brunei',
    intro: 'National parliament elections have been paused since 1962. Members of the Legislative Council are appointed by the Sultan.',
    steps: [
      { num: '1', title: '1959 Constitution', summary: 'National polls paused', detail: 'Emergency rules suspended direct parliamentary voting in 1962.' },
      { num: '2', title: 'Appointment', summary: 'Up to 45 seats', detail: 'The Sultan appoints council members across titled and district roles.' },
      { num: '3', title: 'Local Village Votes', summary: 'Community level', detail: 'Local village heads are chosen with Ministry of Home Affairs oversight.' },
      { num: '4', title: 'Annual Review', summary: 'Budget sessions', detail: 'Members meet yearly to review national spending and policies.' },
    ],
  },
  AE: {
    heading: 'How Representatives Are Chosen in the UAE',
    intro: 'Half of the 40-seat council is appointed by the Rulers; half is elected by a selected voter group (not all citizens).',
    steps: [
      { num: '1', title: 'Selected Voter Group', summary: 'Age 25+ list', detail: 'Each Emirate’s Ruler chooses which citizens join the electoral college.' },
      { num: '2', title: 'Electronic Voting', summary: '20 elected seats', detail: 'College voters cast digital ballots managed by the National Election Committee.' },
      { num: '3', title: 'Ruler Appointments', summary: '20 appointed seats', detail: 'Emirate Rulers appoint the remaining half of the council.' },
      { num: '4', title: 'Checking & Results', summary: '4-year term', detail: 'The 40-member council reviews federal bills and debates policy.' },
    ],
  },
  QA: {
    heading: 'How Representatives Are Chosen in Qatar',
    intro: 'Since the November 2024 referendum, Shura Council seats are appointed by the Emir, while local city elections remain separate.',
    steps: [
      { num: '1', title: '2024 Rule Change', summary: 'Approved by referendum', detail: 'Replaced direct national Shura Council voting with appointment.' },
      { num: '2', title: 'Emir Appointment', summary: '49 seats', detail: 'The Emir appoints national Shura Council members.' },
      { num: '3', title: 'Local City Polls', summary: 'Age 18+ citizens', detail: 'The Ministry of Interior runs municipal council elections separately.' },
      { num: '4', title: 'Announcing & Review', summary: 'Advisory role', detail: 'Reviews draft laws, national budgets, and plans.' },
    ],
  },
  CN: {
    heading: 'How Representatives Are Chosen in China',
    intro: 'Citizens vote directly only in town and county elections. Higher assemblies—up to the National People’s Congress—are chosen step by step.',
    steps: [
      { num: '1', title: 'Local Voter List', summary: 'Age 18+ citizens', detail: 'Citizens vote directly for town and county congress deputies.' },
      { num: '2', title: 'Inside the Voting Booth', summary: 'Paper ballot', detail: 'Direct local ballots are counted at township and county level.' },
      { num: '3', title: 'Next Layer Up', summary: 'Indirect picking', detail: 'Local assemblies elect city and provincial congress deputies, who elect the NPC.' },
      { num: '4', title: 'Checking & Results', summary: '5-year term', detail: 'A Standing Committee manages laws between full national sessions.' },
    ],
  },
  AF: {
    heading: 'How Representatives Are Chosen in Afghanistan',
    intro: 'Afghanistan’s 2004 constitution, election commission, and parliament have been suspended since August 2021. No national votes are active.',
    steps: [
      { num: '1', title: '2004 Rules Paused', summary: 'Since August 2021', detail: 'Former election commission is currently dissolved or suspended.' },
      { num: '2', title: 'No Active Voting', summary: 'No scheduled ballot', detail: 'Last recorded lower-house vote occurred in October 2018.' },
      { num: '3', title: 'Suspended Houses', summary: '250 + 102 historical', detail: 'Global records list both chambers as suspended.' },
      { num: '4', title: 'UN Flag Status', summary: '2013–2021 tricolor', detail: 'UN Headquarters continues flying the Islamic Republic tricolor.' },
    ],
  },
  KP: {
    heading: 'How Representatives Are Selected in North Korea',
    intro: 'Single-candidate constituency voting is compulsory and state-guided under the Central Election Guidance Committee.',
    steps: [
      { num: '1', title: 'Mandatory Voter Roll', summary: 'Age 17+ citizens', detail: 'All eligible citizens aged 17 and above are required to participate.' },
      { num: '2', title: 'Single-Nominee Ballot', summary: 'Pre-approved list', detail: 'Ballots present one pre-approved candidate per constituency.' },
      { num: '3', title: '5-Year Assembly Term', summary: '687 statutory seats', detail: 'Forms the unicameral Supreme People’s Assembly (Choe Go In Min Hoe Ui).' },
      { num: '4', title: 'Standing Committee', summary: 'State portal oversight', detail: 'Presidium manages legislative business between full sessions.' },
    ],
  },
  MM: {
    heading: 'Legislative Status in Myanmar',
    intro: 'Both chambers of the Assembly of the Union have been suspended since February 2021; last nationwide poll recognized by IPU was November 2020.',
    steps: [
      { num: '1', title: '2008 Constitution', summary: 'Suspended since 2021', detail: 'Military takeover in February 2021 suspended the seated legislature.' },
      { num: '2', title: 'No Active National Poll', summary: 'Chambers suspended', detail: 'Union Election Commission was reconstituted by the State Administration Council.' },
      { num: '3', title: 'Bicameral Cap', summary: '440 + 224 seats', detail: '2008 framework sets 25% military-appointed seats in each house when active.' },
      { num: '4', title: 'Current IPU Status', summary: 'Suspended', detail: 'IPU Parline marks both Pyithu Hluttaw and Amyotha Hluttaw as suspended.' },
    ],
  },
  KW: {
    heading: 'Legislative Status in Kuwait',
    intro: 'Kuwait’s National Assembly was dissolved and several constitutional articles suspended in May 2024 for up to four years.',
    steps: [
      { num: '1', title: '1962 Constitution', summary: 'Suspended May 2024', detail: 'Amiri decree dissolved parliament and paused assembly sessions.' },
      { num: '2', title: 'Electoral Framework', summary: '5 districts (SNTV)', detail: 'When active, citizens 21+ elect 50 MPs via single non-transferable vote.' },
      { num: '3', title: 'Ex-Officio Ministers', summary: 'Up to 15–16 seats', detail: 'Appointed cabinet ministers sit alongside elected MPs (65 statutory total).' },
      { num: '4', title: 'Current IPU Status', summary: 'Suspended', detail: 'IPU Parline marks Majles Al-Ommah as suspended pending constitutional review.' },
    ],
  },
  PS: {
    heading: 'Legislative Status in Palestine',
    intro: 'National legislative elections have not been held since January 2006; the Palestinian Legislative Council was dissolved in 2018.',
    steps: [
      { num: '1', title: 'Basic Law & 2005 Act', summary: 'Administered by CEC', detail: 'Central Elections Commission maintains voter rolls and ran 2021–2022 West Bank municipal polls.' },
      { num: '2', title: '2018 Dissolution', summary: 'No active PLC', detail: 'Constitutional Court dissolved the 132-seat Palestinian Legislative Council in 2018.' },
      { num: '3', title: 'Last National Vote', summary: 'January 2006', detail: 'Voting was voluntary when national legislative elections were held.' },
      { num: '4', title: 'IPU Parline Record', summary: 'Not seated', detail: 'No active national parliamentary chamber is currently recorded in IPU Parline.' },
    ],
  },
  SY: {
    heading: 'How Representatives Are Chosen in Syria',
    intro: 'Following the December 2024 transition, Syria operates under a 2025 Transitional Constitutional Declaration rather than standard nationwide direct polls.',
    steps: [
      { num: '1', title: '2025 Declaration', summary: 'Transitional framework', detail: 'Replaced the suspended 250-seat chamber with transitional legislative rules.' },
      { num: '2', title: 'Electoral Selection', summary: 'Indirect / college', detail: 'Higher Committee oversees transitional indirect selection pending a permanent constitution.' },
      { num: '3', title: 'People’s Assembly', summary: '210 statutory seats', detail: 'IPU Parline tracks 210 statutory seats (206 current) in the transitional assembly.' },
      { num: '4', title: 'UN Flag Update', summary: 'April 2025', detail: 'Three-star independence flag was raised at UN Headquarters in April 2025.' },
    ],
  },
  YE: {
    heading: 'Legislative Status in Yemen',
    intro: 'Yemen has held no national parliamentary election since April 2003 due to prolonged conflict and institutional division; mandates remain extended.',
    steps: [
      { num: '1', title: '1991 Constitution', summary: 'SCER framework', detail: 'Supreme Commission for Elections and Referendum oversees electoral law when active.' },
      { num: '2', title: 'Last National Poll', summary: 'April 2003', detail: 'No nationwide parliamentary ballot has been held since 2003.' },
      { num: '3', title: 'Extended Mandates', summary: '301 + 111 seats', detail: 'House of Representatives mandates have been extended since 2009; Shura Council is appointed.' },
      { num: '4', title: 'Current Reality', summary: 'Suspended cycle', detail: 'Conflict and institutional division prevent active national polling.' },
    ],
  },
}

const ICONS = [ClipboardList, Vote, Landmark, CheckCircle2]

export function CitizenVoteStory({ country }: { country: CountryRecord }) {
  const [selected, setSelected] = useState(0)
  const special = APPOINTED_FLOWS[country.iso2]
  const arch = getSystemArchetype(country)
  const isSpecial = Boolean(special) || country.emb.emb_model === 'Consultative / Municipal Framework' || arch === 'indirect'

  const heading = special?.heading ?? `How a Citizen’s Vote Turns Into a Seat`
  const intro =
    special?.intro ??
    (isSpecial
      ? `Click any step below to see how ${country.name} selects or appoints its representatives.`
      : `Click any of the 4 steps below to follow a single vote in ${country.name}.`)

  const steps: VoteStep[] = special?.steps ?? [
    {
      num: '1',
      title: 'Getting on the Voter List',
      summary: formatVotingAge(country),
      detail: `Voting is ${formatCompulsory(country.legislature.compulsory_voting).toLowerCase()} for eligible citizens in ${country.name}.`,
    },
    {
      num: '2',
      title: 'Inside the Voting Booth',
      summary: 'Casting the ballot',
      detail: country.legislature.voting_method,
    },
    {
      num: '3',
      title: 'How Winners Are Counted',
      summary: country.legislature.electoral_system_type,
      detail: `Fills ${formatPrimarySeats(country)} for a ${formatTermYears(country.legislature.term_years)} term.`,
    },
    {
      num: '4',
      title: 'Checking & Announcing Results',
      summary: country.emb.emb_model,
      detail: `${country.emb.name} verifies the count and announces official winners.`,
    },
  ]

  const current = steps[selected] ?? steps[0]

  return (
    <div className="story-stack" aria-label={heading}>
      <div className="story-section-head">
        <div>
          <div className="story-kicker">4-Step Everyday Story</div>
          <h2 className="story-heading">{heading}</h2>
          <p className="story-muted" style={{ marginTop: 6, maxWidth: 720 }}>
            {intro}
          </p>
        </div>

        {country.emb.official_website_url && (
          <a
            href={country.emb.official_website_url}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-cta-secondary"
          >
            Official Website <ExternalLink size={13} aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="open-vote-steps" role="tablist" aria-label="Voting steps">
        {steps.map((st, idx) => {
          const Icon = ICONS[idx] ?? CheckCircle2
          const isAct = selected === idx
          return (
            <button
              key={st.num}
              type="button"
              role="tab"
              aria-selected={isAct}
              onClick={() => setSelected(idx)}
              className={`open-hairline-col open-vote-step ${isAct ? 'is-active' : ''}`}
            >
              <div className="open-col-top">
                <span className="open-col-num tabular-nums">0{st.num}</span>
                <Icon size={14} style={{ marginLeft: 'auto', color: 'var(--country-primary)' }} aria-hidden="true" />
              </div>
              <div className="open-col-title" style={{ fontSize: '1.18rem' }}>{st.title}</div>
              <div className="open-col-meta">{st.summary}</div>
            </button>
          )
        })}
      </div>

      <div className="open-vote-detail-band">
        <div className="huxley-rail-index">STEP 0{current.num} · {current.summary}</div>
        <h3 className="open-vote-detail-title">{current.title}</h3>
        <p className="open-col-body" style={{ maxWidth: 720 }}>{current.detail}</p>
      </div>

      <VotingHardwareSandbox country={country} />
    </div>
  )
}
