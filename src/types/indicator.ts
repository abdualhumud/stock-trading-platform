export interface MAPoint {
  time: number
  value: number
}

export interface RSIPoint {
  time: number
  value: number
}

export interface MACDPoint {
  time: number
  macd: number
  signal: number
  histogram: number
}

export interface BBPoint {
  time: number
  upper: number
  middle: number
  lower: number
}

export interface IndicatorSet {
  sma20:   MAPoint[]
  sma50:   MAPoint[]
  ema12:   MAPoint[]
  ema26:   MAPoint[]
  rsi:     RSIPoint[]
  macd:    MACDPoint[]
  bb:      BBPoint[]
}
