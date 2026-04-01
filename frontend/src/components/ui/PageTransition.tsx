import { type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'

export function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()

  return (
    <div
      key={pathname}
      className="animate-float-in transition-all duration-300 ease-out"
    >
      {children}
    </div>
  )
}
