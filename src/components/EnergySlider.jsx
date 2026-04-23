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

export default function EnergySlider({
  label, unit, min, max, step, decimals,
  value, locked, color,
  onValueChange, onLockToggle,
}) {
  const trackRef = useRef(null)

  function toValue(clientX) {
    const rect = trackRef.current.getBoundingClientRect()
    const pct  = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const raw  = min + pct * (max - min)
    const snapped = Math.round(raw / step) * step
    return Math.max(min, Math.min(max, parseFloat(snapped.toFixed(10))))
  }

  function handlePointerDown(e) {
    e.preventDefault()
    const thumb = e.currentTarget
    thumb.setPointerCapture(e.pointerId)
    const onMove = (me) => onValueChange(toValue(me.clientX))
    const onLost = () => {
      thumb.removeEventListener('pointermove', onMove)
      thumb.removeEventListener('lostpointercapture', onLost)
    }
    thumb.addEventListener('pointermove', onMove)
    thumb.addEventListener('lostpointercapture', onLost)
  }

  const pct = ((value - min) / (max - min)) * 100

  return (
    <div className="dual-slider">
      <div className="ds-header">
        <span className="ds-label">{label}</span>
        <span className="ds-unit">{unit}</span>
        <button
          className={`ds-lock-btn ${locked ? 'ds-lock-btn--on' : ''}`}
          onClick={onLockToggle}
          title={locked ? `Unlock ${label}` : `Lock ${label} constant`}
        >
          <LockIcon locked={locked} />
        </button>
      </div>

      <div className="ds-track-wrap" ref={trackRef}>
        <div className="ds-track-bg" />
        {/* Fill from left to thumb */}
        <div
          className="es-fill"
          style={{ width: `${pct}%`, background: color }}
        />
        <div
          className="ds-thumb es-thumb"
          style={{ left: `${pct}%`, background: color }}
          onPointerDown={handlePointerDown}
          title={`${label}: ${value.toFixed(decimals)} ${unit}`}
        />
      </div>

      <div className="ds-values">
        <span className="es-val">{value.toFixed(decimals)}</span>
      </div>
    </div>
  )
}
