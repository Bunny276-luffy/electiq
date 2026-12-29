import { Component, lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { TopNav } from './components/TopNav'
import { Footer } from './components/Footer'
import { CulturalCurtainWipe } from './components/CulturalCurtainWipe'
import { AsiaHubPage } from './pages/AsiaHubPage'

const PresentationPage = lazy(() =>
  import('./pages/PresentationPage').then((m) => ({ default: m.PresentationPage }))
)
const CountryExhibitionPage = lazy(() =>
  import('./pages/CountryExhibitionPage').then((m) => ({ default: m.CountryExhibitionPage }))
)
const KnowledgeHubPage = lazy(() =>
  import('./pages/KnowledgeHubPage').then((m) => ({ default: m.KnowledgeHubPage }))
)

function RouteFallback() {
  return (
    <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
      Loading exhibition plate…
    </div>
  )
}

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', gap: 12 }}>
          <p>Something went wrong.</p>
          <button type="button" onClick={() => window.location.reload()}>Reload</button>
        </div>
      )
    }
    return this.props.children
  }
}

export function App() {
  return (
    <div className="app-shell">
      <CulturalCurtainWipe />
      <ErrorBoundary>
        <Routes>
        <Route
          path="/"
          element={
            <>
              <TopNav />
              <main className="main-content">
                <AsiaHubPage />
              </main>
              <Footer />
            </>
          }
        />
        <Route
          path="/presentation"
          element={
            <>
              <TopNav />
              <main className="main-content">
                <Suspense fallback={<RouteFallback />}>
                  <PresentationPage />
                </Suspense>
              </main>
              <Footer />
            </>
          }
        />
        <Route
          path="/country/:iso2/*"
          element={
            <>
              <TopNav />
              <main className="main-content">
                <Suspense fallback={<RouteFallback />}>
                  <CountryExhibitionPage />
                </Suspense>
              </main>
              <Footer />
            </>
          }
        />
        <Route
          path="/knowledge"
          element={
            <>
              <TopNav />
              <main className="main-content">
                <Suspense fallback={<RouteFallback />}>
                  <KnowledgeHubPage />
                </Suspense>
              </main>
              <Footer />
            </>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </ErrorBoundary>
    </div>
  )
}

export default App
