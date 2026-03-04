import type { NewsItem } from '../types/news'

// Argaam news via /argaam/* proxy (see vite.config.ts -> forwardToArgaam)
const BASE = '/argaam'

interface ArgaamArticleItem {
  ArticleId:         number
  ArticleTitle:      string
  ArticleUrl:        string
  PublishedDateTime: string
  CategoryName:      string
  AuthorName:        string
}

interface ArgaamResponse {
  articleList?: ArgaamArticleItem[]
  Articles?:    ArgaamArticleItem[]
  data?:        ArgaamArticleItem[]
}

function toTimestamp(s: string): number {
  try { return Math.floor(new Date(s).getTime() / 1000) } catch { return 0 }
}

/**
 * Fetch latest Saudi market news from Argaam.
 * Returns NewsItem[] — same shape as Yahoo Finance news — so existing NewsCard works.
 * Falls back gracefully to [] if Argaam is unreachable.
 */
export async function fetchArgaamNews(lang: 'ar' | 'en' = 'en'): Promise<NewsItem[]> {
  try {
    const url = `${BASE}/${lang}/feeds/articles-list?pageIndex=1&pageSize=20`
    const res = await fetch(url, { headers: { Accept: 'application/json' } })
    if (!res.ok) return []
    const json: ArgaamResponse = await res.json()
    const articles = json.articleList ?? json.Articles ?? json.data ?? []
    return articles.map((a) => ({
      uuid:                String(a.ArticleId),
      title:               a.ArticleTitle  ?? '',
      publisher:           a.AuthorName    ?? `Argaam ${lang.toUpperCase()}`,
      link:                a.ArticleUrl    ?? `https://www.argaam.com/${lang}`,
      providerPublishTime: toTimestamp(a.PublishedDateTime),
      type:                'STORY' as const,
      relatedTickers:      [],
    }))
  } catch {
    return []
  }
}
