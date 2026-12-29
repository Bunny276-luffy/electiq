import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, ExternalLink, RotateCcw, Search } from 'lucide-react'
import {
  ALL_COUNTRIES,
  SUBREGIONS,
  getCountryByIso2,
} from '../data/electoralData'
import { useI18n } from '../i18n/I18nContext'
import { generateDeterministicQuiz, type QuizScope } from '../data/quizEngine'
import { SUGGESTED_QUERIES, searchHandbook } from '../data/handbookSearch'
import { FlagFlipCluster } from '../components/FlagFlipCluster'
import { PhysicsTokenArena } from '../components/knowledge/PhysicsQuizArena'
import { PryzmOpticalStage } from '../components/PryzmOpticalStage'
import { playNavClick, playQuizFeedback } from '../utils/webAudio'
import type { Subregion } from '../types/electiq'

type HubTab = 'cluster' | 'quiz' | 'handbook'

/**
 * Strictly Neutral, Non-Comparative Educational Hub ("Learn & Quiz").
 * 3 neutral tabs:
 *   1. 48 Countries (48-Flag Living Governance Cluster)
 *   2. Quick Quiz (15-question deterministic cited constitutional assessment)
 *   3. Ask & Search (offline cited handbook search & /api/chat synthesis)
 */
export function KnowledgeHubPage() {
  const { t, tCountry, formatSubregion } = useI18n()
  const [tab, setTab] = useState<HubTab>('cluster')

  // Quiz state
  const [scopeKind, setScopeKind] = useState<'all' | 'subregion' | 'country'>('all')
  const [scopeSr, setScopeSr] = useState<Subregion>('South Asia')
  const [scopeIso, setScopeIso] = useState('IN')
  const [qIdx, setQIdx] = useState(0)
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null)
  const [quizResetKey, setQuizResetKey] = useState(0)

  // Handbook search + optional AI synthesis state
  const [searchQuery, setSearchQuery] = useState('')
  const [aiAnswer, setAiAnswer] = useState<string | null>(null)
  const [aiLoading, setAiLoading] = useState(false)

  const quizScope: QuizScope = useMemo(() => {
    if (scopeKind === 'subregion') return { type: 'subregion', subregion: scopeSr }
    if (scopeKind === 'country') return { type: 'country', iso2: scopeIso }
    return { type: 'all' }
  }, [scopeKind, scopeSr, scopeIso])

  const questions = useMemo(() => generateDeterministicQuiz(quizScope, 15), [quizScope])
  const currentQ = questions[qIdx]
  const score = useMemo(
    () => questions.reduce((acc, q) => acc + (answers[q.id] === q.answer ? 1 : 0), 0),
    [questions, answers]
  )
  const answeredCount = Object.keys(answers).filter((id) => questions.some((q) => q.id === id)).length

  const resetQuiz = () => {
    setQIdx(0)
    setSelectedOpt(null)
    setAnswers({})
    setLastCorrect(null)
    setQuizResetKey((k) => k + 1)
    playNavClick()
  }

  const hits = useMemo(() => searchHandbook(searchQuery, 18), [searchQuery])

  const askHandbookAi = async () => {
    const q = searchQuery.trim()
    if (!q || aiLoading) return
    setAiLoading(true)
    const context = hits
      .slice(0, 5)
      .map((h) => `${h.country.name} (${h.matchedField}): ${h.snippet}`)
      .join('\n')
    const offlineSummary =
      hits.length > 0
        ? `Cited Atlas Summary for "${q}": ${hits
            .slice(0, 3)
            .map((h) => `${h.country.name} — ${h.snippet}`)
            .join(' | ')}`
        : `No matching records found in the 48-country Atlas for "${q}".`
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Answer concisely using only these verified ElectIQ facts:\n${context}\n\nQuestion: ${q}`,
        }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = (await res.json()) as { reply?: string }
      const reply = data?.reply?.trim()
      setAiAnswer(!reply || reply.startsWith('Echo (offline fallback):') || reply.startsWith('Offline fallback:') ? offlineSummary : reply)
    } catch {
      setAiAnswer(offlineSummary)
    } finally {
      setAiLoading(false)
    }
  }

  const tabs: Array<{ id: HubTab; label: string }> = [
    { id: 'cluster', label: t('tab_cluster') },
    { id: 'quiz', label: t('tab_quiz') },
    { id: 'handbook', label: t('tab_handbook') },
  ]

  return (
    <div style={{ background: 'var(--bg)', color: 'var(--text)' }}>
      <section
        className="huxley-knowledge-hero"
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: '88px 0 42px',
          background: '#05070c',
          color: '#FFFFFF',
          borderBottom: '1px solid rgba(201,164,92,0.28)',
        }}
      >
        <PryzmOpticalStage colorA="#c9a45c" colorB="#1e3a8a" colorC="#0f766e" fluteCount={38} />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="huxley-rail-index" style={{ color: '#fde68a' }}>{t('knowledge_kicker')}</div>
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(2.8rem, 6vw, 5.2rem)',
              fontWeight: 500,
              letterSpacing: '-0.03em',
              lineHeight: 0.96,
              marginTop: 10,
              color: '#FFFFFF',
            }}
          >
            {t('knowledge_title')}
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.76)', marginTop: 14, maxWidth: 560, lineHeight: 1.6 }}>
            {t('knowledge_sub')}
          </p>

          <div
            role="tablist"
            aria-label="Learn and quiz views"
            style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 28 }}
          >
            {tabs.map((tb) => (
              <button
                key={tb.id}
                type="button"
                role="tab"
                aria-selected={tab === tb.id}
                className={`huxley-underline-tab ${tab === tb.id ? 'active' : ''}`}
                onClick={() => setTab(tb.id)}
              >
                {tb.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="container knowledge-body">
        {/* Featured Interactive Constitutional Reform Callout */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 14,
            padding: '14px 0',
            marginBottom: 28,
            borderTop: '1px solid var(--border-strong)',
            borderBottom: '1px solid var(--border-strong)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img
              src={getCountryByIso2('KZ')?.images.flag.url}
              alt=""
              style={{ width: 28, height: 18, objectFit: 'cover', border: '1px solid var(--border-strong)' }}
            />
            <span style={{ fontSize: '0.88rem', color: 'var(--text)' }}>
              <strong>Featured Interactive:</strong> Kazakhstan’s Aug 2026 constitutional transition from 98 Mäjilis + 50 Senate into the 145-seat unicameral Kurultai.
            </span>
          </div>
          <Link to="/country/KZ/divisions" className="btn btn-secondary btn-sm">
            Explore Kazakhstan 2026 Kurultai Reform →
          </Link>
        </div>

        {tab === 'cluster' && <FlagFlipCluster />}

        {tab === 'quiz' && currentQ && (
          <section aria-labelledby="quiz-heading" style={{ maxWidth: 820 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 24 }}>
              <div>
                <div className="eyebrow-ink">Deterministic Zero-Random Assessment</div>
                <h2
                  id="quiz-heading"
                  style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', fontWeight: 500, marginTop: 6 }}
                >
                  Cited Electoral Knowledge Quiz
                </h2>
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem' }}>
                Score: <strong>{score}</strong> / {answeredCount}
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <PhysicsTokenArena
                score={score}
                answeredCount={answeredCount}
                lastCorrect={lastCorrect}
                resetKey={quizResetKey}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 22 }}>
              <select
                value={scopeKind}
                onChange={(e) => {
                  setScopeKind(e.target.value as 'all' | 'subregion' | 'country')
                  resetQuiz()
                }}
                aria-label="Quiz scope"
                style={{ padding: '8px 12px', borderRadius: 0, border: '1px solid var(--border-strong)', background: 'var(--bg-elevated)' }}
              >
                <option value="all">All 48 Asian Nations</option>
                <option value="subregion">By Sub-Region</option>
                <option value="country">By Country</option>
              </select>

              {scopeKind === 'subregion' && (
                <select
                  value={scopeSr}
                  onChange={(e) => {
                    setScopeSr(e.target.value as Subregion)
                    resetQuiz()
                  }}
                  aria-label="Select sub-region"
                  style={{ padding: '8px 12px', borderRadius: 0, border: '1px solid var(--border-strong)', background: 'var(--bg-elevated)' }}
                >
                  {SUBREGIONS.map((s) => (
                    <option key={s} value={s}>{formatSubregion(s)}</option>
                  ))}
                </select>
              )}

              {scopeKind === 'country' && (
                <select
                  value={scopeIso}
                  onChange={(e) => {
                    setScopeIso(e.target.value)
                    resetQuiz()
                  }}
                  aria-label="Select country"
                  style={{ padding: '8px 12px', borderRadius: 0, border: '1px solid var(--border-strong)', background: 'var(--bg-elevated)' }}
                >
                  {ALL_COUNTRIES.map((c) => (
                    <option key={c.iso2} value={c.iso2}>{tCountry(c).name}</option>
                  ))}
                </select>
              )}

              <button type="button" className="btn btn-secondary btn-sm" onClick={resetQuiz}>
                <RotateCcw size={13} aria-hidden="true" /> Reset
              </button>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentQ.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25 }}
                style={{
                  borderTop: '1px solid var(--border-strong)',
                  borderBottom: '1px solid var(--border-strong)',
                  padding: '28px 0',
                  background: 'transparent',
                }}
              >
                <div className="eyebrow-ink tabular-nums">
                  Question {qIdx + 1} of {questions.length} · {currentQ.countryName} · {currentQ.subregion}
                </div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.7rem', fontWeight: 600, margin: '12px 0 22px', lineHeight: 1.25 }}>
                  {currentQ.prompt}
                </h3>

                <div style={{ display: 'grid', gap: 10 }}>
                  {currentQ.options.map((opt) => {
                    const chosen = answers[currentQ.id] ?? selectedOpt
                    const locked = Boolean(answers[currentQ.id])
                    const isCorrect = opt === currentQ.answer
                    const cls = locked
                      ? isCorrect
                        ? 'quiz-option correct'
                        : chosen === opt
                          ? 'quiz-option wrong'
                          : 'quiz-option'
                      : 'quiz-option'
                    return (
                      <button
                        key={opt}
                        type="button"
                        className={cls}
                        disabled={locked}
                        onClick={() => {
                          const ok = opt === currentQ.answer
                          setSelectedOpt(opt)
                          setLastCorrect(ok)
                          setAnswers((prev) => ({ ...prev, [currentQ.id]: opt }))
                          playQuizFeedback(ok)
                        }}
                      >
                        {opt}
                      </button>
                    )
                  })}
                </div>

                {answers[currentQ.id] && (
                  <div className="notice-bar" style={{ marginTop: 20 }}>
                    <strong style={{ color: 'var(--text)' }}>
                      {answers[currentQ.id] === currentQ.answer ? 'Correct.' : `Answer: ${currentQ.answer}.`}
                    </strong>{' '}
                    {currentQ.explanation}{' '}
                    <a
                      href={currentQ.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--country-primary)', textDecoration: 'underline', marginLeft: 4 }}
                    >
                      Source: {currentQ.source.label}
                    </a>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 22 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={qIdx === 0}
                    onClick={() => {
                      setQIdx((i) => Math.max(0, i - 1))
                      setSelectedOpt(null)
                    }}
                  >
                    ← Previous
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={qIdx >= questions.length - 1}
                    onClick={() => {
                      setQIdx((i) => Math.min(questions.length - 1, i + 1))
                      setSelectedOpt(null)
                    }}
                  >
                    Next Question →
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </section>
        )}

        {tab === 'handbook' && (
          <section aria-labelledby="handbook-heading">
            <div style={{ marginBottom: 22 }}>
              <div className="eyebrow-ink" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <BookOpen size={13} aria-hidden="true" /> Instant Offline Cited Search
              </div>
              <h2
                id="handbook-heading"
                style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', fontWeight: 500, marginTop: 6 }}
              >
                Electoral Handbook &amp; Provenance Index
              </h2>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <div className="search-input-wrap" style={{ flex: '1 1 260px', maxWidth: 620, width: '100%', padding: '12px 18px' }}>
                <Search size={16} aria-hidden="true" style={{ opacity: 0.6 }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setAiAnswer(null)
                  }}
                  placeholder="Search e.g. 'compulsory voting', 'Sainte-Laguë', 'EVM VVPAT', 'Kurultai'..."
                  aria-label="Search electoral handbook"
                />
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={askHandbookAi}
                disabled={!searchQuery.trim() || aiLoading}
              >
                {aiLoading ? 'Synthesizing…' : 'Ask AI Synthesis'}
              </button>
            </div>

            {aiAnswer && (
              <div className="notice-bar" style={{ marginTop: 14 }} role="status">
                {aiAnswer}
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14, marginBottom: 28 }}>
              {SUGGESTED_QUERIES.map((sq) => (
                <button
                  key={sq}
                  type="button"
                  className="tab-btn"
                  onClick={() => setSearchQuery(sq)}
                >
                  {sq}
                </button>
              ))}
            </div>

            <div className="editorial-bento">
              {hits.map((h) => (
                <article key={h.country.iso2} className="bento-cell">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
                    <Link
                      to={`/country/${h.country.iso2}`}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                    >
                      <img src={h.country.images.flag.url} alt="" style={{ width: 24, height: 16, objectFit: 'cover', borderRadius: 2 }} />
                      <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600 }}>
                        {tCountry(h.country).name}
                      </span>
                    </Link>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)' }}>
                      {h.matchedField}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.58 }}>{h.snippet}</p>
                  <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem' }}>
                    <a
                      href={h.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--country-primary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    >
                      {h.source.label.slice(0, 32)} <ExternalLink size={11} />
                    </a>
                    <Link to={`/country/${h.country.iso2}`} style={{ fontWeight: 600 }}>
                      {t('open_btn')} →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
