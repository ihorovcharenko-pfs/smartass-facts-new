'use client'

// Cookie consent banner. Shown to every visitor until they choose; the choice is
// stored in localStorage and drives Google consent mode (see utils/consent.ts and
// components/Analytics.tsx). "Cookie settings" in the footer reopens it.
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { getConsent, setConsent, OPEN_BANNER_EVENT, GAME_SCREEN_EVENT } from '../utils/consent'
import '../styles/CookieBanner.scss'

export default function CookieBanner() {
  // `wanted` = the visitor hasn't chosen yet (or reopened it). `open` = actually on screen.
  const [wanted, setWanted] = useState(false)
  const [gameResults, setGameResults] = useState(false)
  const [forced, setForced] = useState(false) // reopened on purpose ("Cookie settings"): always show
  const barRef = useRef<HTMLDivElement>(null)
  const rawPath = usePathname() || '/'
  const onGame = rawPath.replace(/\/$/, '') === '/game'
  // On /game the banner would sit on top of the FAKE / FACT buttons, so it waits until the
  // results screen (or until the player leaves /game). Nothing else changes: analytics stays
  // off until the visitor accepts, and every other page shows the banner as before.
  const open = wanted && (!onGame || gameResults || forced)

  useEffect(() => {
    if (getConsent() === null) setWanted(true)
    const reopen = () => { setForced(true); setWanted(true) }
    const gameScreen = (e: Event) => setGameResults(!!(e as CustomEvent<{ results: boolean }>).detail?.results)
    window.addEventListener(OPEN_BANNER_EVENT, reopen)
    window.addEventListener(GAME_SCREEN_EVENT, gameScreen)
    return () => {
      window.removeEventListener(OPEN_BANNER_EVENT, reopen)
      window.removeEventListener(GAME_SCREEN_EVENT, gameScreen)
    }
  }, [])

  // Leaving /game resets the per-game state.
  useEffect(() => { if (!onGame) { setGameResults(false); setForced(false) } }, [onGame])

  useEffect(() => {
    document.body.classList.toggle('has-cookie-banner', open)
    return () => document.body.classList.remove('has-cookie-banner')
  }, [open])

  // Publish the bar's height (--cookie-banner-h) so page layouts can reserve that space
  // and the game controls are never covered. Cleared as soon as the banner closes.
  useEffect(() => {
    const root = document.documentElement
    const el = barRef.current
    if (!open || !el) { root.style.removeProperty('--cookie-banner-h'); return }
    const publish = () => root.style.setProperty('--cookie-banner-h', `${Math.ceil(window.innerHeight - el.getBoundingClientRect().top)}px`)
    publish()
    const ro = new ResizeObserver(publish)
    ro.observe(el)
    window.addEventListener('resize', publish)
    return () => { ro.disconnect(); window.removeEventListener('resize', publish); root.style.removeProperty('--cookie-banner-h') }
  }, [open])

  if (!open) return null
  const choose = (v: 'granted' | 'denied') => { setConsent(v); setWanted(false); setForced(false) }

  return (
    <div ref={barRef} className="cookie-banner" role="dialog" aria-label="Cookie consent">
      <p className="cookie-banner__text">
        We use cookies to understand how the site is used and to improve it. Analytics only runs if you accept.{' '}
        <a href="/cookies/">Cookie Policy</a>
      </p>
      <div className="cookie-banner__buttons">
        <button className="cookie-banner__btn cookie-banner__btn--decline" onClick={() => choose('denied')}>Decline</button>
        <button className="cookie-banner__btn cookie-banner__btn--accept" onClick={() => choose('granted')}>Accept</button>
      </div>
    </div>
  )
}
