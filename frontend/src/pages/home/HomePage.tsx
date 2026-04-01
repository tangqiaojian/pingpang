import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Flame,
  PlayCircle,
  Trophy,
  Clock,
  Heart,
  MessageSquare,
  Eye,
  ChevronRight,
  Radio,
  Calendar,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'
import { articles as mockArticles, matchEvents as mockMatchEvents, videos as mockVideos } from '@/data/mock'
import { fetchArticles, fetchMatches, fetchVideos } from '@/api'
import { useParticleTrail } from '@/hooks/useParticleTrail'
import { useTypewriter } from '@/hooks/useTypewriter'
import type { Article, MatchEvent, Video } from '@/types'

const HERO_TITLE_LINES = ['孙颖莎4-2力克陈梦', '勇夺WTT冠军赛女单桂冠']

function TypewriterText({ lines }: { lines: string[] }) {
  const { renderedLines, showCursor, isTyping } = useTypewriter(lines, 800, 55, 300)

  return (
    <h1 className="mb-3 text-2xl font-bold leading-tight md:text-4xl text-glow">
      {renderedLines.map((line, lineIdx) => {
        const isGradientLine = lineIdx === 1

        const chars = Array.from(line.text).map((char, i) => (
          <span
            key={`${lineIdx}-${i}`}
            className="typewriter-char"
            style={{
              animationDelay: `${i * 25}ms`,
              ...(isGradientLine
                ? {
                    backgroundImage: 'linear-gradient(to right, #E91E63, #FF6B9D)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }
                : {}),
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))

        const finalCursor =
          showCursor &&
          lineIdx === renderedLines.length - 1 &&
          (isTyping || line.isComplete) ? (
            <span className="typewriter-cursor" />
          ) : null

        return (
          <span key={lineIdx}>
            {isGradientLine ? (
              <span className="bg-gradient-to-r from-accent-gradient-from to-accent-gradient-to bg-clip-text text-transparent">
                {chars}
                {finalCursor}
              </span>
            ) : (
              <span>
                {chars}
                {finalCursor}
              </span>
            )}
            {lineIdx < renderedLines.length - 1 && <br />}
          </span>
        )
      })}
      {renderedLines.length < lines.length &&
        renderedLines.length > 0 &&
        renderedLines[renderedLines.length - 1].isComplete && (
          <span className="typewriter-cursor" />
        )}
    </h1>
  )
}

export function HomePage() {
  const [liveMatches, setLiveMatches] = useState<MatchEvent[]>([])
  const [upcomingMatches, setUpcomingMatches] = useState<MatchEvent[]>([])
  const [featuredArticles, setFeaturedArticles] = useState<Article[]>([])
  const [featuredVideos, setFeaturedVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)
  const heroRef = useRef<HTMLElement>(null)

  useParticleTrail(heroRef)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [articlesRes, matchesRes, videosRes] = await Promise.all([
          fetchArticles(1, 3),
          fetchMatches(),
          fetchVideos(1, 4),
        ])
        setFeaturedArticles(articlesRes.items)
        const live = matchesRes.filter((m) => m.status === 'live')
        const upcoming = matchesRes.filter((m) => m.status === 'upcoming').slice(0, 3)
        setLiveMatches(live)
        setUpcomingMatches(upcoming)
        setFeaturedVideos(videosRes.items)
      } catch {
        setFeaturedArticles(mockArticles.slice(0, 3))
        setLiveMatches(mockMatchEvents.filter((m) => m.status === 'live'))
        setUpcomingMatches(mockMatchEvents.filter((m) => m.status === 'upcoming').slice(0, 3))
        setFeaturedVideos(mockVideos.slice(0, 4))
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent-primary border-t-transparent" />
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
      <section
        ref={heroRef}
        className="aurora-bg relative mb-10 overflow-hidden rounded-3xl border border-border/50 p-8 md:p-12"
      >
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute -right-20 -top-20 h-64 w-64 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(233,30,99,0.1) 0%, transparent 70%)',
            }}
          />
          <div
            className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(255,107,157,0.08) 0%, transparent 70%)',
            }}
          />
        </div>

        <div className="relative z-10 flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <Badge variant="accent" className="mb-4 badge-shimmer">
              <Flame size={12} /> 热门
            </Badge>
            <TypewriterText lines={HERO_TITLE_LINES} />
            <p className="mb-6 text-sm text-text-secondary leading-relaxed md:text-base">
              在WTT冠军赛女单决赛中，孙颖莎展现了世界第一的统治力，以4-2战胜队友陈梦夺得冠军。
            </p>
            <div className="flex gap-3">
              <Link to="/forum">
                <Button>阅读详情</Button>
              </Link>
              <Link to="/videos">
                <Button variant="secondary">
                  <PlayCircle size={16} /> 观看回放
                </Button>
              </Link>
            </div>
          </div>
          <div className="hidden md:block animate-float-in" style={{ animationDelay: '200ms' }}>
            <div
              className="h-48 w-72 rounded-2xl bg-gradient-to-br from-accent-gradient-from/20 to-accent-gradient-to/10 flex items-center justify-center border border-accent-primary/10"
            >
              <Trophy size={80} className="text-accent-primary/40 drop-shadow-[0_0_20px_rgba(233,30,99,0.3)]" />
            </div>
          </div>
        </div>
      </section>

      {/* Live Matches */}
      {liveMatches.length > 0 && (
        <section className="mb-10 animate-float-in stagger-children" style={{ animationDelay: '300ms' }}>
          <div className="mb-4 flex items-center gap-2">
            <Badge variant="live" className="live-badge">
              <Radio size={10} /> 直播中
            </Badge>
            <h2 className="text-lg font-bold">正在直播</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {liveMatches.map((match) => (
              <Link key={match.id} to="/events">
                <Card className="border-live/30 card-glow">
                  <CardContent>
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs text-text-secondary">{match.tournament}</span>
                      <Badge variant="live" className="live-badge">
                        <span className="h-1.5 w-1.5 rounded-full bg-live" />
                        LIVE
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col items-center gap-2">
                        <Avatar name={match.player1.name} size="lg" />
                        <span className="text-sm font-medium">{match.player1.name}</span>
                        <span className="text-xs text-text-muted">{match.player1.country}</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        {match.score && (
                          <div className="flex items-center gap-3 text-2xl font-bold">
                            <span className="text-accent-primary drop-shadow-[0_0_8px_rgba(233,30,99,0.5)]">{match.score.total[0]}</span>
                            <span className="text-text-muted">:</span>
                            <span className="text-text-secondary">{match.score.total[1]}</span>
                          </div>
                        )}
                        <span className="text-xs text-text-muted">{match.title}</span>
                      </div>
                      <div className="flex flex-col items-center gap-2">
                        <Avatar name={match.player2.name} size="lg" />
                        <span className="text-sm font-medium">{match.player2.name}</span>
                        <span className="text-xs text-text-muted">{match.player2.country}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Two columns: Articles + Sidebar */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Articles */}
        <section className="lg:col-span-2 animate-float-in" style={{ animationDelay: '400ms' }}>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Flame size={18} className="text-accent-primary" /> 热门文章
            </h2>
            <Link to="/forum" className="flex items-center gap-1 text-sm text-accent-primary hover:underline">
              查看全部 <ChevronRight size={14} />
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2 stagger-children">
            {featuredArticles.map((article) => (
              <Link key={article.id} to={`/forum/${article.id}`}>
                <Card className="card-glow animate-float-in group">
                  <div className="aspect-video w-full overflow-hidden">
                    <img
                      loading="lazy"
                      src={article.coverImage}
                      alt={article.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <CardContent>
                    <Badge variant="accent" className="mb-2">{article.category}</Badge>
                    <h3 className="mb-2 text-sm font-bold leading-snug line-clamp-2 group-hover:text-accent-primary transition-colors">{article.title}</h3>
                    <p className="mb-3 text-xs text-text-secondary line-clamp-2">{article.excerpt}</p>
                    <div className="flex items-center justify-between text-xs text-text-muted">
                      <div className="flex items-center gap-2">
                        <Avatar name={article.author.name} size="sm" />
                        <span>{article.author.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1"><Eye size={12} />{article.viewCount >= 10000 ? `${(article.viewCount / 10000).toFixed(1)}万` : article.viewCount}</span>
                        <span className="flex items-center gap-1"><Heart size={12} />{article.likeCount}</span>
                        <span className="flex items-center gap-1"><MessageSquare size={12} />{article.commentCount}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* Sidebar */}
        <aside className="space-y-6 animate-float-in" style={{ animationDelay: '500ms' }}>
          {/* Upcoming Matches */}
          <div>
            <h3 className="mb-4 flex items-center gap-2 text-sm font-bold">
              <Calendar size={16} className="text-accent-primary" /> 近期赛事
            </h3>
            <div className="space-y-3 stagger-children">
              {upcomingMatches.map((match) => (
                <Link key={match.id} to="/events">
                  <Card className="mb-3 card-glow animate-float-in">
                    <CardContent className="p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs text-text-muted">{match.tournament}</span>
                        <Badge variant="success">
                          <Clock size={10} /> {match.time}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Avatar name={match.player1.name} size="sm" />
                          <span className="text-sm">{match.player1.name}</span>
                        </div>
                        <span className="text-xs font-bold text-accent-primary/60">VS</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{match.player2.name}</span>
                          <Avatar name={match.player2.name} size="sm" />
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-text-muted">{match.date} · {match.venue}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>

          {/* Hot Videos */}
          <div>
            <h3 className="mb-4 flex items-center gap-2 text-sm font-bold">
              <PlayCircle size={16} className="text-accent-primary" /> 热门视频
            </h3>
            <div className="space-y-3 stagger-children">
              {featuredVideos.slice(0, 3).map((video) => (
                <Link key={video.id} to="/videos">
                  <Card className="card-glow animate-float-in">
                    <div className="flex gap-3 p-3">
                      <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg">
                        <img loading="lazy" src={video.thumbnail} alt={video.title} className="h-full w-full object-cover" />
                        <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1 text-[10px] text-white">
                          {video.duration}
                        </span>
                      </div>
                      <div className="flex flex-col justify-center">
                        <p className="text-xs font-medium line-clamp-2">{video.title}</p>
                        <span className="mt-1 text-[10px] text-text-muted flex items-center gap-1">
                          <Eye size={10} />{video.viewCount >= 10000 ? `${(video.viewCount / 10000).toFixed(1)}万` : video.viewCount}
                        </span>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Video Section */}
      <section className="mt-10 animate-float-in" style={{ animationDelay: '600ms' }}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <PlayCircle size={18} className="text-accent-primary" /> 精彩视频
          </h2>
          <Link to="/videos" className="flex items-center gap-1 text-sm text-accent-primary hover:underline">
            查看全部 <ChevronRight size={14} />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 stagger-children">
          {featuredVideos.map((video) => (
            <Link key={video.id} to="/videos">
              <Card className="card-glow animate-float-in group">
                <div className="relative aspect-video w-full overflow-hidden">
                  <img
                    loading="lazy"
                    src={video.thumbnail}
                    alt={video.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/30 transition-colors">
                    <PlayCircle size={40} className="text-white opacity-0 group-hover:opacity-100 transition-opacity scale-50 group-hover:scale-100" />
                  </div>
                  <span className="absolute bottom-2 right-2 rounded-md bg-black/70 px-1.5 py-0.5 text-xs text-white">
                    {video.duration}
                  </span>
                </div>
                <CardContent className="p-3">
                  <p className="text-sm font-medium line-clamp-2 group-hover:text-accent-primary transition-colors">{video.title}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-text-muted">
                    <Badge variant="default">{video.category}</Badge>
                    <span className="flex items-center gap-1"><Eye size={10} />{video.viewCount >= 10000 ? `${(video.viewCount / 10000).toFixed(1)}万` : video.viewCount}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
