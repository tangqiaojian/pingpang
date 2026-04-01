import client, { type ApiResult } from './client'
import type { User } from '@/types'

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  email: string
  password: string
  nickname: string
}

export interface AuthResponse {
  token: string
  type: string
  user: {
    id: string
    username: string
    email: string
    nickname: string
    role: string
    createdAt: string
  }
  expiresAt: string
}

interface AuthResponseDTO {
  token: string
  type: string
  user: {
    id: number | string
    username: string
    email: string
    nickname: string
    avatar?: string | null
    role: string
    createdAt: string
  }
  expiresAt: string
}

function mapAuthResponse(dto: AuthResponseDTO): AuthResponse {
  return {
    token: dto.token,
    type: dto.type,
    user: {
      id: String(dto.user.id),
      username: dto.user.username,
      email: dto.user.email,
      nickname: dto.user.nickname,
      role: dto.user.role,
      createdAt: dto.user.createdAt,
    },
    expiresAt: dto.expiresAt,
  }
}

function mapUser(dto: {
  id: number | string
  username: string
  email: string
  nickname: string
  avatar?: string | null
  role: string
  createdAt: string
}): User {
  return {
    id: String(dto.id),
    username: dto.username,
    email: dto.email,
    nickname: dto.nickname,
    avatar: dto.avatar ?? '',
    bio: '',
    role: dto.role,
    createdAt: dto.createdAt,
  }
}

export async function login(request: LoginRequest): Promise<AuthResponse> {
  const { data } = await client.post<ApiResult<AuthResponseDTO>>('/auth/login', request)
  return mapAuthResponse(data.data)
}

export async function register(request: RegisterRequest): Promise<AuthResponse> {
  const { data } = await client.post<ApiResult<AuthResponseDTO>>('/auth/register', request)
  return mapAuthResponse(data.data)
}

export async function getProfile(): Promise<User> {
  const { data } = await client.get<ApiResult<AuthResponseDTO['user']>>('/auth/profile')
  return mapUser(data.data)
}
