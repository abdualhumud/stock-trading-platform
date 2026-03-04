export type AlertType = 'price_above' | 'price_below' | 'change_pct_above' | 'change_pct_below' | 'pattern'
export type AlertStatus = 'active' | 'triggered' | 'dismissed'

export interface Alert {
  id: string
  symbol: string
  companyName: string
  type: AlertType
  value: number          // price or %, or PatternType index
  patternName?: string   // for pattern alerts
  status: AlertStatus
  createdAt: number
  triggeredAt?: number
  message: string
}
