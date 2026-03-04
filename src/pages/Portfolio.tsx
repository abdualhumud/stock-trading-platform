import { usePortfolioStore } from '../store/portfolioStore'
import { useLiveQuote } from '../hooks/useQuoteSummary'
import { useWatchlistStore } from '../store/watchlistStore'
import { ChangeChip } from '../components/shared/ChangeChip'
import { Card } from '../components/shared/Card'
import { TradeModal } from '../components/portfolio/TradeModal'
import { useUIStore } from '../store/uiStore'
import { fmtPrice, fmtLarge, fmtDate } from '../lib/utils/format'
import { useQueries } from '@tanstack/react-query'
import { fetchLiveQuote } from '../services/yahooFinance'
import { PlusCircle, RefreshCw, Trash2 } from 'lucide-react'
import {
  ResponsiveContainer, Tooltip,
  PieChart, Pie, Cell, Legend,
} from 'recharts'

// Fetch prices for all positions
function usePricesMap(symbols: string[]) {
  const queries = useQueries({
    queries: symbols.map(sym => ({
      queryKey:  ['liveQuote', sym],
      queryFn:   () => fetchLiveQuote(sym),
      staleTime: 30_000,
    })),
  })
  return Object.fromEntries(
    symbols.map((sym, i) => [sym, queries[i].data?.price ?? 0])
  )
}

export function Portfolio() {
  const { trades, cash, getPositions, reset, snapshots } = usePortfolioStore()
  const { symbols } = useWatchlistStore()
  const { openTradeModal, tradeModalOpen } = useUIStore()

  // Collect all symbols from trades
  const allSymbols = [...new Set(trades.map(t => t.symbol))]
  const prices = usePricesMap(allSymbols)
  const positions = getPositions(prices)

  const investedValue = positions.reduce((s, p) => s + p.marketValue, 0)
  const totalValue    = investedValue + cash
  const totalCost     = positions.reduce((s, p) => s + p.avgCost * p.quantity, 0)
  const totalPnl      = investedValue - totalCost
  const totalPnlPct   = totalCost > 0 ? totalPnl / totalCost * 100 : 0

  const closedTrades = trades.filter((t, i, arr) => {
    if (t.side !== 'sell') return false
    return true
  })

  const allocationData = positions.map(p => ({
    name:  p.symbol,
    value: p.marketValue,
  }))

  const COLORS = ['#6366f1','#22c55e','#f59e0b','#ef4444','#3b82f6','#8b5cf6','#10b981']

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Paper Portfolio</h1>
          <p className="text-xs text-slate-500 mt-0.5">$100,000 virtual starting balance</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => openTradeModal(symbols[0] ?? 'AAPL')}
            className="btn-primary gap-1.5 text-xs"
          >
            <PlusCircle size={13} /> New Trade
          </button>
          <button
            onClick={() => { if (confirm('Reset portfolio to $100,000?')) reset() }}
            className="btn-ghost gap-1.5 text-xs text-bear"
          >
            <RefreshCw size={13} /> Reset
          </button>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Value',     value: fmtLarge(totalValue),  color: 'text-slate-100' },
          { label: 'Cash',            value: fmtLarge(cash),        color: 'text-bull'      },
          { label: 'Invested',        value: fmtLarge(investedValue), color: 'text-slate-300' },
          { label: 'Unrealized P&L',  value: `${totalPnl >= 0 ? '+' : ''}${fmtLarge(totalPnl)}`,
            color: totalPnl >= 0 ? 'text-bull' : 'text-bear' },
        ].map(s => (
          <div key={s.label} className="card p-4">
            <p className="stat-label mb-1">{s.label}</p>
            <p className={`text-lg font-bold font-mono ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Positions table + Allocation chart */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <Card title="Open Positions" padding={false}>
            {positions.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-slate-500 text-sm">No open positions.</p>
                <button onClick={() => openTradeModal('AAPL')} className="btn-primary mt-3 text-xs">
                  Make your first trade
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-slate-500 border-b border-surface-200">
                      <th className="text-left px-4 py-2 font-medium">Symbol</th>
                      <th className="text-right px-4 py-2 font-medium">Qty</th>
                      <th className="text-right px-4 py-2 font-medium">Avg Cost</th>
                      <th className="text-right px-4 py-2 font-medium">Price</th>
                      <th className="text-right px-4 py-2 font-medium">Market Val</th>
                      <th className="text-right px-4 py-2 font-medium">P&L</th>
                      <th className="text-right px-4 py-2 font-medium">P&L%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {positions.map(p => (
                      <tr key={p.symbol} className="table-row">
                        <td className="px-4 py-2.5">
                          <span className="font-mono font-bold text-slate-100">{p.symbol}</span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-slate-300">{p.quantity}</td>
                        <td className="px-4 py-2.5 text-right font-mono text-slate-400">{fmtPrice(p.avgCost)}</td>
                        <td className="px-4 py-2.5 text-right font-mono text-slate-200">{fmtPrice(p.currentPrice)}</td>
                        <td className="px-4 py-2.5 text-right font-mono text-slate-300">{fmtLarge(p.marketValue)}</td>
                        <td className="px-4 py-2.5 text-right">
                          <span className={`font-mono text-xs font-bold ${p.unrealizedPnl >= 0 ? 'text-bull' : 'text-bear'}`}>
                            {p.unrealizedPnl >= 0 ? '+' : ''}{fmtLarge(p.unrealizedPnl)}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <ChangeChip value={p.unrealizedPnlPct * 100} percent size="sm" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* Allocation donut */}
        <Card title="Allocation">
          {positions.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-slate-600 text-sm">No positions</div>
          ) : (
            <div style={{ height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[...allocationData, { name: 'Cash', value: cash }]}
                    cx="50%" cy="50%"
                    innerRadius={45} outerRadius={75}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {[...allocationData, { name: 'Cash', value: cash }].map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => fmtLarge(v as number)} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs text-slate-400">{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Trade history */}
      {trades.length > 0 && (
        <Card title="Trade History" padding={false}>
          <div className="overflow-x-auto max-h-64 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-surface-100">
                <tr className="text-xs text-slate-500 border-b border-surface-200">
                  <th className="text-left px-4 py-2 font-medium">Date</th>
                  <th className="text-left px-4 py-2 font-medium">Symbol</th>
                  <th className="text-left px-4 py-2 font-medium">Side</th>
                  <th className="text-right px-4 py-2 font-medium">Qty</th>
                  <th className="text-right px-4 py-2 font-medium">Price</th>
                  <th className="text-right px-4 py-2 font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {[...trades].reverse().map(t => (
                  <tr key={t.id} className="table-row">
                    <td className="px-4 py-2.5 text-slate-500 text-xs">{fmtDate(t.timestamp / 1000)}</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-slate-100">{t.symbol}</td>
                    <td className="px-4 py-2.5">
                      <span className={`badge text-xs ${t.side === 'buy' ? 'badge-bull' : 'badge-bear'}`}>
                        {t.side.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-300">{t.quantity}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-400">{fmtPrice(t.price)}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-200">{fmtLarge(t.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tradeModalOpen && <TradeModal />}
    </div>
  )
}
