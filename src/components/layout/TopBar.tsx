import { Bell, Menu } from 'lucide-react'
import { SearchBar } from '../shared/SearchBar'
import { useUIStore } from '../../store/uiStore'
import { useAlertStore } from '../../store/alertStore'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLiveQuote } from '../../hooks/useQuoteSummary'

function MarketStatus() {
  const now = new Date()
  const day = now.getUTCDay()
  const hour = now.getUTCHours()
  const minute = now.getUTCMinutes()
  const mins = hour * 60 + minute
  // NYSE: 14:30-21:00 UTC, Mon-Fri
  const isOpen = day >= 1 && day <= 5 && mins >= 870 && mins < 1260
  const isPre  = day >= 1 && day <= 5 && mins >= 570 && mins < 870
  const isPost = day >= 1 && day <= 5 && mins >= 1260 && mins < 1440

  const label = isOpen ? 'Market Open' : isPre ? 'Pre-Market' : isPost ? 'After Hours' : 'Market Closed'
  const cls   = isOpen ? 'text-bull' : isPre || isPost ? 'text-amber-400' : 'text-slate-500'

  return (
    <div className="flex items-center gap-1.5">
      <span className={`w-1.5 h-1.5 rounded-full ${isOpen ? 'bg-bull animate-pulse' : isPre || isPost ? 'bg-amber-400' : 'bg-slate-500'}`} />
      <span className={`text-xs font-medium ${cls}`}>{label}</span>
    </div>
  )
}

function TasiTicker() {
  const { data } = useLiveQuote('^TASI')
  if (!data?.price) return null
  const pct = (data.changePercent ?? 0) * 100
  const isUp = pct >= 0
  return (
    <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-200 border border-surface-100">
      <span className="text-[10px] font-mono text-slate-500 uppercase">TASI</span>
      <span className="text-xs font-mono font-semibold text-slate-100">
        {data.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </span>
      <span className={`text-[10px] font-mono ${isUp ? 'text-bull' : 'text-bear'}`}>
        {isUp ? '+' : ''}{pct.toFixed(2)}%
      </span>
    </div>
  )
}

export function TopBar() {
  const { setSidebarOpen, sidebarOpen } = useUIStore()
  const { alerts } = useAlertStore()
  const triggered = alerts.filter(a => a.status === 'triggered').length
  const navigate = useNavigate()
  const [showAlerts, setShowAlerts] = useState(false)

  return (
    <header className="h-14 flex items-center gap-4 px-4 border-b border-surface-200 bg-surface-300 flex-shrink-0">
      {/* Mobile menu toggle */}
      <button
        className="md:hidden btn-ghost p-1.5"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <Menu size={16} />
      </button>

      <SearchBar />
      <TasiTicker />

      <div className="flex-1" />

      <MarketStatus />

      {/* Notification bell */}
      <div className="relative">
        <button
          className="btn-ghost p-2 relative"
          onClick={() => { navigate('/alerts'); setShowAlerts(false) }}
        >
          <Bell size={16} />
          {triggered > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-bear text-white text-[10px] font-bold flex items-center justify-center">
              {triggered}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}