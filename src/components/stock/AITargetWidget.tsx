import type { OHLCV } from '../../types/stock'
import type { IndicatorSet } from '../../types/indicator'
import { fmtPrice } from '../../lib/utils/format'
import { Target, TrendingUp, TrendingDown } from 'lucide-react'

interface Props {
  candles:    OHLCV[]
  indicators: IndicatorSet | null
  currentPrice: number
}

export function AITargetWidget({ candles, indicators, currentPrice }: Props) {
  if (!indicators || candles.length < 30) return null

  // Simple projection: extrapolate using EMA trend + recent momentum
  const sma20 = indicators.sma20.slice(-1)[0]?.value ?? currentPrice
  const sma50 = indicators.sma50.slice(-1)[0]?.value ?? currentPrice

  // 30-day trend slope from SMA20
  const sma20vals = indicators.sma20.slice(-30).map(p => p.value)
  const slope = sma20vals.length > 1
    ? (sma20vals[sma20vals.length - 1] - sma20vals[0]) / sma20vals.length
    : 0

  // 30-day projection
  const target30d = currentPrice + slope * 30
  // Confidence range (±1 BB width)
  const bbLast = indicators.bb[indicators.bb.length - 1]
  const range  = bbLast ? (bbLast.upper - bbLast.lower) / 2 : currentPrice * 0.05

  const upside   = target30d + range
  const downside = target30d - range
  const pctChange = currentPrice > 0 ? (target30d - currentPrice) / currentPrice * 100 : 0
  const bullish   = pctChange > 0
  const trend     = sma20 > sma50 ? 'Bullish' : sma20 < sma50 ? 'Bearish' : 'Neutral'

  return (
    <div className="card-sm p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Target size={15} className="text-accent" />
        <h3 className="section-title">AI Price Target <span className="normal-case text-slate-600 font-normal">(30-day projection)</span></h3>
      </div>

      <div className="flex items-center gap-4">
        <div>
          <p className="text-xs text-slate-500 mb-1">Target</p>
          <span className={`text-xl font-bold font-mono ${bullish ? 'text-bull' : 'text-bear'}`}>
            {fmtPrice(target30d)}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {bullish ? <TrendingUp size={18} className="text-bull" /> : <TrendingDown size={18} className="text-bear" />}
          <span className={`font-mono text-sm font-bold ${bullish ? 'text-bull' : 'text-bear'}`}>
            {bullish ? '+' : ''}{pctChange.toFixed(2)}%
          </span>
        </div>
        <div>
          <span className={`badge text-xs ${trend === 'Bullish' ? 'badge-bull' : trend === 'Bearish' ? 'badge-bear' : 'badge-neutral'}`}>
            {trend} Trend
          </span>
        </div>
      </div>

      {/* Price range bar */}
      <div>
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>Bear: {fmtPrice(downside)}</span>
          <span>Current: {fmtPrice(currentPrice)}</span>
          <span>Bull: {fmtPrice(upside)}</span>
        </div>
        <div className="relative h-2 bg-surface-200 rounded-full overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-bear/40 via-accent/20 to-bull/40 rounded-full" />
          {/* Current position marker */}
          <div
            className="absolute top-0 w-2 h-2 bg-white rounded-full shadow-lg transform -translate-x-1/2"
            style={{ left: `${Math.max(5, Math.min(95, ((currentPrice - downside) / (upside - downside)) * 100))}%` }}
          />
        </div>
        <p className="text-[10px] text-slate-600 mt-1 text-center">
          Based on EMA trend extrapolation + Bollinger Band volatility. Not financial advice.
        </p>
      </div>
    </div>
  )
}
