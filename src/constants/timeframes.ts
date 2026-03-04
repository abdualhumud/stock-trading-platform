export interface Timeframe {
  label: string
  interval: string
  range: string
}

export const TIMEFRAMES: Timeframe[] = [
  { label: '1D',  interval: '5m',  range: '1d'  },
  { label: '5D',  interval: '15m', range: '5d'  },
  { label: '1M',  interval: '1d',  range: '1mo' },
  { label: '3M',  interval: '1d',  range: '3mo' },
  { label: '6M',  interval: '1d',  range: '6mo' },
  { label: '1Y',  interval: '1d',  range: '1y'  },
  { label: '5Y',  interval: '1wk', range: '5y'  },
]

export const DEFAULT_TIMEFRAME = TIMEFRAMES[3] // 3M
