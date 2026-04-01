import client, { type ApiResult, type PageData } from './client'
import type { Article } from '@/types'

interface ArticleDTO {
  id: number
  title: string
  excerpt: string
  content: string
  coverImage: string
  category: string
  author: { id: number; name: string; avatar: string } | null
  tags: string[]
  viewCount: number
  likeCount: number
  commentCount: number
  publishedAt: string
}

function mapArticle(dto: ArticleDTO): Article {
  return {
    id: String(dto.id),
    title: dto.title,
    excerpt: dto.excerpt,
    content: dto.content,
    coverImage: dto.coverImage,
    category: dto.category as Article['category'],
    tags: dto.tags,
    author: dto.author
      ? { id: String(dto.author.id), name: dto.author.name, avatar: dto.author.avatar }
      : { id: '0', name: 'Unknown', avatar: '' },
    publishedAt: dto.publishedAt,
    viewCount: dto.viewCount,
    likeCount: dto.likeCount,
    commentCount: dto.commentCount,
  }
}

export async function fetchArticles(page = 1, pageSize = 20, category?: string): Promise<{ items: Article[]; total: number }> {
  const params: Record<string, string | number> = { page, pageSize }
  if (category && category !== '全部') params.category = category

  const { data } = await client.get<ApiResult<PageData<ArticleDTO>>>('/articles', { params })
  return {
    items: data.data.items.map(mapArticle),
    total: data.data.pagination.total,
  }
}

export async function fetchArticleById(id: string): Promise<Article> {
  const { data } = await client.get<ApiResult<ArticleDTO>>(`/articles/${id}`)
  return mapArticle(data.data)
}
