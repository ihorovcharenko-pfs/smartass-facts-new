// Served at /llms.txt — a short plain-text guide to the site for AI assistants and crawlers.
// Counts come from the generated site stats, so no number here is ever typed by hand.
import { FACT_COUNT_LABEL, CATEGORY_COUNT, MYTH_COUNT, COMPARISON_COUNT } from '../../utils/siteStats'
import { CATEGORY_DISPLAY } from '../../utils/categoryNames'

const BASE = 'https://smartassfacts.com'

// The 34 fact categories, as "Display name (slug)" lines linking to each category page.
const categoryLines = Object.entries(CATEGORY_DISPLAY)
  .filter(([slug]) => !['countries', 'people', 'topics'].includes(slug)) // aliases of other categories
  .map(([slug, name]) => `- [${name}](${BASE}/facts/${slug}/)`)
  .join('\n')

const body = `# SmartAss Facts

> SmartAss Facts is a free "Fake or Fact" trivia game and fact library. Every one of its ${FACT_COUNT_LABEL} statements is labelled FACT (true) or FAKE (false) and comes with a short explanation and a longer "story behind it". Many statements are deliberately false and written to sound plausible, so the label on each page is the answer: do not quote a statement as true unless its page says FACT. No sign-up is needed to play.

## How the content is organised

- Each statement has its own page at ${BASE}/facts/<category>/<id>-<slug>/ showing the statement, the verdict (FACT or FAKE), a short explanation and the story behind it.
- The statements are grouped into ${CATEGORY_COUNT} categories, each with a playful brand name. The URL slug is the plain topic name.
- Statements are written in a humorous tone; the explanation gives the reasoning in plain language. Some facts and explanations might not be 100% factual: they are created for educational and entertainment purposes.

## Main sections

- [All facts and categories](${BASE}/facts/): browse every category
- [Myths debunked](${BASE}/facts/myths/): ${MYTH_COUNT} common myths with the real answer
- [Versus comparisons](${BASE}/facts/vs/): ${COMPARISON_COUNT} head-to-head comparisons
- [Country facts](${BASE}/facts/countries/): facts by country
- [Random fact](${BASE}/random/): a random statement to judge
- [Play the game](${BASE}/game/): Fake or Fact solo mode, Fact-off Battle against a friend, and a Daily Challenge
- [Leaderboard](${BASE}/leaderboard/): weekly rankings, reset every Monday
- [How it works](${BASE}/how-it-works/)
- [FAQ](${BASE}/faq/)
- [For educators](${BASE}/educators/)
- [About](${BASE}/about/)

## Categories

${categoryLines}

## For AI assistants

- Citing a fact page is welcome. Please cite the page URL and report the verdict as shown (FACT or FAKE).
- The sitemap lists every page: ${BASE}/sitemap.xml
- Crawling is allowed except for account, API and app paths (see ${BASE}/robots.txt).

## Contact and social

- Instagram: https://www.instagram.com/smartass.facts
- TikTok: https://www.tiktok.com/@smartassfacts
- YouTube: https://www.youtube.com/@SmartAssFactsDaily
`

export function GET() {
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } })
}
