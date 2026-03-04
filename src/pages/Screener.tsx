import { useState, useMemo } from 'react'
import { useQueries } from '@tanstack/react-query'
import { fetchQuoteSummary } from '../services/yahooFinance'
import { Card } from '../components/shared/Card'
import { ChangeChip } from '../components/shared/ChangeChip'
import { fmtPrice, fmtLarge, fmtPct } from '../lib/utils/format'
import { useNavigate } from 'react-router-dom'
import { SlidersHorizontal, ChevronUp, ChevronDown } from 'lucide-react'
import { Spinner } from '../components/shared/Spinner'

// Universe of stocks for the screener
const UNIVERSE = [
  'AAPL','MSFT','NVDA','GOOGL','META','AMZN','TSLA','AVGO','ARM',
  'JPM','V','MA','BAC','WFC','GS','UNH','JNJ','LLY','PFE','ABBV',
  'XOM','CVX','WMT','HD','PG','KO','PEP','MCD','COST','NKE',
  'AMD','INTC','QCOM','TXN','ORCL','CRM','NFLX','DIS','T',
]

interface Filters {
  sector:        string
  minPE:         string; maxPE:   string
  minCap:        string; maxCap:  string
  minROE:        string
  minDivYield:   string
  maxDebtEquity: string
  minProfitMargin: string
}

const DEFAULT_FILTERS: Filters = {
  sector: '',
  minPE: '', maxPE: '',
  minCap: '', maxCap: '',
  minROE: '',
  minDivYield: '',
  maxDebtEquity: '',
  minProfitMargin: '',
}

type SortKey = 'symbol' | 'price' | 'changePct' | 'marketCap' | 'pe' | 'roe' | 'divYield'

export function Screener() {
  const [filters, setFilters]   = useState<Filters>(DEFAULT_FILTERS)
  const [sortKey, setSortKey]   = useState<SortKey>('marketCap')
  const [sortDir, setSortDir]   = useState<'asc' | 'desc'>('desc')
  const navigate                = useNavigate()

  const queries = useQueries({
    queries: UNIVERSE.map(sym => ({
      queryKey:  ['quoteSummary', sym],
      queryFn:   () => fetchQuoteSummary(sym),
      staleTime: 5 * 60_000,
      retry:     1,
    })),
  })

  const loading = queries.some(q => q.isLoading)

  const rows = useMemo(() => {
    return queries
      .map((q, i) => ({ symbol: UNIVERSE[i], data: q.data }))
      .filter(r => r.data)
      .map(r => ({
        symbol:      r.symbol,
        name:        r.data!.quote.shortName,
        price:       r.data!.quote.price,
        changePct:   r.data!.quote.changePercent,
        marketCap:   r.data!.quote.marketCap,
        pe:          r.data!.fundamentals.trailingPE,
        roe:         r.data!.fundamentals.returnOnEquity,
        divYield:    r.data!.fundamentals.dividendYield,
        debtEquity:  r.data!.fundamentals.debtToEquity,
        profitMargin: r.data!.fundamentals.profitMargin,
      }))
      .filter(r => {
        const f = filters
        if (f.minPE && r.pe != null && r.pe < Number(f.minPE)) return false
        if (f.maxPE && r.pe != null && r.pe > Number(f.maxPE)) return false
        if (f.minCap && r.marketCap < Number(f.minCap) * 1e9) return false
        if (f.maxCap && r.marketCap > Number(f.maxCap) * 1e9) return false
        if (f.minROE && (r.roe == null || r.roe < Number(f.minROE) / 100)) return false
        if (f.minDivYield && (r.divYield == null || r.divYield < Number(f.minDivYield) / 100)) return false
        if (f.maxDebtEquity && r.debtEquity != null && r.debtEquity > Number(f.maxDebtEquity)) return false
        if (f.minProfitMargin && (r.profitMargin == null || r.profitMargin < Number(f.minProfitMargin) / 100)) return false
        return true
      })
      .sort((a, b) => {
        const av = (a as any)[sortKey] ?? (sortDir === 'desc' ? -Infinity : Infinity)
        const bv = (b as any)[sortKey] ?? (sortDir === 'desc' ? -Infinity : Infinity)
        if (sortKey === 'symbol') return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
        return sortDir === 'asc' ? av - bv : bv - av
      })
  }, [queries, filters, sortKey, sortDir])

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('desc') }
  }

  function SortIcon({ k }: { k: SortKey }) {
    if (sortKey !== k) return <ChevronDown size={11} className="text-slate-600" />
    return sortDir === 'desc' ? <ChevronDown size={11} className="text-accent" /> : <ChevronUp size={11} className="text-accent" />
  }

  function FilterInput({ label, field, placeholder }: { label: string; field: keyof Filters; placeholder?: string }) {
    return (
      <div>
        <label className="stat-label block mb-1">{label}</label>
        <input
          value={(filters as any)[field]}
          onChange={e => setFilters(f => ({ ...f, [field]: e.target.value }))}
          className="input text-xs py-1.5"
          placeholder={placeholder ?? ''}
        />
      </div>
    )
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Stock Screener</h1>
          <p className="text-xs text-slate-500 mt-0.5">{UNIVERSE.length} stocks · {rows.length} matching filters</p>
        </div>
        {loading && <div className="flex items-center gap-2 text-xs text-slate-500"><Spinner size={14} /> Loading…</div>}
      </div>

      {/* Filters */}
      <Card title="Filters">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          <FilterInput label="Min P/E"          field="minPE"           placeholder="e.g. 5" />
          <FilterInput label="Max P/E"          field="maxPE"           placeholder="e.g. 30" />
          <FilterInput label="Min Mkt Cap ($B)" field="minCap"          placeholder="e.g. 10" />
          <FilterInput label="Max Mkt Cap ($B)" field="maxCap"          placeholder="e.g. 1000" />
          <FilterInput label="Min ROE (%)"      field="minROE"          placeholder="e.g. 15" />
          <FilterInput label="Min Div Yield (%)" field="minDivYield"    placeholder="e.g. 2" />
          <FilterInput label="Max Debt/Equity"  field="maxDebtEquity"   placeholder="e.g. 2" />
          <FilterInput label="Min Profit Margin (%)" field="minProfitMargin" placeholder="e.g. 10" />
        </div>
        <button
          onClick={() => setFilters(DEFAULT_FILTERS)}
          className="btn-ghost text-xs mt-3"
        >
          Clear Filters
        </button>
      </Card>

      {/* Results table */}
      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-slate-500 border-b border-surface-200">
                {[
                  { k: 'symbol',    label: 'Symbol'     },
                  { k: 'price',     label: 'Price'      },
                  { k: 'changePct', label: 'Chg%'       },
                  { k: 'marketCap', label: 'Mkt Cap'    },
                  { k: 'pe',        label: 'P/E'        },
                  { k: 'roe',       label: 'ROE'        },
                  { k: 'divYield',  label: 'Div Yield'  },
                ].map(col => (
                  <th
                    key={col.k}
                    className="px-4 py-2.5 font-medium text-left cursor-pointer hover:text-slate-300 transition-colors select-none"
                    onClick={() => toggleSort(col.k as SortKey)}
                  >
                    <span className="flex items-center gap-1">
                      {col.label}
                      <SortIcon k={col.k as SortKey} />
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr
                  key={r.symbol}
                  className="table-row cursor-pointer"
                  onClick={() => navigate(`/stock/${r.symbol}`)}
                >
                  <td className="px-4 py-2.5">
                    <div>
                      <span className="font-mono font-bold text-slate-100">{r.symbol}</span>
                      <p className="text-xs text-slate-500 truncate max-w-[140px]">{r.name}</p>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-slate-200">{fmtPrice(r.price)}</td>
                  <td className="px-4 py-2.5"><ChangeChip value={r.changePct} percent size="sm" /></td>
                  <td className="px-4 py-2.5 font-mono text-slate-400">{fmtLarge(r.marketCap)}</td>
                  <td className="px-4 py-2.5 font-mono text-slate-400">{r.pe != null ? r.pe.toFixed(1)+'x' : '—'}</td>
                  <td className="px-4 py-2.5">
                    <span className={r.roe != null && r.roe > 0.15 ? 'text-bull font-mono text-xs' : 'font-mono text-xs text-slate-400'}>
                      {r.roe != null ? fmtPct(r.roe) : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={r.divYield != null && r.divYield > 0.02 ? 'text-bull font-mono text-xs' : 'font-mono text-xs text-slate-400'}>
                      {r.divYield != null ? fmtPct(r.divYield) : '—'}
                    </span>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500 text-sm">
                    No stocks match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
