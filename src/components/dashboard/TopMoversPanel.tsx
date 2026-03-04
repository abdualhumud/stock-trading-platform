import { useQuery } from '@tanstack/react-query'
import { fetchScreener, type ScreenerQuote } from '../../services/yahooFinance'
import { ChangeChip } from '../shared/ChangeChip'
import { fmtPrice } from '../../lib/utils/format'
import { useNavigate } from 'react-router-dom'
import { Spinner } from '../shared/Spinner'
import { TrendingUp, TrendingDown } from 'lucide-react'

function MoverRow({ q }: { q: ScreenerQuote }) {
  const navigate = useNavigate()
  const pct = q.regularMarketChangePercent
  return (
    <button
      onClick={() => navigate(`/stock/${q.symbol}`)}
      className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-surface-200 transition-colors rounded-lg"
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="font-mono font-bold text-sm text-slate-100 w-14 shrink-0">{q.symbol}</span>
        <span className="text-xs text-slate-500 truncate hidden sm:block">{q.shortName}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className="font-mono text-xs text-slate-300">{fmtPrice(q.regularMarketPrice)}</span>
        <ChangeChip value={pct} percent size="sm" />
      </div>
    </button>
  )
}

function Panel({ scrId, label, icon: Icon, color }: {
  scrId: 'day_gainers' | 'day_losers'
  label: string
  icon: typeof TrendingUp
  color: string
}) {
  const { data = [], isLoading } = useQuery({
    queryKey:  ['screener', scrId],
    queryFn:   () => fetchScreener(scrId, 5),
    staleTime: 5 * 60_000,
    retry:     2,
  })

  return (
    <div>
      <div className="flex items-center gap-2 px-3 pt-3 pb-2">
        <Icon size={14} style={{ color }} />
        <h4 className="section-title text-[11px]">{label}</h4>
      </div>
      {isLoading ? (
        <div className="flex justify-center py-4"><Spinner size={20} /></div>
      ) : data.length === 0 ? (
        <p className="text-xs text-slate-600 px-3 pb-3">No data available</p>
      ) : (
        <div className="pb-1">{data.map(q => <MoverRow key={q.symbol} q={q} />)}</div>
      )}
    </div>
  )
}

export function TopMoversPanel() {
  return (
    <div className="card overflow-hidden">
      <div className="px-4 py-3 border-b border-surface-200">
        <h3 className="section-title">Top Movers</h3>
      </div>
      <div className="grid grid-cols-2 divide-x divide-surface-200">
        <Panel scrId="day_gainers" label="Top Gainers" icon={TrendingUp}   color="#22c55e" />
        <Panel scrId="day_losers"  label="Top Losers"  icon={TrendingDown} color="#ef4444" />
      </div>
    </div>
  )
}
