import type { SentimentLabel } from '../../types/news'

interface SentimentBadgeProps { label: SentimentLabel; score?: number }

export function SentimentBadge({ label, score }: SentimentBadgeProps) {
  const cls = label === 'bullish' ? 'badge-bull' : label === 'bearish' ? 'badge-bear' : 'badge-neutral'
  const emoji = label === 'bullish' ? '↑' : label === 'bearish' ? '↓' : '—'
  return (
    <span className={cls}>
      {emoji} {label.charAt(0).toUpperCase() + label.slice(1)}
      {score !== undefined && ` (${(score * 100).toFixed(0)}%)`}
    </span>
  )
}

interface StatusBadgeProps { label: string; variant?: 'green' | 'red' | 'yellow' | 'gray' | 'blue' }

export function StatusBadge({ label, variant = 'gray' }: StatusBadgeProps) {
  const map = {
    green:  'bg-bull/15 text-bull',
    red:    'bg-bear/15 text-bear',
    yellow: 'bg-amber-500/15 text-amber-400',
    gray:   'bg-slate-700/50 text-slate-400',
    blue:   'bg-accent/15 text-indigo-300',
  }
  return <span className={`badge ${map[variant]}`}>{label}</span>
}
