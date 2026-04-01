// ===== Article / Forum =====
export interface Article {
  id: string
  title: string
  excerpt: string
  content: string
  coverImage: string
  category: ArticleCategory
  tags: string[]
  author: Author
  publishedAt: string
  viewCount: number
  likeCount: number
  commentCount: number
}

export type ArticleCategory =
  | '赛事资讯'
  | '技术教学'
  | '球员动态'
  | '装备评测'
  | '社区互动'

export interface Author {
  id: string
  name: string
  avatar: string
}

export interface Comment {
  id: string
  articleId: string
  author: Author
  content: string
  likeCount: number
  createdAt: string
  replies: Comment[]
}

// ===== Events / Matches =====
export interface MatchEvent {
  id: string
  title: string
  tournament: string
  tournamentType: TournamentType
  date: string
  time: string
  venue: string
  status: MatchStatus
  player1: Player
  player2: Player
  score: MatchScore | null
  liveUrl: string | null
}

export type TournamentType = 'WTT系列' | '世乒赛' | '世界杯' | '全国锦标赛' | '其他'

export type MatchStatus = 'upcoming' | 'live' | 'finished'

export interface Player {
  id: string
  name: string
  country: string
  avatar: string
  ranking: number
}

export interface MatchScore {
  sets: SetScore[]
  total: [number, number]
}

export interface SetScore {
  games: [number, number]
}

// ===== Videos =====
export interface Video {
  id: string
  title: string
  thumbnail: string
  duration: string
  viewCount: number
  publishedAt: string
  category: VideoCategory
  videoUrl: string
}

export type VideoCategory = '比赛回放' | '技术教学' | '精彩集锦' | '球员专访' | '直播回放'

// ===== AI Assistant =====
export interface AISuggestion {
  id: string
  title: string
  summary: string
  source: string
  sourceUrl: string
  publishedAt: string
}

export interface AIGenerationResult {
  id: string
  title: string
  content: string
  coverImage: string
}

// ===== User / Auth =====
export interface User {
  id: string
  username: string
  email: string
  nickname: string
  avatar: string
  bio: string
  role: string
  createdAt: string
}

// ===== Tournament =====
export interface Tournament {
  id: string
  name: string
  type: string
  location: string
  startDate: string
  endDate: string
  status: string
  description: string
  logo: string
  prizePool: number
  championId: string
}

// ===== Navigation =====
export interface NavItem {
  label: string
  path: string
  icon?: string
}
