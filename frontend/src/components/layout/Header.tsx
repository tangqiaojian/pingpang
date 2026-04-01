import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Home,
  MessageSquare,
  Trophy,
  PlayCircle,
  Sparkles,
  Menu,
  X,
  Search,
  User,
  LogOut,
  Languages,
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { useAuthStore } from '@/store/authStore'
import { useLocaleStore } from '@/store/localeStore'
import { LoginModal } from '@/components/auth/LoginModal'
import { RegisterModal } from '@/components/auth/RegisterModal'
import { SearchModal } from '@/components/search/SearchModal'

const navLabels = {
  zh: {
    home: '首页',
    forum: '论坛',
    events: '赛事',
    videos: '视频',
    ai: 'AI创作',
    signIn: '登录',
    signUp: '注册',
    signOut: '退出',
    lang: 'EN',
  },
  en: {
    home: 'Home',
    forum: 'Forum',
    events: 'Events',
    videos: 'Videos',
    ai: 'AI Studio',
    signIn: 'Sign in',
    signUp: 'Sign up',
    signOut: 'Sign out',
    lang: '中文',
  },
} as const

export function Header() {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [showRegisterModal, setShowRegisterModal] = useState(false)
  const [showSearchModal, setShowSearchModal] = useState(false)
  const { user, isAuthenticated, logout } = useAuthStore()
  const { locale, toggleLocale } = useLocaleStore()
  const copy = navLabels[locale]

  const navItems = [
    { label: copy.home, path: '/', icon: Home },
    { label: copy.forum, path: '/forum', icon: MessageSquare },
    { label: copy.events, path: '/events', icon: Trophy },
    { label: copy.videos, path: '/videos', icon: PlayCircle },
    { label: copy.ai, path: '/ai-assistant', icon: Sparkles },
  ]

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-bg-primary/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-accent-gradient-from to-accent-gradient-to">
              <span className="text-lg font-bold text-white">P</span>
            </div>
            <span className="text-lg font-bold text-text-primary">
              Ping<span className="text-accent-primary">Pang</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors',
                    active
                      ? 'bg-accent-primary/10 text-accent-primary'
                      : 'text-text-secondary hover:bg-bg-card hover:text-text-primary',
                  )}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleLocale}
              className="hidden items-center gap-1 rounded-full border border-border px-3 py-2 text-xs font-medium text-text-secondary transition-colors hover:border-accent-primary hover:text-text-primary md:flex"
            >
              <Languages size={14} />
              {copy.lang}
            </button>

            <button
              onClick={() => setShowSearchModal(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-bg-card hover:text-text-primary"
            >
              <Search size={18} />
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <div className="hidden items-center gap-2.5 md:flex">
                  <div className="flex items-center gap-1.5 rounded-full bg-bg-card px-3 py-1.5 text-sm text-text-secondary">
                    <User size={14} />
                    <span>{user?.nickname || user?.username}</span>
                  </div>
                  <button
                    onClick={logout}
                    className="flex items-center gap-1 rounded-full px-4 py-1.5 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-card hover:text-text-primary"
                  >
                    <LogOut size={14} />
                    {copy.signOut}
                  </button>
                </div>

                <div className="relative md:hidden">
                  <button className="flex h-9 w-9 items-center justify-center rounded-full bg-bg-card text-text-secondary hover:bg-bg-card-hover">
                    <User size={18} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="hidden rounded-full bg-gradient-to-r from-accent-gradient-from to-accent-gradient-to px-5 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 md:block"
                >
                  {copy.signIn}
                </button>
                <button
                  onClick={() => setShowRegisterModal(true)}
                  className="hidden rounded-full bg-bg-card px-5 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-card-hover hover:text-text-primary md:block"
                >
                  {copy.signUp}
                </button>
              </div>
            )}

            <button
              className="flex h-9 w-9 items-center justify-center rounded-full text-text-secondary hover:bg-bg-card md:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <div
          className={cn(
            'overflow-hidden border-t border-border bg-bg-primary/98 transition-[max-height,opacity] duration-300 ease-out md:hidden',
            mobileOpen ? 'max-h-96 opacity-100' : 'max-h-0 border-t-0 opacity-0',
          )}
        >
          <nav className="px-4 py-3">
            <button
              onClick={toggleLocale}
              className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium text-text-secondary transition-colors hover:border-accent-primary hover:text-text-primary"
            >
              <Languages size={16} />
              {copy.lang}
            </button>

            {navItems.map((item, index) => {
              const Icon = item.icon
              const active = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200',
                    mobileOpen && 'animate-float-in',
                    active
                      ? 'bg-accent-primary/10 text-accent-primary'
                      : 'text-text-secondary hover:bg-bg-card hover:text-text-primary',
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              )
            })}

            {isAuthenticated ? (
              <div className="mt-3 space-y-2 px-4">
                <div className="rounded-xl bg-bg-card p-3 text-center">
                  <p className="text-sm font-medium">{user?.nickname || user?.username}</p>
                  <p className="text-xs text-text-secondary">@{user?.username}</p>
                </div>
                <button
                  onClick={() => {
                    logout()
                    setMobileOpen(false)
                  }}
                  className="w-full rounded-full bg-red-50 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-100"
                >
                  {copy.signOut}
                </button>
              </div>
            ) : (
              <div className="mt-3 space-y-2 px-4">
                <button
                  onClick={() => {
                    setShowLoginModal(true)
                    setMobileOpen(false)
                  }}
                  className="w-full rounded-full bg-gradient-to-r from-accent-gradient-from to-accent-gradient-to py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
                >
                  {copy.signIn}
                </button>
                <button
                  onClick={() => {
                    setShowRegisterModal(true)
                    setMobileOpen(false)
                  }}
                  className="w-full rounded-full bg-bg-card py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-card-hover hover:text-text-primary"
                >
                  {copy.signUp}
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSwitchToRegister={() => {
          setShowLoginModal(false)
          setShowRegisterModal(true)
        }}
      />
      <RegisterModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        onSwitchToLogin={() => {
          setShowRegisterModal(false)
          setShowLoginModal(true)
        }}
      />
      <SearchModal
        isOpen={showSearchModal}
        onClose={() => setShowSearchModal(false)}
      />
    </>
  )
}
