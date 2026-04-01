import { useRef, useEffect, useCallback, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  hover?: boolean
  glow?: boolean
}

export function Card({ children, hover = true, glow = true, className, ...props }: CardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const posRef = useRef({ x: 0, y: 0 })
  const rafRef = useRef<number>(0)

  const updateGlow = useCallback(() => {
    const card = cardRef.current
    if (!card) return
    card.style.setProperty('--glow-x', `${posRef.current.x}px`)
    card.style.setProperty('--glow-y', `${posRef.current.y}px`)
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current
    if (!card) return
    const rect = card.getBoundingClientRect()
    posRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(updateGlow)
  }, [updateGlow])

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  return (
    <div
      ref={cardRef}
      onMouseMove={glow ? handleMouseMove : undefined}
      className={cn(
        'rounded-2xl bg-bg-card border border-border overflow-hidden transition-[background-color,box-shadow,transform] duration-300 ease-out',
        hover && 'hover:bg-bg-card-hover hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5',
        glow && 'card-glow',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardContent({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('p-5', className)} {...props}>
      {children}
    </div>
  )
}
