import type { NewsItem, SentimentScore, SentimentLabel } from '../../types/news'
import type { OHLCV } from '../../types/stock'
import type { RSIPoint } from '../../types/indicator'

// Keyword-based headline sentiment
const BULL_KEYWORDS = [
  'surge', 'soar', 'rally', 'gain', 'beat', 'record', 'growth', 'profit',
  'upgrade', 'buy', 'bullish', 'strong', 'positive', 'exceed', 'outperform',
  'revenue', 'expand', 'breakthrough', 'partnership', 'contract', 'dividend',
]
const BEAR_KEYWORDS = [
  'fall', 'drop', 'plunge', 'loss', 'miss', 'cut', 'downgrade', 'weak',
  'bearish', 'negative', 'decline', 'layoff', 'lawsuit', 'fraud', 'recall',
  'debt', 'bankruptcy', 'crash', 'sell', 'below', 'disappoint', 'warning',
]

function scoreHeadline(title: string): number {
  const lower = title.toLowerCase()
  let score = 0
  BULL_KEYWORDS.forEach(k => { if (lower.includes(k)) score += 0.15 })
  BEAR_KEYWORDS.forEach(k => { if (lower.includes(k)) score -= 0.15 })
  return Math.max(-1, Math.min(1, score))
}

export function scoreNews(news: NewsItem[]): {
  score: number
  label: SentimentLabel
  bullish: number
  bearish: number
  neutral: number
} {
  if (!news.length) return { score: 0, label: 'neutral', bullish: 0, bearish: 0, neutral: 0 }

  const now = Date.now() / 1000
  let weighted = 0, totalWeight = 0
  let bullish = 0, bearish = 0, neutral = 0

  news.forEach(n => {
    const ageSecs = now - n.providerPublishTime
    const ageDays = ageSecs / 86400
    const weight = Math.exp(-ageDays / 7) // exponential decay, half-life ~7 days
    const s = scoreHeadline(n.title)
    weighted += s * weight
    totalWeight += weight
    if (s > 0.1) bullish++
    else if (s < -0.1) bearish++
    else neutral++
  })

  const score = totalWeight > 0 ? weighted / totalWeight : 0
  const label: SentimentLabel = score > 0.05 ? 'bullish' : score < -0.05 ? 'bearish' : 'neutral'
  return { score, label, bullish, bearish, neutral }
}

export function scoreTechnical(rsi: RSIPoint[], candles: OHLCV[]): number {
  if (!rsi.length || !candles.length) return 0
  const latestRSI = rsi[rsi.length - 1].value
  // RSI: 0-30 = very bearish, 30-50 = mildly bearish, 50-70 = mildly bullish, 70-100 = very bullish
  const rsiScore = (latestRSI - 50) / 50   // -1 to +1

  // Recent price trend (last 5 vs 20 candles)
  const last5  = candles.slice(-5).reduce((s, c) => s + c.close, 0) / 5
  const last20 = candles.slice(-20).reduce((s, c) => s + c.close, 0) / 20
  const trendScore = last20 > 0 ? Math.max(-1, Math.min(1, (last5 - last20) / last20 * 10)) : 0

  return (rsiScore * 0.5 + trendScore * 0.5)
}

export function scoreVolume(candles: OHLCV[]): number {
  if (candles.length < 20) return 0
  const recent = candles.slice(-5).reduce((s, c) => s + c.volume, 0) / 5
  const avg20  = candles.slice(-20).reduce((s, c) => s + c.volume, 0) / 20
  const ratio = avg20 > 0 ? recent / avg20 : 1
  // High volume on up days = bullish; score from -1 to +1
  const lastBull = candles.slice(-5).filter(c => c.close > c.open).length
  const direction = (lastBull / 5 - 0.5) * 2  // -1 to +1
  return Math.max(-1, Math.min(1, (ratio - 1) * direction))
}

export function buildSentimentScore(
  news: NewsItem[],
  rsi: RSIPoint[],
  candles: OHLCV[],
): SentimentScore {
  const newsResult = scoreNews(news)
  const techScore  = scoreTechnical(rsi, candles)
  const volScore   = scoreVolume(candles)

  // Weighted composite: news 50%, technical 30%, volume 20%
  const composite = newsResult.score * 0.5 + techScore * 0.3 + volScore * 0.2
  const clipped   = Math.max(-1, Math.min(1, composite))

  const label: SentimentLabel = clipped > 0.1 ? 'bullish' : clipped < -0.1 ? 'bearish' : 'neutral'

  return {
    label,
    score:          clipped,
    newsScore:      newsResult.score,
    technicalScore: techScore,
    volumeScore:    volScore,
    breakdown: {
      bullishCount:  newsResult.bullish,
      bearishCount:  newsResult.bearish,
      neutralCount:  newsResult.neutral,
      totalArticles: news.length,
    },
  }
}
