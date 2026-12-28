import { ShieldCheck, Scale } from 'lucide-react'
import {
  formatCompulsory,
  formatPrimarySeats,
  formatTermYears,
  formatVotingAge,
  getSystemArchetype,
} from '../data/electoralData'
import { ConstitutionalDrawer } from '../components/ConstitutionalDrawer'
import { VoterJourneyGraph } from '../components/VoterJourneyGraph'
import type { CountryRecord } from '../types/electiq'

interface JourneyStage {
  num: string
  title: string
  summary: string
  detail: string
}

const SPECIAL_TIMELINES: Record<string, { badge: string; heading: string; intro: string; stages: JourneyStage[] }> = {
  SA: {
    badge: 'Consultative / Municipal Selection Timeline',
    heading: 'Royal Decree Shura & Municipal Voting Track',
    intro:
      'Saudi Arabia holds no national parliamentary elections. The Majlis Ash-Shura is wholly appointed under the Basic Law of Governance, while local municipal council elections apply an 18+ adult franchise.',
    stages: [
      { num: '01', title: 'Basic Law Framework', summary: '1992 Basic Law & Shura Law', detail: 'Governance rests on the Basic Law of Governance (1992) and Shura Council Law rather than national multi-party legislative contests.' },
      { num: '02', title: 'Royal Shura Appointment', summary: '150 members + Speaker', detail: 'All 151 seats of the Majlis Ash-Shura are appointed directly by the King for a consultative legislative review mandate (no national ballot).' },
      { num: '03', title: 'Local Municipal Elections', summary: 'Age 18+ men & women', detail: 'Under the Ministry of Municipalities & Housing, municipal elections (2005, 2011, and 2015—with women voting since Dec 2015) are separate from national assembly appointments.' },
      { num: '04', title: 'Advisory & Oversight Role', summary: 'Consultative review', detail: 'The Shura Council reviews regulations, budgets, and treaties in an advisory capacity alongside executive ministries.' },
    ],
  },
  BN: {
    badge: 'Consultative / Appointed Selection Timeline',
    heading: 'Appointed Legislative Council & Local Village Track',
    intro:
      'Direct national parliamentary elections have remained suspended under emergency powers invoked in 1962. National representation operates through an appointed Legislative Council (Majlis Mesyuarat Negara).',
    stages: [
      { num: '01', title: '1959 Constitutional Frame', summary: 'Emergency powers since 1962', detail: 'Direct national legislative elections were suspended in 1962; no standalone national electoral commission operates.' },
      { num: '02', title: 'Royal Appointment', summary: '45 statutory cap · 35 seated', detail: 'Members of the Legislative Council are appointed by the Sultan across ex-officio, titled, and district-representing seats.' },
      { num: '03', title: 'Indirect Village-Head Polls', summary: 'Ministry of Home Affairs', detail: 'Indirect local village-head (ketua kampung) and mukim-level selections occur locally under Ministry of Home Affairs administration.' },
      { num: '04', title: 'Council Deliberation', summary: 'Annual budget & review', detail: 'The Legislative Council convenes annually to deliberate budgets and submit policy motions.' },
    ],
  },
  AE: {
    badge: 'Hybrid Appointed & Electoral-College Timeline',
    heading: 'Emirati Electoral College & Ruler-Appointment Track',
    intro:
      'The United Arab Emirates selects its 40-seat Federal National Council (FNC) through a hybrid model: half appointed by the Rulers of each Emirate, half elected by selected Emirati electoral colleges—not universal national suffrage.',
    stages: [
      { num: '01', title: 'Constitutional Mandate', summary: 'Articles 68–92 · NEC (2006)', detail: 'The National Election Committee (NEC), established in 2006, administers FNC electoral college voting across all seven Emirates.' },
      { num: '02', title: 'Electoral College Designation', summary: 'Selected Emirati voters (25+)', detail: 'IPU Parline reports age 25 for electoral college participation within lists designated by each Emirate’s Ruler.' },
      { num: '03', title: 'Electronic SNTV Voting', summary: '20 elected + 20 appointed', detail: 'College members cast electronic and remote online SNTV ballots for 20 FNC seats; Rulers appoint the remaining 20 members (50% women representation in IPU).' },
      { num: '04', title: 'Council Oversight', summary: '4-year FNC term', detail: 'The Federal National Council serves a 4-year consultative and legislative-review term alongside the Federal Supreme Council.' },
    ],
  },
  QA: {
    badge: 'Consultative / Municipal Selection Timeline',
    heading: 'Post-2024 Appointed Shura & Municipal Voting Track',
    intro:
      'Following Qatar’s November 2024 constitutional referendum, direct elections for the Shura Council were replaced by Emir-appointed membership, while municipal council voting remains separate under the Ministry of Interior.',
    stages: [
      { num: '01', title: '2024 Constitutional Reform', summary: 'November 2024 referendum', detail: 'Constitutional amendments approved by referendum ended direct legislative balloting for the Majlis Al-Shura.' },
      { num: '02', title: 'Emir-Appointed Shura', summary: '49 seats (IPU Parline)', detail: 'Shura Council seats are filled by Emir appointment rather than district parliamentary elections.' },
      { num: '03', title: 'Separate Municipal Polls', summary: 'Ministry of Interior (18+)', detail: 'The Supreme Elections Committee inside the Ministry of Interior separately administers Central Municipal Council elections.' },
      { num: '04', title: 'Legislative Review', summary: 'Consultative oversight', detail: 'The Shura Council reviews draft legislation, budgets, and national policy initiatives.' },
    ],
  },
  CN: {
    badge: 'Indirect Tiered Congress Timeline',
    heading: 'Multi-Tier People’s Congress Selection Track',
    intro:
      'China does not hold direct national parliamentary elections. Voters cast direct paper ballots only at township and county levels; higher assemblies—including the 3,000-cap National People’s Congress—are elected indirectly tier by tier.',
    stages: [
      { num: '01', title: 'Direct Township & County Polls', summary: 'Age 18+ paper ballot', detail: 'Local election committees administer direct paper-ballot elections only for township- and county-level people’s congress deputies.' },
      { num: '02', title: 'Municipal & Provincial Tiers', summary: 'Indirect assembly vote', detail: 'County and municipal congresses indirectly elect deputies to the next higher provincial-level people’s congress.' },
      { num: '03', title: 'NPC Election', summary: '3,000 cap · 2,977 seated', detail: 'Provincial congresses, autonomous regions, municipalities, and the armed forces elect deputies to the National People’s Congress.' },
      { num: '04', title: 'Standing Committee Oversight', summary: '5-year term', detail: 'The NPC Standing Committee supervises elections, statutes, and state appointments between plenary sessions.' },
    ],
  },
  AF: {
    badge: 'Suspended Constitutional Framework',
    heading: 'Suspended 2004 Electoral Architecture',
    intro:
      'Afghanistan’s 2004 Constitution, Independent Election Commission, and bicameral parliament have been suspended since August 2021. De facto authorities govern without an elected legislature.',
    stages: [
      { num: '01', title: 'Suspended 2004 Charter', summary: 'In abeyance since Aug 2021', detail: 'The 2004 constitutional framework and presidentially appointed Independent Election Commission are suspended/dissolved.' },
      { num: '02', title: 'No Active National Ballot', summary: 'Voting age: Not applicable', detail: 'No scheduled parliamentary or presidential elections operate; the last recorded Wolesi Jirga vote took place on 2018-10-21.' },
      { num: '03', title: 'Suspended Chambers', summary: '250 lower / 102 upper (IPU)', detail: 'IPU Parline retains historical Wolesi Jirga and Meshrano Jirga entries explicitly flagged as suspended.' },
      { num: '04', title: 'UN Credentials Status', summary: 'Islamic Republic tricolor flown', detail: 'The UN Credentials Committee continues to defer Taliban credentials; UN Headquarters flies the 2013–2021 Islamic Republic tricolor.' },
    ],
  },
}

function buildStages(country: CountryRecord) {
  const special = SPECIAL_TIMELINES[country.iso2]
  if (special) return { isAdapted: true, ...special }

  const arch = getSystemArchetype(country)
  const isConsult =
    country.emb.emb_model === 'Consultative / Municipal Framework' ||
    arch === 'consultative' ||
    arch === 'indirect' ||
    arch === 'single_candidate' ||
    arch === 'transitional' ||
    arch === 'not_applicable'

  if (isConsult) {
    return {
      isAdapted: true,
      badge: 'Adaptive Constitutional Timeline',
      heading:
        arch === 'indirect'
          ? 'Tiered / Indirect Selection Timeline'
          : arch === 'consultative'
            ? 'Consultative / Municipal Selection Timeline'
            : 'Constitutional / Transitional Governance Timeline',
      intro: `Automatically adapted away from standard multi-party ballot templates to reflect ${country.name}'s documented selection framework (${country.legislature.electoral_system_type}).`,
      stages: [
        { num: '01', title: 'Constitutional Frame', summary: country.emb.emb_model, detail: country.emb.constitutional_basis },
        { num: '02', title: 'Selection / Eligibility', summary: `Scope: ${formatVotingAge(country)}`, detail: `${country.legislature.electoral_system_type}. See expandable drawers below for documented nuance.` },
        { num: '03', title: 'Appointment & Composition', summary: formatPrimarySeats(country), detail: country.emb.commissioner_appointment },
        { num: '04', title: 'Institutional Oversight', summary: country.emb.name, detail: `Method recorded: ${country.legislature.voting_method}. Last milestone: ${country.legislature.last_election_date ?? 'Not applicable'}.` },
      ],
    }
  }

  return {
    isAdapted: false,
    badge: 'Chapter IV · Citizen-Journey Timeline',
    heading: 'Horizontal Voter Journey & Ballot Process',
    intro: `Step across the four phases of how citizens of ${country.name} participate under ${country.legislature.electoral_system_type}.`,
    stages: [
      { num: '01', title: 'Eligibility & Registration', summary: `Age ${formatVotingAge(country)} · ${formatCompulsory(country.legislature.compulsory_voting)}`, detail: `Administered across ${country.admin_divisions_count} (${country.admin_divisions_type}) under ${country.emb.name}.` },
      { num: '02', title: 'Ballot / EVM Casting', summary: 'Casting the Vote', detail: `Documented method: ${country.legislature.voting_method}. Obligation: ${formatCompulsory(country.legislature.compulsory_voting)}.` },
      { num: '03', title: 'Seat Allocation Formula', summary: country.legislature.electoral_system_type, detail: `Determines ${formatPrimarySeats(country)} within a ${country.legislature.structure.toLowerCase()} legislature serving ${formatTermYears(country.legislature.term_years)}.` },
      { num: '04', title: 'Oversight & Audit', summary: country.emb.emb_model, detail: `${country.emb.commissioner_appointment} Last recorded election date: ${country.legislature.last_election_date ?? 'Not recorded'}.` },
    ],
  }
}

export function CountryRulesSection({ country }: { country: CountryRecord }) {
  const { isAdapted, badge, heading, intro, stages } = buildStages(country)

  return (
    <div>
      <div style={{ marginBottom: 22 }}>
        <div className="eyebrow-ink" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {isAdapted ? <ShieldCheck size={13} /> : <Scale size={13} />}
          {badge}
        </div>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.95rem, 3.3vw, 2.75rem)', fontWeight: 500, marginTop: 6 }}>
          {heading}
        </h2>
        <p style={{ color: 'var(--text-muted)', marginTop: 8, maxWidth: 760, lineHeight: 1.65 }}>
          {intro}
        </p>
      </div>

      <VoterJourneyGraph
        countryIso={country.iso2}
        stages={stages}
        officialUrl={country.emb.official_website_url}
        ariaLabel={heading}
      />

      <div style={{ marginTop: 22 }}>
        <ConstitutionalDrawer
          label={`${country.name} voting rule drawers`}
          items={[
            {
              id: 'method',
              eyebrow: 'Ballot & Technology',
              title: 'Voting / Selection Method',
              summary: country.legislature.voting_method,
              content: <p>{country.legislature.voting_method}</p>,
            },
            {
              id: 'turnout',
              eyebrow: 'Participation Data',
              title: 'Turnout & API Availability',
              content: <p>{country.legislature.turnout_note}</p>,
            },
          ]}
        />
      </div>
    </div>
  )
}
