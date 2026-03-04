export interface Sector {
  name: string
  color: string
  tickers: string[]
}

export const SECTORS: Sector[] = [
  { name: 'Technology',        color: '#6366f1', tickers: ['AAPL','MSFT','NVDA','META','GOOGL','ARM','AVGO','QCOM','AMD','INTC'] },
  { name: 'Communication',     color: '#8b5cf6', tickers: ['META','GOOGL','NFLX','DIS','T','VZ','CMCSA'] },
  { name: 'Consumer Cyclical', color: '#f59e0b', tickers: ['AMZN','TSLA','NKE','HD','MCD','SBUX','TGT'] },
  { name: 'Financials',        color: '#3b82f6', tickers: ['JPM','BAC','GS','MS','WFC','V','MA'] },
  { name: 'Healthcare',        color: '#10b981', tickers: ['JNJ','UNH','PFE','ABBV','MRK','LLY','BMY'] },
  { name: 'Energy',            color: '#f97316', tickers: ['XOM','CVX','COP','SLB','OXY','MPC','PSX'] },
  { name: 'Industrials',       color: '#64748b', tickers: ['CAT','HON','BA','GE','RTX','DE','MMM'] },
  { name: 'Consumer Staples',  color: '#84cc16', tickers: ['PG','KO','PEP','WMT','COST','PM','MO'] },
  { name: 'Real Estate',       color: '#ec4899', tickers: ['AMT','PLD','CCI','EQIX','SPG','PSA'] },
  { name: 'Utilities',         color: '#06b6d4', tickers: ['NEE','DUK','SO','D','AEP','EXC'] },
  { name: 'Materials',         color: '#a78bfa', tickers: ['LIN','APD','ECL','NEM','FCX','NUE'] },
]

export const SECTOR_COLORS: Record<string, string> = Object.fromEntries(
  SECTORS.map(s => [s.name, s.color])
)
