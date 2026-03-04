import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface Props {
  value: number
  percent?: boolean
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
}

export function ChangeChip({ value, percent = false, size = 'md', showIcon = true }: Props) {
  const pos = value > 0
  const neg = value < 0
  const fmt = percent
    ? `${pos ? '+' : ''}${value.toFixed(2)}%`
    : `${pos ? '+' : ''}${value.toFixed(2)}`

  const sizeClass = size === 'sm' ? 'text-xs px-1.5 py-0.5' : size === 'lg' ? 'text-base px-3 py-1' : 'text-sm px-2 py-0.5'
  const colorClass = pos ? 'text-bull bg-bull/10' : neg ? 'text-bear bg-bear/10' : 'text-slate-400 bg-slate-800'
  const Icon = pos ? TrendingUp : neg ? TrendingDown : Minus

  return (
    <span className={`inline-flex items-center gap-1 rounded-md font-semibold font-mono ${sizeClass} ${colorClass}`}>
      {showIcon && <Icon size={size === 'sm' ? 10 : 13} strokeWidth={2.5} />}
      {fmt}
    </span>
  )
}
