import client, { type ApiResult, type PageData } from './client'

export interface AdminArticle {
  id: string
  title: string
  excerpt: string
  content: string
  coverImage: string
  category: string
  categoryId: number
  authorId: string
  authorName: string
  sourceType: string
  sourceUrl: string
  status: string
  isTop: boolean
  viewCount: number
  likeCount: number
  commentCount: number
  favoriteCount: number
  publishedAt: string
  createdAt: string
  updatedAt: string
  tags: string[]
}

export interface AdminArticleUpdateRequest {
  title?: string
  excerpt?: string
  content?: string
  coverImage?: string
  categoryId?: number
  status?: string
  isTop?: boolean
}

interface AdminArticleDTO {
  id: number
  title: string
  excerpt: string
  content: string
  coverImage: string
  category: string
  categoryId: number
  authorId: number
  authorName: string
  sourceType: string
  sourceUrl: string
  status: string
  isTop: boolean
  viewCount: number
  likeCount: number
  commentCount: number
  favoriteCount: number
  publishedAt: string
  createdAt: string
  updatedAt: string
  tags: string[]
}

function mapAdminArticle(dto: AdminArticleDTO): AdminArticle {
  return {
    id: String(dto.id),
    title: dto.title,
    excerpt: dto.excerpt,
    content: dto.content,
    coverImage: dto.coverImage,
    category: dto.category,
    categoryId: dto.categoryId,
    authorId: String(dto.authorId),
    authorName: dto.authorName,
    sourceType: dto.sourceType,
    sourceUrl: dto.sourceUrl,
    status: dto.status,
    isTop: dto.isTop,
    viewCount: dto.viewCount,
    likeCount: dto.likeCount,
    commentCount: dto.commentCount,
    favoriteCount: dto.favoriteCount,
    publishedAt: dto.publishedAt,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    tags: dto.tags,
  }
}

export async function fetchAdminArticles(
  page = 1,
  pageSize = 20,
  status?: string,
  keyword?: string,
): Promise<PageData<AdminArticle>> {
  const params: Record<string, string | number> = { page, pageSize }
  if (status) params.status = status
  if (keyword) params.keyword = keyword

  const { data } = await client.get<ApiResult<PageData<AdminArticleDTO>>>('/admin/articles', { params })
  return {
    items: data.data.items.map(mapAdminArticle),
    pagination: data.data.pagination,
  }
}

export async function updateArticle(
  id: string,
  request: AdminArticleUpdateRequest,
): Promise<AdminArticle> {
  const { data } = await client.put<ApiResult<AdminArticleDTO>>(`/admin/articles/${id}`, request)
  return mapAdminArticle(data.data)
}

export async function deleteArticle(id: string): Promise<void> {
  await client.delete(`/admin/articles/${id}`)
}
