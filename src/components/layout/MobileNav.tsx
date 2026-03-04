import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Newspaper, Briefcase, SlidersHorizontal, Globe } from 'lucide-react'

const TABS = [
  { to: '/',             icon: LayoutDashboard,  label: 'Dashboard' },
  { to: '/intelligence', icon: Newspaper,         label: 'Intel' },
  { to: '/saudi',        icon: Globe,             label: 'Saudi' },
  { to: '/portfolio',    icon: Briefcase,         label: 'Portfolio' },
  { to: '/screener',     icon: SlidersHorizontal, label: 'Screener' },
]

export function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-300 border-t border-surface-200 flex">
      {TABS.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) => `
            flex-1 flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium
            transition-colors
            ${isActive ? 'text-indigo-300' : 'text-slate-500'}
          `}
        >
          <Icon size={20} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
