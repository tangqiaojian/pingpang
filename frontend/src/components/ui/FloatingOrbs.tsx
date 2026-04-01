import { useMemo } from 'react'

const ORBS = [
  { x: '12%', y: '18%', size: 280, color: 'rgba(233,30,99,0.06)', delay: 0, duration: 22 },
  { x: '78%', y: '72%', size: 220, color: 'rgba(99,102,241,0.05)', delay: -8, duration: 26 },
  { x: '55%', y: '10%', size: 180, color: 'rgba(255,107,157,0.04)', delay: -14, duration: 20 },
]

export function FloatingOrbs() {
  const orbs = useMemo(() => ORBS, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {orbs.map((orb, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            left: orb.x,
            top: orb.y,
            width: orb.size,
            height: orb.size,
            background: `radial-gradient(circle, ${orb.color} 0%, transparent 70%)`,
            transform: 'translate(-50%, -50%)',
            willChange: 'transform',
            animation: `orb-float-${i} ${orb.duration}s ease-in-out infinite ${orb.delay}s`,
          }}
        />
      ))}

      <style>{`
        @keyframes orb-float-0 {
          0%, 100% { transform: translate(-50%, -50%) translate(0px, 0px); }
          33% { transform: translate(-50%, -50%) translate(30px, -20px); }
          66% { transform: translate(-50%, -50%) translate(-15px, 25px); }
        }
        @keyframes orb-float-1 {
          0%, 100% { transform: translate(-50%, -50%) translate(0px, 0px); }
          33% { transform: translate(-50%, -50%) translate(-25px, 15px); }
          66% { transform: translate(-50%, -50%) translate(20px, -30px); }
        }
        @keyframes orb-float-2 {
          0%, 100% { transform: translate(-50%, -50%) translate(0px, 0px); }
          50% { transform: translate(-50%, -50%) translate(15px, 20px); }
        }
      `}</style>
    </div>
  )
}
