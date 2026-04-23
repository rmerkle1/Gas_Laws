import { useEffect, useRef } from 'react'
import { particleCount, particleSpeed, containerSize } from '../utils/gasLaw'

const CANVAS_SIZE = 400
const PARTICLE_R  = 5

function makeParticle(left, top, size, speed) {
  const angle = Math.random() * Math.PI * 2
  return {
    x:  left + PARTICLE_R + Math.random() * (size - PARTICLE_R * 2),
    y:  top  + PARTICLE_R + Math.random() * (size - PARTICLE_R * 2),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
  }
}

export default function GasPanel({ state, color }) {
  const canvasRef    = useRef(null)
  const stateRef     = useRef(state)
  const colorRef     = useRef(color)
  const particlesRef = useRef([])
  const rafRef       = useRef(null)

  // Keep refs current on every render — no dep array is intentional
  useEffect(() => { stateRef.current = state })
  useEffect(() => { colorRef.current = color })

  // Animation loop — starts once on mount, cleans up on unmount
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')
    let lastTime = null

    // Seed initial particles
    const s  = stateRef.current
    const cs = containerSize(s.V, CANVAS_SIZE)
    const left  = (CANVAS_SIZE - cs) / 2
    const top   = (CANVAS_SIZE - cs) / 2
    particlesRef.current = Array.from(
      { length: particleCount(s.n) },
      () => makeParticle(left, top, cs, particleSpeed(s.T))
    )

    function frame(ts) {
      if (!lastTime) lastTime = ts
      const dt = Math.min((ts - lastTime) / 1000, 0.05)
      lastTime = ts

      const { V, T, n } = stateRef.current
      const col   = colorRef.current
      const cs    = containerSize(V, CANVAS_SIZE)
      const left  = (CANVAS_SIZE - cs) / 2
      const top   = (CANVAS_SIZE - cs) / 2
      const targetSpeed = particleSpeed(T)
      const targetCount = particleCount(n)
      const particles   = particlesRef.current

      // Reconcile particle count smoothly
      while (particles.length < targetCount)
        particles.push(makeParticle(left, top, cs, targetSpeed))
      if (particles.length > targetCount) particles.length = targetCount

      // Update particle positions
      for (const p of particles) {
        const curSpeed = Math.hypot(p.vx, p.vy) || targetSpeed
        const newSpeed = curSpeed + (targetSpeed - curSpeed) * 0.08
        p.vx = (p.vx / curSpeed) * newSpeed
        p.vy = (p.vy / curSpeed) * newSpeed

        p.x += p.vx * dt
        p.y += p.vy * dt

        // Clamp to current container (handles resize)
        p.x = Math.max(left + PARTICLE_R, Math.min(left + cs - PARTICLE_R, p.x))
        p.y = Math.max(top  + PARTICLE_R, Math.min(top  + cs - PARTICLE_R, p.y))

        // Elastic bounce
        if (p.x <= left + PARTICLE_R)      { p.x = left + PARTICLE_R;      p.vx =  Math.abs(p.vx) }
        if (p.x >= left + cs - PARTICLE_R) { p.x = left + cs - PARTICLE_R; p.vx = -Math.abs(p.vx) }
        if (p.y <= top  + PARTICLE_R)      { p.y = top  + PARTICLE_R;      p.vy =  Math.abs(p.vy) }
        if (p.y >= top  + cs - PARTICLE_R) { p.y = top  + cs - PARTICLE_R; p.vy = -Math.abs(p.vy) }
      }

      // Draw
      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)

      // Container fill
      ctx.fillStyle = col + '12'
      ctx.fillRect(left, top, cs, cs)

      // Container border
      ctx.strokeStyle = col
      ctx.lineWidth   = 2.5
      ctx.strokeRect(left, top, cs, cs)

      // Particles
      ctx.fillStyle = col + 'dd'
      for (const p of particles) {
        ctx.beginPath()
        ctx.arc(p.x, p.y, PARTICLE_R, 0, Math.PI * 2)
        ctx.fill()
      }

      rafRef.current = requestAnimationFrame(frame)
    }

    rafRef.current = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(rafRef.current)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="gas-panel">
      <canvas
        ref={canvasRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        className="gas-canvas"
      />
    </div>
  )
}
