import { WatchlistPanel }  from '../components/dashboard/WatchlistPanel'
import { TopMoversPanel }   from '../components/dashboard/TopMoversPanel'
import { MarketHeatmap }    from '../components/dashboard/MarketHeatmap'
import { useWatchlistStore } from '../store/watchlistStore'
import { useQuery } from '@tanstack/react-query'
import { fetchNews } from '../services/yahooFinance'
import { NewsCard } from '../components/intelligence/NewsCard'
import { scoreNews } from '../lib/sentiment/scorer'
import { Card } from '../components/shared/Card'
import { Link } from 'react-router-dom'
import { ArrowRight, Activity } from 'lucide-react'

function MarketNewsSection() {
  const { data: news = [], isLoading } = useQuery({
    queryKey:  ['news', 'market'],
    queryFn:   () => fetchNews('market news today'),
    staleTime: 10 * 60_000,
  })
  const withSentiment = news.map(n => {
    const { score, label } = scoreNews([n])
    return { ...n, sentiment: label, sentimentScore: score }
  })
  return (
    <Card title="Market Headlines"
      action={<Link to="/intelligence" className="text-xs text-accent hover:text-indigo-300 flex items-center gap-1">
        More <ArrowRight size={11} />
      </Link>}
    >
      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-12 bg-surface-200 rounded-lg animate-pulse" />)}
        </div>
      ) : (
        <div className="divide-y divide-surface-200">
          {withSentiment.slice(0, 6).map(n => <NewsCard key={n.uuid} item={n} />)}
        </div>
      )}
    </Card>
  )
}

function WatchlistQuickStats() {
  const { symbols } = useWatchlistStore()
  return (
    <div className="flex items-center gap-2 text-xs text-slate-500">
      <Activity size={12} className="text-accent" />
      <span>Tracking <span className="text-slate-300 font-medium">{symbols.length}</span> symbols</span>
    </div>
  )
}

export function Dashboard() {
  return (
    <div className="space-y-4 animate-fade-in">
      {/* Title row */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Command Center</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <WatchlistQuickStats />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Watchlist */}
        <div className="lg:col-span-1 space-y-4">
          <WatchlistPanel />
          <TopMoversPanel />
        </div>

        {/* Right: Heatmap + News */}
        <div className="lg:col-span-2 space-y-4">
          <MarketHeatmap />
          <MarketNewsSection />
        </div>
      </div>
    </div>
  )
}
