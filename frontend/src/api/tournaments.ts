import client, { type ApiResult } from './client'
import type { Tournament } from '@/types'

interface TournamentDTO {
  id: number
  name: string
  type: string
  venue: string
  city: string
  country: string
  startDate: string
  endDate: string
  status: string
  logo: string | null
}

function mapTournament(dto: TournamentDTO): Tournament {
  const location = [dto.city, dto.country].filter(Boolean).join(', ')
  return {
    id: String(dto.id),
    name: dto.name,
    type: dto.type,
    location,
    startDate: dto.startDate,
    endDate: dto.endDate,
    status: dto.status,
    description: '',
    logo: dto.logo || '',
    prizePool: 0,
    championId: '',
  }
}

export async function fetchTournaments(): Promise<Tournament[]> {
  const { data } = await client.get<ApiResult<TournamentDTO[]>>('/tournaments')
  return data.data.map(mapTournament)
}

export async function fetchTournamentById(id: string): Promise<Tournament | null> {
  const { data } = await client.get<ApiResult<TournamentDTO>>(`/tournaments/${id}`)
  return data.data ? mapTournament(data.data) : null
}
