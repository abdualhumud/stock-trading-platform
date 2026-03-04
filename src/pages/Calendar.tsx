import { useQuery } from '@tanstack/react-query'
import { fetchEarnings } from '../services/yahooFinance'
import { useWatchlistStore } from '../store/watchlistStore'
import { Card } from '../components/shared/Card'
import { fmtPrice } from '../lib/utils/format'
import { CalendarDays, TrendingUp, TrendingDown } from 'lucide-react'
import { Spinner } from '../components/shared/Spinner'
import { useQueries } from '@tanstack/react-query'

// Static macro calendar (Fed/CPI/Jobs schedule for 2025/2026)
const MACRO_EVENTS = [
  { date: '2025-03-07', event: 'Non-Farm Payrolls', type: 'labor',   impact: 'high'   },
  { date: '2025-03-12', event: 'CPI Inflation',     type: 'cpi',     impact: 'high'   },
  { date: '2025-03-19', event: 'FOMC Meeting',       type: 'fed',     impact: 'high'   },
  { date: '2025-03-28', event: 'GDP Final (Q4)',      type: 'gdp',     impact: 'medium' },
  { date: '2025-04-04', event: 'Non-Farm Payrolls',  type: 'labor',   impact: 'high'   },
  { date: '2025-04-10', event: 'CPI Inflation',      type: 'cpi',     impact: 'high'   },
  { date: '2025-04-16', event: 'Retail Sales',        type: 'retail',  impact: 'medium' },
  { date: '2025-04-30', event: 'FOMC Meeting',        type: 'fed',     impact: 'high'   },
  { date: '2025-05-02', event: 'Non-Farm Payrolls',   type: 'labor',   impact: 'high'   },
  { date: '2025-05-13', event: 'CPI Inflation',       type: 'cpi',     impact: 'high'   },
  { date: '2025-06-11', event: 'FOMC Meeting',        type: 'fed',     impact: 'high'   },
  { date: '2025-06-27', event: 'GDP Final (Q1)',       type: 'gdp',     impact: 'medium' },
]

function getTypeColor(type: string) {
  const map: Record<string, string> = {
    fed:    'text-amber-400 bg-amber-400/10',
    cpi:    'text-red-400 bg-red-400/10',
    labor:  'text-blue-400 bg-blue-400/10',
    gdp:    'text-purple-400 bg-purple-400/10',
    retail: 'text-green-400 bg-green-400/10',
  }
  return map[type] ?? 'text-slate-400 bg-slate-400/10'
}

function EarningsRow({ symbol }: { symbol: string }) {
  const { data = [], isLoading } = useQuery({
    queryKey:  ['earnings', symbol],
    queryFn:   () => fetchEarnings(symbol),
    staleTime: 60 * 60_000,
  })

  if (isLoading) return <div className="h-8 bg-surface-200 rounded animate-pulse" />

  const upcoming = data.filter(e => e.epsActual === null).slice(0, 1)
  const last4    = data.filter(e => e.epsActual !== null).slice(0, 4)

  if (!upcoming.length && !last4.length) return null

  return (
    <div className="card-sm p-3 space-y-2">
      <div className="flex items-center gap-2">
        <span className="font-mono font-bold text-sm text-slate-100">{symbol}</span>
      </div>

      {upcoming.map((e, i) => (
        <div key={i} className="flex items-center justify-between text-xs">
          <span className="text-slate-400">Upcoming: <span className="text-slate-200">{e.earningsDate}</span></span>
          {e.epsEstimate != null && (
            <span className="text-slate-500">Est. EPS: <span className="font-mono text-slate-300">{fmtPrice(e.epsEstimate)}</span></span>
          )}
        </div>
      ))}

      {last4.length > 0 && (
        <div className="grid grid-cols-4 gap-1">
          {last4.map((e, i) => (
            <div key={i} className="text-center p-1.5 rounded bg-surface-200">
              <p className="text-[10px] text-slate-600">{e.earningsDate}</p>
              {e.epsActual != null && (
                <p className={`text-xs font-mono font-bold mt-0.5 ${
                  e.epsEstimate != null && e.epsActual > e.epsEstimate ? 'text-bull' :
                  e.epsEstimate != null && e.epsActual < e.epsEstimate ? 'text-bear' : 'text-slate-300'
                }`}>
                  {fmtPrice(e.epsActual)}
                </p>
              )}
              {e.epsEstimate != null && (
                <p className="text-[10px] text-slate-600">Est: {fmtPrice(e.epsEstimate)}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function Calendar() {
  const { symbols } = useWatchlistStore()

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold text-slate-100">Earnings & Events Calendar</h1>
        <p className="text-xs text-slate-500 mt-0.5">Upcoming earnings for your watchlist + macro events</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Earnings */}
        <Card title="Earnings — Watchlist">
          <div className="space-y-3">
            {symbols.map(s => <EarningsRow key={s} symbol={s} />)}
          </div>
        </Card>

        {/* Macro Calendar */}
        <Card title="Macro Economic Calendar">
          <div className="space-y-2">
            {MACRO_EVENTS.map((e, i) => {
              const isPast = new Date(e.date) < new Date()
              return (
                <div
                  key={i}
                  className={`flex items-center justify-between p-2.5 rounded-lg ${isPast ? 'opacity-40' : 'bg-surface-200'}`}
                >
                  <div className="flex items-center gap-3">
                    <CalendarDays size={13} className="text-slate-500 shrink-0" />
                    <div>
                      <p className="text-sm text-slate-200">{e.event}</p>
                      <p className="text-xs text-slate-500">{new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`badge text-[10px] ${getTypeColor(e.type)}`}>{e.type.toUpperCase()}</span>
                    <span className={`badge text-[10px] ${e.impact === 'high' ? 'bg-bear/15 text-bear' : 'bg-amber-500/15 text-amber-400'}`}>
                      {e.impact}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}
