import { useQueries } from '@tanstack/react-query'
import { fetchLiveQuote } from '../../services/yahooFinance'
import { Treemap, ResponsiveContainer, Tooltip } from 'recharts'
import { Spinner } from '../shared/Spinner'

const HEATMAP_TICKERS = [
  'AAPL','MSFT','NVDA','META','GOOGL','AMZN','TSLA','JPM','V','UNH',
  'LLY','JNJ','XOM','WMT','MA','PG','HD','AVGO','BAC','MRK',
  'ARM','NFLX','COST','ABBV','CRM','AMD','TXN','TMO','ACN','NKE',
]

function getColor(pct: number): string {
  if (pct >  3)   return '#166534'
  if (pct >  1.5) return '#15803d'
  if (pct >  0.5) return '#16a34a'
  if (pct >  0)   return '#22c55e66'
  if (pct > -0.5) return '#ef444466'
  if (pct > -1.5) return '#dc2626'
  if (pct > -3)   return '#b91c1c'
  return '#7f1d1d'
}

// NOTE: recharts Treemap injects its own `value` prop (the dataKey value) into
// CustomContent, overriding any field named "value" in the data. We use "change"
// instead to carry the % change without collision.
const CustomContent = ({ x, y, width, height, name, change }: any) => {
  const pct: number | null = change ?? null
  if (width < 30 || height < 20)
    return <rect x={x} y={y} width={width} height={height} fill={getColor(pct ?? 0)} rx={2} />
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={getColor(pct ?? 0)} rx={3} />
      <text
        x={x + width / 2} y={y + height / 2 - (height > 40 ? 8 : 0)}
        textAnchor="middle" dominantBaseline="middle"
        fill="white" fontSize={Math.min(13, width / 4)} fontWeight="700"
        fontFamily="JetBrains Mono, monospace"
      >
        {name}
      </text>
      {height > 38 && (
        <text
          x={x + width / 2} y={y + height / 2 + 10}
          textAnchor="middle" dominantBaseline="middle"
          fill="rgba(255,255,255,0.75)" fontSize={Math.min(11, width / 5)}
        >
          {pct != null ? `${pct > 0 ? '+' : ''}${pct.toFixed(2)}%` : '—'}
        </text>
      )}
    </g>
  )
}

const HeatmapTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null
  const d = payload[0]?.payload
  const pct: number | null = d.change ?? null
  return (
    <div className="bg-surface-100 border border-surface-200 rounded-lg px-3 py-2 text-xs shadow-xl">
      <div className="font-mono font-bold text-slate-100">{d.name}</div>
      <div className={pct != null && pct >= 0 ? 'text-bull' : 'text-bear'}>
        {pct != null ? `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%` : 'Loading…'}
      </div>
    </div>
  )
}

export function MarketHeatmap() {
  const queries = useQueries({
    queries: HEATMAP_TICKERS.map(sym => ({
      queryKey:  ['liveQuote', sym],
      queryFn:   () => fetchLiveQuote(sym),
      staleTime: 30_000,
      retry:     1,
    })),
  })

  const loading = queries.some(q => q.isLoading)

  // changePercent from fetchLiveQuote is a decimal fraction (e.g. -0.0037 = -0.37%)
  // Multiply by 100 to get the display percentage (-0.37)
  const data = HEATMAP_TICKERS.map((sym, i) => ({
    name:   sym,
    size:   1,
    change: queries[i].data?.changePercent != null
      ? (queries[i].data!.changePercent as number) * 100
      : null,
  }))

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="section-title">Market Heatmap</h3>
        {loading && <Spinner size={14} />}
      </div>
      <div style={{ height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <Treemap
            data={data}
            dataKey="size"
            aspectRatio={4 / 3}
            content={<CustomContent />}
          >
            <Tooltip content={<HeatmapTooltip />} />
          </Treemap>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center justify-center gap-3 mt-2">
        {[
          { label: '>+3%',   color: '#166534' },
          { label: '+1–3%',  color: '#15803d' },
          { label: '0–1%',   color: '#22c55e66' },
          { label: '0–-1%',  color: '#ef444466' },
          { label: '-1–-3%', color: '#dc2626' },
          { label: '<-3%',   color: '#7f1d1d' },
        ].map(s => (
          <div key={s.label} className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: s.color }} />
            <span className="text-[10px] text-slate-600">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
