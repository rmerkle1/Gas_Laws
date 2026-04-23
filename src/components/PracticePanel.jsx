import { useState, useEffect } from 'react'
import { generateProblem, LAW_COLORS } from '../utils/practiceProblems'

const VAR_LABELS = { P: 'P', V: 'V', T: 'T', n: 'n' }
const VAR_UNITS  = { P: 'atm', V: 'L', T: 'K', n: 'mol' }
const BOUNDS_DEC = { P: 2, V: 1, T: 0, n: 2 }

export default function PracticePanel({ onProblemLoad }) {
  const [problem,   setProblem]   = useState(null)
  const [input,     setInput]     = useState('')
  const [feedback,  setFeedback]  = useState(null)
  const [showSoln,  setShowSoln]  = useState(false)
  const [showHint,  setShowHint]  = useState(false)

  useEffect(() => {
    const p = generateProblem()
    setProblem(p)
    onProblemLoad?.(p)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function handleNext() {
    const p = generateProblem()
    setProblem(p)
    onProblemLoad?.(p)
    setInput('')
    setFeedback(null)
    setShowSoln(false)
    setShowHint(false)
  }

  function handleSubmit() {
    const val = parseFloat(input)
    if (!problem || isNaN(val)) return
    const tol = Math.max(0.05, Math.abs(problem.answer) * 0.01)
    const ok  = Math.abs(val - problem.answer) <= tol
    setFeedback(ok ? 'correct' : 'incorrect')
    setShowSoln(true)
  }

  function handleReset() {
    setInput('')
    setFeedback(null)
    setShowSoln(false)
    setShowHint(false)
  }

  if (!problem) return null

  const badgeColor = LAW_COLORS[problem.law] ?? '#748ac5'
  const solveLabel = VAR_LABELS[problem.solveFor]
  const solveUnit  = VAR_UNITS[problem.solveFor]

  return (
    <div className="practice-panel">
      <div className="practice-header">
        <span className="practice-title">Practice Problems</span>
      </div>

      <div className="practice-body">
        <div className="practice-badge-row">
          <div className="practice-badge" style={{ background: badgeColor }}>
            {problem.law}
          </div>
          <button
            className={`practice-hint-btn ${showHint ? 'practice-hint-btn--active' : ''}`}
            onClick={() => setShowHint(v => !v)}
          >
            Hint
          </button>
        </div>

        {showHint && (
          <div className="practice-hint-box">
            {problem.equation}
          </div>
        )}

        <p className="practice-question">{problem.question}</p>

        <div className="practice-solve-row">
          <span className="practice-solve-label">Find:</span>
          <span className="practice-solve-var">{solveLabel}₂ = ?</span>
          <span className="practice-solve-unit">{solveUnit}</span>
        </div>

        <div className="practice-input-row">
          <input
            className={`practice-input ${feedback === 'correct' ? 'practice-input--correct' : feedback === 'incorrect' ? 'practice-input--incorrect' : ''}`}
            type="number"
            placeholder="Your answer"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleSubmit() }}
            disabled={feedback === 'correct'}
          />
          <span className="practice-unit">{solveUnit}</span>
        </div>

        {feedback && (
          <div className={`practice-feedback practice-feedback--${feedback}`}>
            {feedback === 'correct'
              ? `✓ Correct! ${solveLabel}₂ = ${problem.answer.toFixed(problem.decimals)} ${solveUnit}`
              : `✗ Answer: ${problem.answer.toFixed(problem.decimals)} ${solveUnit}`
            }
          </div>
        )}

        {showSoln && (
          <div className="practice-solution">
            <span className="practice-solution-label">Solution</span>
            <span className="practice-solution-text">{problem.solution}</span>
          </div>
        )}

        <div className="practice-actions">
          <button
            className="practice-btn practice-btn--submit"
            onClick={handleSubmit}
            disabled={!input || feedback === 'correct'}
          >
            Submit
          </button>
          <button className="practice-btn practice-btn--next" onClick={handleNext}>
            Next
          </button>
          <button
            className="practice-btn practice-btn--reset"
            onClick={handleReset}
            disabled={!input && !feedback}
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}
