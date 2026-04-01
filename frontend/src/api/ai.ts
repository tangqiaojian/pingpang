import client, { type ApiResult } from './client'

export interface AiChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface AiChatRequest {
  message: string
  provider?: string
  model?: string
  apiKey: string
  apiUrl?: string
  history?: AiChatMessage[]
  stream?: boolean
}

export interface AiChatResponse {
  content: string
  provider: string
  model: string
  timestamp: number
}

interface AiChatResponseDTO {
  content: string
  provider: string
  model: string
  timestamp: number
}

function mapAiChatResponse(dto: AiChatResponseDTO): AiChatResponse {
  return {
    content: dto.content,
    provider: dto.provider,
    model: dto.model,
    timestamp: dto.timestamp,
  }
}

export async function sendAiChat(request: AiChatRequest): Promise<AiChatResponse> {
  const { data } = await client.post<ApiResult<AiChatResponseDTO>>('/ai/chat', request)
  return mapAiChatResponse(data.data)
}
