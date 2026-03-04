import { Star, Plus, Bell, TrendingUp } from 'lucide-react'
import type { Quote } from '../../types/stock'
import { ChangeChip } from '../shared/ChangeChip'
import { useWatchlistStore } from '../../store/watchlistStore'
import { useUIStore } from '../../store/uiStore'
import { fmtPrice, fmtLarge } from '../../lib/utils/format'

interface Props { quote: Quote; livePrice?: number; livePct?: number }

export function StockHeader({ quote, livePrice, livePct }: Props) {
  const { hasSymbol, addSymbol, removeSymbol } = useWatchlistStore()
  const { openTradeModal, openAlertModal }      = useUIStore()
  const inWatchlist = hasSymbol(quote.symbol)

  const price   = livePrice ?? quote.price
  const pct     = (livePct  ?? quote.changePercent) * 100
  const change  = price - quote.previousClose

  const marketStateLabel = {
    REGULAR: 'Live',
    PRE:     'Pre-Market',
    POST:    'After Hours',
    CLOSED:  'Closed',
  }[quote.marketState] ?? ''

  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold font-mono text-slate-100">{quote.symbol}</h1>
            <p className="text-sm text-slate-400 mt-0.5">{quote.longName || quote.shortName}</p>
          </div>
          <span className="badge badge-neutral text-xs">{quote.exchange}</span>
          <span className={`badge text-xs ${
            quote.marketState === 'REGULAR' ? 'badge-bull' :
            quote.marketState === 'CLOSED'  ? 'badge-neutral' : 'badge-accent'
          }`}>{marketStateLabel}</span>
        </div>

        <div className="flex items-end gap-3 mt-3">
          <span className="text-3xl font-bold font-mono text-slate-100">{fmtPrice(price)}</span>
          <div className="pb-0.5">
            <ChangeChip value={change} size="md" />
            <ChangeChip value={pct} percent size="md" />
          </div>
        </div>

        <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
          <span>Prev. Close: <span className="text-slate-400 font-mono">{fmtPrice(quote.previousClose)}</span></span>
          <span>Open: <span className="text-slate-400 font-mono">{fmtPrice(quote.open)}</span></span>
          <span>H: <span className="text-bull font-mono">{fmtPrice(quote.dayHigh)}</span></span>
          <span>L: <span className="text-bear font-mono">{fmtPrice(quote.dayLow)}</span></span>
          <span>Mkt Cap: <span className="text-slate-400 font-mono">{fmtLarge(quote.marketCap)}</span></span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => inWatchlist ? removeSymbol(quote.symbol) : addSymbol(quote.symbol)}
          className={`btn gap-2 ${inWatchlist ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30' : 'btn-ghost'}`}
          title={inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
        >
          <Star size={14} fill={inWatchlist ? 'currentColor' : 'none'} />
          {inWatchlist ? 'Watching' : 'Watch'}
        </button>
        <button onClick={() => openAlertModal(quote.symbol)} className="btn-ghost gap-1.5">
          <Bell size={14} /> Alert
        </button>
        <button onClick={() => openTradeModal(quote.symbol)} className="btn-bull gap-1.5">
          <TrendingUp size={14} /> Trade
        </button>
      </div>
    </div>
  )
}
