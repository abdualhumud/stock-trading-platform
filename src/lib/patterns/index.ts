import type { OHLCV } from '../../types/stock'
import type { PatternResult, PatternBias } from '../../types/pattern'

function body(c: OHLCV)       { return Math.abs(c.close - c.open) }
function range(c: OHLCV)      { return c.high - c.low }
function isBull(c: OHLCV)     { return c.close >= c.open }
function isBear(c: OHLCV)     { return c.close < c.open }
function upperShadow(c: OHLCV){ return c.high - Math.max(c.open, c.close) }
function lowerShadow(c: OHLCV){ return Math.min(c.open, c.close) - c.low }

// Simple downtrend: last 3 closes descending
function isDowntrend(candles: OHLCV[], i: number) {
  if (i < 3) return false
  return candles[i-1].close < candles[i-2].close && candles[i-2].close < candles[i-3].close
}
function isUptrend(candles: OHLCV[], i: number) {
  if (i < 3) return false
  return candles[i-1].close > candles[i-2].close && candles[i-2].close > candles[i-3].close
}

function make(
  name: PatternResult['name'],
  bias: PatternBias,
  i: number,
  time: number,
  confidence: number,
): PatternResult {
  return { name, bias, index: i, time, confidence }
}

function detectDoji(c: OHLCV[], i: number): PatternResult | null {
  const r = range(c[i])
  if (r === 0) return null
  if (body(c[i]) / r < 0.1) return make('Doji', 'neutral', i, c[i].time, 0.7)
  return null
}

function detectHammer(c: OHLCV[], i: number): PatternResult | null {
  const r = range(c[i])
  if (r === 0) return null
  const lo = lowerShadow(c[i])
  const up = upperShadow(c[i])
  const bd = body(c[i])
  if (lo >= 2 * bd && up <= 0.1 * r) {
    if (isDowntrend(c, i))
      return make('Hammer', 'bullish', i, c[i].time, 0.8)
    if (isUptrend(c, i))
      return make('Hanging Man', 'bearish', i, c[i].time, 0.7)
  }
  if (up >= 2 * bd && lo <= 0.1 * r) {
    if (isUptrend(c, i))
      return make('Shooting Star', 'bearish', i, c[i].time, 0.8)
    return make('Inverted Hammer', 'bullish', i, c[i].time, 0.65)
  }
  return null
}

function detectEngulfing(c: OHLCV[], i: number): PatternResult | null {
  if (i < 1) return null
  const prev = c[i - 1]
  const curr = c[i]
  if (isBear(prev) && isBull(curr) && curr.open < prev.close && curr.close > prev.open)
    return make('Bullish Engulfing', 'bullish', i, curr.time, 0.85)
  if (isBull(prev) && isBear(curr) && curr.open > prev.close && curr.close < prev.open)
    return make('Bearish Engulfing', 'bearish', i, curr.time, 0.85)
  return null
}

function detectMorningStar(c: OHLCV[], i: number): PatternResult | null {
  if (i < 2) return null
  const [a, b, curr] = [c[i-2], c[i-1], c[i]]
  const smallBody = body(b) < body(a) * 0.3
  if (isBear(a) && smallBody && isBull(curr)) {
    const midA = (a.open + a.close) / 2
    if (curr.close > midA)
      return make('Morning Star', 'bullish', i, curr.time, 0.9)
  }
  if (isBull(a) && smallBody && isBear(curr)) {
    const midA = (a.open + a.close) / 2
    if (curr.close < midA)
      return make('Evening Star', 'bearish', i, curr.time, 0.9)
  }
  return null
}

function detectHarami(c: OHLCV[], i: number): PatternResult | null {
  if (i < 1) return null
  const prev = c[i - 1]
  const curr = c[i]
  const prevHigh = Math.max(prev.open, prev.close)
  const prevLow  = Math.min(prev.open, prev.close)
  const currHigh = Math.max(curr.open, curr.close)
  const currLow  = Math.min(curr.open, curr.close)
  if (currHigh < prevHigh && currLow > prevLow) {
    if (isBear(prev) && isBull(curr)) return make('Bullish Harami', 'bullish', i, curr.time, 0.7)
    if (isBull(prev) && isBear(curr)) return make('Bearish Harami', 'bearish', i, curr.time, 0.7)
  }
  return null
}

function detectThreeSoldiers(c: OHLCV[], i: number): PatternResult | null {
  if (i < 2) return null
  const [a, b, curr] = [c[i-2], c[i-1], c[i]]
  const allBull = isBull(a) && isBull(b) && isBull(curr)
  const rising  = b.close > a.close && curr.close > b.close
  const strongBodies = body(a)/range(a) > 0.6 && body(b)/range(b) > 0.6 && body(curr)/range(curr) > 0.6
  if (allBull && rising && strongBodies)
    return make('Three White Soldiers', 'bullish', i, curr.time, 0.88)

  const allBear  = isBear(a) && isBear(b) && isBear(curr)
  const falling  = b.close < a.close && curr.close < b.close
  if (allBear && falling && strongBodies)
    return make('Three Black Crows', 'bearish', i, curr.time, 0.88)

  return null
}

function detectPiercing(c: OHLCV[], i: number): PatternResult | null {
  if (i < 1) return null
  const prev = c[i-1]
  const curr = c[i]
  const midPrev = (prev.open + prev.close) / 2
  if (isBear(prev) && isBull(curr) && curr.open < prev.low && curr.close > midPrev && curr.close < prev.open)
    return make('Piercing Line', 'bullish', i, curr.time, 0.75)
  if (isBull(prev) && isBear(curr) && curr.open > prev.high && curr.close < midPrev && curr.close > prev.open)
    return make('Dark Cloud Cover', 'bearish', i, curr.time, 0.75)
  return null
}

export function detectPatterns(candles: OHLCV[]): PatternResult[] {
  const results: PatternResult[] = []
  const detectors = [detectDoji, detectHammer, detectEngulfing, detectMorningStar, detectHarami, detectThreeSoldiers, detectPiercing]

  for (let i = 2; i < candles.length; i++) {
    for (const det of detectors) {
      const r = det(candles, i)
      if (r) { results.push(r); break } // only one pattern per candle
    }
  }
  return results
}
