import { useState, useRef, useEffect } from 'react'
import GasLawsTab from './components/GasLawsTab'
import PracticePanel from './components/PracticePanel'
import EnergyTab from './components/EnergyTab'
import Tutorial from './components/Tutorial'
import './App.css'

const TABS = ['Ideal Gas', 'Energy']
const TOUR_KEY = 'gaslaws_tour_seen'

export default function App() {
  const [activeTab,     setActiveTab]     = useState('Ideal Gas')
  const [drawerOpen,    setDrawerOpen]    = useState(false)
  const [activeProblem, setActiveProblem] = useState(null)
  const [showTour,      setShowTour]      = useState(false)
  const [tourStep,      setTourStep]      = useState(0)

  // Stable ref so handleProblemLoad always sees the latest drawerOpen
  // without being re-created or having stale closures
  const drawerOpenRef      = useRef(false)
  const currentProblemRef  = useRef(null)

  // Show tutorial on first visit
  useEffect(() => {
    if (!localStorage.getItem(TOUR_KEY)) {
      setShowTour(true)
      setTourStep(0)
    }
  }, [])

  function handleDrawerToggle() {
    const next = !drawerOpen
    drawerOpenRef.current = next
    setDrawerOpen(next)

    if (next) {
      // Opening: push current problem into activeProblem as a fresh object
      // reference so the useEffect in GasLawsTab always fires and resets.
      const p = currentProblemRef.current
      setActiveProblem(p ? { ...p } : null)
    } else {
      // Closing: clear practice mode from the sliders
      setActiveProblem(null)
    }
  }

  function handleProblemLoad(p) {
    currentProblemRef.current = p
    // Only sync sliders when the drawer is actually open
    if (drawerOpenRef.current) setActiveProblem(p)
  }

  function startTour() {
    setTourStep(0)
    setShowTour(true)
  }

  function handleTourNext() {
    setTourStep(s => s + 1)
  }

  function handleTourPrev() {
    setTourStep(s => s - 1)
  }

  function finishTour() {
    localStorage.setItem(TOUR_KEY, '1')
    setShowTour(false)
  }

  const hasDrawer = activeTab === 'Ideal Gas'

  return (
    <div className={`app ${hasDrawer ? 'app--has-drawer' : ''} ${hasDrawer && drawerOpen ? 'app--drawer-open' : ''}`}>
      <header className="app-header">
        <div className="app-header-inner">
          <h1 className="app-title">Gas Laws</h1>
          <nav className="tab-nav" role="tablist">
            {TABS.map(tab => (
              <button
                key={tab}
                role="tab"
                aria-selected={activeTab === tab}
                className={`tab-btn ${activeTab === tab ? 'tab-btn--active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </nav>
          <button className="tour-help-btn" onClick={startTour} aria-label="Start tutorial">?</button>
        </div>
      </header>

      <main className="app-main">
        {activeTab === 'Ideal Gas' && <GasLawsTab activeProblem={activeProblem} />}
        {activeTab === 'Energy'    && <EnergyTab />}
      </main>

      {/* Sliding practice drawer — Ideal Gas tab only */}
      {activeTab === 'Ideal Gas' && (
        <div className={`practice-drawer ${drawerOpen ? 'practice-drawer--open' : ''}`}>
          <button
            className="practice-drawer-tab"
            onClick={handleDrawerToggle}
            aria-label={drawerOpen ? 'Close Practice Panel' : 'Open Practice Panel'}
          >
            <span className="practice-drawer-label">Practice</span>
          </button>
          <div className="practice-drawer-content">
            <PracticePanel onProblemLoad={handleProblemLoad} />
          </div>
        </div>
      )}

      {/* Tutorial overlay */}
      {showTour && (
        <Tutorial
          currentStep={tourStep}
          onNext={tourStep < 9 ? handleTourNext : finishTour}
          onPrev={handleTourPrev}
          onSkip={finishTour}
        />
      )}
    </div>
  )
}
