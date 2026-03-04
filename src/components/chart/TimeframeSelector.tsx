import { TIMEFRAMES, type Timeframe } from '../../constants/timeframes'
import { useChartStore } from '../../store/chartStore'

export function TimeframeSelector() {
  const { timeframe, setTimeframe } = useChartStore()

  return (
    <div className="flex items-center gap-0.5 bg-surface-200 rounded-lg p-0.5">
      {TIMEFRAMES.map(tf => (
        <button
          key={tf.label}
          onClick={() => setTimeframe(tf)}
          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
            timeframe.label === tf.label
              ? 'bg-accent text-white shadow'
              : 'text-slate-400 hover:text-white hover:bg-surface-100'
          }`}
        >
          {tf.label}
        </button>
      ))}
    </div>
  )
}
