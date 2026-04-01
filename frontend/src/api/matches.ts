import client, { type ApiResult } from './client'
import type { MatchEvent, Player } from '@/types'

interface MatchDTO {
  id: number
  title: string
  round: string
  matchType: string
  tournament: string
  tournamentType: string
  player1: { id: number; name: string; country: string; countryCode: string; avatar: string; ranking: number } | null
  player2: { id: number; name: string; country: string; countryCode: string; avatar: string; ranking: number } | null
  status: string
  venue: string
  scheduledAt: string
  score: {
    sets: { player1Score: number; player2Score: number }[]
    total: number[]
  } | null
}

function mapPlayer(p: MatchDTO['player1']): Player {
  if (!p) return { id: '0', name: 'TBD', country: '', avatar: '', ranking: 0 }
  return { id: String(p.id), name: p.name, country: p.country, avatar: p.avatar, ranking: p.ranking }
}

function mapMatch(dto: MatchDTO): MatchEvent {
  const scheduled = new Date(dto.scheduledAt)
  return {
    id: String(dto.id),
    title: dto.title,
    tournament: dto.tournament,
    tournamentType: dto.tournamentType as MatchEvent['tournamentType'],
    date: scheduled.toISOString().slice(0, 10),
    time: scheduled.toISOString().slice(11, 16),
    venue: dto.venue,
    status: dto.status as MatchEvent['status'],
    player1: mapPlayer(dto.player1),
    player2: mapPlayer(dto.player2),
    score: dto.score
      ? {
          sets: dto.score.sets.map((s) => ({ games: [s.player1Score, s.player2Score] as [number, number] })),
          total: dto.score.total as [number, number],
        }
      : null,
    liveUrl: null,
  }
}

export async function fetchMatches(status?: string): Promise<MatchEvent[]> {
  const params: Record<string, string> = {}
  if (status) params.status = status

  const { data } = await client.get<ApiResult<MatchDTO[]>>('/matches', { params })
  return data.data.map(mapMatch)
}

export async function fetchLiveMatches(): Promise<MatchEvent[]> {
  return fetchMatches('live')
}

export async function fetchPlayers(): Promise<Player[]> {
  const { data } = await client.get<ApiResult<{ id: number; name: string; country: string; avatar: string; ranking: number }[]>>('/players')
  return data.data.map((p) => ({
    id: String(p.id),
    name: p.name,
    country: p.country,
    avatar: p.avatar,
    ranking: p.ranking,
  }))
}
