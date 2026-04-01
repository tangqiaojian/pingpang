import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { SpaceBackground } from '@/components/ui/SpaceBackground'
import { FloatingOrbs } from '@/components/ui/FloatingOrbs'
import { PageTransition } from '@/components/ui/PageTransition'

export function Layout() {
  return (
    <div className="relative">
      <SpaceBackground />
      <FloatingOrbs />
      <div className="relative z-10 flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          <PageTransition>
            <Outlet />
          </PageTransition>
        </main>
        <Footer />
      </div>
    </div>
  )
}
