import { useState } from 'react'
import { useQuery, useQueries } from '@tanstack/react-query'
import { fetchNews } from '../services/yahooFinance'
import { fetchArgaamNews } from '../services/argaam'
import { NewsCard } from '../components/intelligence/NewsCard'
import { scoreNews } from '../lib/sentiment/scorer'
import { Card } from '../components/shared/Card'
import { Spinner } from '../components/shared/Spinner'
import { Search } from 'lucide-react'

const TOPICS = ['Market News', 'AAPL', 'NVDA', 'GOOGL', 'ARM', 'Fed', 'AI', 'Earnings', 'Saudi Market']

export function MarketIntelligence() {
  const [topic, setTopic] = useState('Market News')
  const [customQuery, setCustomQuery] = useState('')

  const query = customQuery.trim() || topic

  const isSaudi = topic === 'Saudi Market'

  const results = useQueries({
    queries: [
      {
        queryKey:  ['news', query],
        queryFn:   () => fetchNews(isSaudi ? 'Saudi market TASI Aramco' : query),
        staleTime: 10 * 60_000,
        retry:     2,
      },
      {
        queryKey:  ['argaam-news', 'en'],
        queryFn:   () => fetchArgaamNews('en'),
        staleTime: 10 * 60_000,
        retry:     1,
        enabled:   isSaudi,
      },
    ],
  })

  const yahooData = results[0].data ?? []
  const argaamData = results[1].data ?? []
  const isLoading = results[0].isLoading

  const news = isSaudi
    ? [...yahooData, ...argaamData.filter(a => !yahooData.some(y => y.title === a.title))]
        .sort((a, b) => b.providerPublishTime - a.providerPublishTime)
    : yahooData

  const withSentiment = news.map(n => {
    const { score, label } = scoreNews([n])
    return { ...n, sentiment: label, sentimentScore: score }
  })

  const bullCount = withSentiment.filter(n => n.sentiment === 'bullish').length
  const bearCount = withSentiment.filter(n => n.sentiment === 'bearish').length

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Market Intelligence</h1>
          <p className="text-xs text-slate-500 mt-0.5">Real-time news & sentiment analysis</p>
        </div>

        {news.length > 0 && (
          <div className="flex items-center gap-3 text-sm">
            <span className="badge-bull">{bullCount} bullish</span>
            <span className="badge-bear">{bearCount} bearish</span>
          </div>
        )}
      </div>

      {/* Topic selector */}
      <Card>
        <div className="flex flex-wrap gap-2 mb-3">
          {TOPICS.map(t => (
            <button
              key={t}
              onClick={() => { setTopic(t); setCustomQuery('') }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                topic === t && !customQuery ? 'bg-accent text-white' : 'bg-surface-200 text-slate-400 hover:text-white hover:bg-surface-100'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={customQuery}
            onChange={e => setCustomQuery(e.target.value)}
            className="input pl-8"
            placeholder="Search any topic, ticker, or keyword..."
          />
        </div>
      </Card>

      {/* News feed */}
      <Card title={`${query} — ${news.length} articles`}>
        {isLoading ? (
          <div className="flex justify-center py-10"><Spinner size={28} /></div>
        ) : withSentiment.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-8">No news found for "{query}"</p>
        ) : (
          <div className="divide-y divide-surface-200">
            {withSentiment.map(n => <NewsCard key={n.uuid} item={n} />)}
          </div>
        )}
      </Card>
    </div>
  )
}