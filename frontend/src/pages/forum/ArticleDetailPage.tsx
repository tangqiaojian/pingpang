import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Eye, Heart, MessageSquare, Share2, Clock } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'
import { InlineNotice } from '@/components/ui/InlineNotice'
import { fetchArticleById } from '@/api/articles'
import { likeArticle, unlikeArticle, checkArticleLike } from '@/api/likes'
import { getComments, createComment } from '@/api/comments'
import type { CommentDTO, CreateCommentRequest } from '@/api/comments'
import { articles as mockArticles, comments as mockComments } from '@/data/mock'
import { useAuthStore } from '@/store/authStore'
import { useLocaleStore } from '@/store/localeStore'
import type { Article } from '@/types'

const copy = {
  zh: {
    notFound: '文章未找到。',
    back: '返回论坛',
    loading: '正在加载文章...',
    editorial: '编辑部',
    share: '分享',
    liked: '已点赞',
    like: '点赞',
    comments: '评论',
    replyTo: '回复',
    writeReply: '写下你的评论...',
    cancelReply: '取消回复',
    postComment: '发表评论',
    signInHint: '登录后参与讨论。',
    guest: '游客',
    replying: '回复中',
    signInFirst: '请先登录后再进行互动。',
    likeError: '点赞操作失败，请稍后重试。',
    commentError: '评论发布失败，请稍后重试。',
    shareCopied: '文章链接已复制。',
    shareFailed: '暂时无法复制链接，请手动复制当前地址。',
    commentsFallback: '评论接口不可用，当前展示的是离线评论。',
  },
  en: {
    notFound: 'Article not found.',
    back: 'Back to forum',
    loading: 'Loading article...',
    editorial: 'Editorial Team',
    share: 'Share',
    liked: 'Liked',
    like: 'Like',
    comments: 'Comments',
    replyTo: 'Reply',
    writeReply: 'Write a thoughtful reply...',
    cancelReply: 'Cancel reply',
    postComment: 'Post comment',
    signInHint: 'Sign in to join the conversation.',
    guest: 'Guest User',
    replying: 'Replying',
    signInFirst: 'Please sign in first.',
    likeError: 'Unable to update your like right now. Please try again.',
    commentError: 'Unable to publish your comment right now. Please try again.',
    shareCopied: 'Article link copied.',
    shareFailed: 'Unable to copy the link right now. Please copy the URL manually.',
    commentsFallback: 'Comments are temporarily unavailable, so offline replies are shown instead.',
  },
} as const

interface FeedbackState {
  variant: 'error' | 'info' | 'success'
  message: string
}

function formatPublishedDate(value: string | null | undefined) {
  return value?.split('T')[0] ?? ''
}

export function ArticleDetailPage() {
  const { id } = useParams()
  const [article, setArticle] = useState<Article | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<'not-found' | null>(null)
  const [comments, setComments] = useState<CommentDTO[]>([])
  const [newComment, setNewComment] = useState('')
  const [replyingTo, setReplyingTo] = useState<CommentDTO | null>(null)
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const [feedback, setFeedback] = useState<FeedbackState | null>(null)
  const [usingOfflineComments, setUsingOfflineComments] = useState(false)
  const { isAuthenticated } = useAuthStore()
  const { locale } = useLocaleStore()
  const text = copy[locale]

  useEffect(() => {
    const loadArticle = async () => {
      if (!id) {
        setError('not-found')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)
        const result = await fetchArticleById(id)
        setArticle(result)
        setLikeCount(result.likeCount || 0)
      } catch (err) {
        console.error('Failed to fetch article:', err)
        const mockArticle = mockArticles.find((item) => item.id === id)
        if (mockArticle) {
          setArticle(mockArticle)
          setLikeCount(mockArticle.likeCount || 0)
        } else {
          setError('not-found')
        }
      } finally {
        setLoading(false)
      }
    }

    void loadArticle()
  }, [id])

  useEffect(() => {
    const loadComments = async () => {
      if (!id) return

      try {
        const result = await getComments(id)
        setComments(result)
        setUsingOfflineComments(false)
      } catch (err) {
        console.error('Failed to fetch comments:', err)
        const fallback = mockComments.filter((comment) => comment.articleId === id)
        const mapped: CommentDTO[] = fallback.map((comment) => ({
          id: comment.id,
          userId: comment.author.id,
          username: comment.author.name,
          nickname: comment.author.name,
          avatar: comment.author.avatar,
          content: comment.content,
          likeCount: comment.likeCount,
          parentCommentId: null,
          replyToUsername: null,
          createdAt: comment.createdAt,
          replies: (comment.replies || []).map((reply) => ({
            id: reply.id,
            userId: reply.author.id,
            username: reply.author.name,
            nickname: reply.author.name,
            avatar: reply.author.avatar,
            content: reply.content,
            likeCount: reply.likeCount,
            parentCommentId: comment.id,
            replyToUsername: null,
            createdAt: reply.createdAt,
            replies: [],
          })),
        }))
        setComments(mapped)
        setUsingOfflineComments(fallback.length > 0)
      }
    }

    void loadComments()
  }, [id])

  useEffect(() => {
    const checkLikeStatus = async () => {
      if (!id || !isAuthenticated) {
        setIsLiked(false)
        return
      }

      try {
        const liked = await checkArticleLike(id)
        setIsLiked(liked)
      } catch (err) {
        console.error('Failed to check like status:', err)
      }
    }

    void checkLikeStatus()
  }, [id, isAuthenticated])

  const handleLike = useCallback(async () => {
    if (!id || !isAuthenticated) {
      setFeedback({ variant: 'info', message: text.signInFirst })
      return
    }

    try {
      if (isLiked) {
        await unlikeArticle(id)
        setIsLiked(false)
        setLikeCount((previous) => Math.max(0, previous - 1))
      } else {
        await likeArticle(id)
        setIsLiked(true)
        setLikeCount((previous) => previous + 1)
      }
      setFeedback(null)
    } catch (err) {
      console.error('Failed to toggle like:', err)
      setFeedback({ variant: 'error', message: text.likeError })
    }
  }, [id, isAuthenticated, isLiked, text.likeError, text.signInFirst])

  const handleShare = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setFeedback({ variant: 'success', message: text.shareCopied })
    } catch (err) {
      console.error('Failed to copy article link:', err)
      setFeedback({ variant: 'info', message: text.shareFailed })
    }
  }, [text.shareCopied, text.shareFailed])

  const handleSubmitComment = useCallback(async () => {
    if (!id || !newComment.trim()) return

    if (!isAuthenticated) {
      setFeedback({ variant: 'info', message: text.signInFirst })
      return
    }

    try {
      const requestData: CreateCommentRequest = {
        content: newComment.trim(),
      }

      if (replyingTo) {
        requestData.parentId = replyingTo.id
        requestData.replyToUserId = replyingTo.userId
      }

      const newCommentObj = await createComment(id, requestData)

      if (requestData.parentId) {
        setComments((previous) =>
          previous.map((comment) =>
            comment.id === requestData.parentId
              ? { ...comment, replies: [...(comment.replies || []), newCommentObj] }
              : comment,
          ),
        )
      } else {
        setComments((previous) => [{ ...newCommentObj, replies: [] }, ...previous])
      }

      setNewComment('')
      setReplyingTo(null)
      setFeedback(null)
    } catch (err) {
      console.error('Failed to submit comment:', err)
      setFeedback({ variant: 'error', message: text.commentError })
    }
  }, [id, isAuthenticated, newComment, replyingTo, text.commentError, text.signInFirst])

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-accent-primary border-t-transparent" />
        <p className="mt-4 text-text-muted">{text.loading}</p>
      </div>
    )
  }

  if (error === 'not-found' || !article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-text-muted">{text.notFound}</p>
        <Link to="/forum" className="mt-4 inline-block text-accent-primary hover:underline">
          {text.back}
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 lg:px-8">
      <Link
        to="/forum"
        className="mb-6 inline-flex items-center gap-2 text-sm text-text-secondary transition-colors hover:text-text-primary"
      >
        <ArrowLeft size={16} />
        {text.back}
      </Link>

      {feedback && <InlineNotice variant={feedback.variant} message={feedback.message} className="mb-6" />}
      {usingOfflineComments && (
        <InlineNotice variant="info" message={text.commentsFallback} className="mb-6" />
      )}

      <article>
        <div className="mb-6 aspect-video w-full overflow-hidden rounded-2xl">
          <img loading="lazy" src={article.coverImage} alt={article.title} className="h-full w-full object-cover" />
        </div>

        <div className="mb-4 flex items-center gap-3">
          <Badge variant="accent">{article.category}</Badge>
          <span className="flex items-center gap-1 text-xs text-text-muted">
            <Clock size={12} />
            {formatPublishedDate(article.publishedAt)}
          </span>
        </div>

        <h1 className="mb-6 text-2xl font-bold leading-tight md:text-3xl">{article.title}</h1>

        <div className="mb-8 flex items-center justify-between border-b border-border pb-6">
          <div className="flex items-center gap-3">
            <Avatar name={article.author.name} size="md" />
            <div>
              <p className="text-sm font-medium">{article.author.name}</p>
              <p className="text-xs text-text-muted">{text.editorial}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-sm text-text-muted">
              <Eye size={14} />
              {article.viewCount}
            </span>
            <span className="flex items-center gap-1 text-sm text-text-muted">
              <Heart size={14} />
              {likeCount}
            </span>
            <span className="flex items-center gap-1 text-sm text-text-muted">
              <MessageSquare size={14} />
              {comments.length}
            </span>
            <Button variant="ghost" size="sm" onClick={handleShare}>
              <Share2 size={14} />
              {text.share}
            </Button>
          </div>
        </div>

        <div className="prose prose-invert mb-10 max-w-none">
          {article.content.split('\n\n').map((paragraph, index) => (
            <p key={index} className="mb-4 leading-relaxed text-text-secondary">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mb-10 flex flex-wrap gap-2">
          {article.tags.map((tag) => (
            <span key={tag} className="rounded-full border border-border bg-bg-card px-3 py-1 text-xs text-text-secondary">
              #{tag}
            </span>
          ))}
        </div>

        <div className="mb-10 flex gap-3">
          <Button variant={isLiked ? 'primary' : 'ghost'} onClick={handleLike}>
            <Heart size={16} />
            {isLiked ? text.liked : text.like} ({likeCount})
          </Button>
          <Button variant="secondary" onClick={handleShare}>
            <Share2 size={16} />
            {text.share}
          </Button>
        </div>

        <section>
          <h2 className="mb-6 text-lg font-bold">
            {text.comments} ({comments.length})
          </h2>

          {isAuthenticated ? (
            <div className="mb-6">
              <textarea
                value={newComment}
                onChange={(event) => setNewComment(event.target.value)}
                placeholder={replyingTo ? `${text.replyTo} @${replyingTo.nickname || replyingTo.username}` : text.writeReply}
                className="w-full resize-none rounded-xl border border-border bg-bg-input p-4 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-accent-primary"
                rows={3}
              />
              <div className="mt-2 flex items-center justify-between">
                {replyingTo ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setReplyingTo(null)
                      setNewComment('')
                    }}
                  >
                    {text.cancelReply}
                  </Button>
                ) : (
                  <span />
                )}
                <Button size="sm" onClick={handleSubmitComment} disabled={!newComment.trim()}>
                  {replyingTo ? text.replyTo : text.postComment}
                </Button>
              </div>
            </div>
          ) : (
            <div className="mb-6 rounded-xl border border-border bg-bg-input p-4 text-center">
              <p className="text-sm text-text-muted">{text.signInHint}</p>
            </div>
          )}

          <div className="space-y-4">
            {comments.map((comment) => (
              <CommentItem key={comment.id} comment={comment} replyingTo={replyingTo} onReply={setReplyingTo} />
            ))}
          </div>
        </section>
      </article>
    </div>
  )
}

interface CommentItemProps {
  comment: CommentDTO
  replyingTo: CommentDTO | null
  onReply: (comment: CommentDTO | null) => void
}

function CommentItem({ comment, replyingTo, onReply }: CommentItemProps) {
  const { locale } = useLocaleStore()
  const text = copy[locale]
  const displayName = comment.nickname || comment.username || text.guest

  return (
    <Card hover={false}>
      <CardContent>
        <div className="flex items-start gap-3">
          <Avatar name={displayName} className={comment.avatar ? 'bg-cover bg-center' : ''} size="md" />
          <div className="flex-1">
            <div className="mb-1 flex items-center gap-2">
              <span className="text-sm font-medium">{displayName}</span>
              <span className="text-xs text-text-muted">{new Date(comment.createdAt).toLocaleDateString()}</span>
              {replyingTo?.id === comment.id && <Badge variant="accent">{text.replying}</Badge>}
            </div>
            <p className="text-sm leading-relaxed text-text-secondary">
              {comment.replyToUsername && `@${comment.replyToUsername} `}
              {comment.content}
            </p>
            <div className="mt-2 flex items-center gap-4">
              <button className="flex items-center gap-1 text-xs text-text-muted transition-colors hover:text-accent-primary">
                <Heart size={12} />
                {comment.likeCount}
              </button>
              <button
                className="text-xs text-text-muted transition-colors hover:text-accent-primary"
                onClick={() => onReply(comment)}
              >
                {text.replyTo}
              </button>
            </div>

            {comment.replies && comment.replies.length > 0 && (
              <div className="ml-4 mt-3 space-y-3 border-l-2 border-border pl-4">
                {comment.replies.map((reply) => {
                  const replyDisplayName = reply.nickname || reply.username || text.guest
                  return (
                    <div key={reply.id}>
                      <div className="mb-1 flex items-center gap-2">
                        <Avatar name={replyDisplayName} className={reply.avatar ? 'bg-cover bg-center' : ''} size="sm" />
                        <span className="text-xs font-medium">{replyDisplayName}</span>
                        <span className="text-[10px] text-text-muted">{new Date(reply.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-text-secondary">
                        {reply.replyToUsername && `@${reply.replyToUsername} `}
                        {reply.content}
                      </p>
                      <button className="mt-1 flex items-center gap-1 text-xs text-text-muted transition-colors hover:text-accent-primary">
                        <Heart size={10} />
                        {reply.likeCount}
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
