import { ResponsiveContainer, LineChart, Line, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts'
import type { RSIPoint } from '../../types/indicator'
import { fmtDate } from '../../lib/utils/format'

interface Props { data: RSIPoint[] }

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-100 border border-surface-200 rounded-lg px-3 py-2 text-xs">
      <div className="text-slate-400">{fmtDate(payload[0].payload.time)}</div>
      <div className="font-mono font-bold text-slate-100">RSI: {payload[0].value?.toFixed(2)}</div>
    </div>
  )
}

export function RSIPanel({ data }: Props) {
  const last = data[data.length - 1]
  const val  = last?.value ?? 50
  const color = val >= 70 ? '#ef4444' : val <= 30 ? '#22c55e' : '#34d399'

  return (
    <div className="h-24 w-full">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xs text-slate-500 font-medium">RSI (14)</span>
        <span className="font-mono text-xs font-bold" style={{ color }}>
          {val.toFixed(1)}
          {val >= 70 && <span className="ml-1 text-bear text-[10px]">OB</span>}
          {val <= 30 && <span className="ml-1 text-bull text-[10px]">OS</span>}
        </span>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 2, right: 4, left: -20, bottom: 2 }}>
          <XAxis dataKey="time" hide />
          <YAxis domain={[0, 100]} ticks={[30, 50, 70]} tick={{ fill: '#475569', fontSize: 10 }} width={28} />
          <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="3 3" strokeOpacity={0.5} />
          <ReferenceLine y={30} stroke="#22c55e" strokeDasharray="3 3" strokeOpacity={0.5} />
          <ReferenceLine y={50} stroke="#334155" strokeDasharray="2 4" strokeOpacity={0.4} />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
