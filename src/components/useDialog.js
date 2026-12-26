import { useEffect, useRef } from 'react'
import { byKeyboard, returnFocus } from '../returnFocus.js'

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

// Modal behavior shared by the menu and the contact sheet: focus moves in,
// Tab stays in, Escape closes, page scroll locks, focus returns on close.
// Set skipReturn.current = true when closing because the visitor followed a link.
export default function useDialog(open, onClose) {
  const panel = useRef(null)
  const skipReturn = useRef(false)
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    if (!open) return
    const goBack = returnFocus()
    const root = document.documentElement
    skipReturn.current = false
    root.classList.add('is-locked')
    // With a keyboard, start on the close button. With a mouse or a finger, start on the
    // panel itself, so no focus ring flashes up that nobody asked for.
    const keys = byKeyboard()
    const raf = requestAnimationFrame(() => (keys ? panel.current?.querySelector('[data-autofocus]') : panel.current)?.focus({ preventScroll: true, focusVisible: keys }))
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close.current() }
      if (e.key !== 'Tab' || !panel.current) return
      const items = [...panel.current.querySelectorAll(FOCUSABLE)].filter((el) => el.checkVisibility?.() ?? true)
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const inside = panel.current.contains(document.activeElement)
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current || !inside)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && (document.activeElement === last || !inside)) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    // Android's back button closes it, instead of leaving the site
    const back = 'CloseWatcher' in window ? new CloseWatcher() : null
    if (back) back.onclose = () => close.current()
    return () => {
      back?.destroy()
      cancelAnimationFrame(raf)
      root.classList.remove('is-locked')
      document.removeEventListener('keydown', onKey)
      if (!skipReturn.current) goBack()
    }
  }, [open])

  return { panel, skipReturn }
}
