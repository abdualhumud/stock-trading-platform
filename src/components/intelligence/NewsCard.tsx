import type { NewsItem } from '../../types/news'
import { fmtTimeAgo } from '../../lib/utils/format'
import { ExternalLink } from 'lucide-react'
import { SentimentBadge } from '../shared/Badge'

interface Props { item: NewsItem }

export function NewsCard({ item }: Props) {
  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-start gap-3 p-3 rounded-lg hover:bg-surface-200 transition-colors group"
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-200 group-hover:text-white transition-colors line-clamp-2 leading-snug">
          {item.title}
        </p>
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          <span className="text-xs text-slate-500">{item.publisher}</span>
          <span className="text-slate-700">·</span>
          <span className="text-xs text-slate-600">{fmtTimeAgo(item.providerPublishTime)}</span>
          {item.sentiment && <SentimentBadge label={item.sentiment} />}
        </div>
      </div>
      <ExternalLink size={13} className="text-slate-600 group-hover:text-slate-400 flex-shrink-0 mt-0.5" />
    </a>
  )
}
