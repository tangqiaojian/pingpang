import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'

const HomePage = lazy(async () => import('@/pages/home/HomePage').then((module) => ({ default: module.HomePage })))
const ForumPage = lazy(async () => import('@/pages/forum/ForumPage').then((module) => ({ default: module.ForumPage })))
const ArticleDetailPage = lazy(async () =>
  import('@/pages/forum/ArticleDetailPage').then((module) => ({ default: module.ArticleDetailPage })),
)
const EventsPage = lazy(async () => import('@/pages/events/EventsPage').then((module) => ({ default: module.EventsPage })))
const VideosPage = lazy(async () => import('@/pages/videos/VideosPage').then((module) => ({ default: module.VideosPage })))
const AIAssistantPage = lazy(async () =>
  import('@/pages/ai-assistant/AIAssistantPage').then((module) => ({ default: module.AIAssistantPage })),
)
const AdminPage = lazy(async () => import('@/pages/admin/AdminPage').then((module) => ({ default: module.AdminPage })))
const NotFoundPage = lazy(async () =>
  import('@/pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })),
)

function RouteFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 text-center text-text-secondary lg:px-8">
      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-accent-primary border-t-transparent" />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/forum" element={<ForumPage />} />
            <Route path="/forum/:id" element={<ArticleDetailPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/videos" element={<VideosPage />} />
            <Route path="/ai-assistant" element={<AIAssistantPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
