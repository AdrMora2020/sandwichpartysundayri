import { StrictMode, startTransition } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { canDraw } from './components/useStage.js'
import { startAnalytics } from './consent.js'
import './index.css'
import './screen.js'

// The build writes the finished page into the HTML (see prerender in vite.config.js), so
// it shows before any of this has loaded. Then React takes over what is already there.
// The written page is the moving one. People who asked for less motion, and browsers
// without 3D, get the calm version drawn fresh in its place.
export function start(page) {
  startAnalytics() // does nothing unless this visitor already accepted
  const root = document.getElementById('root')
  const app = <StrictMode>{page}</StrictMode>
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (root.firstElementChild && !calm && canDraw()) startTransition(() => { hydrateRoot(root, app) }) // a transition, so taps and scrolling go first
  else createRoot(root).render(app)
}
