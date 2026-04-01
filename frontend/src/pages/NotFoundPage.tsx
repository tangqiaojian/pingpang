import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { useLocaleStore } from '@/store/localeStore'

const copy = {
  zh: {
    title: '页面未找到',
    description: '这个链接可能已经失效，或者地址输入有误。',
    home: '返回首页',
    forum: '去论坛看看',
  },
  en: {
    title: 'Page not found',
    description: 'This link may be outdated, or the URL may be incorrect.',
    home: 'Back home',
    forum: 'Browse forum',
  },
} as const

export function NotFoundPage() {
  const { locale } = useLocaleStore()
  const text = copy[locale]

  return (
    <div className="mx-auto flex max-w-3xl px-4 py-16 lg:px-8">
      <Card hover={false} className="w-full">
        <CardContent className="py-12 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-accent-primary/10 text-accent-primary">
            <Compass size={28} />
          </div>
          <h1 className="mb-3 text-3xl font-bold">404</h1>
          <p className="mb-2 text-lg font-medium text-text-primary">{text.title}</p>
          <p className="mx-auto mb-8 max-w-md text-sm text-text-secondary">{text.description}</p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/">
              <Button>
                <ArrowLeft size={16} />
                {text.home}
              </Button>
            </Link>
            <Link to="/forum">
              <Button variant="secondary">{text.forum}</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
