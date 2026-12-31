import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { ThemeProvider } from './context/ThemeContext'
import { MotionProvider, useMotion } from './context/MotionContext'
import { SmoothScrollProvider } from './context/SmoothScrollProvider'
import { App } from './App'
import './index.css'
import './components/countries/stage4c.css'

function AppRoot() {
  const { reduced } = useMotion()
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'user'}>
      <BrowserRouter>
        <SmoothScrollProvider>
          <App />
        </SmoothScrollProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <MotionProvider>
        <AppRoot />
      </MotionProvider>
    </ThemeProvider>
  </React.StrictMode>
)
