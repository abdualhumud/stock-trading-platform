import { useMemo } from 'react'
import type { OHLCV } from '../types/stock'
import { calcAllIndicators } from '../lib/indicators'

export function useIndicators(candles: OHLCV[] | undefined) {
  return useMemo(() => {
    if (!candles || candles.length < 30) return null
    return calcAllIndicators(candles)
  }, [candles])
}
