import { useEffect, useState } from 'react'
import { Radio, Clock, MapPin, ExternalLink, BarChart3, Calendar } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'
import { InlineNotice } from '@/components/ui/InlineNotice'
import { fetchMatches } from '@/api/matches'
import { matchEvents as mockMatchEvents, tournamentTypes } from '@/data/mock'
import { useLocaleStore } from '@/store/localeStore'
import type { MatchEvent, MatchStatus } from '@/types'
import { cn } from '@/utils/cn'

type TabFilter = 'all' | MatchStatus

const copy = {
  zh: {
    title: '赛事中心',
    subtitle: '实时比分、赛程安排与赛事信息集中呈现。',
    loading: '正在加载比赛...',
    live: '直播中',
    inProgress: '场比赛正在进行',
    watchStream: '观看直播',
    tabs: { all: '全部', live: '直播', upcoming: '未开始', finished: '已结束' },
    empty: '当前筛选下暂无比赛。',
    calendar: '赛事日历',
    calendarHint: '日历视图即将上线。',
    upcoming: '未开始',
    finished: '已结束',
    rank: '排名',
    stats: '数据',
    loadError: '赛程加载失败，当前展示的是离线数据。',
  },
  en: {
    title: 'Events Center',
    subtitle: 'Live scores, upcoming schedules, and tournament coverage in one place.',
    loading: 'Loading matches...',
    live: 'Live',
    inProgress: 'matches in progress',
    watchStream: 'Watch stream',
    tabs: { all: 'All', live: 'Live', upcoming: 'Upcoming', finished: 'Finished' },
    empty: 'No matches found for this filter.',
    calendar: 'Tournament Calendar',
    calendarHint: 'Calendar view is on the way.',
    upcoming: 'Upcoming',
    finished: 'Finished',
    rank: 'Rank',
    stats: 'Stats',
    loadError: 'We could not load the latest matches, so offline data is shown instead.',
  },
} as const

export function EventsPage() {
  const [tabFilter, setTabFilter] = useState<TabFilter>('all')
  const [typeFilter, setTypeFilter] = useState<string>(tournamentTypes[0] ?? '')
  const [matches, setMatches] = useState<MatchEvent[]>(mockMatchEvents)
  const [loading, setLoading] = useState(false)
  const [hasApiError, setHasApiError] = useState(false)
  const { locale } = useLocaleStore()
  const text = copy[locale]

  useEffect(() => {
    const loadMatches = async () => {
      try {
        setLoading(true)
        setHasApiError(false)
        const result = await fetchMatches()
        setMatches(result)
      } catch (err) {
        console.error('Failed to fetch matches:', err)
        setMatches(mockMatchEvents)
        setHasApiError(true)
      } finally {
        setLoading(false)
      }
    }

    void loadMatches()
  }, [])

  const filtered = matches.filter((match) => {
    const matchTab = tabFilter === 'all' || match.status === tabFilter
    const matchType = typeFilter === tournamentTypes[0] || match.tournamentType === typeFilter
    return matchTab && matchType
  })

  const liveMatches = matches.filter((match) => match.status === 'live')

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
        <>
          {liveMatches.length > 0 && (
            <div className="mb-8 rounded-2xl border border-live/30 bg-gradient-to-r from-live/10 to-transparent p-6">
              <div className="mb-4 flex items-center gap-2">
                <Badge variant="live">
                  <Radio size={10} />
                  {text.live}
                </Badge>
                <span className="text-sm font-medium text-live">
                  {liveMatches.length} {text.inProgress}
                </span>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {liveMatches.map((match) => (
                  <div key={match.id} className="rounded-xl bg-bg-card/50 p-4">
                    <p className="mb-2 text-xs text-text-muted">
                      {match.tournament} / {match.title}
                    </p>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Avatar name={match.player1.name} />
                        <span className="font-medium">{match.player1.name}</span>
                      </div>
                      {match.score && (
                        <div className="flex items-center gap-2 text-lg font-bold">
                          <span className="text-accent-primary">{match.score.total[0]}</span>
                          <span className="text-text-muted">:</span>
                          <span>{match.score.total[1]}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{match.player2.name}</span>
                        <Avatar name={match.player2.name} />
                      </div>
                    </div>
                    {match.liveUrl && (
                      <a
                        href={match.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-flex items-center gap-1 text-sm text-live hover:underline"
                      >
                        <ExternalLink size={14} />
                        {text.watchStream}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {([
            ['all', text.tabs.all],
            ['live', text.tabs.live],
            ['upcoming', text.tabs.upcoming],
            ['finished', text.tabs.finished],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTabFilter(key)}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                tabFilter === key ? 'bg-accent-primary text-white' : 'bg-bg-card text-text-secondary hover:bg-bg-card-hover',
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {tournamentTypes.map((type) => (
            <button
              key={type}
              onClick={() => setTypeFilter(type)}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                typeFilter === type ? 'border-accent-primary text-accent-primary' : 'border-border text-text-muted hover:text-text-secondary',
              )}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="py-20 text-center text-text-muted">{text.empty}</div>
        ) : (
          filtered.map((match) => <MatchCard key={match.id} match={match} />)
        )}
      </div>

      <section className="mt-12">
        <h2 className="mb-6 flex items-center gap-2 text-lg font-bold">
          <Calendar size={18} className="text-accent-primary" />
          {text.calendar}
        </h2>
        <Card hover={false} className="py-16">
          <div className="text-center text-text-muted">
            <Calendar size={48} className="mx-auto mb-3 opacity-30" />
            <p>{text.calendarHint}</p>
          </div>
        </Card>
      </section>
    </div>
  )
}

function MatchCard({ match }: { match: MatchEvent }) {
  const { locale } = useLocaleStore()
  const text = copy[locale]
  const statusMap: Record<MatchStatus, { variant: 'live' | 'success' | 'default'; label: string }> = {
    live: { variant: 'live', label: text.live },
    upcoming: { variant: 'success', label: text.upcoming },
    finished: { variant: 'default', label: text.finished },
  }
  const status = statusMap[match.status]

  return (
    <Card hover={match.status !== 'live'}>
      <CardContent>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant={status.variant}>{status.label}</Badge>
            <span className="text-xs text-text-muted">{match.tournament}</span>
          </div>
          <span className="text-xs text-text-muted">{match.title}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex w-32 flex-col items-center gap-1.5">
            <Avatar name={match.player1.name} size="lg" />
            <span className="text-sm font-medium">{match.player1.name}</span>
            <span className="text-xs text-text-muted">
              {match.player1.country} / {text.rank} #{match.player1.ranking}
            </span>
          </div>

          <div className="flex flex-col items-center gap-2">
            {match.score ? (
              <>
                <div className="flex items-center gap-3 text-3xl font-bold">
                  <span className={cn(match.score.total[0] > match.score.total[1] && 'text-accent-primary')}>
                    {match.score.total[0]}
                  </span>
                  <span className="text-xl text-text-muted">:</span>
                  <span className={cn(match.score.total[1] > match.score.total[0] && 'text-accent-primary')}>
                    {match.score.total[1]}
                  </span>
                </div>
                <div className="flex gap-2">
                  {match.score.sets.map((set, index) => (
                    <span key={index} className="text-xs text-text-muted">
                      {set.games[0]}-{set.games[1]}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center gap-1">
                <span className="text-xl font-bold text-accent-primary">VS</span>
                <span className="flex items-center gap-1 text-xs text-text-muted">
                  <Clock size={10} />
                  {match.time}
                </span>
              </div>
            )}
          </div>

          <div className="flex w-32 flex-col items-center gap-1.5">
            <Avatar name={match.player2.name} size="lg" />
            <span className="text-sm font-medium">{match.player2.name}</span>
            <span className="text-xs text-text-muted">
              {match.player2.country} / {text.rank} #{match.player2.ranking}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          <span className="flex items-center gap-1 text-xs text-text-muted">
            <MapPin size={12} />
            {match.venue}
          </span>
          <div className="flex items-center gap-2">
            {match.status === 'live' && match.liveUrl && (
              <a href={match.liveUrl} target="_blank" rel="noreferrer">
                <Button size="sm">
                  <ExternalLink size={14} />
                  {text.watchStream}
                </Button>
              </a>
            )}
            {match.status === 'finished' && (
              <Button variant="ghost" size="sm">
                <BarChart3 size={14} />
                {text.stats}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
