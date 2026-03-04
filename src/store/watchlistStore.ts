import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface WatchlistState {
  symbols: string[]
  addSymbol: (symbol: string) => void
  removeSymbol: (symbol: string) => void
  hasSymbol: (symbol: string) => boolean
  reorder: (symbols: string[]) => void
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      symbols: ['AAPL', 'NVDA', 'GOOGL', 'ARM'],

      addSymbol: (symbol) => {
        const s = symbol.toUpperCase()
        if (!get().symbols.includes(s))
          set(state => ({ symbols: [...state.symbols, s] }))
      },

      removeSymbol: (symbol) => {
        const s = symbol.toUpperCase()
        set(state => ({ symbols: state.symbols.filter(x => x !== s) }))
      },

      hasSymbol: (symbol) => get().symbols.includes(symbol.toUpperCase()),

      reorder: (symbols) => set({ symbols }),
    }),
    { name: 'watchlist' },
  ),
)
