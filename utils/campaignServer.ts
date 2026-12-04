// Server-only: forward one campaign count to the API (Postgres). Used by proxy.ts
// (all events, via app/api/c/route.ts). No identifiers are sent or kept.
import type { Campaign, CampaignEvent } from './campaign'

const API = process.env.CAMPAIGN_API_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? 'https://api.smartassfacts.com'

export async function postCampaignEvent(e: CampaignEvent | `landing_${BrowserType}`, c: Campaign): Promise<void> {
  try {
    await fetch(`${API}/api/c`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ e, ...c }),
      signal: AbortSignal.timeout(3000),
    })
  } catch {
    /* counting is best-effort and must never affect the page */
  }
}

// Coarse "where did this landing come from" bucket. Derived from the user-agent for ONE request
// and immediately turned into a count; the user-agent itself is never stored, logged or forwarded.
export type BrowserType = 'tiktok_webview' | 'ios_safari' | 'android_chrome' | 'other' | 'bot'

const BOT_RE = /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|phantomjs|selenium|puppeteer|playwright|facebookexternalhit|embedly|curl\/|wget\/|python-|node-fetch|axios|go-http-client|okhttp\/|java\/|whatsapp|pinterest|monitor|uptime|pingdom/i
const TIKTOK_RE = /musical_ly|bytedancewebview|tiktok|aweme|ttwebview|trill/i
const OTHER_IOS_APP_RE = /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|DuckDuckGo|FBAN|FBAV|FB_IAB|Instagram|Snapchat|Line\/|Pinterest|LinkedIn|Twitter|MicroMessenger/i
const NOT_ANDROID_CHROME_RE = /; wv\)|Version\/[\d.]+ Chrome|EdgA|OPR\/|SamsungBrowser|FBAN|FBAV|Instagram|Snapchat|Line\/|MicroMessenger|YaBrowser|Firefox|UCBrowser|GSA\//i

export function classifyBrowser(ua: string): BrowserType {
  if (BOT_RE.test(ua)) return 'bot'
  if (TIKTOK_RE.test(ua)) return 'tiktok_webview'
  if (/iPhone|iPad|iPod/.test(ua) && /Version\/[\d.]+.*Mobile.*Safari\//.test(ua) && !OTHER_IOS_APP_RE.test(ua)) return 'ios_safari'
  if (/Android/.test(ua) && /Chrome\/[\d.]+/.test(ua) && !NOT_ANDROID_CHROME_RE.test(ua)) return 'android_chrome'
  return 'other'
}
