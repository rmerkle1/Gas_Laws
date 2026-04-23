export const R = 0.08206

function round(v, d) { return parseFloat(v.toFixed(d)) }
function pick(arr)   { return arr[Math.floor(Math.random() * arr.length)] }

function randBetween(lo, hi, step) {
  const steps = Math.floor((hi - lo) / step)
  return round(lo + Math.round(Math.random() * steps) * step, 10)
}

// Clamp a value within VARS bounds
const BOUNDS = {
  P: { min: 0.1, max: 10,   dec: 2 },
  V: { min: 2,   max: 50,   dec: 1 },
  T: { min: 50,  max: 1500, dec: 0 },
  n: { min: 0.1, max: 5,    dec: 2 },
}

function clampVar(v, val) {
  const b = BOUNDS[v]
  return Math.max(b.min, Math.min(b.max, round(val, b.dec)))
}

// ── Problem generators ──────────────────────────────────────────────────────

function boylesLaw() {
  const n  = 1
  const T  = randBetween(250, 450, 25)
  const P1 = randBetween(0.5, 4, 0.5)
  const V1 = randBetween(4, 30, 2)

  if (pick([true, false])) {
    // Solve V2
    const P2 = randBetween(0.5, 5, 0.5)
    const V2 = clampVar('V', (P1 * V1) / P2)
    return {
      law: "Boyle's Law",
      equation: 'P₁V₁ = P₂V₂',
      question: `A gas at ${P1} atm occupies ${V1} L. If the pressure changes to ${P2} atm, what is the new volume? (T and n are constant.)`,
      initialState: { P: P1, V: V1, T, n },
      finalState:   { P: P2, V: V2, T, n },
      givenInitial: ['P', 'V'],
      givenFinal:   ['P'],
      constantVars: ['T', 'n'],
      solveFor: 'V',
      computeFinalState: (init, fg) => ({
        P: fg.P,
        V: clampVar('V', (init.P * init.V) / fg.P),
        T: init.T,
        n: init.n,
      }),
      answer: V2, unit: 'L', decimals: BOUNDS.V.dec,
      solution: `V₂ = P₁V₁ / P₂ = (${P1} × ${V1}) / ${P2} = ${V2} L`,
    }
  } else {
    // Solve P2
    const V2 = randBetween(4, 30, 2)
    const P2 = clampVar('P', (P1 * V1) / V2)
    return {
      law: "Boyle's Law",
      equation: 'P₁V₁ = P₂V₂',
      question: `A gas at ${P1} atm occupies ${V1} L. What pressure compresses it to ${V2} L? (T and n are constant.)`,
      initialState: { P: P1, V: V1, T, n },
      finalState:   { P: P2, V: V2, T, n },
      givenInitial: ['P', 'V'],
      givenFinal:   ['V'],
      constantVars: ['T', 'n'],
      solveFor: 'P',
      computeFinalState: (init, fg) => ({
        P: clampVar('P', (init.P * init.V) / fg.V),
        V: fg.V,
        T: init.T,
        n: init.n,
      }),
      answer: P2, unit: 'atm', decimals: BOUNDS.P.dec,
      solution: `P₂ = P₁V₁ / V₂ = (${P1} × ${V1}) / ${V2} = ${P2} atm`,
    }
  }
}

function charlesLaw() {
  const n  = 1
  const P  = randBetween(0.5, 3, 0.5)
  const T1 = randBetween(200, 500, 25)
  const V1 = clampVar('V', (n * R * T1) / P)

  if (pick([true, false])) {
    // Solve V2
    const T2 = randBetween(200, 600, 25)
    const V2 = clampVar('V', (V1 * T2) / T1)
    return {
      law: "Charles's Law",
      equation: 'V₁/T₁ = V₂/T₂',
      question: `A gas occupies ${V1.toFixed(1)} L at ${T1} K. What volume does it occupy at ${T2} K? (P and n are constant.)`,
      initialState: { P, V: V1, T: T1, n },
      finalState:   { P, V: V2, T: T2, n },
      givenInitial: ['V', 'T'],
      givenFinal:   ['T'],
      constantVars: ['P', 'n'],
      solveFor: 'V',
      computeFinalState: (init, fg) => ({
        P: init.P,
        V: clampVar('V', (init.V * fg.T) / init.T),
        T: fg.T,
        n: init.n,
      }),
      answer: V2, unit: 'L', decimals: BOUNDS.V.dec,
      solution: `V₂ = V₁T₂ / T₁ = (${V1.toFixed(1)} × ${T2}) / ${T1} = ${V2} L`,
    }
  } else {
    // Solve T2
    const V2 = clampVar('V', V1 * randBetween(0.5, 2, 0.1))
    const T2 = clampVar('T', (V2 * T1) / V1)
    return {
      law: "Charles's Law",
      equation: 'V₁/T₁ = V₂/T₂',
      question: `A gas at ${T1} K occupies ${V1.toFixed(1)} L. At what temperature does it occupy ${V2.toFixed(1)} L? (P and n are constant.)`,
      initialState: { P, V: V1, T: T1, n },
      finalState:   { P, V: V2, T: T2, n },
      givenInitial: ['V', 'T'],
      givenFinal:   ['V'],
      constantVars: ['P', 'n'],
      solveFor: 'T',
      computeFinalState: (init, fg) => ({
        P: init.P,
        V: fg.V,
        T: clampVar('T', (fg.V * init.T) / init.V),
        n: init.n,
      }),
      answer: T2, unit: 'K', decimals: BOUNDS.T.dec,
      solution: `T₂ = V₂T₁ / V₁ = (${V2.toFixed(1)} × ${T1}) / ${V1.toFixed(1)} = ${T2} K`,
    }
  }
}

function gayLussacLaw() {
  const n  = 1
  const V  = randBetween(4, 30, 2)
  const T1 = randBetween(200, 500, 25)
  const P1 = clampVar('P', (n * R * T1) / V)

  if (pick([true, false])) {
    // Solve P2
    const T2 = randBetween(200, 600, 25)
    const P2 = clampVar('P', (P1 * T2) / T1)
    return {
      law: "Gay-Lussac's Law",
      equation: 'P₁/T₁ = P₂/T₂',
      question: `A gas at ${T1} K has a pressure of ${P1.toFixed(2)} atm. What is the pressure at ${T2} K? (V and n are constant.)`,
      initialState: { P: P1, V, T: T1, n },
      finalState:   { P: P2, V, T: T2, n },
      givenInitial: ['P', 'T'],
      givenFinal:   ['T'],
      constantVars: ['V', 'n'],
      solveFor: 'P',
      computeFinalState: (init, fg) => ({
        P: clampVar('P', (init.P * fg.T) / init.T),
        V: init.V,
        T: fg.T,
        n: init.n,
      }),
      answer: P2, unit: 'atm', decimals: BOUNDS.P.dec,
      solution: `P₂ = P₁T₂ / T₁ = (${P1.toFixed(2)} × ${T2}) / ${T1} = ${P2} atm`,
    }
  } else {
    // Solve T2
    const P2 = clampVar('P', P1 * randBetween(0.5, 3, 0.25))
    const T2 = clampVar('T', (P2 * T1) / P1)
    return {
      law: "Gay-Lussac's Law",
      equation: 'P₁/T₁ = P₂/T₂',
      question: `A gas at ${T1} K and ${P1.toFixed(2)} atm changes to ${P2.toFixed(2)} atm. What is the new temperature? (V and n are constant.)`,
      initialState: { P: P1, V, T: T1, n },
      finalState:   { P: P2, V, T: T2, n },
      givenInitial: ['P', 'T'],
      givenFinal:   ['P'],
      constantVars: ['V', 'n'],
      solveFor: 'T',
      computeFinalState: (init, fg) => ({
        P: fg.P,
        V: init.V,
        T: clampVar('T', (fg.P * init.T) / init.P),
        n: init.n,
      }),
      answer: T2, unit: 'K', decimals: BOUNDS.T.dec,
      solution: `T₂ = P₂T₁ / P₁ = (${P2.toFixed(2)} × ${T1}) / ${P1.toFixed(2)} = ${T2} K`,
    }
  }
}

function combinedGasLaw() {
  const n  = 1
  const T1 = randBetween(200, 500, 25)
  const P1 = randBetween(0.5, 4, 0.5)
  const V1 = clampVar('V', (n * R * T1) / P1)
  const T2 = randBetween(200, 600, 25)
  const P2 = randBetween(0.5, 4, 0.5)
  const V2 = clampVar('V', (P1 * V1 * T2) / (T1 * P2))

  const solveChoice = pick(['P2', 'V2', 'T2'])

  if (solveChoice === 'P2') {
    return {
      law: 'Combined Gas Law',
      equation: 'P₁V₁/T₁ = P₂V₂/T₂',
      question: `A gas at ${P1} atm, ${V1.toFixed(1)} L, ${T1} K changes to ${V2.toFixed(1)} L and ${T2} K. Find P₂. (n is constant.)`,
      initialState: { P: P1, V: V1, T: T1, n },
      finalState:   { P: P2, V: V2, T: T2, n },
      givenInitial: ['P', 'V', 'T'],
      givenFinal:   ['V', 'T'],
      constantVars: ['n'],
      solveFor: 'P',
      computeFinalState: (init, fg) => ({
        P: clampVar('P', (init.P * init.V * fg.T) / (init.T * fg.V)),
        V: fg.V,
        T: fg.T,
        n: init.n,
      }),
      answer: P2, unit: 'atm', decimals: BOUNDS.P.dec,
      solution: `P₂ = P₁V₁T₂ / (T₁V₂) = (${P1} × ${V1.toFixed(1)} × ${T2}) / (${T1} × ${V2.toFixed(1)}) = ${P2} atm`,
    }
  } else if (solveChoice === 'V2') {
    return {
      law: 'Combined Gas Law',
      equation: 'P₁V₁/T₁ = P₂V₂/T₂',
      question: `A gas at ${P1} atm, ${V1.toFixed(1)} L, ${T1} K changes to ${P2} atm and ${T2} K. Find V₂. (n is constant.)`,
      initialState: { P: P1, V: V1, T: T1, n },
      finalState:   { P: P2, V: V2, T: T2, n },
      givenInitial: ['P', 'V', 'T'],
      givenFinal:   ['P', 'T'],
      constantVars: ['n'],
      solveFor: 'V',
      computeFinalState: (init, fg) => ({
        P: fg.P,
        V: clampVar('V', (init.P * init.V * fg.T) / (init.T * fg.P)),
        T: fg.T,
        n: init.n,
      }),
      answer: V2, unit: 'L', decimals: BOUNDS.V.dec,
      solution: `V₂ = P₁V₁T₂ / (T₁P₂) = (${P1} × ${V1.toFixed(1)} × ${T2}) / (${T1} × ${P2}) = ${V2} L`,
    }
  } else {
    const T2s = clampVar('T', (P2 * V2 * T1) / (P1 * V1))
    return {
      law: 'Combined Gas Law',
      equation: 'P₁V₁/T₁ = P₂V₂/T₂',
      question: `A gas at ${P1} atm, ${V1.toFixed(1)} L, ${T1} K changes to ${P2} atm and ${V2.toFixed(1)} L. Find T₂. (n is constant.)`,
      initialState: { P: P1, V: V1, T: T1, n },
      finalState:   { P: P2, V: V2, T: T2s, n },
      givenInitial: ['P', 'V', 'T'],
      givenFinal:   ['P', 'V'],
      constantVars: ['n'],
      solveFor: 'T',
      computeFinalState: (init, fg) => ({
        P: fg.P,
        V: fg.V,
        T: clampVar('T', (fg.P * fg.V * init.T) / (init.P * init.V)),
        n: init.n,
      }),
      answer: T2s, unit: 'K', decimals: BOUNDS.T.dec,
      solution: `T₂ = P₂V₂T₁ / (P₁V₁) = (${P2} × ${V2.toFixed(1)} × ${T1}) / (${P1} × ${V1.toFixed(1)}) = ${T2s} K`,
    }
  }
}

function idealGasLaw() {
  const solveVar = pick(['P', 'V', 'T', 'n'])
  const n = round(randBetween(0.5, 3, 0.5), 2)
  const T = randBetween(250, 500, 25)
  const P = clampVar('P', randBetween(0.5, 4, 0.5))
  const V = clampVar('V', (n * R * T) / P)

  // All other vars are constant; the solve-for starts at the correct value initially
  // but we animate from a "wrong" starting value to the correct one.
  // We set the wrong initial for solveFor to make animation meaningful.
  function wrongVal(v) {
    const vals = { P, V, T, n }
    // Offset by ~40–70%
    const factor = pick([0.45, 0.55, 1.5, 1.6])
    return clampVar(v, vals[v] * factor)
  }

  const wrongInitial = wrongVal(solveVar)
  const correctFinal = { P, V, T, n }[solveVar]

  // Full initial state: given vars at correct values, solveVar at wrong value
  const initState = { P, V, T, n, [solveVar]: wrongInitial }
  const finalState = { P, V, T, n }

  const constantVars = ['P', 'V', 'T', 'n'].filter(v => v !== solveVar)

  const labels = {
    P: { label: 'P', unit: 'atm', q: 'pressure', formula: 'nRT/V' },
    V: { label: 'V', unit: 'L',   q: 'volume',   formula: 'nRT/P' },
    T: { label: 'T', unit: 'K',   q: 'temperature', formula: 'PV/(nR)' },
    n: { label: 'n', unit: 'mol', q: 'moles',    formula: 'PV/(RT)' },
  }
  const lbl = labels[solveVar]

  const givenStr = constantVars.map(v => {
    const vals = { P, V, T, n }
    return `${v} = ${round(vals[v], BOUNDS[v].dec)} ${BOUNDS[v].unit === 'mol' ? 'mol' : BOUNDS[v].unit}`
  }).join(', ')

  const solutions = {
    P: `P = nRT/V = (${n} × 0.08206 × ${T}) / ${V.toFixed(1)} = ${P} atm`,
    V: `V = nRT/P = (${n} × 0.08206 × ${T}) / ${P} = ${V.toFixed(1)} L`,
    T: `T = PV/(nR) = (${P} × ${V.toFixed(1)}) / (${n} × 0.08206) = ${T} K`,
    n: `n = PV/(RT) = (${P} × ${V.toFixed(1)}) / (0.08206 × ${T}) = ${n} mol`,
  }

  function computeFinalState(init) {
    // All constant vars stay at init values, solveFor gets computed
    const out = { ...init }
    switch (solveVar) {
      case 'P': out.P = clampVar('P', (init.n * R * init.T) / init.V); break
      case 'V': out.V = clampVar('V', (init.n * R * init.T) / init.P); break
      case 'T': out.T = clampVar('T', (init.P * init.V) / (init.n * R)); break
      case 'n': out.n = clampVar('n', (init.P * init.V) / (R * init.T)); break
    }
    return out
  }

  return {
    law: 'Ideal Gas Law',
    equation: 'PV = nRT',
    question: `Find the ${lbl.q} of a gas where ${givenStr}. (Use PV = nRT, R = 0.08206 L·atm/mol·K)`,
    initialState: initState,
    finalState,
    givenInitial: constantVars,
    givenFinal:   [],
    constantVars,
    solveFor: solveVar,
    computeFinalState: (init, _fg) => computeFinalState(init),
    answer: correctFinal,
    unit: lbl.unit,
    decimals: BOUNDS[solveVar].dec,
    solution: solutions[solveVar],
  }
}

const GENERATORS = [boylesLaw, charlesLaw, gayLussacLaw, combinedGasLaw, idealGasLaw]

export function generateProblem() {
  return pick(GENERATORS)()
}

export const LAW_COLORS = {
  "Boyle's Law":       '#00addb',
  "Charles's Law":     '#85c441',
  "Gay-Lussac's Law":  '#e9177a',
  'Combined Gas Law':  '#748ac5',
  'Ideal Gas Law':     '#17b29e',
}
