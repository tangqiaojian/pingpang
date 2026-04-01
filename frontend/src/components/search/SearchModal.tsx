import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Search, FileText, Trophy, Users, PlayCircle, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { search, type SearchResult } from '@/api/search'
import { useLocaleStore } from '@/store/localeStore'
import { cn } from '@/utils/cn'

interface SearchModalProps {
  isOpen: boolean
  onClose: () => void
}

type ActiveTab = 'all' | 'articles' | 'matches' | 'players' | 'videos'

const copy = {
  zh: {
    placeholder: '搜索文章、赛事、球员或视频',
    error: '搜索暂时不可用，请稍后重试。',
    noResults: '暂无结果，请尝试其他关键词。',
    searching: '搜索中...',
    noTabResults: '该分类下暂无结果。',
    tabs: {
      all: '全部',
      articles: '文章',
      matches: '赛事',
      players: '球员',
      videos: '视频',
    },
    live: '直播中',
    worldRank: '世界排名',
    views: '次观看',
    esc: '按 ESC 关闭',
  },
  en: {
    placeholder: 'Search articles, matches, players, or videos',
    error: 'Search is temporarily unavailable. Please try again.',
    noResults: 'No results yet. Try a different keyword.',
    searching: 'Searching...',
    noTabResults: 'No results in this tab.',
    tabs: {
      all: 'All',
      articles: 'Articles',
      matches: 'Matches',
      players: 'Players',
      videos: 'Videos',
    },
    live: 'Live',
    worldRank: 'World Rank',
    views: 'views',
    esc: 'Press ESC to close',
  },
} as const

function formatPublishedDate(value: string | null | undefined) {
  return value?.split('T')[0] ?? ''
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState<ActiveTab>('all')
  const inputRef = useRef<HTMLInputElement>(null)
  const debounceRef = useRef<number | null>(null)
  const navigate = useNavigate()
  const { locale } = useLocaleStore()
  const text = copy[locale]

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setResults(null)
      setError('')
      setActiveTab('all')
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  const doSearch = useCallback(async (keyword: string) => {
    if (!keyword.trim()) {
      setResults(null)
      return
    }

    setIsLoading(true)
    setError('')
    try {
      const data = await search(keyword.trim())
      setResults(data)
    } catch {
      setError(text.error)
      setResults(null)
    } finally {
      setIsLoading(false)
    }
  }, [text.error])

  const handleInputChange = (value: string) => {
    setQuery(value)
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }
    debounceRef.current = setTimeout(() => doSearch(value), 300)
  }

  const navigateTo = (path: string) => {
    onClose()
    navigate(path)
  }

  if (!isOpen) {
    return null
  }

  const hasResults = results && results.totalHits > 0

  const filteredResults = () => {
    if (!results) return null
    if (activeTab === 'all') return results
    return {
      ...results,
      articles: activeTab === 'articles' ? results.articles : [],
      matches: activeTab === 'matches' ? results.matches : [],
      players: activeTab === 'players' ? results.players : [],
      videos: activeTab === 'videos' ? results.videos : [],
    }
  }

  const filtered = filteredResults()
  const filteredTotal = filtered
    ? filtered.articles.length + filtered.matches.length + filtered.players.length + filtered.videos.length
    : 0

  const tabs: { key: ActiveTab; label: string; icon: typeof Search }[] = [
    { key: 'all', label: text.tabs.all, icon: Search },
    { key: 'articles', label: text.tabs.articles, icon: FileText },
    { key: 'matches', label: text.tabs.matches, icon: Trophy },
    { key: 'players', label: text.tabs.players, icon: Users },
    { key: 'videos', label: text.tabs.videos, icon: PlayCircle },
  ]

  const tabCount = (key: ActiveTab): number => {
    if (!results) return 0
    switch (key) {
      case 'all':
        return results.totalHits
      case 'articles':
        return results.articles.length
      case 'matches':
        return results.matches.length
      case 'players':
        return results.players.length
      case 'videos':
        return results.videos.length
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 pt-[10vh] backdrop-blur-sm">
      <div className="mx-4 w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-bg-card shadow-2xl">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <Search size={20} className="shrink-0 text-text-muted" />
          <input
            ref={inputRef}
            type="text"
            placeholder={text.placeholder}
            value={query}
            onChange={(event) => handleInputChange(event.target.value)}
            className="flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
          />
          {isLoading && <Loader2 size={18} className="shrink-0 animate-spin text-accent-primary" />}
          <button
            onClick={onClose}
            className="shrink-0 text-text-secondary transition-colors hover:text-text-primary"
          >
            <X size={18} />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto">
          {query && !isLoading && !hasResults && !error && (
            <div className="px-5 py-12 text-center text-sm text-text-muted">{text.noResults}</div>
          )}

          {isLoading && (
            <div className="flex items-center justify-center gap-2 px-5 py-12 text-center text-sm text-text-muted">
              <Loader2 size={16} className="animate-spin" />
              {text.searching}
            </div>
          )}

          {error && <div className="px-5 py-12 text-center text-sm text-red-400">{error}</div>}

          {hasResults && (
            <>
              <div className="flex gap-1 border-b border-border px-5 py-3">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  const count = tabCount(tab.key)
                  return (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={cn(
                        'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                        activeTab === tab.key
                          ? 'bg-accent-primary/15 text-accent-primary'
                          : 'text-text-secondary hover:bg-bg-primary hover:text-text-primary',
                      )}
                    >
                      <Icon size={12} />
                      {tab.label}
                      {count > 0 && <span className="opacity-60">({count})</span>}
                    </button>
                  )
                })}
              </div>

              {filtered && filteredTotal === 0 && (
                <div className="px-5 py-12 text-center text-sm text-text-muted">{text.noTabResults}</div>
              )}

              {filtered && filtered.articles.length > 0 && (
                <div>
                  {activeTab === 'all' && (
                    <div className="px-5 py-2 text-xs font-medium uppercase tracking-wider text-text-muted">
                      {text.tabs.articles} ({filtered.articles.length})
                    </div>
                  )}
                  {filtered.articles.map((article) => (
                    <button
                      key={article.id}
                      onClick={() => navigateTo(`/forum/${article.id}`)}
                      className="flex w-full items-start gap-3 px-5 py-3 text-left transition-colors hover:bg-bg-primary"
                    >
                      {article.coverImage && (
                        <img src={article.coverImage} alt="" className="h-12 w-16 shrink-0 rounded-lg object-cover" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-text-primary">{article.title}</p>
                        <p className="mt-0.5 truncate text-xs text-text-secondary">{article.excerpt}</p>
                        <div className="mt-1 flex items-center gap-2">
                          {article.category && <Badge variant="accent">{article.category}</Badge>}
                          {article.publishedAt && (
                            <span className="text-xs text-text-muted">{formatPublishedDate(article.publishedAt)}</span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {filtered && filtered.matches.length > 0 && (
                <div>
                  {activeTab === 'all' && (
                    <div className="px-5 py-2 text-xs font-medium uppercase tracking-wider text-text-muted">
                      {text.tabs.matches} ({filtered.matches.length})
                    </div>
                  )}
                  {filtered.matches.map((match) => (
                    <button
                      key={match.id}
                      onClick={() => navigateTo('/events')}
                      className="flex w-full items-start gap-3 px-5 py-3 text-left transition-colors hover:bg-bg-primary"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-text-primary">{match.title}</p>
                        <p className="mt-0.5 text-xs text-text-secondary">
                          {match.player1Name} vs {match.player2Name}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          {match.tournament && <Badge>{match.tournament}</Badge>}
                          {match.status === 'live' && <Badge variant="live">{text.live}</Badge>}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {filtered && filtered.players.length > 0 && (
                <div>
                  {activeTab === 'all' && (
                    <div className="px-5 py-2 text-xs font-medium uppercase tracking-wider text-text-muted">
                      {text.tabs.players} ({filtered.players.length})
                    </div>
                  )}
                  {filtered.players.map((player) => (
                    <button
                      key={player.id}
                      onClick={() => navigateTo('/events')}
                      className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-bg-primary"
                    >
                      {player.avatar ? (
                        <img src={player.avatar} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bg-primary text-text-secondary">
                          <Users size={16} />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-text-primary">{player.name}</p>
                        <p className="text-xs text-text-secondary">
                          {player.country}
                          {player.ranking ? ` | ${text.worldRank} #${player.ranking}` : ''}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {filtered && filtered.videos.length > 0 && (
                <div>
                  {activeTab === 'all' && (
                    <div className="px-5 py-2 text-xs font-medium uppercase tracking-wider text-text-muted">
                      {text.tabs.videos} ({filtered.videos.length})
                    </div>
                  )}
                  {filtered.videos.map((video) => (
                    <button
                      key={video.id}
                      onClick={() => navigateTo('/videos')}
                      className="flex w-full items-start gap-3 px-5 py-3 text-left transition-colors hover:bg-bg-primary"
                    >
                      {video.thumbnail ? (
                        <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg">
                          <img src={video.thumbnail} alt="" className="h-full w-full object-cover" />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                            <PlayCircle size={16} className="text-white" />
                          </div>
                        </div>
                      ) : (
                        <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-lg bg-bg-primary">
                          <PlayCircle size={16} className="text-text-muted" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-text-primary">{video.title}</p>
                        <p className="mt-0.5 text-xs text-text-secondary">
                          {video.viewCount ? `${video.viewCount} ${text.views}` : ''}
                          {video.publishedAt ? ` | ${formatPublishedDate(video.publishedAt)}` : ''}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="border-t border-border px-5 py-2.5 text-xs text-text-muted">{text.esc}</div>
      </div>
    </div>
  )
}
