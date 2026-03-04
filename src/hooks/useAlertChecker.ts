import { useEffect } from 'react'
import { useAlertStore } from '../store/alertStore'
import type { PatternResult } from '../types/pattern'

export function useAlertChecker(
  symbol: string,
  price: number,
  changePct: number,
  patterns: PatternResult[],
) {
  const { alerts, triggerAlert } = useAlertStore()

  useEffect(() => {
    if (!price) return
    const activeAlerts = alerts.filter(a => a.symbol === symbol && a.status === 'active')

    activeAlerts.forEach(alert => {
      let shouldTrigger = false

      switch (alert.type) {
        case 'price_above':       shouldTrigger = price >= alert.value; break
        case 'price_below':       shouldTrigger = price <= alert.value; break
        case 'change_pct_above':  shouldTrigger = changePct >= alert.value; break
        case 'change_pct_below':  shouldTrigger = changePct <= -alert.value; break
        case 'pattern':
          shouldTrigger = patterns.some(
            p => p.name === alert.patternName && p.index === patterns.length - 1,
          )
          break
      }

      if (shouldTrigger) {
        triggerAlert(alert.id)
        // Browser notification
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(`Alert: ${symbol}`, {
            body: alert.message,
            icon: '/favicon.svg',
          })
        }
      }
    })
  }, [price, patterns])
}
