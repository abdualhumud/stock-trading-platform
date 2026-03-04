import type { OHLCV } from '../../types/stock'
import type { IndicatorSet, MAPoint, RSIPoint, MACDPoint, BBPoint } from '../../types/indicator'

// ─── SMA ─────────────────────────────────────────────────────────────────────

export function calcSMA(candles: OHLCV[], period: number): MAPoint[] {
  const result: MAPoint[] = []
  for (let i = period - 1; i < candles.length; i++) {
    let sum = 0
    for (let j = i - period + 1; j <= i; j++) sum += candles[j].close
    result.push({ time: candles[i].time, value: sum / period })
  }
  return result
}

// ─── EMA ─────────────────────────────────────────────────────────────────────

export function calcEMA(candles: OHLCV[], period: number): MAPoint[] {
  if (candles.length < period) return []
  const k = 2 / (period + 1)
  const result: MAPoint[] = []
  let ema = candles.slice(0, period).reduce((s, c) => s + c.close, 0) / period
  result.push({ time: candles[period - 1].time, value: ema })
  for (let i = period; i < candles.length; i++) {
    ema = candles[i].close * k + ema * (1 - k)
    result.push({ time: candles[i].time, value: ema })
  }
  return result
}

// Raw EMA values array (same length as input from start index)
function emaRaw(values: number[], period: number): number[] {
  if (values.length < period) return []
  const k = 2 / (period + 1)
  const out: number[] = new Array(period - 1).fill(NaN)
  let ema = values.slice(0, period).reduce((a, b) => a + b, 0) / period
  out.push(ema)
  for (let i = period; i < values.length; i++) {
    ema = values[i] * k + ema * (1 - k)
    out.push(ema)
  }
  return out
}

// ─── RSI ─────────────────────────────────────────────────────────────────────

export function calcRSI(candles: OHLCV[], period = 14): RSIPoint[] {
  if (candles.length < period + 1) return []
  const result: RSIPoint[] = []
  const closes = candles.map(c => c.close)

  let avgGain = 0, avgLoss = 0
  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1]
    if (diff > 0) avgGain += diff
    else avgLoss += Math.abs(diff)
  }
  avgGain /= period
  avgLoss /= period

  const rs0 = avgLoss === 0 ? 100 : avgGain / avgLoss
  result.push({ time: candles[period].time, value: 100 - 100 / (1 + rs0) })

  for (let i = period + 1; i < candles.length; i++) {
    const diff = closes[i] - closes[i - 1]
    const gain = diff > 0 ? diff : 0
    const loss = diff < 0 ? Math.abs(diff) : 0
    avgGain = (avgGain * (period - 1) + gain) / period
    avgLoss = (avgLoss * (period - 1) + loss) / period
    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss
    result.push({ time: candles[i].time, value: 100 - 100 / (1 + rs) })
  }
  return result
}

// ─── MACD ─────────────────────────────────────────────────────────────────────

export function calcMACD(
  candles: OHLCV[],
  fast = 12, slow = 26, signal = 9,
): MACDPoint[] {
  const closes = candles.map(c => c.close)
  const ema12  = emaRaw(closes, fast)
  const ema26  = emaRaw(closes, slow)

  const macdLine: number[] = ema12.map((v, i) => (isNaN(v) || isNaN(ema26[i])) ? NaN : v - ema26[i])
  const validMacd = macdLine.filter(v => !isNaN(v))
  const signalRaw  = emaRaw(validMacd, signal)

  const result: MACDPoint[] = []
  let sigIdx = 0
  let signalStarted = false
  let validCount = 0

  for (let i = 0; i < candles.length; i++) {
    if (isNaN(macdLine[i])) continue
    const macdVal = macdLine[i]
    let sigVal = NaN
    if (validCount >= signal - 1) {
      sigVal = signalRaw[sigIdx]
      sigIdx++
    }
    validCount++
    if (!isNaN(sigVal)) {
      signalStarted = true
      result.push({
        time:      candles[i].time,
        macd:      macdVal,
        signal:    sigVal,
        histogram: macdVal - sigVal,
      })
    } else if (signalStarted) {
      result.push({ time: candles[i].time, macd: macdVal, signal: 0, histogram: macdVal })
    }
  }
  return result
}

// ─── Bollinger Bands ─────────────────────────────────────────────────────────

export function calcBB(candles: OHLCV[], period = 20, stdDevMult = 2): BBPoint[] {
  const result: BBPoint[] = []
  for (let i = period - 1; i < candles.length; i++) {
    const slice = candles.slice(i - period + 1, i + 1).map(c => c.close)
    const mean  = slice.reduce((a, b) => a + b, 0) / period
    const variance = slice.reduce((s, v) => s + (v - mean) ** 2, 0) / period
    const sd = Math.sqrt(variance)
    result.push({
      time:   candles[i].time,
      upper:  mean + stdDevMult * sd,
      middle: mean,
      lower:  mean - stdDevMult * sd,
    })
  }
  return result
}

// ─── Combined ────────────────────────────────────────────────────────────────

export function calcAllIndicators(candles: OHLCV[]): IndicatorSet {
  return {
    sma20: calcSMA(candles, 20),
    sma50: calcSMA(candles, 50),
    ema12: calcEMA(candles, 12),
    ema26: calcEMA(candles, 26),
    rsi:   calcRSI(candles, 14),
    macd:  calcMACD(candles),
    bb:    calcBB(candles, 20, 2),
  }
}
