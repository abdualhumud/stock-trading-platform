import { useQuery } from '@tanstack/react-query'
import { fetchOHLCV } from '../services/yahooFinance'
import type { Timeframe } from '../constants/timeframes'

export function useOHLCV(symbol: string, timeframe: Timeframe) {
  return useQuery({
    queryKey:  ['ohlcv', symbol, timeframe.interval, timeframe.range],
    queryFn:   () => fetchOHLCV(symbol, timeframe.interval, timeframe.range),
    staleTime: 5 * 60 * 1000,   // 5 min
    retry:     2,
    enabled:   Boolean(symbol),
  })
}
