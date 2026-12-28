// /facts/[category]/[slug] — server-rendered single fact page (the long-tail SEO
// pages). Fetches the fact AND decrypts its answer on the server, so the full
// statement + verdict are in the initial HTML.
import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import BreadcrumbJsonLd from '@/components/BreadcrumbJsonLd'
import FactJsonLd from '@/components/FactJsonLd'
import FactDetailPage from '@/components/FactDetailPage'
import { getFactByIdServer } from '@/services/serverData'
import { decryptAnswer } from '@/utils/decryption'
import { getDisplayName, buildFactSlug, categoryToSlug } from '@/utils/categoryNames'
import { buildFactTitle } from '@/utils/factTitle'

type Params = { params: Promise<{ category: string; slug: string }> }

const parseId = (slug: string) => parseInt(slug.split('-')[0], 10)

// Facts removed from the quiz. Their old URLs must 404 (the cached API response for them can outlive the delete).
const RETIRED_FACT_IDS = new Set([3801, 4452, 4808])

// The one true URL of a fact: category and slug come from the fact itself, never from the
// request. Anything else (truncated slugs, "famous people", old wording) redirects here, so a fact
// has exactly one URL instead of dozens of duplicates.
const canonicalPathFor = (fact: { id: number; category: string; saFact: string }) =>
  `/facts/${categoryToSlug(fact.category)}/${buildFactSlug(fact.id, fact.saFact)}/`

// Render each page once on first request, then serve the cached copy (refreshed at most hourly).
export const revalidate = 3600
export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const id = parseId(slug)
  if (isNaN(id) || RETIRED_FACT_IDS.has(id)) return { title: 'Fact not found | SmartAss Facts' }
  const data = await getFactByIdServer(id)
  if (!data) return { title: 'Fact not found | SmartAss Facts' }
  return {
    title: buildFactTitle(data.fact.saFact),
    description: data.fact.explanation?.slice(0, 155) || undefined,
    alternates: { canonical: `https://smartassfacts.com${canonicalPathFor({ ...data.fact, id })}` },
  }
}

export default async function Page({ params }: Params) {
  const { category, slug } = await params
  const id = parseId(slug)
  if (isNaN(id) || RETIRED_FACT_IDS.has(id)) notFound()
  // getFactByIdServer here hits the same cached/memoized fetch as generateMetadata.
  const data = await getFactByIdServer(id)

  if (!data) notFound()

  // Wrong category, truncated or old slug, "<id>-untitled": send to the fact's one real URL.
  const canonicalPath = canonicalPathFor({ ...data.fact, id })
  if (`/facts/${category}/${slug}/` !== canonicalPath) permanentRedirect(canonicalPath)

  let initialIsReal: boolean | null = null
  try {
    initialIsReal = await decryptAnswer(data.fact.answer)
  } catch {
    initialIsReal = null
  }

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'All Facts', url: 'https://smartassfacts.com/facts/' },
          { name: getDisplayName(category), url: `https://smartassfacts.com/facts/${category}/` },
          { name: data.fact.saFact },
        ]}
      />
      <FactJsonLd
        url={`https://smartassfacts.com/facts/${category}/${slug}/`}
        statement={data.fact.saFact}
        explanation={data.fact.explanation}
        isReal={initialIsReal}
      />
      <FactDetailPage
        categorySlug={category}
        factSlug={slug}
        initialFact={data.fact}
        initialRelated={data.related}
        initialIsReal={initialIsReal}
      />
    </>
  )
}
