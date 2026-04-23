export const R = 0.08206 // L·atm / (mol·K)

// Variable metadata
export const VARS = {
  P: { label: 'Pressure',     unit: 'atm', min: 0.1,  max: 10,   step: 0.05, decimals: 2 },
  V: { label: 'Volume',       unit: 'L',   min: 2,    max: 50,   step: 0.5,  decimals: 1 },
  T: { label: 'Temperature',  unit: 'K',   min: 50,   max: 1500, step: 5,    decimals: 0 },
  n: { label: 'Moles',        unit: 'mol', min: 0.1,  max: 5,    step: 0.05, decimals: 2 },
}

// Initial state (satisfies PV = nRT: 1×24.618 = 1×0.08206×300)
export const DEFAULT_STATE = { P: 1, V: 24.6, T: 300, n: 1 }

// Priority: when a constraint must be satisfied, adjust in this order
const ADJUST_PRIORITY = ['T', 'P', 'V', 'n']

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

function solveFor(varName, state) {
  const { P, V, T, n } = state
  switch (varName) {
    case 'T': return (P * V) / (n * R)
    case 'P': return (n * R * T) / V
    case 'V': return (n * R * T) / P
    case 'n': return (P * V) / (R * T)
    default:  return NaN
  }
}

/**
 * After setting state[changed] = value, adjust one other variable to satisfy PV = nRT.
 * Variables in `lockedArr` will not be adjusted.
 */
export function adjustState(state, changed, value, lockedArr = []) {
  const locked = new Set(lockedArr)
  const next = { ...state, [changed]: value }

  const adjustVar = ADJUST_PRIORITY.find(v => v !== changed && !locked.has(v))
  if (!adjustVar) return next

  const computed = solveFor(adjustVar, next)
  if (!isFinite(computed) || computed <= 0) return state // fallback: no change

  const { min, max } = VARS[adjustVar]
  return { ...next, [adjustVar]: clamp(computed, min, max) }
}

/**
 * Sync the After state when Before changes or locks change.
 * Locked After vars mirror Before. Then one unlocked var is solved from PV = nRT.
 */
export function syncAfter(before, after, locks) {
  const lockedSet = new Set(Object.keys(locks).filter(k => locks[k]))

  // Copy locked vars from Before into After
  let next = { ...after }
  for (const v of lockedSet) next[v] = before[v]

  // Solve for the highest-priority unlocked variable
  const adjustVar = ADJUST_PRIORITY.find(v => !lockedSet.has(v))
  if (!adjustVar) return next

  const computed = solveFor(adjustVar, next)
  if (!isFinite(computed) || computed <= 0) return next

  const { min, max } = VARS[adjustVar]
  return { ...next, [adjustVar]: clamp(computed, min, max) }
}

/**
 * Return a human-readable label for the gas law being demonstrated
 * based on which After variables are locked.
 */
export function getGasLawLabel(locks) {
  const locked = new Set(Object.keys(locks).filter(k => locks[k]))

  if (locked.has('n') && locked.has('T')) return "Boyle's Law  ·  P\u2081V\u2081 = P\u2082V\u2082"
  if (locked.has('n') && locked.has('V')) return "Gay-Lussac's Law  ·  P\u2081/T\u2081 = P\u2082/T\u2082"
  if (locked.has('n') && locked.has('P')) return "Charles's Law  ·  V\u2081/T\u2081 = V\u2082/T\u2082"
  if (locked.has('n'))                    return "Combined Gas Law  ·  P\u2081V\u2081/T\u2081 = P\u2082V\u2082/T\u2082"
  return "Ideal Gas Law  ·  PV = nRT"
}

// ── Particle helpers ───────────────────────────────────────────────────────────

export function particleCount(n) {
  return Math.max(4, Math.min(60, Math.round(n * 12)))
}

// Returns particle speed in px per second
export function particleSpeed(T) {
  return 90 * Math.sqrt(T / 300)
}

// Reference volume for container sizing
export const V_REF = 24.6

// Container side length in pixels given volume V and available canvas size
export function containerSize(V, canvasSize) {
  const fraction = Math.sqrt(V / V_REF) * 0.65
  return clamp(canvasSize * fraction, 70, canvasSize - 20)
}

// Linearly interpolate between two "#rrggbb" hex colors
export function interpolateHex(c1, c2, t) {
  const parse = h => [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ]
  const [r1, g1, b1] = parse(c1)
  const [r2, g2, b2] = parse(c2)
  const hex = n => n.toString(16).padStart(2, '0')
  return `#${hex(Math.round(r1 + (r2 - r1) * t))}${hex(Math.round(g1 + (g2 - g1) * t))}${hex(Math.round(b1 + (b2 - b1) * t))}`
}
