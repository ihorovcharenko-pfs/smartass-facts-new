// Same-origin endpoint the browser beacons landing, game and progress events to.
// Validates and sanitises, then forwards the counts to the API (landings also get a coarse browser-type count). Always answers 204; nothing is returned or stored
// about the caller.
import { normalizeCampaign, GAME_EVENTS, type CampaignEvent } from '@/utils/campaign'
import { postCampaignEvent, classifyBrowser } from '@/utils/campaignServer'

export async function POST(req: Request) {
  try {
    // The user-agent is only inspected here, for this one request. It is reduced to a coarse
    // bucket (tiktok_webview / ios_safari / android_chrome / other / bot) and then discarded.
    const browser = classifyBrowser(req.headers.get('user-agent') ?? '')
    const b = JSON.parse(await req.text())
    const e = b?.e
    const campaign = normalizeCampaign(b?.s, b?.m, b?.c)
    if (!campaign) return new Response(null, { status: 204 })
    if (e === 'landing') {
      // Bots/headless browsers are NOT counted as landings; they only show in their own column.
      if (browser !== 'bot') await postCampaignEvent('landing', campaign)
      await postCampaignEvent(`landing_${browser}`, campaign)
    } else if (GAME_EVENTS.includes(e) && browser !== 'bot') {
      await postCampaignEvent(e as CampaignEvent, campaign)
    }
  } catch {
    /* malformed beacon: ignore */
  }
  return new Response(null, { status: 204 })
}
