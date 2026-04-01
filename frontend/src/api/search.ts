import client, { type ApiResult } from './client'

export interface SearchArticleItem {
  id: number
  title: string
  excerpt: string
  coverImage: string
  category: string | null
  publishedAt: string | null
}

export interface SearchMatchItem {
  id: number
  title: string
  tournament: string | null
  player1Name: string | null
  player2Name: string | null
  status: string
  scheduledAt: string | null
}

export interface SearchPlayerItem {
  id: number
  name: string
  country: string
  countryCode: string
  avatar: string | null
  ranking: number | null
}

export interface SearchVideoItem {
  id: number
  title: string
  thumbnail: string | null
  duration: number | null
  viewCount: number | null
  publishedAt: string | null
}

export interface SearchResult {
  articles: SearchArticleItem[]
  matches: SearchMatchItem[]
  players: SearchPlayerItem[]
  videos: SearchVideoItem[]
  totalHits: number
}

interface SearchResultDTO {
  articles: Array<{
    id: number
    title: string
    excerpt: string
    coverImage: string
    category: string | null
    publishedAt: string | null
  }>
  matches: Array<{
    id: number
    title: string
    tournament: string | null
    player1Name: string | null
    player2Name: string | null
    status: string
    scheduledAt: string | null
  }>
  players: Array<{
    id: number
    name: string
    country: string
    countryCode: string
    avatar: string | null
    ranking: number | null
  }>
  videos: Array<{
    id: number
    title: string
    thumbnail: string | null
    duration: number | null
    viewCount: number | null
    publishedAt: string | null
  }>
  totalHits: number
}

function mapSearchResult(dto: SearchResultDTO): SearchResult {
  return {
    articles: dto.articles.map((article) => ({ ...article })),
    matches: dto.matches.map((match) => ({ ...match })),
    players: dto.players.map((player) => ({ ...player })),
    videos: dto.videos.map((video) => ({ ...video })),
    totalHits: dto.totalHits,
  }
}

export async function search(keyword: string, limit = 10): Promise<SearchResult> {
  const { data } = await client.get<ApiResult<SearchResultDTO>>('/search', {
    params: { keyword, limit },
  })
  return mapSearchResult(data.data)
}
