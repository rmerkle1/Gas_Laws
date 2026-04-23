import { useState } from 'react'
import { EVARS, DEFAULT_ENERGY, adjustEnergy, keColor } from '../utils/energyLaw'
import EnergyPanel from './EnergyPanel'
import EnergySlider from './EnergySlider'

export default function EnergyTab() {
  const [state,  setState]  = useState(DEFAULT_ENERGY)
  const [locked, setLocked] = useState(null)  // null | 'KE' | 'm' | 'v'

  function handleChange(variable, value) {
    setState(s => adjustEnergy(s, variable, value, locked))
  }

  function handleLockToggle(variable) {
    // Toggle: same var = unlock, different var = switch lock
    setLocked(prev => prev === variable ? null : variable)
  }

  const color = keColor(state.KE)

  return (
    <div className="gas-laws-tab">

      {/* ── Left column: visualization ──────────────────────────── */}
      <div className="panel-col">
        <EnergyPanel state={state} color={color} />

        <div className="state-readout">
          <div className="readout-item">
            <span className="readout-var">KE</span>
            <span className="readout-val">
              {state.KE.toFixed(EVARS.KE.decimals)}
              <span className="readout-unit"> J</span>
            </span>
          </div>
          <div className="readout-item">
            <span className="readout-var">m</span>
            <span className="readout-val">
              {state.m.toFixed(EVARS.m.decimals)}
              <span className="readout-unit"> kg</span>
            </span>
          </div>
          <div className="readout-item">
            <span className="readout-var">v</span>
            <span className="readout-val">
              {state.v.toFixed(EVARS.v.decimals)}
              <span className="readout-unit"> m/s</span>
            </span>
          </div>
        </div>
      </div>

      {/* ── Right column: controls ───────────────────────────────── */}
      <div className="controls-col">

        <div className="gas-law-banner" style={{ color }}>
          KE = ½mv²
        </div>

        <div className="energy-lock-hint">
          Lock one variable to explore how the others are related.
        </div>

        <div className="sliders-section">
          {(['KE', 'm', 'v']).map(variable => {
            const cfg = EVARS[variable]
            return (
              <EnergySlider
                key={variable}
                label={cfg.label}
                unit={cfg.unit}
                min={cfg.min}
                max={cfg.max}
                step={cfg.step}
                decimals={cfg.decimals}
                value={state[variable]}
                locked={locked === variable}
                color={color}
                onValueChange={val => handleChange(variable, val)}
                onLockToggle={() => handleLockToggle(variable)}
              />
            )
          })}
        </div>

        <div className="playback-controls">
          <button
            className="secondary-btn"
            onClick={() => { setState(DEFAULT_ENERGY); setLocked(null) }}
          >
            Reset
          </button>
        </div>

      </div>
    </div>
  )
}
