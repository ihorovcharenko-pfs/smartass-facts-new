// Route path constants. In the old Vite SPA these lived in Router.tsx; with
// Next's file-system routing that router is gone, so the constants live here.
export const PRIVACY_PATH = '/privacy'
export const TERMS_PATH = '/terms'
export const COOKIE_PATH = '/cookies'
export const ABOUT_PATH = '/about'
export const FAQ_PATH = '/faq'
export const HOW_PATH = '/how-it-works'
export const LEADERBOARD_PATH = '/leaderboard'
export const ROOM_PATH = '/room'
export const MYTHS_PATH = '/myths'
export const FACTS_PATH = '/facts'
export const RANDOM_PATH = '/random'
export const VS_PATH = '/vs'
export const EDUCATORS_PATH = '/educators'

// Canonical internal URLs end in a slash (trailingSlash: true). Use this for every href so crawlers
// and visitors land on the page directly instead of via a 308 redirect.
export const withSlash = (p: string) => (p === '/' || p.endsWith('/') || p.includes('?') || p.includes('#') ? p : p + '/')
