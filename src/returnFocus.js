// Where focus goes back to when a menu or dialog closes. Safari doesn't focus a
// button when it is clicked, so the last thing pressed is remembered as well.
let pressed = null
let keys = false
if (typeof document !== 'undefined') { // the build has none
  document.addEventListener('keydown', () => { keys = true }, true)
  document.addEventListener('pointerdown', () => { keys = false }, true)
  document.addEventListener('click', (e) => {
    pressed = e.target.closest?.('button, a[href]') ?? null
    if (e.detail === 0) keys = true // pressed by a screen reader
  }, true)
}

// Is the visitor using a keyboard right now?
export const byKeyboard = () => keys

// Call it on open. It hands back the function to call on close.
export function returnFocus() {
  const spots = [pressed, document.activeElement]
  return () => spots.find((el) => el?.isConnected && el !== document.body)?.focus()
}
