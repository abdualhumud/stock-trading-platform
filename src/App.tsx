import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AppShell }           from './components/layout/AppShell'
import { Dashboard }          from './pages/Dashboard'
import { StockDetail }        from './pages/StockDetail'
import { MarketIntelligence } from './pages/MarketIntelligence'
import { Calendar }           from './pages/Calendar'
import { Portfolio }          from './pages/Portfolio'
import { Screener }           from './pages/Screener'
import { Alerts }             from './pages/Alerts'
import { SaudiMarket }        from './pages/SaudiMarket'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60 * 1000,
      gcTime:    10 * 60 * 1000,
      retry:     1,
      refetchOnWindowFocus: false,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppShell />}>
            <Route index                element={<Dashboard />} />
            <Route path="stock/:symbol" element={<StockDetail />} />
            <Route path="intelligence"  element={<MarketIntelligence />} />
            <Route path="calendar"      element={<Calendar />} />
            <Route path="portfolio"     element={<Portfolio />} />
            <Route path="screener"      element={<Screener />} />
            <Route path="alerts"        element={<Alerts />} />
            <Route path="saudi"         element={<SaudiMarket />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}