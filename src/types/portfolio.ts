export interface Trade {
  id: string
  symbol: string
  companyName: string
  side: 'buy' | 'sell'
  quantity: number
  price: number
  total: number
  timestamp: number
  notes?: string
}

export interface Position {
  symbol: string
  companyName: string
  quantity: number
  avgCost: number
  currentPrice: number
  marketValue: number
  unrealizedPnl: number
  unrealizedPnlPct: number
  dayPnl: number
  dayPnlPct: number
  allocation: number   // % of portfolio
}

export interface PortfolioSnapshot {
  timestamp: number
  totalValue: number
  cash: number
  invested: number
  dayPnl: number
}

export interface PortfolioStats {
  totalValue: number
  totalInvested: number
  totalPnl: number
  totalPnlPct: number
  cash: number
  dayPnl: number
  winRate: number
  bestTrade: Trade | null
  worstTrade: Trade | null
}
