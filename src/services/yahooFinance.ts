import type { OHLCV, Quote, Fundamentals, StockSummary, SearchResult } from '../types/stock'
import type { NewsItem } from '../types/news'

const BASE = '/yf'

async function yfFetch(path: string): Promise<unknown> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Accept': 'application/json' },
  })
  if (!res.ok) throw new Error(`Yahoo Finance error: ${res.status} ${res.statusText}`)
  return res.json()
}

// ─── OHLCV ───────────────────────────────────────────────────────────────────

export async function fetchOHLCV(
  symbol: string,
  interval = '1d',
  range = '1y',
): Promise<OHLCV[]> {
  const data: any = await yfFetch(
    `/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}&includePrePost=false`,
  )
  const result = data?.chart?.result?.[0]
  if (!result) throw new Error(`No chart data for ${symbol}`)

  const timestamps: number[]     = result.timestamp ?? []
  const quote                     = result.indicators?.quote?.[0] ?? {}
  const opens: number[]           = quote.open    ?? []
  const highs: number[]           = quote.high    ?? []
  const lows: number[]            = quote.low     ?? []
  const closes: number[]          = quote.close   ?? []
  const volumes: number[]         = quote.volume  ?? []

  return timestamps
    .map((t, i) => ({
      time:   t,
      open:   opens[i]   ?? closes[i - 1] ?? 0,
      high:   highs[i]   ?? 0,
      low:    lows[i]    ?? 0,
      close:  closes[i]  ?? 0,
      volume: volumes[i] ?? 0,
    }))
    .filter(c => c.close > 0)
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function emptyFundamentals(): Fundamentals {
  return {
    trailingPE: null, forwardPE: null, priceToBook: null, priceToSales: null,
    enterpriseValue: null, evToEbitda: null, trailingEPS: null, forwardEPS: null,
    bookValuePerShare: null, dividendYield: null, dividendRate: null, payoutRatio: null,
    exDividendDate: null, debtToEquity: null, currentRatio: null, quickRatio: null,
    totalCash: null, totalDebt: null, returnOnEquity: null, returnOnAssets: null,
    profitMargin: null, operatingMargin: null, grossMargin: null, revenueGrowth: null,
    earningsGrowth: null, revenuePerShare: null, beta: null, sharesOutstanding: null,
    floatShares: null, shortRatio: null, institutionalOwnership: null, insiderOwnership: null,
  }
}

// Fallback: build StockSummary from v8/chart + v1/search (no crumb required)
async function fetchQuoteFallback(symbol: string): Promise<StockSummary> {
  const [chartRes, searchRes] = await Promise.allSettled([
    yfFetch(`/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=5d`),
    yfFetch(`/v1/finance/search?q=${encodeURIComponent(symbol)}&quotesCount=1&newsCount=0`),
  ])

  const chart: any   = chartRes.status   === 'fulfilled' ? chartRes.value   : null
  const search: any  = searchRes.status  === 'fulfilled' ? searchRes.value  : null

  const meta   = chart?.chart?.result?.[0]?.meta ?? {}
  const searchQ = search?.quotes?.[0] ?? {}

  const price  = meta.regularMarketPrice ?? 0
  const prev   = meta.chartPreviousClose ?? meta.previousClose ?? 0

  const quote: Quote = {
    symbol,
    shortName:         searchQ.shortname ?? searchQ.longname ?? symbol,
    longName:          searchQ.longname  ?? searchQ.shortname ?? symbol,
    price,
    previousClose:     prev,
    change:            price - prev,
    changePercent:     prev ? (price - prev) / prev : 0,
    open:              meta.regularMarketOpen   ?? 0,
    dayHigh:           meta.regularMarketDayHigh ?? 0,
    dayLow:            meta.regularMarketDayLow  ?? 0,
    volume:            meta.regularMarketVolume  ?? 0,
    avgVolume:         0,
    marketCap:         0,
    fiftyTwoWeekHigh:  meta.fiftyTwoWeekHigh ?? 0,
    fiftyTwoWeekLow:   meta.fiftyTwoWeekLow  ?? 0,
    exchange:          meta.fullExchangeName ?? meta.exchangeName ?? '',
    currency:          meta.currency ?? 'USD',
    marketState:       'CLOSED',
    preMarketPrice:    undefined,
    preMarketChange:   undefined,
    preMarketChangePercent: undefined,
  }

  return { quote, fundamentals: emptyFundamentals() }
}

// ─── Quote Summary ────────────────────────────────────────────────────────────
// Tries /v7/finance/quote (requires crumb via proxy); falls back to v8/chart.

export async function fetchQuoteSummary(symbol: string): Promise<StockSummary> {
  const fields = [
    'longName', 'shortName', 'currency', 'exchangeName', 'fullExchangeName', 'marketState',
    'regularMarketPrice', 'regularMarketChange', 'regularMarketChangePercent',
    'regularMarketPreviousClose', 'regularMarketOpen', 'regularMarketDayHigh',
    'regularMarketDayLow', 'regularMarketVolume', 'averageVolume', 'averageVolume10days',
    'marketCap', 'fiftyTwoWeekHigh', 'fiftyTwoWeekLow',
    'preMarketPrice', 'preMarketChange', 'preMarketChangePercent',
    'postMarketPrice', 'postMarketChange', 'postMarketChangePercent',
    'trailingPE', 'forwardPE', 'priceToBook', 'priceToSalesTrailing12Months',
    'enterpriseValue', 'enterpriseToEbitda', 'enterpriseToRevenue',
    'epsTrailingTwelveMonths', 'epsForward', 'bookValue',
    'dividendYield', 'dividendRate', 'trailingAnnualDividendYield', 'trailingAnnualDividendRate',
    'payoutRatio', 'exDividendDate',
    'beta', 'sharesOutstanding', 'floatShares', 'shortRatio', 'shortPercentFloat',
    'heldPercentInstitutions', 'heldPercentInsiders',
    'returnOnEquity', 'returnOnAssets', 'profitMargins', 'operatingMargins', 'grossMargins',
    'revenueGrowth', 'earningsGrowth', 'revenuePerShare',
    'currentRatio', 'quickRatio', 'debtToEquity', 'totalCash', 'totalDebt',
  ].join(',')

  let q: any = null
  try {
    const data: any = await yfFetch(
      `/v7/finance/quote?symbols=${encodeURIComponent(symbol)}&fields=${fields}`,
    )
    q = data?.quoteResponse?.result?.[0] ?? null
  } catch {
    /* crumb auth failed – fall through to chart-based fallback */
  }

  // If v7 didn't return usable data, fall back to chart + search endpoints
  if (!q || !q.regularMarketPrice) {
    return fetchQuoteFallback(symbol)
  }

  const price    = q.regularMarketPrice ?? 0
  const prev     = q.regularMarketPreviousClose ?? 0
  const change   = q.regularMarketChange ?? (price - prev)
  const changePct = q.regularMarketChangePercent ?? (prev ? (price - prev) / prev : 0)

  const exDivRaw = q.exDividendDate
  const exDividendDate = exDivRaw
    ? new Date(exDivRaw * 1000).toISOString().split('T')[0]
    : null

  const quote: Quote = {
    symbol,
    shortName:              q.shortName ?? symbol,
    longName:               q.longName ?? q.shortName ?? symbol,
    price,
    previousClose:          prev,
    open:                   q.regularMarketOpen ?? 0,
    dayHigh:                q.regularMarketDayHigh ?? 0,
    dayLow:                 q.regularMarketDayLow ?? 0,
    volume:                 q.regularMarketVolume ?? 0,
    avgVolume:              q.averageVolume ?? 0,
    marketCap:              q.marketCap ?? 0,
    change,
    changePercent:          changePct,
    fiftyTwoWeekHigh:       q.fiftyTwoWeekHigh ?? 0,
    fiftyTwoWeekLow:        q.fiftyTwoWeekLow ?? 0,
    exchange:               q.fullExchangeName ?? q.exchangeName ?? '',
    currency:               q.currency ?? 'USD',
    marketState:            (q.marketState as Quote['marketState']) ?? 'CLOSED',
    preMarketPrice:         q.preMarketPrice,
    preMarketChange:        q.preMarketChange,
    preMarketChangePercent: q.preMarketChangePercent,
  }

  const fundamentals: Fundamentals = {
    trailingPE:             q.trailingPE                    ?? null,
    forwardPE:              q.forwardPE                     ?? null,
    priceToBook:            q.priceToBook                   ?? null,
    priceToSales:           q.priceToSalesTrailing12Months  ?? null,
    enterpriseValue:        q.enterpriseValue               ?? null,
    evToEbitda:             q.enterpriseToEbitda            ?? null,
    trailingEPS:            q.epsTrailingTwelveMonths       ?? null,
    forwardEPS:             q.epsForward                    ?? null,
    bookValuePerShare:      q.bookValue                     ?? null,
    // v7 returns dividendYield as a percentage value (e.g. 0.39 = 0.39%), but
    // our formatter (fmtPct) multiplies by 100, so divide by 100 here.
    // trailingAnnualDividendYield is already in decimal form (0.00394 = 0.394%).
    dividendYield: q.trailingAnnualDividendYield != null
      ? q.trailingAnnualDividendYield
      : (q.dividendYield != null ? q.dividendYield / 100 : null),
    dividendRate:           q.dividendRate ?? q.trailingAnnualDividendRate   ?? null,
    payoutRatio:            q.payoutRatio                   ?? null,
    exDividendDate,
    debtToEquity:           q.debtToEquity                  ?? null,
    currentRatio:           q.currentRatio                  ?? null,
    quickRatio:             q.quickRatio                    ?? null,
    totalCash:              q.totalCash                     ?? null,
    totalDebt:              q.totalDebt                     ?? null,
    returnOnEquity:         q.returnOnEquity                ?? null,
    returnOnAssets:         q.returnOnAssets                ?? null,
    profitMargin:           q.profitMargins                 ?? null,
    operatingMargin:        q.operatingMargins              ?? null,
    grossMargin:            q.grossMargins                  ?? null,
    revenueGrowth:          q.revenueGrowth                 ?? null,
    earningsGrowth:         q.earningsGrowth                ?? null,
    revenuePerShare:        q.revenuePerShare               ?? null,
    beta:                   q.beta                          ?? null,
    sharesOutstanding:      q.sharesOutstanding             ?? null,
    floatShares:            q.floatShares                   ?? null,
    shortRatio:             q.shortRatio                    ?? null,
    // v7 returns these as raw % (e.g. 65.18 = 65.18%); divide by 100 for fmtPct
    institutionalOwnership: q.heldPercentInstitutions != null ? q.heldPercentInstitutions / 100 : null,
    insiderOwnership:       q.heldPercentInsiders      != null ? q.heldPercentInsiders      / 100 : null,
  }

  return { quote, fundamentals }
}

// ─── Live Quote (light, for polling) ─────────────────────────────────────────

export async function fetchLiveQuote(symbol: string): Promise<Partial<Quote>> {
  const data: any = await yfFetch(
    `/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1m&range=1d`,
  )
  const r = data?.chart?.result?.[0]
  if (!r) return {}
  const meta = r.meta ?? {}
  const prev = meta.chartPreviousClose ?? meta.previousClose ?? 0
  const price = meta.regularMarketPrice ?? 0
  return {
    price,
    previousClose: prev,
    change:        price - prev,
    changePercent: prev ? (price - prev) / prev : 0,
    marketState:   meta.currentTradingPeriod ? 'REGULAR' : 'CLOSED',
  }
}

// ─── News ─────────────────────────────────────────────────────────────────────

export async function fetchNews(symbol: string): Promise<NewsItem[]> {
  const data: any = await yfFetch(
    `/v1/finance/search?q=${encodeURIComponent(symbol)}&newsCount=30&enableFuzzyQuery=false`,
  )
  return (data?.news ?? []).map((n: any): NewsItem => ({
    uuid:                n.uuid,
    title:               n.title,
    publisher:           n.publisher,
    link:                n.link,
    providerPublishTime: n.providerPublishTime,
    type:                n.type,
    relatedTickers:      n.relatedTickers,
  }))
}

// ─── Search / Autocomplete ────────────────────────────────────────────────────

export async function searchSymbols(query: string): Promise<SearchResult[]> {
  if (!query.trim()) return []
  const data: any = await yfFetch(
    `/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=10&newsCount=0`,
  )
  return (data?.quotes ?? [])
    .filter((q: any) => q.quoteType === 'EQUITY' || q.quoteType === 'ETF')
    .map((q: any): SearchResult => ({
      symbol:    q.symbol,
      shortname: q.shortname ?? q.longname ?? q.symbol,
      longname:  q.longname  ?? q.shortname ?? q.symbol,
      exchDisp:  q.exchDisp ?? '',
      typeDisp:  q.typeDisp ?? '',
    }))
}

// ─── Screener (Gainers / Losers) ──────────────────────────────────────────────

export interface ScreenerQuote {
  symbol: string
  shortName: string
  regularMarketPrice: number
  regularMarketChange: number
  regularMarketChangePercent: number
  regularMarketVolume: number
  marketCap: number
}

export async function fetchScreener(
  scrId: 'day_gainers' | 'day_losers' | 'most_actives',
  count = 10,
): Promise<ScreenerQuote[]> {
  const data: any = await yfFetch(
    `/v1/finance/screener/predefined/saved?scrIds=${scrId}&count=${count}`,
  )
  return (data?.finance?.result?.[0]?.quotes ?? []).map((q: any): ScreenerQuote => ({
    symbol:                    q.symbol,
    shortName:                 q.shortName ?? q.symbol,
    regularMarketPrice:        q.regularMarketPrice ?? 0,
    regularMarketChange:       q.regularMarketChange ?? 0,
    regularMarketChangePercent: q.regularMarketChangePercent ?? 0,
    regularMarketVolume:       q.regularMarketVolume ?? 0,
    marketCap:                 q.marketCap ?? 0,
  }))
}

// ─── Trending ─────────────────────────────────────────────────────────────────

export async function fetchTrending(): Promise<string[]> {
  const data: any = await yfFetch('/v1/finance/trending/US?count=20')
  return (data?.finance?.result?.[0]?.quotes ?? []).map((q: any) => q.symbol)
}

// ─── Earnings Calendar ────────────────────────────────────────────────────────

export interface EarningsEvent {
  symbol: string
  companyName: string
  earningsDate: string
  epsEstimate: number | null
  epsActual: number | null
}

export async function fetchEarnings(symbol: string): Promise<EarningsEvent[]> {
  let data: any
  try {
    data = await yfFetch(
      `/v10/finance/quoteSummary/${encodeURIComponent(symbol)}?modules=calendarEvents,earningsHistory`,
    )
  } catch {
    return []
  }
  const r = data?.quoteSummary?.result?.[0]
  if (!r) return []

  const cal     = r.calendarEvents?.earnings ?? {}
  const history = r.earningsHistory?.history ?? []

  const upcoming: EarningsEvent[] = (cal.earningsDate ?? []).map((d: any) => ({
    symbol,
    companyName: symbol,
    earningsDate: d.fmt ?? '',
    epsEstimate:  cal.epsEstimate?.raw ?? null,
    epsActual:    null,
  }))

  const historical: EarningsEvent[] = history.slice(0, 4).map((h: any) => ({
    symbol,
    companyName:  symbol,
    earningsDate: h.quarter?.fmt ?? '',
    epsEstimate:  h.epsEstimate?.raw ?? null,
    epsActual:    h.epsActual?.raw   ?? null,
  }))

  return [...upcoming, ...historical]
}
