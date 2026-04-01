import client, { type ApiResult, type PageData } from './client'
import type { Video } from '@/types'

interface VideoDTO {
  id: number
  title: string
  description: string
  thumbnail: string
  category: string
  duration: string
  videoUrl: string | null
  viewCount: number
  likeCount: number
  publishedAt: string
}

function mapVideo(dto: VideoDTO): Video {
  return {
    id: String(dto.id),
    title: dto.title,
    thumbnail: dto.thumbnail,
    duration: dto.duration,
    viewCount: dto.viewCount,
    publishedAt: dto.publishedAt?.slice(0, 10) ?? '',
    category: dto.category as Video['category'],
    videoUrl: dto.videoUrl ?? '',
  }
}

export async function fetchVideos(page = 1, pageSize = 20, category?: string): Promise<{ items: Video[]; total: number }> {
  const params: Record<string, string | number> = { page, pageSize }
  if (category && category !== '全部') params.category = category

  const { data } = await client.get<ApiResult<PageData<VideoDTO>>>('/videos', { params })
  return {
    items: data.data.items.map(mapVideo),
    total: data.data.pagination.total,
  }
}
