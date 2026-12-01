import { Suspense } from 'react'
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Navbar from './components/Navbar'
import CustomCursor from './components/CustomCursor'
import Home from './pages/Home'
import Services from './pages/Services'
import AppHub from './pages/AppHub'
import Projects from './pages/Projects'
import Themes from './pages/Themes'
import Electrical from './pages/Electrical'
import { ThemeProvider } from './context/ThemeContext'

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/hub" element={<AppHub />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/themes" element={<Themes />} />
        <Route path="/v2" element={<Electrical />} />
      </Routes>
    </AnimatePresence>
  )
}

function App() {
  return (
    <ThemeProvider>
      <Router>
        <main style={{ position: 'relative', minHeight: '100vh', background: 'var(--bg-dark)', transition: 'background 0.4s ease' }}>
          <CustomCursor />
          <Navbar />

          <AnimatedRoutes />

          <footer style={{ padding: '4rem 2rem', textAlign: 'center', borderTop: '1px solid var(--glass-border)', background: 'var(--bg-dark)', marginTop: 'auto', transition: 'background 0.4s ease' }}>
            <div className="content-wrapper" style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '2rem'
            }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', fontFamily: 'Outfit', color: 'var(--text-primary)' }}>
                CORVEXIS <span style={{ color: 'var(--neon-cyan)' }}>DIGITAL</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>&copy; 2026 Corvexis Digital. ALL SYSTEMS OPERATIONAL.</p>
              <div style={{ display: 'flex', gap: '2rem' }}>
                <a href="#" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>Privacy</a>
                <a href="#" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>Terms</a>
              </div>
            </div>
          </footer>
        </main>
      </Router>
    </ThemeProvider>
  )
}

export default App
