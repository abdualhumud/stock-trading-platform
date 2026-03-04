import { create } from 'zustand'

interface UIState {
  sidebarOpen:       boolean
  tradeModalOpen:    boolean
  tradeModalSymbol:  string
  alertModalOpen:    boolean
  alertModalSymbol:  string
  setSidebarOpen:    (v: boolean) => void
  openTradeModal:    (symbol: string) => void
  closeTradeModal:   () => void
  openAlertModal:    (symbol: string) => void
  closeAlertModal:   () => void
}

export const useUIStore = create<UIState>()((set) => ({
  sidebarOpen:       true,
  tradeModalOpen:    false,
  tradeModalSymbol:  '',
  alertModalOpen:    false,
  alertModalSymbol:  '',
  setSidebarOpen:    (sidebarOpen) => set({ sidebarOpen }),
  openTradeModal:    (symbol)      => set({ tradeModalOpen: true, tradeModalSymbol: symbol }),
  closeTradeModal:   ()            => set({ tradeModalOpen: false }),
  openAlertModal:    (symbol)      => set({ alertModalOpen: true, alertModalSymbol: symbol }),
  closeAlertModal:   ()            => set({ alertModalOpen: false }),
}))
