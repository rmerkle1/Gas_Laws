import { useState, useEffect } from 'react'

const PAD          = 8    // px padding around highlighted element
const TOOLTIP_W    = 288  // tooltip width

export const STEPS = [
  {
    selector: null,
    title: 'Welcome to Gas Laws!',
    description: "This app lets you explore how pressure, volume, temperature, and moles of gas interact through PV = nRT. Let's take a quick tour.",
    placement: 'center',
  },
  {
    selector: '.gas-canvas',
    title: 'Gas Visualization',
    description: 'Animated particles show your gas in action. Particle count reflects moles (n), speed reflects temperature (T), and the box size reflects volume (V).',
    placement: 'right',
  },
  {
    selector: '.state-readout',
    title: 'Live Readout',
    description: 'Current values for all four variables — P, V, T, and n — update here in real time as conditions change.',
    placement: 'right',
  },
  {
    selector: '.gas-law-banner',
    title: 'Active Gas Law',
    description: "This banner shows which gas law is active based on which variables are locked — try locking different combinations to see it change.",
    placement: 'left',
  },
  {
    selector: '.mode-toggle',
    title: 'Two Modes',
    description: 'Changing Conditions: set initial and final states, then animate the transition. Steady Conditions: drag any variable and the others update live.',
    placement: 'left',
  },
  {
    selector: '.sliders-section',
    title: 'Dual-Handle Sliders',
    description: 'Each variable has two handles — blue for initial, pink for final. Drag either to set your conditions before playing the animation.',
    placement: 'left',
  },
  {
    selector: '.ds-lock-btn',
    title: 'Lock a Variable',
    description: "Lock variables to hold them constant. Locking n + T gives Boyle's Law, n + P gives Charles's Law, and n + V gives Gay-Lussac's Law.",
    placement: 'left',
  },
  {
    selector: '.play-btn',
    title: 'Play the Transition',
    description: 'Once you have set your initial and final conditions, hit Play to watch the gas animate smoothly between the two states over 3 seconds.',
    placement: 'top',
  },
  {
    selector: '.practice-drawer-tab',
    title: 'Practice Problems',
    description: 'Click this tab to slide open a panel with practice problems covering each gas law. Set the slider values to match the problem, then hit Play to reveal the answer.',
    placement: 'left',
  },
  {
    selector: '.tab-nav',
    title: 'Energy Tab',
    description: "Don't forget the Energy tab! Explore KE = ½mv² — see how mass and speed relate to kinetic energy with a live particle simulation.",
    placement: 'bottom',
  },
]

// ── Helpers ──────────────────────────────────────────────────────────────────

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)) }

function getTooltipPos(rect, placement) {
  if (!rect) return null
  const GAP = 16
  const vw  = window.innerWidth
  const vh  = window.innerHeight

  switch (placement) {
    case 'right': return {
      top:  clamp(rect.top  + rect.height / 2 - 100, 8, vh - 240),
      left: clamp(rect.right + GAP, 8, vw - TOOLTIP_W - 8),
    }
    case 'left': return {
      top:  clamp(rect.top  + rect.height / 2 - 100, 8, vh - 240),
      left: clamp(rect.left - GAP - TOOLTIP_W, 8, vw - TOOLTIP_W - 8),
    }
    case 'top': return {
      top:  clamp(rect.top  - GAP - 220, 8, vh - 240),
      left: clamp(rect.left + rect.width / 2 - TOOLTIP_W / 2, 8, vw - TOOLTIP_W - 8),
    }
    case 'bottom': return {
      top:  clamp(rect.bottom + GAP, 8, vh - 240),
      left: clamp(rect.left + rect.width / 2 - TOOLTIP_W / 2, 8, vw - TOOLTIP_W - 8),
    }
    default: return null
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function Tutorial({ currentStep, onNext, onPrev, onSkip }) {
  const [rect, setRect] = useState(null)

  const step    = STEPS[currentStep]
  const isFirst = currentStep === 0
  const isLast  = currentStep === STEPS.length - 1

  // Locate the target element after each step change
  useEffect(() => {
    if (!step.selector) { setRect(null); return }
    const id = setTimeout(() => {
      const el = document.querySelector(step.selector)
      setRect(el ? el.getBoundingClientRect() : null)
    }, 80)
    return () => clearTimeout(id)
  }, [currentStep, step.selector])

  const highlightStyle = rect
    ? { top: rect.top - PAD, left: rect.left - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2 }
    : null

  const pos         = getTooltipPos(rect, step.placement)
  const tooltipStyle = pos
    ? { top: pos.top, left: pos.left }
    : { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }

  return (
    <>
      {/* Blocks all clicks to the app underneath */}
      <div className="tutorial-blocker" />

      {/* Spotlight or full-dim overlay */}
      {highlightStyle
        ? <div className="tutorial-spotlight" style={highlightStyle} />
        : <div className="tutorial-dim" />
      }

      {/* Tooltip card — key forces re-animation on each step */}
      <div
        key={currentStep}
        className="tutorial-card"
        style={{ position: 'fixed', width: TOOLTIP_W, ...tooltipStyle }}
      >
        {/* Progress dots */}
        <div className="tutorial-dots">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={`tutorial-dot ${i === currentStep ? 'tutorial-dot--active' : i < currentStep ? 'tutorial-dot--done' : ''}`}
            />
          ))}
        </div>

        <div className="tutorial-card-title">{step.title}</div>
        <p className="tutorial-card-desc">{step.description}</p>

        <div className="tutorial-card-actions">
          <button className="tutorial-skip-btn" onClick={onSkip}>Skip tour</button>
          <div className="tutorial-card-nav">
            {!isFirst && (
              <button className="tutorial-nav-btn tutorial-nav-btn--back" onClick={onPrev}>
                Back
              </button>
            )}
            <button className="tutorial-nav-btn tutorial-nav-btn--next" onClick={onNext}>
              {isLast ? 'Finish' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
