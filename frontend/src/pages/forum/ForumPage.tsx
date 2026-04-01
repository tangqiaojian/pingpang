import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Heart, MessageSquare, Search, Filter, TrendingUp } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'
import { InlineNotice } from '@/components/ui/InlineNotice'
import { fetchArticles } from '@/api/articles'
import { articles as mockArticles, articleCategories } from '@/data/mock'
import { useLocaleStore } from '@/store/localeStore'
import { cn } from '@/utils/cn'
import type { Article } from '@/types'

const copy = {
  zh: {
    title: '论坛',
    subtitle: '发现乒乓球世界的热门故事、深度讨论与社区灵感。',
    loading: '正在加载文章...',
    searchPlaceholder: '搜索文章或标签',
    filter: '筛选',
    empty: '暂时没有匹配的文章。',
    tags: '热门标签',
    reads: '热门阅读',
    loadError: '文章列表加载失败，当前为你展示离线内容。',
  },
  en: {
    title: 'Forum',
    subtitle: 'News, discussion, and standout stories from the table tennis community.',
    loading: 'Loading articles...',
    searchPlaceholder: 'Search articles or tags',
    filter: 'Filter',
    empty: 'No matching articles yet.',
    tags: 'Trending Tags',
    reads: 'Popular Reads',
    loadError: 'We could not load the latest articles, so offline content is shown instead.',
  },
} as const

function formatCount(value: number) {
  return value.toLocaleString()
}

function formatPublishedDate(value: string | null | undefined) {
  return value?.split('T')[0] ?? ''
}

export function ForumPage() {
  const [activeCategory, setActiveCategory] = useState<string>(articleCategories[0] ?? '')
  const [searchQuery, setSearchQuery] = useState('')
  const [articles, setArticles] = useState<Article[]>(mockArticles)
  const [loading, setLoading] = useState(false)
  const [hasApiError, setHasApiError] = useState(false)
  const { locale } = useLocaleStore()
  const text = copy[locale]

  useEffect(() => {
    const loadArticles = async () => {
      try {
        setLoading(true)
        setHasApiError(false)
        const result = await fetchArticles(1, 50, activeCategory === articleCategories[0] ? '' : activeCategory)
        setArticles(result.items)
      } catch (err) {
        console.error('Failed to fetch articles:', err)
        setArticles(mockArticles)
        setHasApiError(true)
      } finally {
        setLoading(false)
      }
    }

    void loadArticles()
  }, [activeCategory])

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredArticles = articles.filter((article) => {
    const matchCategory = activeCategory === articleCategories[0] || article.category === activeCategory
    const matchSearch =
      normalizedQuery === '' ||
      article.title.toLowerCase().includes(normalizedQuery) ||
      article.excerpt.toLowerCase().includes(normalizedQuery) ||
      article.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery))

    return matchCategory && matchSearch
  })

  const hotTags =
    locale === 'zh'
      ? ['孙颖莎', 'WTT冠军赛', '马龙', '王曼昱', '世乒赛', '反手拧拉']
      : ['Sun Yingsha', 'WTT Champions', 'Ma Long', 'Wang Manyu', 'World Championships', 'Backhand Loop']

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
        <div className="py-20 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-accent-primary border-t-transparent" />
          <p className="mt-4 text-text-muted">{text.loading}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
      <div className="mb-8">
        <h1 className="mb-2 text-2xl font-bold">{text.title}</h1>
        <p className="text-sm text-text-secondary">{text.subtitle}</p>
      </div>

      {hasApiError && <InlineNotice variant="error" message={text.loadError} className="mb-6" />}

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder={text.searchPlaceholder}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full rounded-xl border border-border bg-bg-input py-2.5 pl-9 pr-4 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-accent-primary"
          />
        </div>
        <Button variant="secondary" size="md">
          <Filter size={16} />
          {text.filter}
        </Button>
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {articleCategories.map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={cn(
              'shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
              activeCategory === category
                ? 'bg-accent-primary text-white'
                : 'bg-bg-card text-text-secondary hover:bg-bg-card-hover',
            )}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {filteredArticles.length === 0 ? (
            <div className="py-20 text-center text-text-muted">
              <p>{text.empty}</p>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredArticles.map((article) => (
                <Link key={article.id} to={`/forum/${article.id}`}>
                  <Card>
                    <div className="flex flex-col sm:flex-row">
                      <div className="aspect-video shrink-0 overflow-hidden rounded-t-2xl sm:w-64 sm:aspect-auto sm:rounded-l-2xl sm:rounded-r-none sm:rounded-t-none">
                        <img
                          loading="lazy"
                          src={article.coverImage}
                          alt={article.title}
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                      </div>
                      <CardContent className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="mb-2 flex items-center gap-2">
                            <Badge variant="accent">{article.category}</Badge>
                            <span className="text-xs text-text-muted">{formatPublishedDate(article.publishedAt)}</span>
                          </div>
                          <h3 className="mb-2 font-bold leading-snug">{article.title}</h3>
                          <p className="line-clamp-2 text-sm text-text-secondary">{article.excerpt}</p>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Avatar name={article.author.name} size="sm" />
                            <span className="text-sm text-text-secondary">{article.author.name}</span>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-text-muted">
                            <span className="flex items-center gap-1">
                              <Eye size={12} />
                              {formatCount(article.viewCount)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Heart size={12} />
                              {article.likeCount}
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageSquare size={12} />
                              {article.commentCount}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        <aside className="space-y-6">
          <Card hover={false}>
            <CardContent>
              <h3 className="mb-4 flex items-center gap-2 text-sm font-bold">
                <TrendingUp size={16} className="text-accent-primary" />
                {text.tags}
              </h3>
              <div className="flex flex-wrap gap-2">
                {hotTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSearchQuery(tag)}
                    className="rounded-full border border-border bg-bg-primary px-3 py-1 text-xs text-text-secondary transition-colors hover:border-accent-primary hover:text-accent-primary"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card hover={false}>
            <CardContent>
              <h3 className="mb-4 text-sm font-bold">{text.reads}</h3>
              <div className="space-y-3">
                {articles.slice(0, 5).map((article, index) => (
                  <Link key={article.id} to={`/forum/${article.id}`} className="group flex gap-3">
                    <span
                      className={cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold',
                        index < 3 ? 'bg-accent-primary text-white' : 'bg-bg-primary text-text-muted',
                      )}
                    >
                      {index + 1}
                    </span>
                    <p className="line-clamp-2 text-sm text-text-secondary transition-colors group-hover:text-text-primary">
                      {article.title}
                    </p>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
