export interface OHLCV {
  time: number      // Unix timestamp (seconds)
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface Quote {
  symbol: string
  shortName: string
  longName: string
  price: number
  previousClose: number
  open: number
  dayHigh: number
  dayLow: number
  volume: number
  avgVolume: number
  marketCap: number
  change: number
  changePercent: number
  fiftyTwoWeekHigh: number
  fiftyTwoWeekLow: number
  exchange: string
  currency: string
  marketState: 'REGULAR' | 'PRE' | 'POST' | 'CLOSED'
  preMarketPrice?: number
  preMarketChange?: number
  preMarketChangePercent?: number
}

export interface Fundamentals {
  // Valuation
  trailingPE: number | null
  forwardPE: number | null
  priceToBook: number | null
  priceToSales: number | null
  enterpriseValue: number | null
  evToEbitda: number | null
  // Per share
  trailingEPS: number | null
  forwardEPS: number | null
  bookValuePerShare: number | null
  // Dividends
  dividendYield: number | null
  dividendRate: number | null
  payoutRatio: number | null
  exDividendDate: string | null
  // Balance sheet
  debtToEquity: number | null
  currentRatio: number | null
  quickRatio: number | null
  totalCash: number | null
  totalDebt: number | null
  // Profitability
  returnOnEquity: number | null
  returnOnAssets: number | null
  profitMargin: number | null
  operatingMargin: number | null
  grossMargin: number | null
  // Growth
  revenueGrowth: number | null
  earningsGrowth: number | null
  revenuePerShare: number | null
  // Market data
  beta: number | null
  sharesOutstanding: number | null
  floatShares: number | null
  shortRatio: number | null
  institutionalOwnership: number | null
  insiderOwnership: number | null
}

export interface StockSummary {
  quote: Quote
  fundamentals: Fundamentals
}

export interface SearchResult {
  symbol: string
  shortname: string
  longname: string
  exchDisp: string
  typeDisp: string
}
