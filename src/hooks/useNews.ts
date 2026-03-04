import { useQuery } from '@tanstack/react-query'
import { fetchNews } from '../services/yahooFinance'
import { scoreNews } from '../lib/sentiment/scorer'
import type { NewsItem } from '../types/news'

export function useNews(symbol: string) {
  return useQuery({
    queryKey: ['news', symbol],
    queryFn: async () => {
      const news = await fetchNews(symbol)
      // Attach sentiment scores
      return news.map((n): NewsItem => {
        const { score, label } = scoreNews([n])
        return { ...n, sentiment: label, sentimentScore: score }
      })
    },
    staleTime: 10 * 60 * 1000,
    retry: 2,
    enabled: Boolean(symbol),
  })
}
