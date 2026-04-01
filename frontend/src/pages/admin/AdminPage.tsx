import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Trash2,
  CheckCircle,
  XCircle,
  Eye,
  Heart,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { InlineNotice } from '@/components/ui/InlineNotice'
import { useAuthStore } from '@/store/authStore'
import { fetchAdminArticles, updateArticle, deleteArticle } from '@/api/admin'
import type { AdminArticle } from '@/api/admin'
import { cn } from '@/utils/cn'

type StatusFilter = 'all' | 'published' | 'draft' | 'rejected'

const STATUS_TABS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'published', label: '已发布' },
  { key: 'draft', label: '待审核' },
  { key: 'rejected', label: '已拒绝' },
]

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'published':
      return <Badge variant="success">已发布</Badge>
    case 'draft':
      return <Badge variant="warning">待审核</Badge>
    case 'rejected':
      return <Badge variant="live">已拒绝</Badge>
    default:
      return <Badge>{status}</Badge>
  }
}

export function AdminPage() {
  const navigate = useNavigate()
  const { user, isAuthenticated, hasHydrated } = useAuthStore()
  const [articles, setArticles] = useState<AdminArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [keyword, setKeyword] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!hasHydrated) {
      return
    }

    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/', { replace: true })
    }
  }, [hasHydrated, isAuthenticated, navigate, user])

  const loadArticles = useCallback(async () => {
    if (!hasHydrated || !isAuthenticated || user?.role !== 'admin') {
      return
    }

    try {
      setLoading(true)
      setError(null)
      const result = await fetchAdminArticles(
        page,
        20,
        statusFilter === 'all' ? undefined : statusFilter,
        keyword || undefined,
      )
      setArticles(result.items)
      setTotalPages(result.pagination.totalPages)
      setTotal(result.pagination.total)
    } catch (err) {
      console.error('Failed to load admin articles:', err)
      setArticles([])
      setError('文章数据加载失败，请稍后重试。')
    } finally {
      setLoading(false)
    }
  }, [hasHydrated, isAuthenticated, keyword, page, statusFilter, user?.role])

  useEffect(() => {
    void loadArticles()
  }, [loadArticles])

  const handleSearch = () => {
    setKeyword(searchInput.trim())
    setPage(1)
  }

  const handleStatusChange = (status: StatusFilter) => {
    setStatusFilter(status)
    setPage(1)
  }

  const handlePublish = async (id: string) => {
    try {
      setActionLoading(id)
      setError(null)
      await updateArticle(id, { status: 'published' })
      await loadArticles()
    } catch (err) {
      console.error('Failed to publish article:', err)
      setError('发布操作失败，请稍后重试。')
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = async (id: string) => {
    try {
      setActionLoading(id)
      setError(null)
      await updateArticle(id, { status: 'rejected' })
      await loadArticles()
    } catch (err) {
      console.error('Failed to reject article:', err)
      setError('驳回操作失败，请稍后重试。')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('确定要删除这篇文章吗？此操作不可撤销。')) {
      return
    }

    try {
      setActionLoading(id)
      setError(null)
      await deleteArticle(id)
      await loadArticles()
    } catch (err) {
      console.error('Failed to delete article:', err)
      setError('删除失败，请稍后重试。')
    } finally {
      setActionLoading(null)
    }
  }

  if (!hasHydrated) {
    return (
      <div className="min-h-screen px-4 py-8">
        <div className="mx-auto max-w-7xl">
          <Card hover={false} glow={false} className="p-10 text-center text-text-secondary">
            正在校验管理员权限...
          </Card>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center gap-3">
          <ShieldAlert className="h-8 w-8 text-accent-primary" />
          <h1 className="text-3xl font-bold">文章审核管理</h1>
          <span className="ml-2 text-sm text-text-secondary">共 {total} 篇</span>
        </div>

        {error && <InlineNotice variant="error" message={error} className="mb-6" />}

        <Card hover={false} glow={false} className="mb-6">
          <div className="flex flex-col items-start justify-between gap-4 p-4 sm:flex-row sm:items-center">
            <div className="flex gap-2">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => handleStatusChange(tab.key)}
                  className={cn(
                    'cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                    statusFilter === tab.key
                      ? 'bg-accent-primary text-white'
                      : 'bg-bg-primary text-text-secondary hover:text-text-primary',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  onKeyDown={(event) => event.key === 'Enter' && handleSearch()}
                  placeholder="搜索文章标题..."
                  className="w-64 rounded-full border border-border bg-bg-input px-4 py-2 pl-10 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none"
                />
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
              </div>
              <Button variant="secondary" size="sm" onClick={handleSearch}>
                搜索
              </Button>
            </div>
          </div>
        </Card>

        <Card hover={false} glow={false}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-sm text-text-secondary">
                  <th className="px-4 py-3 text-left font-medium">标题</th>
                  <th className="px-4 py-3 text-left font-medium">作者</th>
                  <th className="px-4 py-3 text-left font-medium">状态</th>
                  <th className="px-4 py-3 text-left font-medium">互动</th>
                  <th className="px-4 py-3 text-left font-medium">日期</th>
                  <th className="px-4 py-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-text-secondary">
                      正在加载...
                    </td>
                  </tr>
                ) : articles.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-text-secondary">
                      暂无文章
                    </td>
                  </tr>
                ) : (
                  articles.map((article) => (
                    <tr key={article.id} className="border-b border-border/50 transition-colors hover:bg-bg-card-hover">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {article.isTop && <span className="text-xs font-bold text-accent-primary">TOP</span>}
                          <span className="line-clamp-1 font-medium text-text-primary">{article.title}</span>
                        </div>
                        {article.category && <span className="text-xs text-text-muted">{article.category}</span>}
                      </td>
                      <td className="px-4 py-3 text-sm text-text-secondary">{article.authorName || '-'}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={article.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 text-xs text-text-muted">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {article.viewCount}
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            {article.likeCount}
                          </span>
                          <span className="flex items-center gap-1">
                            <MessageSquare className="h-3 w-3" />
                            {article.commentCount}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-text-muted">
                        {article.createdAt ? new Date(article.createdAt).toLocaleDateString('zh-CN') : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          {article.status === 'draft' && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handlePublish(article.id)}
                                disabled={actionLoading === article.id}
                              >
                                <CheckCircle className="h-3.5 w-3.5" />
                                通过
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleReject(article.id)}
                                disabled={actionLoading === article.id}
                                className="text-live hover:text-live"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                驳回
                              </Button>
                            </>
                          )}
                          {article.status === 'published' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleReject(article.id)}
                              disabled={actionLoading === article.id}
                              className="text-live hover:text-live"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              下架
                            </Button>
                          )}
                          {article.status === 'rejected' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePublish(article.id)}
                              disabled={actionLoading === article.id}
                            >
                              <CheckCircle className="h-3.5 w-3.5" />
                              重新发布
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(article.id)}
                            disabled={actionLoading === article.id}
                            className="text-text-muted hover:text-live"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
              上一页
            </Button>
            <span className="px-4 text-sm text-text-secondary">
              {page} / {totalPages}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              disabled={page >= totalPages}
            >
              下一页
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
