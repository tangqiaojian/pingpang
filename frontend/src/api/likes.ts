import client, { type ApiResult } from './client'

export interface LikeResult {
  liked: boolean
  likeCount: number
}

export async function likeArticle(articleId: string): Promise<LikeResult> {
  const { data } = await client.post<ApiResult<LikeResult>>(`/likes/article/${articleId}`)
  return data.data
}

export async function unlikeArticle(articleId: string): Promise<LikeResult> {
  const { data } = await client.delete<ApiResult<LikeResult>>(`/likes/article/${articleId}`)
  return data.data
}

export async function checkArticleLike(articleId: string): Promise<boolean> {
  const { data } = await client.get<ApiResult<boolean>>(`/likes/article/${articleId}`)
  return data.data
}
