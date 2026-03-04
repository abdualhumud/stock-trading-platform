import { useState } from 'react'
import { Modal } from '../shared/Modal'
import { useUIStore } from '../../store/uiStore'
import { usePortfolioStore } from '../../store/portfolioStore'
import { useLiveQuote } from '../../hooks/useQuoteSummary'
import { fmtPrice, fmtLarge } from '../../lib/utils/format'
import { TrendingUp, TrendingDown } from 'lucide-react'

export function TradeModal() {
  const { tradeModalOpen, tradeModalSymbol, closeTradeModal } = useUIStore()
  const { cash, executeTrade } = usePortfolioStore()
  const { data: live } = useLiveQuote(tradeModalSymbol)

  const [side, setSide]     = useState<'buy' | 'sell'>('buy')
  const [qty, setQty]       = useState('10')
  const [notes, setNotes]   = useState('')

  const price  = live?.price ?? 0
  const shares = Number(qty) || 0
  const total  = price * shares
  const canBuy = side === 'buy'  && total <= cash && shares > 0
  const canSell = side === 'sell' && shares > 0

  function submit() {
    if (!price || !shares) return
    executeTrade({
      symbol:      tradeModalSymbol,
      companyName: tradeModalSymbol,
      side,
      quantity:    shares,
      price,
      total,
      notes,
    })
    closeTradeModal()
    setQty('10')
    setNotes('')
  }

  return (
    <Modal open={tradeModalOpen} onClose={closeTradeModal} title={`Paper Trade — ${tradeModalSymbol}`}>
      <div className="space-y-4">
        {/* Buy/Sell toggle */}
        <div className="flex rounded-lg overflow-hidden border border-surface-100">
          <button
            className={`flex-1 py-2 text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
              side === 'buy' ? 'bg-bull/20 text-bull' : 'text-slate-500 hover:text-slate-300'
            }`}
            onClick={() => setSide('buy')}
          >
            <TrendingUp size={14} /> Buy
          </button>
          <button
            className={`flex-1 py-2 text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
              side === 'sell' ? 'bg-bear/20 text-bear' : 'text-slate-500 hover:text-slate-300'
            }`}
            onClick={() => setSide('sell')}
          >
            <TrendingDown size={14} /> Sell
          </button>
        </div>

        {/* Price info */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-surface-200 rounded-lg p-3">
            <p className="stat-label mb-1">Market Price</p>
            <p className="stat-value text-base">{fmtPrice(price)}</p>
          </div>
          <div className="bg-surface-200 rounded-lg p-3">
            <p className="stat-label mb-1">Available Cash</p>
            <p className="stat-value text-base text-bull">{fmtLarge(cash)}</p>
          </div>
        </div>

        {/* Quantity */}
        <div>
          <label className="stat-label block mb-1.5">Shares</label>
          <input
            type="number" min="1" step="1"
            value={qty}
            onChange={e => setQty(e.target.value)}
            className="input"
            placeholder="Number of shares"
          />
        </div>

        {/* Total */}
        <div className="flex items-center justify-between p-3 bg-surface-200 rounded-lg">
          <span className="text-sm text-slate-400">Order Total</span>
          <span className={`font-mono font-bold text-sm ${side === 'buy' ? 'text-bear' : 'text-bull'}`}>
            {side === 'buy' ? '-' : '+'}{fmtPrice(total)}
          </span>
        </div>

        {/* Notes */}
        <div>
          <label className="stat-label block mb-1.5">Notes (optional)</label>
          <input value={notes} onChange={e => setNotes(e.target.value)} className="input" placeholder="Trade rationale…" />
        </div>

        {/* Submit */}
        <button
          onClick={submit}
          disabled={side === 'buy' ? !canBuy : !canSell}
          className={`w-full py-2.5 rounded-lg font-semibold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
            side === 'buy' ? 'btn-bull' : 'btn-bear'
          }`}
        >
          {side === 'buy' ? `Buy ${shares || 0} shares of ${tradeModalSymbol}` : `Sell ${shares || 0} shares`}
        </button>

        {side === 'buy' && total > cash && (
          <p className="text-xs text-bear text-center">Insufficient cash. Need {fmtPrice(total - cash)} more.</p>
        )}
      </div>
    </Modal>
  )
}
