import { useEffect, useRef } from 'react'
import {
  createChart,
  CrosshairMode,
  CandlestickSeries,
  HistogramSeries,
  LineSeries,
  createSeriesMarkers,
  type IChartApi,
  type ISeriesApi,
  type CandlestickData,
  type Time,
  type UTCTimestamp,
  type SeriesMarker,
} from 'lightweight-charts'
import type { OHLCV } from '../../types/stock'
import type { IndicatorSet } from '../../types/indicator'
import type { PatternResult } from '../../types/pattern'
import { useChartStore } from '../../store/chartStore'

interface Props {
  candles:    OHLCV[]
  indicators: IndicatorSet | null
  patterns:   PatternResult[]
}

const C = {
  bg:       '#0f172a',
  grid:     '#1e293b',
  text:     '#64748b',
  up:       '#26a69a',
  dn:       '#ef5350',
  volUp:    '#26a69a33',
  volDn:    '#ef535033',
}

export function MainChart({ candles, indicators, patterns }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef     = useRef<IChartApi | null>(null)
  const seriesRef    = useRef<{
    candle?:  ISeriesApi<'Candlestick'>
    volume?:  ISeriesApi<'Histogram'>
    sma20?:   ISeriesApi<'Line'>
    sma50?:   ISeriesApi<'Line'>
    ema12?:   ISeriesApi<'Line'>
    bbU?:     ISeriesApi<'Line'>
    bbM?:     ISeriesApi<'Line'>
    bbL?:     ISeriesApi<'Line'>
  }>({})

  const { overlays } = useChartStore()

  useEffect(() => {
    if (!containerRef.current) return

    const chart = createChart(containerRef.current, {
      layout: {
        background:  { color: C.bg },
        textColor:   C.text,
        fontFamily:  "'JetBrains Mono', monospace",
        fontSize:    11,
      },
      grid: {
        vertLines: { color: C.grid, style: 1 },
        horzLines: { color: C.grid, style: 1 },
      },
      crosshair: {
        mode:     CrosshairMode.Normal,
        vertLine: { color: '#475569', width: 1, style: 2 },
        horzLine: { color: '#475569', width: 1, style: 2 },
      },
      rightPriceScale: {
        borderColor:  '#1e293b',
        textColor:    C.text,
        scaleMargins: { top: 0.05, bottom: 0.2 },
      },
      timeScale: {
        borderColor:    '#1e293b',
        timeVisible:    true,
        secondsVisible: false,
      },
    })

    const candle = chart.addSeries(CandlestickSeries, {
      upColor:         C.up,
      downColor:       C.dn,
      borderUpColor:   C.up,
      borderDownColor: C.dn,
      wickUpColor:     C.up,
      wickDownColor:   C.dn,
    })

    const volume = chart.addSeries(HistogramSeries, {
      priceFormat:  { type: 'volume' },
      priceScaleId: 'volume',
    })
    chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } })

    seriesRef.current = { candle, volume }
    chartRef.current  = chart

    const ro = new ResizeObserver(() => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width:  containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        })
      }
    })
    ro.observe(containerRef.current)

    return () => {
      ro.disconnect()
      chart.remove()
      chartRef.current  = null
      seriesRef.current = {}
    }
  }, [])

  useEffect(() => {
    const { candle, volume } = seriesRef.current
    if (!candle || !volume || !candles.length) return

    candle.setData(candles.map(c => ({
      time:  c.time as UTCTimestamp,
      open:  c.open,
      high:  c.high,
      low:   c.low,
      close: c.close,
    } as CandlestickData<Time>)))

    volume.setData(candles.map(c => ({
      time:  c.time as UTCTimestamp,
      value: c.volume,
      color: c.close >= c.open ? C.volUp : C.volDn,
    })))

    if (patterns.length) {
      const markers: SeriesMarker<Time>[] = patterns.map(p => ({
        time:     p.time as UTCTimestamp,
        position: p.bias === 'bullish' ? 'belowBar' as const : p.bias === 'bearish' ? 'aboveBar' as const : 'inBar' as const,
        color:    p.bias === 'bullish' ? '#22c55e' : p.bias === 'bearish' ? '#ef4444' : '#a78bfa',
        shape:    p.bias === 'bullish' ? 'arrowUp' as const : p.bias === 'bearish' ? 'arrowDown' as const : 'circle' as const,
        text:     p.name,
        size:     1,
      }))
      createSeriesMarkers(candle, markers)
    }

    chartRef.current?.timeScale().fitContent()
  }, [candles, patterns])

  useEffect(() => {
    const chart = chartRef.current
    if (!chart || !indicators) return
    const s = seriesRef.current

    const addLine = (color: string, style = 0) =>
      chart.addSeries(LineSeries, {
        color, lineWidth: 1, lineStyle: style,
        priceLineVisible: false, lastValueVisible: false,
      })

    const toTime = (p: { time: number; value: number }) => ({ time: p.time as UTCTimestamp, value: p.value })

    // SMA 20
    if (overlays.sma20) {
      if (!s.sma20) s.sma20 = addLine('#fbbf24')
      s.sma20.setData(indicators.sma20.map(toTime))
    } else if (s.sma20) {
      try { chart.removeSeries(s.sma20) } catch { /**/ }
      s.sma20 = undefined
    }
    // SMA 50
    if (overlays.sma50) {
      if (!s.sma50) s.sma50 = addLine('#60a5fa')
      s.sma50.setData(indicators.sma50.map(toTime))
    } else if (s.sma50) {
      try { chart.removeSeries(s.sma50) } catch { /**/ }
      s.sma50 = undefined
    }
    // EMA 12
    if (overlays.ema12) {
      if (!s.ema12) s.ema12 = addLine('#f472b6', 1)
      s.ema12.setData(indicators.ema12.map(toTime))
    } else if (s.ema12) {
      try { chart.removeSeries(s.ema12) } catch { /**/ }
      s.ema12 = undefined
    }
    // Bollinger Bands
    if (overlays.bb) {
      if (!s.bbU) s.bbU = addLine('#a78bfa', 2)
      if (!s.bbM) s.bbM = addLine('#7c3aed')
      if (!s.bbL) s.bbL = addLine('#a78bfa', 2)
      s.bbU.setData(indicators.bb.map(p => ({ time: p.time as UTCTimestamp, value: p.upper })))
      s.bbM.setData(indicators.bb.map(p => ({ time: p.time as UTCTimestamp, value: p.middle })))
      s.bbL.setData(indicators.bb.map(p => ({ time: p.time as UTCTimestamp, value: p.lower })))
    } else {
      for (const key of ['bbU', 'bbM', 'bbL'] as const) {
        if (s[key]) {
          try { chart.removeSeries(s[key]!) } catch { /**/ }
          s[key] = undefined
        }
      }
    }
  }, [indicators, overlays])

  return (
    <div ref={containerRef} className="w-full h-full" style={{ minHeight: 320 }} />
  )
}
