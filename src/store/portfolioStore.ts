import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Trade, Position, PortfolioSnapshot } from '../types/portfolio'

const INITIAL_CASH = 100_000

interface PortfolioState {
  cash: number
  trades: Trade[]
  snapshots: PortfolioSnapshot[]
  // Derived positions (recalculated from trades)
  getPositions: (prices: Record<string, number>) => Position[]
  executeTrade: (trade: Omit<Trade, 'id' | 'timestamp'>) => void
  reset: () => void
  addSnapshot: (snap: PortfolioSnapshot) => void
}

export const usePortfolioStore = create<PortfolioState>()(
  persist(
    (set, get) => ({
      cash:      INITIAL_CASH,
      trades:    [],
      snapshots: [],

      getPositions(prices) {
        const holdings: Record<string, { qty: number; costBasis: number; name: string }> = {}

        for (const t of get().trades) {
          if (!holdings[t.symbol]) holdings[t.symbol] = { qty: 0, costBasis: 0, name: t.companyName }
          if (t.side === 'buy') {
            holdings[t.symbol].costBasis =
              (holdings[t.symbol].costBasis * holdings[t.symbol].qty + t.price * t.quantity) /
              (holdings[t.symbol].qty + t.quantity)
            holdings[t.symbol].qty += t.quantity
          } else {
            holdings[t.symbol].qty -= t.quantity
          }
        }

        const totalValue = Object.entries(holdings)
          .filter(([, h]) => h.qty > 0)
          .reduce((sum, [sym, h]) => sum + (prices[sym] ?? 0) * h.qty, get().cash)

        return Object.entries(holdings)
          .filter(([, h]) => h.qty > 0)
          .map(([sym, h]): Position => {
            const currentPrice = prices[sym] ?? h.costBasis
            const marketValue  = currentPrice * h.qty
            const unrealizedPnl    = (currentPrice - h.costBasis) * h.qty
            const unrealizedPnlPct = h.costBasis > 0 ? (currentPrice - h.costBasis) / h.costBasis : 0
            return {
              symbol:           sym,
              companyName:      h.name,
              quantity:         h.qty,
              avgCost:          h.costBasis,
              currentPrice,
              marketValue,
              unrealizedPnl,
              unrealizedPnlPct,
              dayPnl:    0,
              dayPnlPct: 0,
              allocation: totalValue > 0 ? marketValue / totalValue : 0,
            }
          })
      },

      executeTrade(tradeInput) {
        const trade: Trade = {
          ...tradeInput,
          id:        crypto.randomUUID(),
          timestamp: Date.now(),
        }
        const cost = trade.price * trade.quantity
        set(state => ({
          cash:   trade.side === 'buy' ? state.cash - cost : state.cash + cost,
          trades: [...state.trades, trade],
        }))
      },

      reset: () => set({ cash: INITIAL_CASH, trades: [], snapshots: [] }),

      addSnapshot: (snap) =>
        set(state => ({ snapshots: [...state.snapshots.slice(-365), snap] })),
    }),
    { name: 'portfolio-v2' },
  ),
)
