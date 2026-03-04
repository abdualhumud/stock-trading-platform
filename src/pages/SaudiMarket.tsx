import { Link } from 'react-router-dom'
import { useQuery, useQueries } from '@tanstack/react-query'
import { Activity, Globe } from 'lucide-react'
import { useLiveQuote } from '../hooks/useQuoteSummary'
import { fetchNews } from '../services/yahooFinance'
import { fetchArgaamNews } from '../services/argaam'
import { SAUDI_STOCKS, TASI_INDEX, type SaudiStock } from '../constants/saudiStocks'
import { Card } from '../components/shared/Card'
import { ChangeChip } from '../components/shared/ChangeChip'
import { Spinner } from '../components/shared/Spinner'
import { NewsCard } from '../components/intelligence/NewsCard'
import { scoreNews } from '../lib/sentiment/scorer'
import type { NewsItem } from '../types/news'

function TasiCard() {
  const { data, isLoading } = useLiveQuote(TASI_INDEX)
  const price    = data?.price ?? 0
  const change   = data?.change ?? 0
  const pct      = (data?.changePercent ?? 0) * 100
  const isUp     = pct >= 0
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Globe size={16} className="text-accent" />
            <span className="text-sm font-semibold text-slate-300">Tadawul All Share Index</span>
            <span className="text-xs text-slate-500 font-arabic">مؤشر تداول</span>
          </div>
          {isLoading ? (
            <Spinner size={20} />
          ) : (
            <div className="flex items-baseline gap-3">
              <span className={`text-3xl font-mono font-bold ${isUp ? 'text-bull' : 'text-bear'}`}>
                {price > 0 ? price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'}
              </span>
              <ChangeChip value={pct} percent size="md" />
              <span className="text-sm font-mono text-slate-400">
                {change >= 0 ? '+' : ''}{change.toFixed(2)} pts
              </span>
            </div>
          )}
          <p className="text-xs text-slate-500 mt-1">Tadawul · SAR · {data?.marketState ?? 'CLOSED'}</p>
        </div>
        <div className="text-right space-y-1">
          <div className="text-xs text-slate-500">Saudi Market Hub</div>
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <span className="text-slate-500">Powered by</span>
            <span className="text-accent font-semibold">Yahoo Finance · Argaam</span>
          </div>
        </div>
      </div>
    </Card>
  )
}

function HeatmapCell({ stock }: { stock: SaudiStock }) {
  const { data } = useLiveQuote(stock.symbol)
  const price = data?.price ?? 0
  const pct   = (data?.changePercent ?? 0) * 100
  const isUp  = pct >= 0
  const abs   = Math.abs(pct)
  const intensity = Math.min(abs / 3, 1)
  const bg = data
    ? isUp
      ? `rgba(34,197,94,${0.08 + intensity * 0.25})`
      : `rgba(239,68,68,${0.08 + intensity * 0.25})`
    : 'rgba(30,41,59,0.5)'
  return (
    <Link
      to={`/stock/${stock.symbol}`}
      className="rounded-lg p-2 flex flex-col justify-between border border-surface-100 hover:border-accent/40 transition-colors min-h-[72px]"
      style={{ background: bg }}
    >
      <div>
        <div className="text-[10px] font-mono font-bold text-slate-300">{stock.symbol.replace('.SR', '')}</div>
        <div className="text-[9px] text-slate-500 truncate">{stock.nameAr}</div>
      </div>
      <div>
        {price > 0 ? (
          <>
            <div className="text-xs font-mono font-semibold text-slate-100">{price.toFixed(2)}</div>
            <div className={`text-[10px] font-mono ${isUp ? 'text-bull' : 'text-bear'}`}>
              {isUp ? '+' : ''}{pct.toFixed(2)}%
            </div>
          </>
        ) : (
          <div className="text-[10px] text-slate-600">Loading…</div>
        )}
      </div>
    </Link>
  )
}

function SaudiHeatmap() {
  return (
    <Card title="Market Heatmap — خارطة السوق">
      <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5">
        {SAUDI_STOCKS.slice(0, 20).map(s => (
          <HeatmapCell key={s.symbol} stock={s} />
        ))}
      </div>
    </Card>
  )
}

function SaudiMovers() {
  const queries = useQueries({
    queries: SAUDI_STOCKS.map(s => ({
      queryKey:  ['liveQuote', s.symbol],
      queryFn:   async () => {
        const { fetchLiveQuote } = await import('../services/yahooFinance')
        return fetchLiveQuote(s.symbol)
      },
      staleTime: 25_000,
      retry:     1,
    })),
  })

  interface MoverRow { symbol: string; nameEn: string; price: number; pct: number }
  const loaded: MoverRow[] = queries
    .flatMap((q, i) =>
      q.data?.price
        ? [{ symbol: SAUDI_STOCKS[i].symbol, nameEn: SAUDI_STOCKS[i].nameEn, price: q.data.price, pct: (q.data.changePercent ?? 0) * 100 }]
        : [],
    )
    .sort((a, b) => b.pct - a.pct)

  const gainers = loaded.slice(0, 5)
  const losers  = [...loaded].sort((a, b) => a.pct - b.pct).slice(0, 5)

  function MoverRow({ row }: { row: MoverRow }) {
    return (
      <Link
        to={`/stock/${row.symbol}`}
        className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-surface-200 transition-colors"
      >
        <div>
          <div className="text-xs font-mono font-semibold text-slate-200">{row.symbol.replace('.SR', '')}</div>
          <div className="text-[10px] text-slate-500 truncate max-w-[90px]">{row.nameEn}</div>
        </div>
        <div className="text-right">
          <div className="text-xs font-mono text-slate-200">{row.price.toFixed(2)}</div>
          <ChangeChip value={row.pct} percent size="sm" showIcon={false} />
        </div>
      </Link>
    )
  }

  const isLoading = queries.some(q => q.isLoading)

  return (
    <div className="space-y-3">
      <Card title="Top Gainers">
        {isLoading && loaded.length === 0 ? (
          <div className="flex justify-center py-4"><Spinner /></div>
        ) : (
          <div className="space-y-0.5">
            {gainers.map(r => <MoverRow key={r.symbol} row={r} />)}
          </div>
        )}
      </Card>
      <Card title="Top Losers">
        {isLoading && loaded.length === 0 ? (
          <div className="flex justify-center py-4"><Spinner /></div>
        ) : (
          <div className="space-y-0.5">
            {losers.map(r => <MoverRow key={r.symbol} row={r} />)}
          </div>
        )}
      </Card>
    </div>
  )
}

function SectorBadge({ sector, count }: { sector: string; count: number }) {
  const colors: Record<string, string> = {
    Energy: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    Financials: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    Materials: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
    Telecom: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  }
  const cls = colors[sector] ?? 'bg-slate-500/10 text-slate-400 border-slate-500/20'
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] border ${cls}`}>
      {sector} <span className="opacity-60">×{count}</span>
    </span>
  )
}

function SaudiSectors() {
  const sectors = SAUDI_STOCKS.reduce<Record<string, number>>((acc, s) => {
    acc[s.sector] = (acc[s.sector] ?? 0) + 1
    return acc
  }, {})
  return (
    <Card title="Sectors">
      <div className="flex flex-wrap gap-1.5">
        {Object.entries(sectors).sort((a, b) => b[1] - a[1]).map(([s, c]) => (
          <SectorBadge key={s} sector={s} count={c} />
        ))}
      </div>
    </Card>
  )
}

function SaudiNewsSection() {
  const { data: argaamNews = [] } = useQuery({
    queryKey:  ['argaam-news', 'en'],
    queryFn:   () => fetchArgaamNews('en'),
    staleTime: 10 * 60_000,
    retry:     1,
  })
  const { data: yahooNews = [], isLoading } = useQuery({
    queryKey:  ['news', 'Saudi market TASI Aramco'],
    queryFn:   () => fetchNews('Saudi market TASI Aramco oil'),
    staleTime: 10 * 60_000,
    retry:     2,
  })

  const combined: (NewsItem & { sentiment?: string; sentimentScore?: number })[] = [
    ...yahooNews,
    ...argaamNews.filter(a => !yahooNews.some(y => y.title === a.title)),
  ]
    .sort((a, b) => b.providerPublishTime - a.providerPublishTime)
    .slice(0, 20)
    .map(n => {
      const { label, score } = scoreNews([n])
      return { ...n, sentiment: label, sentimentScore: score }
    })

  return (
    <Card
      title={`Saudi Market News — ${combined.length} articles`}
      action={
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <span>Yahoo Finance</span>
          <span>·</span>
          <span>Argaam</span>
        </div>
      }
    >
      {isLoading && combined.length === 0 ? (
        <div className="flex justify-center py-10"><Spinner size={28} /></div>
      ) : combined.length === 0 ? (
        <p className="text-slate-500 text-sm text-center py-8">No Saudi market news available</p>
      ) : (
        <div className="divide-y divide-surface-200">
          {combined.map(n => <NewsCard key={n.uuid} item={n} />)}
        </div>
      )}
    </Card>
  )
}

export function SaudiMarket() {
  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <span>Saudi Market</span>
            <span className="text-slate-500 text-base font-normal font-arabic">السوق السعودي</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Tadawul · TASI · Real-time data via Yahoo Finance &amp; Argaam</p>
        </div>
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-bull animate-pulse" />
          <span className="text-xs text-slate-500">{SAUDI_STOCKS.length} stocks tracked</span>
        </div>
      </div>

      <TasiCard />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <SaudiHeatmap />
          <SaudiSectors />
        </div>
        <div className="lg:col-span-1">
          <SaudiMovers />
        </div>
      </div>

      <SaudiNewsSection />
    </div>
  )
}