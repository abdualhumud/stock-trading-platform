import { type ReactNode } from 'react'

interface Props {
  children: ReactNode
  className?: string
  title?: string
  action?: ReactNode
  padding?: boolean
}

export function Card({ children, className = '', title, action, padding = true }: Props) {
  return (
    <div className={`card ${padding ? 'p-4' : ''} ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between mb-3">
          {title && <h3 className="section-title">{title}</h3>}
          {action && <div className="flex-shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </div>
  )
}
