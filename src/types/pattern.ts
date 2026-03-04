export type PatternName =
  | 'Doji'
  | 'Hammer'
  | 'Inverted Hammer'
  | 'Hanging Man'
  | 'Shooting Star'
  | 'Bullish Engulfing'
  | 'Bearish Engulfing'
  | 'Morning Star'
  | 'Evening Star'
  | 'Bullish Harami'
  | 'Bearish Harami'
  | 'Three White Soldiers'
  | 'Three Black Crows'
  | 'Piercing Line'
  | 'Dark Cloud Cover'

export type PatternBias = 'bullish' | 'bearish' | 'neutral'

export interface PatternResult {
  name: PatternName
  bias: PatternBias
  index: number      // index in OHLCV array
  time: number       // Unix timestamp
  confidence: number // 0–1
}
