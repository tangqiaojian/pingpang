import { cn } from '@/utils/cn'

interface AvatarProps {
  name: string
  avatar?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeMap = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-lg' }

export function Avatar({ name, avatar, size = 'md', className }: AvatarProps) {
  const initial = name.charAt(0)

  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name}
        className={cn(
          'rounded-full object-cover shrink-0',
          sizeMap[size].split(' ')[0], // 提取width类
          sizeMap[size].split(' ')[1], // 提取height类
          className,
        )}
      />
    )
  }

  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-full bg-gradient-to-br from-accent-gradient-from to-accent-gradient-to font-medium text-white shrink-0',
        sizeMap[size],
        className,
      )}
    >
      {initial}
    </div>
  )
}
