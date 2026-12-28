// /facts/[category] — server-rendered category listing. Page 1 of the fact list
// is fetched on the server so search engines see the content directly.
import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import BreadcrumbJsonLd from '@/components/BreadcrumbJsonLd'
import CategoryPage from '@/components/CategoryPage'
import { getFactsByCategoryServer } from '@/services/serverData'
import { getDisplayName, CATEGORY_DISPLAY } from '@/utils/categoryNames'
import { getCategoryCopy } from '@/utils/categoryCopy'

type Params = { params: Promise<{ category: string }> }

// Render each page once on first request, then serve the cached copy (refreshed at most hourly).
export const revalidate = 3600
export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category } = await params
  const copy = getCategoryCopy(category)
  const displayName = getDisplayName(category)
  const data = await getFactsByCategoryServer(category, 1)
  const thin = data === null || data.total < 5
  return {
    // Lead with the searched keyword ("Music Facts"), not the branded
    // saCategory name ("Offbeat Brilliance") — that's what queries match.
    title: `${copy?.plain ?? displayName} Trivia & Myths Debunked | SmartAss Facts`,
    description: copy?.description
      ?? `Surprising ${displayName} facts — can you tell which are real and which are fake?`,
    alternates: { canonical: `https://smartassfacts.com/facts/${category}/` },
    ...(thin && { robots: { index: false, follow: true } }),
  }
}

// "Famous People", "famous%20people", "Pets & Animals" -> "famous-people", "pets-animals"
const toCategorySlug = (raw: string) =>
  decodeURIComponent(raw).toLowerCase().replace(/[\s&/]+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '')

export default async function Page({ params }: Params) {
  const { category } = await params
  // Old links with spaces/capitals/&: one redirect to the real category page (no duplicate pages).
  const clean = toCategorySlug(category)
  if (clean !== category && clean in CATEGORY_DISPLAY) permanentRedirect(`/facts/${clean}/`)
  const initialData = await getFactsByCategoryServer(category, 1)
  // Unknown category = the API said 404. Return a real 404 (not an empty 200 page, which Google calls a soft 404).
  if (initialData === null) notFound()
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'All Facts', url: 'https://smartassfacts.com/facts/' },
          { name: getCategoryCopy(category)?.plain ?? getDisplayName(category) },
        ]}
      />
      <CategoryPage categorySlug={category} initialData={initialData} />
    </>
  )
}
