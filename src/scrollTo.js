const TAKES_OVER = ['wheel', 'touchstart', 'pointerdown', 'keydown']
let cancel = () => {}

// Scrolls to something and makes sure it gets there. Safari drops a smooth scroll if the
// page changes height on the way, which would leave people stranded halfway. So once the page
// stops moving, it lands exactly, unless the visitor has started scrolling themselves.
// "Stopped" is judged by frames that were really drawn: a busy Chrome keeps scrolling without
// telling the page, and adds that distance to a landing made too early. So each landing is
// checked too, and it is only done when landing again moves nothing.
export function travel(el) {
  cancel()
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: calm ? 'instant' : 'smooth', block: 'start' })
  let last = -1
  let since = 0
  let still = 0
  let landings = 0
  let frame = 0
  const watch = (now) => {
    const y = window.scrollY
    if (y !== last) {
      last = y
      since = now
      still = 0
    } else if (++still >= 4 && now - since > 150) {
      el.scrollIntoView({ behavior: 'instant', block: 'start' })
      if (Math.abs(window.scrollY - y) < 2 || ++landings > 5) return cancel()
      last = -1
    }
    frame = requestAnimationFrame(watch)
  }
  frame = requestAnimationFrame(watch)
  cancel = () => {
    cancelAnimationFrame(frame)
    for (const e of TAKES_OVER) window.removeEventListener(e, cancel)
  }
  for (const e of TAKES_OVER) window.addEventListener(e, cancel, { passive: true })
}

// Moves to a section and puts focus on its heading, so keyboard and screen
// reader users land where sighted users do.
export function goTo(id) {
  const el = document.getElementById(id)
  if (!el) return false
  const target = el.querySelector('h1, h2, h3') || el
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
  target.focus({ preventScroll: true })
  // Scrolling up brings the menu bar back, so leave room for it above the heading.
  document.documentElement.classList.toggle('going-up', el.getBoundingClientRect().top < 0)
  travel(el)
  history.replaceState(null, '', id === 'top' ? location.pathname : `#${id}`)
  return true
}
