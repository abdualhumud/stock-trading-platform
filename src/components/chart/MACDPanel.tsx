import {
  ResponsiveContainer, ComposedChart, Bar, Line,
  ReferenceLine, Tooltip, XAxis, YAxis,
} from 'recharts'
import type { MACDPoint } from '../../types/indicator'
import { fmtDate } from '../../lib/utils/format'

interface Props { data: MACDPoint[] }

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null
  const d = payload[0]?.payload as MACDPoint
  return (
    <div className="bg-surface-100 border border-surface-200 rounded-lg px-3 py-2 text-xs space-y-1">
      <div className="text-slate-400">{fmtDate(d.time)}</div>
      <div className="font-mono text-blue-400">MACD: {d.macd?.toFixed(3)}</div>
      <div className="font-mono text-orange-400">Signal: {d.signal?.toFixed(3)}</div>
      <div className={`font-mono font-bold ${d.histogram >= 0 ? 'text-bull' : 'text-bear'}`}>
        Hist: {d.histogram?.toFixed(3)}
      </div>
    </div>
  )
}

export function MACDPanel({ data }: Props) {
  const last = data[data.length - 1]

  return (
    <div className="h-24 w-full">
      <div className="flex items-center gap-3 mb-1">
        <span className="text-xs text-slate-500 font-medium">MACD (12,26,9)</span>
        {last && (
          <>
            <span className="font-mono text-xs text-blue-400">{last.macd.toFixed(3)}</span>
            <span className="font-mono text-xs text-orange-400">{last.signal.toFixed(3)}</span>
            <span className={`font-mono text-xs font-bold ${last.histogram >= 0 ? 'text-bull' : 'text-bear'}`}>
              {last.histogram >= 0 ? '+' : ''}{last.histogram.toFixed(3)}
            </span>
          </>
        )}
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 2, right: 4, left: -20, bottom: 2 }}>
          <XAxis dataKey="time" hide />
          <YAxis tick={{ fill: '#475569', fontSize: 10 }} width={35} />
          <ReferenceLine y={0} stroke="#334155" strokeOpacity={0.6} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="histogram" fill="#22c55e" isAnimationActive={false}
            shape={(props: any) => {
              const { x, y, width, height, value } = props
              return <rect x={x} y={y} width={width} height={Math.abs(height)}
                fill={value >= 0 ? '#22c55e66' : '#ef444466'} />
            }}
          />
          <Line type="monotone" dataKey="macd"   stroke="#60a5fa" strokeWidth={1.5} dot={false} isAnimationActive={false} />
          <Line type="monotone" dataKey="signal" stroke="#f97316" strokeWidth={1.5} dot={false} isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
