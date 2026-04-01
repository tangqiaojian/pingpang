import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import { cn } from '@/utils/cn'

interface InlineNoticeProps {
  variant?: 'error' | 'info' | 'success'
  message: string
  className?: string
}

export function InlineNotice({ variant = 'info', message, className }: InlineNoticeProps) {
  const config = {
    error: {
      icon: AlertCircle,
      className: 'border-red-500/30 bg-red-500/10 text-red-200',
    },
    info: {
      icon: Info,
      className: 'border-accent-primary/30 bg-accent-primary/10 text-text-primary',
    },
    success: {
      icon: CheckCircle2,
      className: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200',
    },
  } as const

  const { icon: Icon, className: variantClassName } = config[variant]

  return (
    <div
      className={cn(
        'flex items-start gap-2 rounded-2xl border px-4 py-3 text-sm',
        variantClassName,
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <Icon size={16} className="mt-0.5 shrink-0" />
      <p>{message}</p>
    </div>
  )
}
