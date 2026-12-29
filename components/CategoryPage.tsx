'use client'

import Link from 'next/link'
import { useApp } from '../context/AppContext'
import type { CategoryPageFact, CategoryPageResponse } from '../services/clientService'
import { getDisplayName, buildFactSlug } from '../utils/categoryNames'
import { getCategoryCopy } from '../utils/categoryCopy'
import '../styles/CategoryPage.scss'
import { withSlash } from './paths'

export default function CategoryPage({
  categorySlug,
  initialData = null,
}: {
  categorySlug: string
  initialData?: CategoryPageResponse | null
}) {
  const { navigate, onPlayClick } = useApp()
  // Everything comes from the server: each page of the list has its own address, so there is no
  // client-side fetching or page state here.
  const facts = initialData?.facts ?? []
  const total = initialData?.total ?? 0
  const pages = initialData?.pages ?? 1
  const page = initialData?.page ?? 1
  const pageHref = (n: number) => (n === 1 ? `/facts/${categorySlug}/` : `/facts/${categorySlug}/page/${n}/`)

  const displayName = getDisplayName(categorySlug)
  const copy = getCategoryCopy(categorySlug)
  // H1 leads with the searched keyword ("Music Facts"); the branded saCategory
  // name ("Offbeat Brilliance") stays visible as a tagline.
  const h1 = copy ? `${copy.plain} Facts` : displayName

  if (facts.length === 0) {
    return (
      <div className="cat-page">
        <div className="cat-page__empty">
          <p>No facts found for this category.</p>
          <a href="/facts/" className="cat-page__back-link" onClick={e => { e.preventDefault(); navigate('/facts') }}>
            ← Browse all facts
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="cat-page">
      <nav className="cat-page__breadcrumb" aria-label="breadcrumb">
        <a href="/facts/" onClick={e => { e.preventDefault(); navigate('/facts') }}>All Facts</a>
        <span className="cat-page__sep">›</span>
        <span>{copy?.plain ?? displayName}</span>
      </nav>

      <div className="cat-page__header">
        <h1 className="cat-page__h1">{h1}</h1>
        <span className="cat-page__count">{total} facts</span>
      </div>
      {copy && (
        <>
          <p className="cat-page__aka">aka &ldquo;{displayName}&rdquo;</p>
          <p className="cat-page__intro">{copy.intro}</p>
        </>
      )}

      <div className="cat-page__list">
        {facts.map(fact => {
          const factSlug = buildFactSlug(fact.id, fact.saFact)
          const factPath = `/facts/${categorySlug}/${factSlug}`
          return (
            <a
              key={fact.id}
              href={withSlash(factPath)}
              className="cat-page__fact"
              onClick={e => { e.preventDefault(); navigate(factPath) }}
            >
              <span className="cat-page__fact-text">{fact.saFact}</span>
              <span className={`cat-page__verdict ${fact.answer ? 'cat-page__verdict--true' : 'cat-page__verdict--false'}`}>
                {fact.answer ? '✓ FACT' : '✗ FAKE'}
              </span>
            </a>
          )
        })}
      </div>

      {pages > 1 && (
        <nav className="cat-page__pagination" aria-label="Pages">
          {page > 1 && (
            <Link className="cat-page__page-btn" href={pageHref(page - 1)} prefetch={false} rel="prev">← Prev</Link>
          )}
          {Array.from({ length: pages }, (_, i) => i + 1).map(n =>
            n === page ? (
              <span key={n} className="cat-page__page-btn cat-page__page-btn--current" aria-current="page">{n}</span>
            ) : (
              <Link key={n} className="cat-page__page-btn" href={pageHref(n)} prefetch={false}>{n}</Link>
            )
          )}
          {page < pages && (
            <Link className="cat-page__page-btn" href={pageHref(page + 1)} prefetch={false} rel="next">Next →</Link>
          )}
        </nav>
      )}

      <div className="cat-page__cta">
        <button className="cat-page__play-btn" onClick={() => onPlayClick(displayName)}>
          🎮 Play SmartAss Facts
        </button>
        <a href="/facts/" className="cat-page__all-link" onClick={e => { e.preventDefault(); navigate('/facts') }}>
          Browse all categories →
        </a>
      </div>
    </div>
  )
}
