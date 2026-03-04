import { useMemo } from 'react'
import type { OHLCV } from '../types/stock'
import { detectPatterns } from '../lib/patterns'

export function usePatterns(candles: OHLCV[] | undefined) {
  return useMemo(() => {
    if (!candles || candles.length < 5) return []
    return detectPatterns(candles)
  }, [candles])
}
