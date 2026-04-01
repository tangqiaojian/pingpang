import client, { type ApiResult } from './client'

export interface CommentDTO {
  id: string
  userId: string
  username: string
  nickname: string
  avatar: string
  content: string
  likeCount: number
  parentCommentId: string | null
  replyToUsername: string | null
  createdAt: string
  replies: CommentDTO[]
}

export interface CreateCommentRequest {
  content: string
  parentId?: string
  replyToUserId?: string
}

function normalizeComment(comment: {
  id: number | string
  userId: number | string
  username: string
  nickname: string
  avatar: string
  content: string
  likeCount: number
  parentId?: number | string | null
  replyToUsername?: string | null
  createdAt: string
  replies?: unknown[]
}): CommentDTO {
  return {
    id: String(comment.id),
    userId: String(comment.userId),
    username: comment.username,
    nickname: comment.nickname,
    avatar: comment.avatar,
    content: comment.content,
    likeCount: comment.likeCount,
    parentCommentId: comment.parentId == null ? null : String(comment.parentId),
    replyToUsername: comment.replyToUsername ?? null,
    createdAt: comment.createdAt,
    replies: (comment.replies ?? []).map((reply) => normalizeComment(reply as never)),
  }
}

export async function getComments(articleId: string): Promise<CommentDTO[]> {
  const { data } = await client.get<ApiResult<CommentDTO[]>>(`/articles/${articleId}/comments`)
  return data.data.map((comment) => normalizeComment(comment))
}

export async function createComment(articleId: string, requestData: CreateCommentRequest): Promise<CommentDTO> {
  const body: Record<string, unknown> = { content: requestData.content }
  if (requestData.parentId) {
    body.parentId = parseInt(requestData.parentId, 10)
  }
  if (requestData.replyToUserId) {
    body.replyToUserId = parseInt(requestData.replyToUserId, 10)
  }
  const { data } = await client.post<ApiResult<CommentDTO>>(`/articles/${articleId}/comments`, body)
  return normalizeComment(data.data)
}
