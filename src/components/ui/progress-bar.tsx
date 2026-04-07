import { cn } from '@tao/shared'

interface ProgressBarProps {
  value: number
  max?: number
  colorClass?: string
  className?: string
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg'
  animated?: boolean
}

export function ProgressBar({
  value,
  max = 100,
  colorClass = 'gradient-emerald',
  className,
  showLabel = true,
  size = 'md',
  animated = true,
}: ProgressBarProps) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100))
  const heightMap = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-4' }

  return (
    <div className={cn('w-full', className)}>
      {showLabel && (
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs font-medium text-muted-foreground">{Math.round(percent)}%</span>
        </div>
      )}
      <div className={cn('w-full rounded-full bg-secondary overflow-hidden', heightMap[size])}>
        <div
          className={cn(
            'h-full rounded-full transition-smooth',
            colorClass,
            animated && 'animate-progress-fill'
          )}
          style={{
            '--progress-width': `${percent}%`,
            width: animated ? undefined : `${percent}%`,
          } as React.CSSProperties}
        />
      </div>
    </div>
  )
}