import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/* ─── Yahoo Finance crumb-auth proxy ──────────────────────────────────────────
 *
 *  Yahoo Finance now requires a short-lived "crumb" token + session cookies for
 *  all v7/v10 quote endpoints.  This plugin fetches and caches those, then
 *  injects them into every proxied /yf/* request.
 *
 *  Session refresh strategy:
 *    1. Hit https://fc.yahoo.com  →  collects A1/GUC/etc. cookies
 *    2. Hit https://finance.yahoo.com  →  may add more cookies
 *    3. Hit query1.../v1/test/getcrumb  →  get crumb string
 *    4. Cache for 25 min; auto-retry on 401.
 * ─────────────────────────────────────────────────────────────────────────── */

const UA = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
  'AppleWebKit/537.36 (KHTML, like Gecko)',
  'Chrome/122.0.0.0 Safari/537.36',
].join(' ')

interface Session { crumb: string; cookies: string; at: number }
const sess: Session = { crumb: '', cookies: '', at: 0 }
const TTL = 25 * 60_000   // 25 min

function extractSetCookies(res: Response): string[] {
  if (typeof (res.headers as any).getSetCookie === 'function') {
    return (res.headers as any).getSetCookie() as string[]
  }
  const raw = res.headers.get('set-cookie') ?? ''
  return raw ? raw.split(/,(?=\s*[A-Za-z_-]+=)/) : []
}

function parseCookies(setCookieLines: string[]): Record<string, string> {
  const jar: Record<string, string> = {}
  for (const line of setCookieLines) {
    const kv = line.split(';')[0]
    const eq = kv.indexOf('=')
    if (eq > 0) jar[kv.slice(0, eq).trim()] = kv.slice(eq + 1).trim()
  }
  return jar
}

function jarToString(jar: Record<string, string>): string {
  return Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ')
}

async function fetchWithJar(
  startUrl: string,
  jar: Record<string, string>,
  extraHeaders: Record<string, string> = {},
): Promise<Response> {
  let url = startUrl
  for (let hop = 0; hop < 12; hop++) {
    const res = await fetch(url, {
      redirect: 'manual',
      headers: {
        'User-Agent': UA,
        'Accept': 'text/html,application/xhtml+xml,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cookie': jarToString(jar),
        ...extraHeaders,
      },
    })
    Object.assign(jar, parseCookies(extractSetCookies(res)))
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location')
      if (!loc) return res
      url = new URL(loc, url).href
      continue
    }
    return res
  }
  throw new Error(`Too many redirects from ${startUrl}`)
}

async function refreshSession(): Promise<void> {
  const jar: Record<string, string> = {}
  try { await fetchWithJar('https://fc.yahoo.com', jar) } catch { /* best-effort */ }
  try { await fetchWithJar('https://finance.yahoo.com', jar) } catch { /* best-effort */ }
  const cookieStr = jarToString(jar)
  let crumb = ''
  for (const host of ['query1.finance.yahoo.com', 'query2.finance.yahoo.com']) {
    try {
      const res = await fetch(`https://${host}/v1/test/getcrumb`, {
        headers: {
          'User-Agent': UA,
          'Accept': '*/*',
          'Cookie': cookieStr,
          'Referer': 'https://finance.yahoo.com/',
        },
      })
      if (res.ok) {
        const text = (await res.text()).trim()
        if (text && text !== 'null' && text.length < 50 && !text.startsWith('<')) {
          crumb = text
          break
        }
      }
    } catch { /* try next host */ }
  }
  sess.cookies = cookieStr
  sess.crumb   = crumb
  sess.at      = Date.now()
  const cookieKeys = Object.keys(jar).join(', ') || 'none'
  console.log(`\n[YF Proxy] Session refreshed -- crumb: ${crumb ? crumb.slice(0, 8) + '...' : 'EMPTY (fundamentals may be unavailable)'} | cookies: ${cookieKeys}\n`)
}

async function forwardToYF(yfPath: string, nodeRes: any, attempt = 1): Promise<void> {
  const sep = yfPath.includes('?') ? '&' : '?'
  const url  = sess.crumb
    ? `https://query1.finance.yahoo.com${yfPath}${sep}crumb=${encodeURIComponent(sess.crumb)}`
    : `https://query1.finance.yahoo.com${yfPath}`
  const upstream = await fetch(url, {
    headers: {
      'User-Agent': UA,
      'Accept': 'application/json, */*',
      'Accept-Language': 'en-US,en;q=0.9',
      'Cookie': sess.cookies,
      'Referer': 'https://finance.yahoo.com/',
      'Origin': 'https://finance.yahoo.com',
    },
  })
  if (upstream.status === 401 && attempt === 1) {
    console.warn('[YF Proxy] 401 -- refreshing session and retrying...')
    try { await refreshSession() } catch {}
    return forwardToYF(yfPath, nodeRes, 2)
  }
  const body = await upstream.arrayBuffer()
  nodeRes.statusCode = upstream.status
  nodeRes.setHeader('Content-Type', upstream.headers.get('content-type') ?? 'application/json')
  nodeRes.setHeader('Access-Control-Allow-Origin', '*')
  nodeRes.end(Buffer.from(body))
}

async function forwardToArgaam(argaamPath: string, nodeRes: any): Promise<void> {
  const url = `https://www.argaam.com${argaamPath}`
  try {
    const upstream = await fetch(url, {
      headers: {
        'User-Agent': UA,
        'Accept': 'application/json, application/xml, text/xml, */*',
        'Accept-Language': 'ar,en;q=0.9',
        'Referer': 'https://www.argaam.com/',
      },
    })
    const body = await upstream.arrayBuffer()
    nodeRes.statusCode = upstream.status
    nodeRes.setHeader('Content-Type', upstream.headers.get('content-type') ?? 'application/json')
    nodeRes.setHeader('Access-Control-Allow-Origin', '*')
    nodeRes.end(Buffer.from(body))
  } catch (err) {
    nodeRes.statusCode = 502
    nodeRes.setHeader('Content-Type', 'application/json')
    nodeRes.end(JSON.stringify({ error: 'Argaam unavailable', detail: String(err) }))
  }
}

const yfPlugin: Plugin = {
  name: 'yf-crumb-proxy',

  configureServer(server) {
    refreshSession().catch(e => console.error('[YF Proxy] Initial session error:', e))

    server.middlewares.use(async (req, res, next) => {
      if (req.url?.startsWith('/argaam/')) {
        const argaamPath = req.url.slice(7)
        try {
          await forwardToArgaam(argaamPath, res)
        } catch (err) {
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Argaam proxy error', detail: String(err) }))
        }
        return
      }

      if (!req.url?.startsWith('/yf/')) return next()

      if (!sess.crumb || Date.now() - sess.at > TTL) {
        try { await refreshSession() } catch (e) {
          console.error('[YF Proxy] Session refresh failed:', e)
        }
      }

      const yfPath = req.url.slice(3)

      try {
        await forwardToYF(yfPath, res)
      } catch (err) {
        console.error('[YF Proxy] Upstream error:', err)
        res.statusCode = 502
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ error: 'Proxy error', detail: String(err) }))
      }
    })
  },
}

export default defineConfig({
  plugins: [react(), yfPlugin],
})
