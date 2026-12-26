// Chrome on iPhone resizes the page every time its toolbar slides in or out, and
// every CSS height unit moves with it. Anything sized by the screen would change
// height above you and make what you are reading jump. So --tall remembers the
// tallest the screen has been, and only starts over for a real change: a new
// width, or losing more height than a toolbar takes. The CSS reads it in --screen.
const root = document.documentElement
let width = 0
let tall = 0

function measure() {
  if (root.clientWidth !== width || tall - root.clientHeight > 150) tall = 0
  width = root.clientWidth
  if (root.clientHeight <= tall) return
  tall = root.clientHeight
  root.style.setProperty('--tall', `${tall}px`)
}

measure()
window.addEventListener('resize', measure)
