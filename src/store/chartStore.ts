import { create } from 'zustand'
import { DEFAULT_TIMEFRAME, type Timeframe } from '../constants/timeframes'

interface OverlayFlags {
  sma20:   boolean
  sma50:   boolean
  ema12:   boolean
  bb:      boolean
  rsi:     boolean
  macd:    boolean
  volume:  boolean
}

interface ChartState {
  activeSymbol: string
  timeframe:    Timeframe
  overlays:     OverlayFlags
  setSymbol:    (s: string) => void
  setTimeframe: (t: Timeframe) => void
  toggleOverlay:(key: keyof OverlayFlags) => void
}

export const useChartStore = create<ChartState>()((set) => ({
  activeSymbol: 'AAPL',
  timeframe:    DEFAULT_TIMEFRAME,
  overlays: {
    sma20:  true,
    sma50:  true,
    ema12:  false,
    bb:     false,
    rsi:    true,
    macd:   true,
    volume: true,
  },
  setSymbol:    (activeSymbol) => set({ activeSymbol }),
  setTimeframe: (timeframe)    => set({ timeframe }),
  toggleOverlay: (key) =>
    set(state => ({ overlays: { ...state.overlays, [key]: !state.overlays[key] } })),
}))
