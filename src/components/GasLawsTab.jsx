import { useState, useEffect, useRef } from 'react'
import {
  DEFAULT_STATE,
  VARS,
  adjustState,
  syncAfter,
  getGasLawLabel,
  interpolateHex,
} from '../utils/gasLaw'
import GasPanel from './GasPanel'
import DualSlider from './DualSlider'

const DEFAULT_LOCKS   = { P: false, V: false, T: false, n: true }
const PLAY_DURATION   = 3000
const INITIAL_COLOR   = '#00addb'
const FINAL_COLOR     = '#e9177a'
const STEADY_COLOR    = '#17b29e'

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

export default function GasLawsTab({ activeProblem = null }) {
  const [mode,      setMode]      = useState('changing')
  const [initial,   setInitial]   = useState(DEFAULT_STATE)
  const [final,     setFinal]     = useState(DEFAULT_STATE)
  const [locks,     setLocks]     = useState(DEFAULT_LOCKS)
  const [displayed, setDisplayed] = useState(DEFAULT_STATE)
  const [playing,   setPlaying]   = useState(false)
  const [progress,  setProgress]  = useState(0)

  const rafRef        = useRef(null)
  const startTimeRef  = useRef(null)
  const savedLocksRef = useRef(DEFAULT_LOCKS)

  useEffect(() => () => cancelAnimationFrame(rafRef.current), [])

  // ── Load practice problem ─────────────────────────────────────────────────

  useEffect(() => {
    if (!activeProblem) return
    cancelAnimationFrame(rafRef.current)
    setPlaying(false)
    setProgress(0)
    if (mode === 'steady') setMode('changing')

    const init = activeProblem.initialState

    // Final state: start with initial values, overlay the givenFinal values.
    // solveFor stays at init value until Play computes it.
    const fin = { ...init }
    for (const v of activeProblem.givenFinal) {
      fin[v] = activeProblem.finalState[v]
    }

    setInitial(init)
    setFinal(fin)
    setDisplayed(init)
  }, [activeProblem]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Mode toggle ───────────────────────────────────────────────────────────

  function handleModeToggle(newMode) {
    if (newMode === mode) return
    cancelAnimationFrame(rafRef.current)
    startTimeRef.current = null
    setPlaying(false)
    setProgress(0)

    if (newMode === 'steady') {
      savedLocksRef.current = locks
      setDisplayed(initial)
    } else {
      setLocks(savedLocksRef.current)
      const restoredFinal = syncAfter(initial, final, savedLocksRef.current)
      setFinal(restoredFinal)
      setDisplayed(initial)
    }
    setMode(newMode)
  }

  // ── Play animation ────────────────────────────────────────────────────────

  function startAnimation(init, fin, fromProgress = 0) {
    cancelAnimationFrame(rafRef.current)
    startTimeRef.current = null
    setPlaying(true)

    const offsetMs = fromProgress * PLAY_DURATION

    function tick(ts) {
      if (startTimeRef.current === null) startTimeRef.current = ts - offsetMs

      const elapsed = ts - startTimeRef.current
      const rawP    = Math.min(elapsed / PLAY_DURATION, 1)
      const ep      = easeInOut(rawP)

      setProgress(rawP)
      setDisplayed({
        P: lerp(init.P, fin.P, ep),
        V: lerp(init.V, fin.V, ep),
        T: lerp(init.T, fin.T, ep),
        n: lerp(init.n, fin.n, ep),
      })

      if (rawP < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        setPlaying(false)
      }
    }

    rafRef.current = requestAnimationFrame(tick)
  }

  function handlePlay() {
    if (playing) {
      cancelAnimationFrame(rafRef.current)
      setPlaying(false)
      return
    }

    if (activeProblem) {
      // Compute the correct final state from whatever the user has set
      const fg = {}
      for (const v of activeProblem.givenFinal) fg[v] = final[v]
      const computedFinal = activeProblem.computeFinalState(initial, fg)
      setFinal(computedFinal)
      setDisplayed(initial)
      setProgress(0)
      startAnimation(initial, computedFinal, 0)
      return
    }

    setDisplayed(initial)
    setProgress(0)
    startAnimation(initial, final, 0)
  }

  function handleReset() {
    cancelAnimationFrame(rafRef.current)
    startTimeRef.current = null
    setPlaying(false)
    setProgress(0)
    setDisplayed(initial)
    // In practice mode, reset final solveFor back to initial value
    if (activeProblem) {
      setFinal(prev => ({ ...prev, [activeProblem.solveFor]: initial[activeProblem.solveFor] }))
    }
  }

  // ── Slider handlers ───────────────────────────────────────────────────────

  function handleInitialChange(variable, value) {
    if (playing) return

    if (activeProblem) {
      const newInitial = { ...initial, [variable]: value }
      // Constant vars in final must follow initial
      const newFinal = { ...final }
      for (const v of activeProblem.constantVars) {
        newFinal[v] = newInitial[v]
      }
      // solveFor in final always stays = initial value until Play
      newFinal[activeProblem.solveFor] = newInitial[activeProblem.solveFor]
      setInitial(newInitial)
      setFinal(newFinal)
      setDisplayed(newInitial)
      setProgress(0)
      return
    }

    if (mode === 'steady') {
      const newState = adjustState(initial, variable, value, [])
      setInitial(newState)
      setDisplayed(newState)
      return
    }

    const newInitial = adjustState(initial, variable, value, [])
    const newFinal   = syncAfter(newInitial, final, locks)
    setInitial(newInitial)
    setFinal(newFinal)
    setDisplayed(newInitial)
    setProgress(0)
  }

  function handleFinalChange(variable, value) {
    if (playing) return

    if (activeProblem) {
      // Only givenFinal vars can be changed
      if (!activeProblem.givenFinal.includes(variable)) return
      setFinal({ ...final, [variable]: value })
      return
    }

    if (locks[variable]) return
    const lockedArr = Object.keys(locks).filter(k => locks[k])
    const newFinal  = adjustState(final, variable, value, lockedArr)
    setFinal(newFinal)
  }

  function handleLockToggle(variable) {
    if (playing || activeProblem) return
    const newLocks = { ...locks, [variable]: !locks[variable] }
    setLocks(newLocks)
    const newFinal = syncAfter(initial, final, newLocks)
    setFinal(newFinal)
  }

  function handleFullReset() {
    cancelAnimationFrame(rafRef.current)
    startTimeRef.current = null
    setInitial(DEFAULT_STATE)
    setFinal(DEFAULT_STATE)
    setLocks(DEFAULT_LOCKS)
    savedLocksRef.current = DEFAULT_LOCKS
    setDisplayed(DEFAULT_STATE)
    setPlaying(false)
    setProgress(0)
  }

  // ── Practice role helper ──────────────────────────────────────────────────

  function getPracticeRole(variable) {
    if (!activeProblem) return null
    if (activeProblem.constantVars.includes(variable)) return 'constant'
    if (variable === activeProblem.solveFor)            return 'solveFor'
    return 'given'
  }

  // ── Derived values ────────────────────────────────────────────────────────

  const isSteady     = mode === 'steady'
  const panelColor   = isSteady ? STEADY_COLOR : interpolateHex(INITIAL_COLOR, FINAL_COLOR, progress)
  const playBtnLabel = playing ? '⏸  Pause' : progress >= 1 ? '↺  Replay' : '▶  Play'
  const bannerLabel  = isSteady
    ? 'Ideal Gas Law  ·  PV = nRT'
    : activeProblem
      ? activeProblem.equation
      : getGasLawLabel(locks)

  return (
    <div className="gas-laws-tab">

      {/* ── Left column: visualization ──────────────────────────── */}
      <div className="panel-col">
        <GasPanel state={displayed} color={panelColor} />

        <div className="state-readout">
          {['P', 'V', 'T', 'n'].map(v => (
            <div key={v} className="readout-item">
              <span className="readout-var">{v}</span>
              <span className="readout-val">
                {displayed[v].toFixed(VARS[v].decimals)}
                <span className="readout-unit"> {VARS[v].unit}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right column: controls ───────────────────────────────── */}
      <div className="controls-col">

        <div className="gas-law-banner">{bannerLabel}</div>

        {/* Mode toggle — hidden when practice problem is active */}
        {!activeProblem && (
          <div className="mode-toggle">
            <button
              className={`mode-toggle-btn ${!isSteady ? 'mode-toggle-btn--active' : ''}`}
              onClick={() => handleModeToggle('changing')}
            >
              Changing Conditions
            </button>
            <button
              className={`mode-toggle-btn ${isSteady ? 'mode-toggle-btn--active' : ''}`}
              onClick={() => handleModeToggle('steady')}
            >
              Steady Conditions
            </button>
          </div>
        )}

        {activeProblem && (
          <div className="practice-mode-hint">
            Set the slider values to match the problem, then hit Play.
          </div>
        )}

        <div className="sliders-section">
          {['P', 'V', 'T', 'n'].map(v => {
            const cfg  = VARS[v]
            const role = getPracticeRole(v)
            return (
              <DualSlider
                key={v}
                label={cfg.label}
                unit={cfg.unit}
                min={cfg.min}
                max={cfg.max}
                step={cfg.step}
                decimals={cfg.decimals}
                initialVal={initial[v]}
                finalVal={final[v]}
                locked={locks[v]}
                playing={playing}
                progress={progress}
                mode={mode}
                practiceRole={role}
                onInitialChange={val => handleInitialChange(v, val)}
                onFinalChange={val => handleFinalChange(v, val)}
                onLockToggle={() => handleLockToggle(v)}
              />
            )
          })}
        </div>

        {!isSteady && (
          <div className="playback-controls">
            <button
              className={`play-btn ${playing ? 'play-btn--pausing' : ''}`}
              onClick={handlePlay}
            >
              {playBtnLabel}
            </button>
            <button className="secondary-btn" onClick={handleReset} disabled={playing}>
              Reset View
            </button>
            {!activeProblem && (
              <button className="secondary-btn" onClick={handleFullReset} disabled={playing}>
                Reset All
              </button>
            )}
          </div>
        )}

        {isSteady && (
          <div className="playback-controls">
            <button className="secondary-btn" onClick={handleFullReset}>
              Reset All
            </button>
          </div>
        )}

      </div>

    </div>
  )
}
