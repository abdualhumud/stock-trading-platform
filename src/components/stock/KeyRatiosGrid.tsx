import type { Fundamentals, Quote } from '../../types/stock'
import { fmt, fmtPct, fmtLarge, fmtPrice } from '../../lib/utils/format'
import { Info } from 'lucide-react'

interface RatioItem {
  label: string
  value: string
  tooltip: string
  highlight?: 'bull' | 'bear' | 'neutral'
}

function RatioCell({ label, value, tooltip, highlight }: RatioItem) {
  const valColor = highlight === 'bull' ? 'text-bull' : highlight === 'bear' ? 'text-bear' : 'text-slate-100'
  return (
    <div className="flex flex-col gap-1 p-3 bg-surface-200 rounded-lg group relative">
      <div className="flex items-center gap-1">
        <span className="stat-label text-[10px]">{label}</span>
        <Info size={10} className="text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <span className={`font-mono text-sm font-bold ${valColor}`}>{value}</span>
      <span className="absolute bottom-full left-0 mb-1 px-2 py-1 bg-surface-100 border border-surface-200 rounded text-xs text-slate-400
                       invisible group-hover:visible whitespace-nowrap z-10 shadow-lg">
        {tooltip}
      </span>
    </div>
  )
}

interface Props { fundamentals: Fundamentals; quote: Quote }

export function KeyRatiosGrid({ fundamentals: f, quote: q }: Props) {
  function peHighlight(pe: number | null): RatioItem['highlight'] {
    if (!pe) return 'neutral'
    if (pe < 15) return 'bull'
    if (pe > 40) return 'bear'
    return 'neutral'
  }

  const items: RatioItem[] = [
    { label: 'P/E (TTM)',       value: f.trailingPE ? fmt(f.trailingPE, 1) + 'x' : '—',  tooltip: 'Price-to-Earnings (Trailing 12M)',     highlight: peHighlight(f.trailingPE) },
    { label: 'Forward P/E',     value: f.forwardPE  ? fmt(f.forwardPE, 1)  + 'x' : '—',  tooltip: 'Forward Price-to-Earnings estimate' },
    { label: 'P/B Ratio',       value: f.priceToBook ? fmt(f.priceToBook, 2) + 'x' : '—', tooltip: 'Price-to-Book ratio',                 highlight: f.priceToBook && f.priceToBook < 1 ? 'bull' : 'neutral' },
    { label: 'P/S Ratio',       value: f.priceToSales ? fmt(f.priceToSales, 2) + 'x' : '—', tooltip: 'Price-to-Sales (TTM)' },
    { label: 'EV/EBITDA',       value: f.evToEbitda ? fmt(f.evToEbitda, 1) + 'x' : '—',  tooltip: 'Enterprise Value / EBITDA' },
    { label: 'EPS (TTM)',       value: f.trailingEPS ? fmtPrice(f.trailingEPS) : '—',     tooltip: 'Earnings Per Share (trailing 12M)',   highlight: f.trailingEPS && f.trailingEPS > 0 ? 'bull' : 'bear' },
    { label: 'Forward EPS',     value: f.forwardEPS ? fmtPrice(f.forwardEPS) : '—',       tooltip: 'Forward EPS estimate',               highlight: f.forwardEPS && f.forwardEPS > 0 ? 'bull' : 'bear' },
    { label: 'Div. Yield',      value: f.dividendYield ? fmtPct(f.dividendYield) : '—',   tooltip: 'Annual dividend yield',              highlight: f.dividendYield && f.dividendYield > 0.02 ? 'bull' : 'neutral' },
    { label: 'Div. Rate',       value: f.dividendRate  ? fmtPrice(f.dividendRate) : '—',  tooltip: 'Annual dividend payment per share' },
    { label: 'Mkt Cap',         value: fmtLarge(q.marketCap),                              tooltip: 'Total market capitalization' },
    { label: 'Debt/Equity',     value: f.debtToEquity ? fmt(f.debtToEquity, 2) + 'x' : '—', tooltip: 'Total debt / shareholder equity', highlight: f.debtToEquity && f.debtToEquity > 2 ? 'bear' : f.debtToEquity && f.debtToEquity < 0.5 ? 'bull' : 'neutral' },
    { label: 'Current Ratio',   value: f.currentRatio  ? fmt(f.currentRatio, 2) + 'x' : '—', tooltip: 'Current assets / current liabilities', highlight: f.currentRatio && f.currentRatio > 1.5 ? 'bull' : f.currentRatio && f.currentRatio < 1 ? 'bear' : 'neutral' },
    { label: 'ROE',             value: f.returnOnEquity ? fmtPct(f.returnOnEquity) : '—',  tooltip: 'Return on Equity',                  highlight: f.returnOnEquity && f.returnOnEquity > 0.15 ? 'bull' : 'neutral' },
    { label: 'ROA',             value: f.returnOnAssets ? fmtPct(f.returnOnAssets) : '—',  tooltip: 'Return on Assets',                  highlight: f.returnOnAssets && f.returnOnAssets > 0.05 ? 'bull' : 'neutral' },
    { label: 'Profit Margin',   value: f.profitMargin   ? fmtPct(f.profitMargin)   : '—',  tooltip: 'Net profit margin',                 highlight: f.profitMargin && f.profitMargin > 0.1 ? 'bull' : f.profitMargin && f.profitMargin < 0 ? 'bear' : 'neutral' },
    { label: 'Rev. Growth',     value: f.revenueGrowth  ? fmtPct(f.revenueGrowth)  : '—',  tooltip: 'Year-over-year revenue growth',     highlight: f.revenueGrowth && f.revenueGrowth > 0 ? 'bull' : 'bear' },
    { label: 'EPS Growth',      value: f.earningsGrowth ? fmtPct(f.earningsGrowth) : '—',  tooltip: 'Year-over-year EPS growth',         highlight: f.earningsGrowth && f.earningsGrowth > 0 ? 'bull' : 'bear' },
    { label: 'Beta',            value: f.beta ? fmt(f.beta, 2) : '—',                      tooltip: 'Volatility relative to S&P 500',    highlight: f.beta && f.beta > 1.5 ? 'bear' : 'neutral' },
    { label: 'Short Ratio',     value: f.shortRatio ? fmt(f.shortRatio, 1) + 'd' : '—',    tooltip: 'Days to cover short positions',     highlight: f.shortRatio && f.shortRatio > 5 ? 'bear' : 'neutral' },
    { label: 'Inst. Ownership', value: f.institutionalOwnership ? fmtPct(f.institutionalOwnership) : '—', tooltip: 'Institutional ownership %' },
  ]

  return (
    <div>
      <h3 className="section-title mb-3">Key Ratios & Fundamentals</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
        {items.map(item => <RatioCell key={item.label} {...item} />)}
      </div>
    </div>
  )
}
