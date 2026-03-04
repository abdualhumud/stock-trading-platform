import { useChartStore } from '../../store/chartStore'

const OVERLAYS = [
  { key: 'sma20'  as const, label: 'SMA 20',   color: '#fbbf24' },
  { key: 'sma50'  as const, label: 'SMA 50',   color: '#60a5fa' },
  { key: 'ema12'  as const, label: 'EMA 12',   color: '#f472b6' },
  { key: 'bb'     as const, label: 'BB',        color: '#a78bfa' },
  { key: 'rsi'    as const, label: 'RSI',       color: '#34d399' },
  { key: 'macd'   as const, label: 'MACD',      color: '#fb923c' },
  { key: 'volume' as const, label: 'Volume',    color: '#64748b' },
]

export function IndicatorToolbar() {
  const { overlays, toggleOverlay } = useChartStore()

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {OVERLAYS.map(({ key, label, color }) => {
        const active = overlays[key]
        return (
          <button
            key={key}
            onClick={() => toggleOverlay(key)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-all ${
              active
                ? 'border-transparent text-white'
                : 'border-surface-100 text-slate-500 hover:border-slate-500 hover:text-slate-300'
            }`}
            style={active ? { background: color + '33', borderColor: color + '66', color } : undefined}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: active ? color : '#475569' }}
            />
            {label}
          </button>
        )
      })}
    </div>
  )
}
