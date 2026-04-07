import { cn } from '@tao/shared'

interface CircularProgressProps {
  value: number
  size?: number
  strokeWidth?: number
  className?: string
  colorClass?: string
}

export function CircularProgress({
  value,
  size = 80,
  strokeWidth = 6,
  className,
  colorClass = 'stroke-emerald',
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (value / 100) * circumference

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          className="stroke-secondary"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          className={colorClass}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          style={{
            '--dash-offset': `${dashOffset}`,
            strokeDashoffset: dashOffset,
          } as React.CSSProperties}
          // animate via CSS if desired
        />
      </svg>
      <span className="absolute text-sm font-semibold text-foreground">
        {Math.round(value)}%
      </span>
    </div>
  )
}