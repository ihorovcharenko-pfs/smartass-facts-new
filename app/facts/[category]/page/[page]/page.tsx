// /facts/[category]/page/[n] — pages 2 and up of a category's fact list, so that every fact has a
// real link pointing to it. Page 1 lives at /facts/[category]/.
import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import BreadcrumbJsonLd from '@/components/BreadcrumbJsonLd'
import CategoryPage from '@/components/CategoryPage'
import { getFactsByCategoryServer } from '@/services/serverData'
import { getDisplayName } from '@/utils/categoryNames'
import { getCategoryCopy } from '@/utils/categoryCopy'

type Params = { params: Promise<{ category: string; page: string }> }

export const revalidate = 3600
export function generateStaticParams() {
  return []
}

// Whole numbers only: "02", "abc" or "0" are not pages.
const parsePage = (raw: string) => (/^[1-9][0-9]{0,3}$/.test(raw) ? Number(raw) : null)

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category, page } = await params
  const n = parsePage(page)
  const name = getCategoryCopy(category)?.plain ?? getDisplayName(category)
  return {
    title: `${name} Facts, Page ${n ?? ''} | SmartAss Facts`,
    description: `Page ${n ?? ''} of our ${name} facts. Can you tell which are real and which are fake?`,
    alternates: { canonical: `https://smartassfacts.com/facts/${category}/page/${n}/` },
  }
}

export default async function Page({ params }: Params) {
  const { category, page } = await params
  const n = parsePage(page)
  if (n === null) notFound()
  if (n === 1) permanentRedirect(`/facts/${category}/`)
  const initialData = await getFactsByCategoryServer(category, n)
  if (initialData === null || initialData.facts.length === 0) notFound()
  const name = getCategoryCopy(category)?.plain ?? getDisplayName(category)
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'All Facts', url: 'https://smartassfacts.com/facts/' },
          { name, url: `https://smartassfacts.com/facts/${category}/` },
          { name: `Page ${n}` },
        ]}
      />
      <CategoryPage categorySlug={category} initialData={initialData} />
    </>
  )
}
