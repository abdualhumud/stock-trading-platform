import { useQuery } from '@tanstack/react-query'
import { fetchQuoteSummary, fetchLiveQuote } from '../services/yahooFinance'

export function useQuoteSummary(symbol: string) {
  return useQuery({
    queryKey:  ['quoteSummary', symbol],
    queryFn:   () => fetchQuoteSummary(symbol),
    staleTime: 3 * 60 * 1000,
    retry:     2,
    enabled:   Boolean(symbol),
  })
}

export function useLiveQuote(symbol: string) {
  return useQuery({
    queryKey:         ['liveQuote', symbol],
    queryFn:          () => fetchLiveQuote(symbol),
    refetchInterval:  30_000,   // poll every 30s
    staleTime:        25_000,
    retry:            1,
    enabled:          Boolean(symbol),
  })
}
