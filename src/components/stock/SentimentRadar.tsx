import {
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, Tooltip,
} from 'recharts'
import type { SentimentScore } from '../../types/news'
import { SentimentBadge } from '../shared/Badge'

interface Props { sentiment: SentimentScore }

export function SentimentRadar({ sentiment }: Props) {
  // Normalize scores to 0–100 for radar
  const normalize = (v: number) => Math.round((v + 1) * 50)

  const data = [
    { axis: 'News',       value: normalize(sentiment.newsScore)      },
    { axis: 'Technical',  value: normalize(sentiment.technicalScore)  },
    { axis: 'Volume',     value: normalize(sentiment.volumeScore)     },
    { axis: 'Composite',  value: normalize(sentiment.score)          },
  ]

  const radarColor = sentiment.label === 'bullish' ? '#22c55e' : sentiment.label === 'bearish' ? '#ef4444' : '#6366f1'

  return (
    <div className="card-sm p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="section-title">AI Sentiment</h3>
        <SentimentBadge label={sentiment.label} score={Math.abs(sentiment.score)} />
      </div>

      <div className="flex items-center gap-4">
        <div className="w-32 h-32 flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={data} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
              <PolarGrid stroke="#1e293b" />
              <PolarAngleAxis dataKey="axis" tick={{ fill: '#64748b', fontSize: 10 }} />
              <Radar
                dataKey="value"
                stroke={radarColor}
                fill={radarColor}
                fillOpacity={0.15}
                strokeWidth={1.5}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 space-y-2">
          <Stat label="News Score"   value={sentiment.newsScore}      />
          <Stat label="Technical"    value={sentiment.technicalScore}  />
          <Stat label="Volume Flow"  value={sentiment.volumeScore}     />
          <div className="pt-1 border-t border-surface-200 text-xs text-slate-500">
            {sentiment.breakdown.bullishCount}↑ {sentiment.breakdown.bearishCount}↓ {sentiment.breakdown.neutralCount}– in {sentiment.breakdown.totalArticles} articles
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  const color = value > 0.1 ? '#22c55e' : value < -0.1 ? '#ef4444' : '#94a3b8'
  const pct   = Math.round(Math.abs(value) * 100)
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-slate-500 w-20 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-surface-200 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="text-xs font-mono w-8 text-right" style={{ color }}>
        {value >= 0 ? '+' : ''}{(value * 100).toFixed(0)}
      </span>
    </div>
  )
}
