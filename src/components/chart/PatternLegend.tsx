import type { PatternResult } from '../../types/pattern'

interface Props { patterns: PatternResult[] }

export function PatternLegend({ patterns }: Props) {
  if (!patterns.length) return null

  // Show only the last 5 patterns
  const recent = patterns.slice(-5).reverse()

  return (
    <div className="flex flex-wrap gap-1.5">
      {recent.map((p, i) => (
        <span
          key={i}
          className={`badge text-xs ${
            p.bias === 'bullish'  ? 'badge-bull'    :
            p.bias === 'bearish'  ? 'badge-bear'    : 'badge-neutral'
          }`}
          title={`${p.name} — confidence: ${(p.confidence * 100).toFixed(0)}%`}
        >
          {p.bias === 'bullish' ? '▲' : p.bias === 'bearish' ? '▼' : '●'} {p.name}
        </span>
      ))}
    </div>
  )
}
