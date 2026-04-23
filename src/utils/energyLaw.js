// KE = ½mv²

export const EVARS = {
  KE: { label: 'Kinetic Energy', unit: 'J',   min: 0.5, max: 1000, step: 0.5, decimals: 1 },
  m:  { label: 'Mass',           unit: 'kg',  min: 1,   max: 20,   step: 0.5, decimals: 1 },
  v:  { label: 'Speed',          unit: 'm/s', min: 0.5, max: 10,   step: 0.1, decimals: 1 },
}

// Default: ½ × 10 × 5² = 125 J
export const DEFAULT_ENERGY = { KE: 125, m: 10, v: 5 }

// When nothing is locked, priority of which variable auto-adjusts
const ADJUST_PRIORITY = ['KE', 'v', 'm']

function clampE(variable, val) {
  const { min, max } = EVARS[variable]
  return Math.max(min, Math.min(max, val))
}

function solveFor(variable, state) {
  switch (variable) {
    case 'KE': return 0.5 * state.m * state.v * state.v
    case 'v':  return Math.sqrt(2 * state.KE / state.m)
    case 'm':  return 2 * state.KE / (state.v * state.v)
    default:   return NaN
  }
}

/**
 * Set state[changed] = value, then solve for one other variable to keep KE = ½mv².
 * lockedVar is held constant. If null, ADJUST_PRIORITY picks which adjusts.
 */
export function adjustEnergy(state, changed, value, lockedVar = null) {
  const next = { ...state, [changed]: value }
  const adjustVar = ADJUST_PRIORITY.find(v => v !== changed && v !== lockedVar)
  if (!adjustVar) return next

  const computed = solveFor(adjustVar, next)
  if (!isFinite(computed) || computed <= 0) return state
  return { ...next, [adjustVar]: clampE(adjustVar, computed) }
}

// ── Visual helpers ──────────────────────────────────────────────────────────

// Particle radius in px based on mass (1–20 kg → 4–13 px)
export function particleRadiusE(m) {
  return Math.max(4, Math.min(13, 3 + Math.sqrt(m) * 2.3))
}

// Particle speed in px/s based on velocity slider value
export function particleSpeedE(v) {
  return 38 * v
}

// Color: blue (low KE) → yellow (high KE)
export function keColor(KE) {
  const t = Math.pow(Math.min(1, Math.max(0, (KE - 0.5) / 999.5)), 0.4)
  const parse = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)]
  const [r1,g1,b1] = parse('#00addb')
  const [r2,g2,b2] = parse('#fdb714')
  const hex = n => Math.round(n).toString(16).padStart(2,'0')
  return `#${hex(r1+(r2-r1)*t)}${hex(g1+(g2-g1)*t)}${hex(b1+(b2-b1)*t)}`
}
