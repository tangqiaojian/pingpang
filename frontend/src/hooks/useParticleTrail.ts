import { useEffect, useRef, useCallback } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  hue: number
  type: 'trail' | 'spark' | 'glow'
}

const PARTICLE_CONFIG = {
  maxParticles: 120,
  trailSpawnRate: 3,
  sparkChance: 0.15,
  glowChance: 0.08,
  baseHue: 340,
  hueRange: 40,
}

export function useParticleTrail(containerRef: React.RefObject<HTMLElement | null>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const particlesRef = useRef<Particle[]>([])
  const mouseRef = useRef({ x: 0, y: 0, active: false })
  const prevMouseRef = useRef({ x: 0, y: 0 })
  const animFrameRef = useRef<number>(0)

  const createParticle = useCallback(
    (x: number, y: number, type: Particle['type']): Particle => {
      const angle = Math.random() * Math.PI * 2
      const speed =
        type === 'spark'
          ? 1.5 + Math.random() * 3
          : type === 'glow'
            ? 0.2 + Math.random() * 0.5
            : 0.3 + Math.random() * 1.2
      return {
        x,
        y,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 0.5,
        vy: Math.sin(angle) * speed - (type === 'spark' ? 1 : 0.3),
        life: 1,
        maxLife:
          type === 'spark'
            ? 0.3 + Math.random() * 0.3
            : type === 'glow'
              ? 0.8 + Math.random() * 0.5
              : 0.5 + Math.random() * 0.6,
        size:
          type === 'spark'
            ? 1 + Math.random() * 2
            : type === 'glow'
              ? 6 + Math.random() * 10
              : 2 + Math.random() * 4,
        hue: PARTICLE_CONFIG.baseHue + (Math.random() - 0.5) * PARTICLE_CONFIG.hueRange,
        type,
      }
    },
    [],
  )

  const spawnParticles = useCallback(
    (x: number, y: number) => {
      const particles = particlesRef.current
      for (let i = 0; i < PARTICLE_CONFIG.trailSpawnRate; i++) {
        if (particles.length < PARTICLE_CONFIG.maxParticles) {
          particles.push(createParticle(x, y, 'trail'))
        }
      }
      if (Math.random() < PARTICLE_CONFIG.sparkChance) {
        for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) {
          if (particles.length < PARTICLE_CONFIG.maxParticles) {
            particles.push(createParticle(x, y, 'spark'))
          }
        }
      }
      if (Math.random() < PARTICLE_CONFIG.glowChance) {
        if (particles.length < PARTICLE_CONFIG.maxParticles) {
          particles.push(createParticle(x, y, 'glow'))
        }
      }
    },
    [createParticle],
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const canvas = document.createElement('canvas')
    canvas.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5;'
    canvasRef.current = canvas
    container.appendChild(canvas)

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1
      const rect = container.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      const ctx = canvas.getContext('2d')
      if (ctx) ctx.scale(dpr, dpr)
    }
    resizeCanvas()
    const resizeObserver = new ResizeObserver(resizeCanvas)
    resizeObserver.observe(container)

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect()
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      }
    }
    const onMouseLeave = () => {
      mouseRef.current.active = false
    }
    container.addEventListener('mousemove', onMouseMove)
    container.addEventListener('mouseleave', onMouseLeave)

    const animate = () => {
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const rect = container.getBoundingClientRect()
      ctx.clearRect(0, 0, rect.width, rect.height)

      if (mouseRef.current.active) {
        const dx = mouseRef.current.x - prevMouseRef.current.x
        const dy = mouseRef.current.y - prevMouseRef.current.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist > 2) {
          spawnParticles(mouseRef.current.x, mouseRef.current.y)
        }
        prevMouseRef.current = { ...mouseRef.current }
      }

      const particles = particlesRef.current
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.life -= 1 / 60 / p.maxLife
        if (p.life <= 0) {
          particles.splice(i, 1)
          continue
        }
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.02
        p.vx *= 0.99

        const alpha = p.life * (p.type === 'glow' ? 0.15 : p.type === 'spark' ? 0.9 : 0.6)
        const size = p.size * (p.type === 'glow' ? 1 : p.life)

        if (p.type === 'glow') {
          const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, size)
          gradient.addColorStop(0, `hsla(${p.hue}, 90%, 65%, ${alpha})`)
          gradient.addColorStop(0.5, `hsla(${p.hue}, 80%, 55%, ${alpha * 0.4})`)
          gradient.addColorStop(1, `hsla(${p.hue}, 70%, 50%, 0)`)
          ctx.beginPath()
          ctx.arc(p.x, p.y, size, 0, Math.PI * 2)
          ctx.fillStyle = gradient
          ctx.fill()
        } else {
          ctx.beginPath()
          ctx.arc(p.x, p.y, size, 0, Math.PI * 2)
          ctx.fillStyle = `hsla(${p.hue}, 90%, ${p.type === 'spark' ? 80 : 65}%, ${alpha})`
          ctx.fill()
          if (p.type === 'trail' && p.life > 0.5) {
            ctx.beginPath()
            ctx.arc(p.x, p.y, size * 2, 0, Math.PI * 2)
            ctx.fillStyle = `hsla(${p.hue}, 90%, 65%, ${alpha * 0.15})`
            ctx.fill()
          }
        }
      }

      animFrameRef.current = requestAnimationFrame(animate)
    }
    animFrameRef.current = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animFrameRef.current)
      resizeObserver.disconnect()
      container.removeEventListener('mousemove', onMouseMove)
      container.removeEventListener('mouseleave', onMouseLeave)
      canvas.remove()
    }
  }, [containerRef, spawnParticles])
}
