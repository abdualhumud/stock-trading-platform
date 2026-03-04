export type SentimentLabel = 'bullish' | 'bearish' | 'neutral'

export interface NewsItem {
  uuid: string
  title: string
  publisher: string
  link: string
  providerPublishTime: number
  type: string
  relatedTickers?: string[]
  sentiment?: SentimentLabel
  sentimentScore?: number  // -1 to +1
}

export interface SentimentScore {
  label: SentimentLabel
  score: number         // -1 to +1
  newsScore: number
  technicalScore: number
  volumeScore: number
  breakdown: {
    bullishCount: number
    bearishCount: number
    neutralCount: number
    totalArticles: number
  }
}
