import { useState, useRef, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { searchSymbols } from '../../services/yahooFinance'
import { useNavigate } from 'react-router-dom'

export function SearchBar() {
  const [query, setQuery]   = useState('')
  const [open, setOpen]     = useState(false)
  const navigate            = useNavigate()
  const ref                 = useRef<HTMLDivElement>(null)

  const { data: results = [] } = useQuery({
    queryKey: ['search', query],
    queryFn:  () => searchSymbols(query),
    enabled:  query.length >= 1,
    staleTime: 30_000,
  })

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Keyboard shortcut: /
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === '/' && (e.target as HTMLElement).tagName !== 'INPUT') {
        e.preventDefault()
        document.getElementById('global-search')?.focus()
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  function select(symbol: string) {
    navigate(`/stock/${symbol}`)
    setQuery('')
    setOpen(false)
  }

  return (
    <div ref={ref} className="relative w-64 md:w-80">
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          id="global-search"
          className="input pl-8 pr-8 h-8 text-sm"
          placeholder="Search ticker… (/)"
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          autoComplete="off"
        />
        {query && (
          <button onClick={() => { setQuery(''); setOpen(false) }}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
            <X size={13} />
          </button>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="absolute top-full mt-1 w-full bg-surface-100 border border-surface-200 rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in">
          {results.map(r => (
            <button
              key={r.symbol}
              onClick={() => select(r.symbol)}
              className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-surface-200 transition-colors text-left"
            >
              <span className="font-mono font-bold text-sm text-slate-100 w-16 shrink-0">{r.symbol}</span>
              <span className="text-xs text-slate-400 truncate">{r.shortname}</span>
              <span className="ml-auto text-xs text-slate-600">{r.exchDisp}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
