import { useRef } from 'react'

function LockIcon({ locked }) {
  return locked ? (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  ) : (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2"/>
      <path d="M7 11V7a5 5 0 0 1 9.9-1"/>
    </svg>
  )
}

export default function DualSlider({
  label, unit, min, max, step, decimals,
  initialVal, finalVal,
  locked, playing, progress,
  onInitialChange, onFinalChange, onLockToggle,
  mode = 'changing',
  // practiceRole: null | 'given' | 'constant' | 'solveFor'
  //   given     — both initial and final thumbs draggable, no lock btn
  //   constant  — only initial thumb (teal), final = initial, no lock btn
  //   solveFor  — initial thumb draggable, final hidden (shows "?"), reveals after play
  practiceRole = null,
}) {
  const trackRef = useRef(null)

  function toValue(clientX) {
    const rect = trackRef.current.getBoundingClientRect()
    const pct  = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const raw  = min + pct * (max - min)
    const snapped = Math.round(raw / step) * step
    return Math.max(min, Math.min(max, parseFloat(snapped.toFixed(10))))
  }

  function makeDrag(onChange) {
    return (e) => {
      if (playing) return
      e.preventDefault()
      const thumb = e.currentTarget
      thumb.setPointerCapture(e.pointerId)
      const onMove = (me) => onChange(toValue(me.clientX))
      const onLost = () => {
        thumb.removeEventListener('pointermove', onMove)
        thumb.removeEventListener('lostpointercapture', onLost)
      }
      thumb.addEventListener('pointermove', onMove)
      thumb.addEventListener('lostpointercapture', onLost)
    }
  }

  const range = max - min
  const toPct = (v) => ((v - min) / range) * 100

  const iPct = toPct(initialVal)
  const fPct = locked ? iPct : toPct(finalVal)

  const fillLeft  = Math.min(iPct, fPct)
  const fillWidth = Math.abs(fPct - iPct)

  const playheadPct = toPct(initialVal + (finalVal - initialVal) * progress)

  const isSteady   = mode === 'steady'
  const isGiven    = practiceRole === 'given'
  const isConstant = practiceRole === 'constant'
  const isSolveFor = practiceRole === 'solveFor'
  const isPractice = practiceRole !== null

  // Determine visibility of UI elements
  const showLockBtn    = !isSteady && !isPractice
  const showFinalThumb = !isSteady && !isConstant && !isSolveFor && !locked
  const showFill       = showFinalThumb && fillWidth > 0
  // Keep playhead visible on solve-for slider after animation ends
  const showPlayhead   = !isConstant && (playing || (isSolveFor && progress >= 1))

  // After play finishes, reveal the solve-for answer
  const solveRevealed = isSolveFor && progress >= 1

  return (
    <div className="dual-slider">
      {/* Header */}
      <div className="ds-header">
        <span className="ds-label">{label}</span>
        <span className="ds-unit">{unit}</span>
        {showLockBtn && (
          <button
            className={`ds-lock-btn ${locked ? 'ds-lock-btn--on' : ''}`}
            onClick={onLockToggle}
            disabled={playing}
            title={locked ? `Unlock ${label}` : `Lock ${label} (hold constant)`}
          >
            <LockIcon locked={locked} />
          </button>
        )}
      </div>

      {/* Track */}
      <div className={`ds-track-wrap ${playing ? 'ds-playing' : ''}`} ref={trackRef}>
        <div className="ds-track-bg" />

        {showFill && (
          <div className="ds-fill" style={{ left: `${fillLeft}%`, width: `${fillWidth}%` }} />
        )}

        {showPlayhead && (
          <div className="ds-playhead" style={{ left: `${playheadPct}%` }} />
        )}

        {/* Final answer marker — appears on solve-for slider when animation completes */}
        {solveRevealed && (
          <div
            className="ds-thumb ds-thumb--f ds-thumb--answer"
            style={{ left: `${toPct(finalVal)}%` }}
            title={`Answer: ${finalVal.toFixed(decimals)} ${unit}`}
          />
        )}

        {/* Single-thumb cases: steady or constant */}
        {(isSteady || isConstant) ? (
          <div
            className={`ds-thumb ${isSteady ? 'ds-thumb--steady' : 'ds-thumb--constant'}`}
            style={{ left: `${iPct}%` }}
            onPointerDown={makeDrag(onInitialChange)}
            title={`${label}: ${initialVal.toFixed(decimals)} ${unit}`}
          />
        ) : (
          <>
            {/* Initial thumb (blue) */}
            <div
              className="ds-thumb ds-thumb--i"
              style={{ left: `${iPct}%` }}
              onPointerDown={makeDrag(onInitialChange)}
              title={`Initial: ${initialVal.toFixed(decimals)} ${unit}`}
            />

            {/* Final thumb (pink) — shown when applicable */}
            {showFinalThumb && (
              <div
                className="ds-thumb ds-thumb--f"
                style={{ left: `${fPct}%` }}
                onPointerDown={makeDrag(onFinalChange)}
                title={`Final: ${finalVal.toFixed(decimals)} ${unit}`}
              />
            )}
          </>
        )}
      </div>

      {/* Value labels */}
      <div className="ds-values">
        {isSteady ? (
          <span className="ds-val-steady">{initialVal.toFixed(decimals)}</span>
        ) : isConstant ? (
          <>
            <span className="ds-val-i">{initialVal.toFixed(decimals)}</span>
            <span className="ds-val-const">constant</span>
          </>
        ) : isSolveFor ? (
          <>
            <span className="ds-val-i">i: {initialVal.toFixed(decimals)}</span>
            {solveRevealed
              ? <span className="ds-val-f">f: {finalVal.toFixed(decimals)}</span>
              : <span className="ds-val-solve">f: ?</span>
            }
          </>
        ) : locked ? (
          <>
            <span className="ds-val-i">i: {initialVal.toFixed(decimals)}</span>
            <span className="ds-val-const">constant</span>
          </>
        ) : (
          <>
            <span className="ds-val-i">i: {initialVal.toFixed(decimals)}</span>
            <span className="ds-val-f">f: {finalVal.toFixed(decimals)}</span>
          </>
        )}
      </div>
    </div>
  )
}
