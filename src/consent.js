// Analytics choice. Nothing is measured until someone presses Accept.
// The answer is kept in this browser's localStorage under KEY, not in a cookie.
const KEY = 'sps-analytics-choice'
const CHANGE = 'sps:consent'
const OPEN = 'sps:consent-open'
let memory = null // used when storage is blocked, lasts for the visit

export function getConsent() {
  if (typeof window === 'undefined') return null
  try {
    const v = localStorage.getItem(KEY)
    return v === 'accepted' || v === 'declined' ? v : memory
  } catch { return memory }
}

export function setConsent(value) {
  memory = value
  try { localStorage.setItem(KEY, value) } catch { /* private mode: memory only */ }
  window.dispatchEvent(new Event(CHANGE))
  startAnalytics()
}

let started = false
export async function startAnalytics() {
  if (started || getConsent() !== 'accepted') return
  started = true
  const { inject } = await import('@vercel/analytics')
  // beforeSend keeps honoring a later Decline without a page reload.
  inject({ beforeSend: (event) => (getConsent() === 'accepted' ? event : null) })
}

export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN))
export const onConsentChange = (fn) => { window.addEventListener(CHANGE, fn); return () => window.removeEventListener(CHANGE, fn) }
export const onCookieSettings = (fn) => { window.addEventListener(OPEN, fn); return () => window.removeEventListener(OPEN, fn) }
