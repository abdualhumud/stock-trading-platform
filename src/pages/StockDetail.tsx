import { useParams } from 'react-router-dom'
import { useOHLCV } from '../hooks/useOHLCV'
import { useQuoteSummary, useLiveQuote } from '../hooks/useQuoteSummary'
import { useNews } from '../hooks/useNews'
import { useIndicators } from '../hooks/useIndicators'
import { usePatterns } from '../hooks/usePatterns'
import { useAlertChecker } from '../hooks/useAlertChecker'
import { useChartStore } from '../store/chartStore'
import { buildSentimentScore } from '../lib/sentiment/scorer'
import { MainChart } from '../components/chart/MainChart'
import { RSIPanel } from '../components/chart/RSIPanel'
import { MACDPanel } from '../components/chart/MACDPanel'
import { TimeframeSelector } from '../components/chart/TimeframeSelector'
import { IndicatorToolbar } from '../components/chart/IndicatorToolbar'
import { PatternLegend } from '../components/chart/PatternLegend'
import { StockHeader } from '../components/stock/StockHeader'
import { KeyRatiosGrid } from '../components/stock/KeyRatiosGrid'
import { AITargetWidget } from '../components/stock/AITargetWidget'
import { SentimentRadar } from '../components/stock/SentimentRadar'
import { NewsCard } from '../components/intelligence/NewsCard'
import { Spinner } from '../components/shared/Spinner'
import { Card } from '../components/shared/Card'
import { TradeModal } from '../components/portfolio/TradeModal'
import { AlertCreateModal } from '../components/alerts/AlertCreateModal'
import { useUIStore } from '../store/uiStore'
import { useMemo } from 'react'

export function StockDetail() {
  const { symbol = 'AAPL' }  = useParams<{ symbol: string }>()
  const { timeframe, overlays } = useChartStore()
  const { tradeModalOpen, alertModalOpen } = useUIStore()

  const { data: ohlcv,   isLoading: loadChart }  = useOHLCV(symbol, timeframe)
  const { data: summary, isLoading: loadSummary } = useQuoteSummary(symbol)
  const { data: live }                            = useLiveQuote(symbol)
  const { data: news = [] }                       = useNews(symbol)

  const indicators = useIndicators(ohlcv)
  const patterns   = usePatterns(ohlcv)

  const livePrice = (live?.price ?? summary?.quote.price) ?? 0
  const livePct   = live?.changePercent ?? summary?.quote.changePercent ?? 0

  useAlertChecker(symbol, livePrice, (livePct ?? 0) * 100, patterns)

  const sentiment = useMemo(() => {
    if (!indicators || !news.length) return null
    return buildSentimentScore(news, indicators.rsi, ohlcv ?? [])
  }, [news, indicators, ohlcv])

  if (loadChart || loadSummary) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center space-y-3">
          <Spinner size={32} />
          <p className="text-slate-500 text-sm">Loading {symbol}…</p>
        </div>
      </div>
    )
  }

  if (!summary) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-500">Failed to load data for <span className="font-mono text-slate-300">{symbol}</span></p>
      </div>
    )
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <StockHeader
        quote={summary.quote}
        livePrice={livePrice}
        livePct={livePct}
      />

      {/* Chart */}
      <Card padding={false} className="overflow-hidden">
        <div className="p-3 border-b border-surface-200 flex flex-wrap items-center gap-3">
          <TimeframeSelector />
          <div className="flex-1" />
          <IndicatorToolbar />
        </div>

        {/* Pattern badges */}
        {patterns.length > 0 && (
          <div className="px-3 pt-2">
            <PatternLegend patterns={patterns} />
          </div>
        )}

        {/* Main chart */}
        <div style={{ height: 380 }}>
          {ohlcv && (
            <MainChart candles={ohlcv} indicators={indicators} patterns={patterns} />
          )}
        </div>

        {/* Sub-charts */}
        {indicators && (
          <div className="border-t border-surface-200 px-3 py-2 space-y-1">
            {overlays.rsi  && indicators.rsi.length  > 0 && <RSIPanel  data={indicators.rsi} />}
            {overlays.macd && indicators.macd.length > 0 && <MACDPanel data={indicators.macd} />}
          </div>
        )}
      </Card>

      {/* AI Target + Sentiment side-by-side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {indicators && (
          <AITargetWidget candles={ohlcv ?? []} indicators={indicators} currentPrice={livePrice} />
        )}
        {sentiment && <SentimentRadar sentiment={sentiment} />}
      </div>

      {/* Key Ratios */}
      <Card title="Key Ratios & Fundamentals">
        <KeyRatiosGrid fundamentals={summary.fundamentals} quote={summary.quote} />
      </Card>

      {/* News */}
      <Card title={`News — ${symbol}`} className="max-h-96 overflow-y-auto">
        {news.length === 0 ? (
          <p className="text-slate-500 text-sm">No recent news found.</p>
        ) : (
          <div className="divide-y divide-surface-200">
            {news.map(n => <NewsCard key={n.uuid} item={n} />)}
          </div>
        )}
      </Card>

      {/* Modals */}
      {tradeModalOpen && <TradeModal />}
      {alertModalOpen && <AlertCreateModal />}
    </div>
  )
}
