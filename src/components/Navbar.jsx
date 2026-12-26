import { useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { NAV } from '../content.js'
import { goTo } from '../scrollTo.js'
import useDialog from './useDialog.js'
import { MenuIcon } from './Icons.jsx'
import Menu from './Menu.jsx'

// The section being read: the last one whose top has passed the middle of the screen
const reading = () => NAV.findLast(({ id }) => document.getElementById(id)?.getBoundingClientRect().top < window.innerHeight * 0.5)?.id
const fetchLunch = () => { new Image().src = '/logo/lunch-480.webp' } // so the picture in the menu is there when it opens

// On the home page links scroll. On /privacy and /terms they go back home first.
export default function Navbar({ home = true }) {
  const [open, setOpen] = useState(false)
  const [now, setNow] = useState()
  const [hidden, setHidden] = useState(false)
  const { panel, skipReturn } = useDialog(open, () => setOpen(false))
  const href = (id) => (home ? `#${id}` : `/#${id}`)

  // Steps out of the way while reading down, comes back on the way up.
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 8) return
      setHidden(y > last && y > window.innerHeight * 0.22)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const follow = (e, id) => {
    if (!home) return
    e.preventDefault()
    skipReturn.current = true
    setOpen(false)
    // wait for the scroll lock to lift
    requestAnimationFrame(() => requestAnimationFrame(() => goTo(id)))
  }

  return (
    <>
      <header className={`nav${hidden && !open ? ' is-hidden' : ''}`} onFocus={() => setHidden(false)}>
        <a href={home ? '#top' : '/'} className="nav__brand" onClick={(e) => follow(e, 'top')}>
          <img src="/logo/heart-96.webp" alt="" width="96" height="90" />
          <span>Sandwich Party Sunday</span>
        </a>
        <nav className="nav__links" aria-label="Main">
          {NAV.filter((l) => l.bar).map((l) => (
            <a key={l.id} href={href(l.id)} onClick={(e) => follow(e, l.id)}>{l.label}</a>
          ))}
        </nav>
        <button type="button" className="nav__toggle" aria-haspopup="dialog" aria-expanded={open}
          onPointerEnter={fetchLunch} onFocus={fetchLunch} onClick={() => { setNow(reading()); setOpen(true) }}>
          <MenuIcon size={22} /><span>Menu</span>
        </button>
      </header>

      <AnimatePresence>
        {open && <Menu key="menu" panel={panel} now={now} href={href} onFollow={follow} onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  )
}
