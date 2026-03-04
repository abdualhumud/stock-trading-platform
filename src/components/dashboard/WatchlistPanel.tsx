import { useNavigate } from 'react-router-dom'
import { useWatchlistStore } from '../../store/watchlistStore'
import { useLiveQuote } from '../../hooks/useQuoteSummary'
import { ChangeChip } from '../shared/ChangeChip'
import { fmtVolume, fmtLarge } from '../../lib/utils/format'
import { Star, Plus } from 'lucide-react'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { searchSymbols } from '../../services/yahooFinance'

function WatchlistRow({ symbol }: { symbol: string }) {
  const { data }    = useLiveQuote(symbol)
  const { removeSymbol } = useWatchlistStore()
  const navigate    = useNavigate()

  const price   = data?.price ?? 0
  const changePct = (data?.changePercent ?? 0) * 100

  return (
    <tr
      className="table-row cursor-pointer"
      onClick={() => navigate(`/stock/${symbol}`)}
    >
      <td className="py-2.5 px-3">
        <div className="flex items-center gap-2">
          <button
            onClick={e => { e.stopPropagation(); removeSymbol(symbol) }}
            className="text-amber-500 hover:text-amber-400 transition-colors"
          >
            <Star size={13} fill="currentColor" />
          </button>
          <span className="font-mono font-bold text-sm text-slate-100">{symbol}</span>
        </div>
      </td>
      <td className="py-2.5 px-3 text-right">
        <span className="font-mono text-sm text-slate-100">
          {price > 0 ? `$${price.toFixed(2)}` : '—'}
        </span>
      </td>
      <td className="py-2.5 px-3 text-right">
        {price > 0 && <ChangeChip value={changePct} percent size="sm" />}
      </td>
    </tr>
  )
}

function AddTickerRow() {
  const [query, setQuery] = useState('')
  const [open, setOpen]   = useState(false)
  const { addSymbol }     = useWatchlistStore()

  const { data: results = [] } = useQuery({
    queryKey: ['search', query],
    queryFn:  () => searchSymbols(query),
    enabled:  query.length >= 1,
    staleTime: 30_000,
  })

  function add(sym: string) {
    addSymbol(sym)
    setQuery('')
    setOpen(false)
  }

  return (
    <div className="relative px-3 py-2">
      <div className="flex items-center gap-2">
        <Plus size={13} className="text-slate-500" />
        <input
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          placeholder="Add ticker…"
          className="flex-1 bg-transparent text-sm text-slate-400 placeholder:text-slate-600 outline-none"
        />
      </div>
      {open && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-surface-100 border border-surface-200 rounded-lg shadow-xl z-20 overflow-hidden">
          {results.slice(0, 5).map(r => (
            <button key={r.symbol} onClick={() => add(r.symbol)}
              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-surface-200 text-left">
              <span className="font-mono text-xs font-bold text-slate-200 w-14">{r.symbol}</span>
              <span className="text-xs text-slate-500 truncate">{r.shortname}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function WatchlistPanel() {
  const { symbols } = useWatchlistStore()

  return (
    <div className="card overflow-hidden">
      <div className="px-4 py-3 border-b border-surface-200">
        <h3 className="section-title">Watchlist</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-xs text-slate-500">
              <th className="text-left px-3 py-1.5 font-medium">Symbol</th>
              <th className="text-right px-3 py-1.5 font-medium">Price</th>
              <th className="text-right px-3 py-1.5 font-medium">Chg%</th>
            </tr>
          </thead>
          <tbody>
            {symbols.map(s => <WatchlistRow key={s} symbol={s} />)}
          </tbody>
        </table>
      </div>
      <AddTickerRow />
    </div>
  )
}
