import { useEffect, useRef } from 'react'
import { particleRadiusE, particleSpeedE } from '../utils/energyLaw'

const CANVAS_SIZE    = 400
const CONTAINER_SIZE = 300   // fixed container — no volume variable
const PARTICLE_COUNT = 14

function makeParticle(left, top, size, speed, radius) {
  const angle = Math.random() * Math.PI * 2
  return {
    x:  left + radius + Math.random() * (size - radius * 2),
    y:  top  + radius + Math.random() * (size - radius * 2),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
  }
}

export default function EnergyPanel({ state, color }) {
  const canvasRef    = useRef(null)
  const stateRef     = useRef(state)
  const colorRef     = useRef(color)
  const particlesRef = useRef([])
  const rafRef       = useRef(null)

  useEffect(() => { stateRef.current = state })
  useEffect(() => { colorRef.current = color })

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')
    let lastTime = null

    const cs   = CONTAINER_SIZE
    const left = (CANVAS_SIZE - cs) / 2
    const top  = (CANVAS_SIZE - cs) / 2
    const s    = stateRef.current
    const r0   = particleRadiusE(s.m)
    const spd0 = particleSpeedE(s.v)

    particlesRef.current = Array.from(
      { length: PARTICLE_COUNT },
      () => makeParticle(left, top, cs, spd0, r0)
    )

    function frame(ts) {
      if (!lastTime) lastTime = ts
      const dt = Math.min((ts - lastTime) / 1000, 0.05)
      lastTime = ts

      const { m, v } = stateRef.current
      const col         = colorRef.current
      const targetSpeed = particleSpeedE(v)
      const targetR     = particleRadiusE(m)
      const particles   = particlesRef.current

      for (const p of particles) {
        const curSpeed = Math.hypot(p.vx, p.vy) || targetSpeed
        const newSpeed = curSpeed + (targetSpeed - curSpeed) * 0.06
        p.vx = (p.vx / curSpeed) * newSpeed
        p.vy = (p.vy / curSpeed) * newSpeed

        p.x += p.vx * dt
        p.y += p.vy * dt

        // Clamp and bounce using current radius
        const minX = left + targetR, maxX = left + cs - targetR
        const minY = top  + targetR, maxY = top  + cs - targetR

        if (p.x < minX) { p.x = minX; p.vx =  Math.abs(p.vx) }
        if (p.x > maxX) { p.x = maxX; p.vx = -Math.abs(p.vx) }
        if (p.y < minY) { p.y = minY; p.vy =  Math.abs(p.vy) }
        if (p.y > maxY) { p.y = maxY; p.vy = -Math.abs(p.vy) }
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
        ctx.arc(p.x, p.y, targetR, 0, Math.PI * 2)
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
