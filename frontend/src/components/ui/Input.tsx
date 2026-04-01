import type { InputHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export function Input({ label, className, id, ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm text-text-secondary">
          {label}
        </label>
      )}
      <input
        id={id}
        className={cn(
          'w-full rounded-xl bg-bg-input border border-border px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors',
          'focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/30',
          className,
        )}
        {...props}
      />
    </div>
  )
}
