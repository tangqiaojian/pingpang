import { useEffect, useRef, useState } from 'react'

const STAR_DENSITY = 9000
const FRAME_INTERVAL = 50 // ~20fps — stars don't need 60fps

export function SpaceBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef = useRef<number>(0)
  const offscreenRef = useRef<HTMLCanvasElement | null>(null)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    // SSR-safe check for reduced motion preference
    const prefersReducedMotion = typeof window !== 'undefined'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setReducedMotion(prefersReducedMotion)

    if (prefersReducedMotion) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    interface Shooting { x: number; y: number; len: number; spd: number; ang: number; op: number; life: number; max: number }
    const shooters: Shooting[] = []

    const bakeStars = (w: number, h: number) => {
      const off = document.createElement('canvas')
      off.width = w * dpr
      off.height = h * dpr
      const oc = off.getContext('2d')!
      oc.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = Math.floor((w * h) / STAR_DENSITY)
      oc.fillStyle = '#fff'
      for (let i = 0; i < count; i++) {
        const x = Math.random() * w
        const y = Math.random() * h
        const r = Math.random() * 1.4 + 0.3
        oc.globalAlpha = Math.random() * 0.45 + 0.15
        oc.beginPath()
        oc.arc(x, y, r, 0, 6.2832)
        oc.fill()
      }
      oc.fillStyle = '#E91E63'
      for (let i = 0; i < count; i++) {
        const x = Math.random() * w
        const y = Math.random() * h
        const r = Math.random() * 1.4 + 0.3
        if (r < 1.1) continue
        oc.globalAlpha = 0.08
        oc.beginPath()
        oc.arc(x, y, r * 3, 0, 6.2832)
        oc.fill()
      }
      oc.globalAlpha = 1
      offscreenRef.current = off
    }

    const resize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      bakeStars(w, h)
    }
    resize()

    let lastFrame = 0
    let twinkleDir = 1
    let twinkleVal = 0.45

    const draw = (now: number) => {
      rafRef.current = requestAnimationFrame(draw)

      // Throttle to ~20fps
      if (now - lastFrame < FRAME_INTERVAL) return
      lastFrame = now

      const w = window.innerWidth
      const h = window.innerHeight

      // Gentle twinkle via CSS opacity (no repaint, just composite)
      twinkleVal += twinkleDir * 0.008
      if (twinkleVal >= 0.55) twinkleDir = -1
      if (twinkleVal <= 0.35) twinkleDir = 1
      canvas.style.opacity = String(twinkleVal)

      ctx.clearRect(0, 0, w, h)

      // Single drawImage — pre-baked stars
      const off = offscreenRef.current
      if (off) ctx.drawImage(off, 0, 0, w, h)

      // Shooting stars (very rare)
      if (shooters.length < 1 && Math.random() < 0.002) {
        shooters.push({
          x: Math.random() * w * 0.6 + w * 0.15,
          y: Math.random() * h * 0.25,
          len: Math.random() * 60 + 30,
          spd: Math.random() * 2 + 1.5,
          ang: Math.random() * 0.4 + 0.2,
          op: 1, life: 0, max: Math.random() * 24 + 14,
        })
      }

      for (let i = shooters.length - 1; i >= 0; i--) {
        const s = shooters[i]
        s.life++
        s.x += Math.cos(s.ang) * s.spd
        s.y += Math.sin(s.ang) * s.spd
        s.op = 1 - s.life / s.max
        if (s.life >= s.max) { shooters.splice(i, 1); continue }

        ctx.globalAlpha = s.op * 0.6
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.lineTo(s.x - Math.cos(s.ang) * s.len, s.y - Math.sin(s.ang) * s.len)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }

    rafRef.current = requestAnimationFrame(draw)

    let resizeTimer: ReturnType<typeof setTimeout>
    const onResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(resize, 200)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(rafRef.current)
      clearTimeout(resizeTimer)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  if (reducedMotion) return null

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0"
      style={{ opacity: 0.45 }}
    />
  )
}
