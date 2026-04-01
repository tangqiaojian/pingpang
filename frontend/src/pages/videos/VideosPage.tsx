import { useEffect, useState } from 'react'
import { PlayCircle, Eye, Search, Radio, Clock } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { InlineNotice } from '@/components/ui/InlineNotice'
import { fetchVideos } from '@/api/videos'
import { videos as mockVideos, videoCategories } from '@/data/mock'
import { useLocaleStore } from '@/store/localeStore'
import { cn } from '@/utils/cn'
import type { Video } from '@/types'

const copy = {
  zh: {
    title: '视频专区',
    subtitle: '比赛回放、技术教学、精彩集锦与直播内容都在这里。',
    loading: '正在加载视频...',
    liveTitle: '今日直播',
    liveSubtitle: 'WTT Champions / 女单半决赛',
    watch: '立即观看',
    search: '搜索视频',
    empty: '暂时没有匹配的视频。',
    loadError: '视频加载失败，当前展示的是离线内容。',
  },
  en: {
    title: 'Video Hub',
    subtitle: 'Replays, coaching clips, highlights, and live coverage from the tour.',
    loading: 'Loading videos...',
    liveTitle: "Today's Live",
    liveSubtitle: "WTT Champions / Women's Singles Semi-final",
    watch: 'Watch now',
    search: 'Search videos',
    empty: 'No videos match this search yet.',
    loadError: 'We could not load the latest videos, so offline content is shown instead.',
  },
} as const

function formatCount(value: number) {
  return value.toLocaleString()
}

export function VideosPage() {
  const [activeCategory, setActiveCategory] = useState<string>(videoCategories[0] ?? '')
  const [searchQuery, setSearchQuery] = useState('')
  const [videos, setVideos] = useState<Video[]>(mockVideos)
  const [loading, setLoading] = useState(false)
  const [hasApiError, setHasApiError] = useState(false)
  const { locale } = useLocaleStore()
  const text = copy[locale]

  useEffect(() => {
    const loadVideos = async () => {
      try {
        setLoading(true)
        setHasApiError(false)
        const result = await fetchVideos(1, 50, activeCategory === videoCategories[0] ? '' : activeCategory)
        setVideos(result.items)
      } catch (err) {
        console.error('Failed to fetch videos:', err)
        setVideos(mockVideos)
        setHasApiError(true)
      } finally {
        setLoading(false)
      }
    }

    void loadVideos()
  }, [activeCategory])

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filtered = videos.filter((video) => {
    const matchCategory = activeCategory === videoCategories[0] || video.category === activeCategory
    const matchSearch = normalizedQuery === '' || video.title.toLowerCase().includes(normalizedQuery)
    return matchCategory && matchSearch
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
      <div className="mb-8">
        <h1 className="mb-2 text-2xl font-bold">{text.title}</h1>
        <p className="text-sm text-text-secondary">{text.subtitle}</p>
      </div>

      {hasApiError && <InlineNotice variant="error" message={text.loadError} className="mb-6" />}

      {loading ? (
        <div className="py-20 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-accent-primary border-t-transparent" />
          <p className="mt-4 text-text-muted">{text.loading}</p>
        </div>
      ) : (
        <div className="mb-8 flex items-center justify-between rounded-2xl border border-live/30 bg-gradient-to-r from-live/10 via-bg-card to-accent-primary/5 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-live/20">
              <Radio size={24} className="text-live" />
            </div>
            <div>
              <h3 className="flex items-center gap-2 font-bold">
                {text.liveTitle}
                <Badge variant="live">
                  <span className="h-1.5 w-1.5 rounded-full bg-live" />
                  LIVE
                </Badge>
              </h3>
              <p className="text-sm text-text-secondary">{text.liveSubtitle}</p>
            </div>
          </div>
          <Button>
            <PlayCircle size={16} />
            {text.watch}
          </Button>
        </div>
      )}

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder={text.search}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full rounded-xl border border-border bg-bg-input py-2.5 pl-9 pr-4 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-accent-primary"
          />
        </div>
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {videoCategories.map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={cn(
              'shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
              activeCategory === category
                ? 'bg-accent-primary text-white'
                : 'bg-bg-card text-text-secondary hover:bg-bg-card-hover',
            )}
          >
            {category}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="py-20 text-center text-text-muted">{text.empty}</div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((video) => (
            <Card key={video.id}>
              <div className="relative aspect-video w-full overflow-hidden">
                <img
                  loading="lazy"
                  src={video.thumbnail}
                  alt={video.title}
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                />
                <div className="absolute inset-0 cursor-pointer bg-black/0 transition-colors hover:bg-black/30">
                  <div className="flex h-full items-center justify-center">
                    <PlayCircle size={48} className="text-white opacity-0 transition-opacity hover:opacity-100" />
                  </div>
                </div>
                <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-xs text-white">
                  <Clock size={10} />
                  {video.duration}
                </span>
              </div>
              <CardContent className="p-4">
                <Badge variant="default" className="mb-2">
                  {video.category}
                </Badge>
                <h3 className="mb-2 line-clamp-2 text-sm font-bold leading-snug">{video.title}</h3>
                <div className="flex items-center justify-between text-xs text-text-muted">
                  <span>{video.publishedAt}</span>
                  <span className="flex items-center gap-1">
                    <Eye size={12} />
                    {formatCount(video.viewCount)}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
