export function fmt(n: number | null | undefined, digits = 2): string {
  if (n == null || isNaN(n)) return '—'
  return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

export function fmtPct(n: number | null | undefined, digits = 2): string {
  if (n == null || isNaN(n)) return '—'
  return `${n >= 0 ? '+' : ''}${(n * 100).toFixed(digits)}%`
}

export function fmtLarge(n: number | null | undefined, prefix = '$'): string {
  if (n == null || isNaN(n)) return '—'
  if (n >= 1e12) return `${prefix}${(n / 1e12).toFixed(2)}T`
  if (n >= 1e9)  return `${prefix}${(n / 1e9).toFixed(2)}B`
  if (n >= 1e6)  return `${prefix}${(n / 1e6).toFixed(2)}M`
  if (n >= 1e3)  return `${prefix}${(n / 1e3).toFixed(1)}K`
  return `${prefix}${n.toFixed(2)}`
}

/** Format a Saudi Riyal amount: e.g. 26.72 → "26.72 SAR" */
export function fmtSAR(n: number | null | undefined): string {
  if (n == null || isNaN(n)) return '—'
  return `${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} SAR`
}

export function fmtVolume(n: number | null | undefined): string {
  if (n == null || isNaN(n)) return '—'
  if (n >= 1e9)  return `${(n / 1e9).toFixed(2)}B`
  if (n >= 1e6)  return `${(n / 1e6).toFixed(2)}M`
  if (n >= 1e3)  return `${(n / 1e3).toFixed(1)}K`
  return String(n)
}

export function fmtPrice(n: number | null | undefined, currency = 'USD'): string {
  if (n == null || isNaN(n)) return '—'
  return n.toLocaleString('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: n >= 100 ? 2 : n >= 1 ? 2 : 4,
    maximumFractionDigits: n >= 100 ? 2 : n >= 1 ? 2 : 4,
  })
}

export function fmtDate(ts: number | string): string {
  if (!ts) return '—'
  const d = typeof ts === 'number' ? new Date(ts * 1000) : new Date(ts)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function fmtTimeAgo(ts: number): string {
  const diff = Date.now() / 1000 - ts
  if (diff < 60)    return 'just now'
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}
