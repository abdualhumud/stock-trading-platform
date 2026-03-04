import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, TrendingUp, Newspaper, Calendar,
  Briefcase, SlidersHorizontal, BellRing, ChevronLeft,
  ChevronRight, Activity, Globe,
} from 'lucide-react'
import { useWatchlistStore } from '../../store/watchlistStore'
import { useUIStore } from '../../store/uiStore'
import { useLiveQuote } from '../../hooks/useQuoteSummary'
import { isSaudiSymbol } from '../../constants/saudiStocks'
import { ChangeChip } from '../shared/ChangeChip'

const NAV = [
  { to: '/',             icon: LayoutDashboard,    label: 'Dashboard' },
  { to: '/intelligence', icon: Newspaper,           label: 'Intelligence' },
  { to: '/calendar',     icon: Calendar,            label: 'Calendar' },
  { to: '/saudi',        icon: Globe,               label: 'Saudi Market' },
  { to: '/portfolio',    icon: Briefcase,           label: 'Portfolio' },
  { to: '/screener',     icon: SlidersHorizontal,   label: 'Screener' },
  { to: '/alerts',       icon: BellRing,            label: 'Alerts' },
]

function WatchlistItem({ symbol }: { symbol: string }) {
  const { data } = useLiveQuote(symbol)
  const navigate = useNavigate()
  const price = data?.price ?? 0
  const changePct = (data?.changePercent ?? 0) * 100
  const isSaudi = isSaudiSymbol(symbol)
  const priceStr = price > 0 ? (isSaudi ? `${price.toFixed(2)} SAR` : `$${price.toFixed(2)}`) : '…'

  return (
    <button
      onClick={() => navigate(`/stock/${symbol}`)}
      className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-surface-200 transition-colors group"
    >
      <div className="flex items-center gap-2">
        <Activity size={12} className="text-slate-600 group-hover:text-accent transition-colors" />
        <span className="font-mono text-xs font-bold text-slate-300">{symbol}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="font-mono text-xs text-slate-200">{priceStr}</span>
        {price > 0 && <ChangeChip value={changePct} percent size="sm" showIcon={false} />}
      </div>
    </button>
  )
}

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useUIStore()
  const { symbols } = useWatchlistStore()

  return (
    <aside className={`
      flex-shrink-0 flex flex-col border-r border-surface-200
      transition-all duration-300 ease-in-out
      ${sidebarOpen ? 'w-56' : 'w-14'}
      bg-surface-300 h-full overflow-hidden
    `}>
      {/* Logo */}
      <div className={`flex items-center h-14 px-3 border-b border-surface-200 ${sidebarOpen ? 'justify-between' : 'justify-center'}`}>
        {sidebarOpen && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center">
              <TrendingUp size={14} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="font-bold text-sm text-slate-100">AlphaTerminal</span>
          </div>
        )}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-surface-200 transition-colors"
        >
          {sidebarOpen ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `
              flex items-center gap-3 px-2 py-2 rounded-lg text-sm font-medium
              transition-colors duration-150 group
              ${isActive
                ? 'bg-accent/20 text-indigo-300'
                : 'text-slate-400 hover:text-white hover:bg-surface-200'
              }
            `}
          >
            <Icon size={16} className="flex-shrink-0" />
            {sidebarOpen && <span>{label}</span>}
          </NavLink>
        ))}

        {/* Watchlist section */}
        {sidebarOpen && (
          <div className="pt-4">
            <p className="section-title px-2 mb-2">Watchlist</p>
            <div className="space-y-0.5">
              {symbols.map(s => <WatchlistItem key={s} symbol={s} />)}
            </div>
          </div>
        )}
      </nav>

      {/* Footer */}
      {sidebarOpen && (
        <div className="px-3 py-3 border-t border-surface-200">
          <p className="text-xs text-slate-600 text-center">Data: Yahoo Finance · Argaam</p>
        </div>
      )}
    </aside>
  )
}
