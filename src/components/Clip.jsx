import { useEffect, useRef, useState } from 'react'
import Photo from './Photo.jsx'
import { PauseIcon, PlayIcon } from './Icons.jsx'

// A short silent loop on top of its own first frame. It plays only while it is on
// screen, always has a pause button, and waits to be asked when someone has
// reduced motion or data saving on. The still's alt text describes it.
export default function Clip({ src, still, alt, sizes }) {
  const video = useRef(null)
  const choice = useRef(null) // what the visitor last pressed: true, false, or nothing yet
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const v = video.current
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData
    const watch = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && (choice.current ?? !calm)) v.play().catch(() => {}) // Low Power Mode says no: the button stays on Play
      else v.pause()
    }, { threshold: 0.35 })
    watch.observe(v)
    return () => watch.disconnect()
  }, [])

  const toggle = () => {
    const v = video.current
    choice.current = v.paused
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }

  return (
    <div className="clip">
      <Photo name={still} alt={alt} sizes={sizes} />
      <video
        ref={video} src={src} width="720" height="900" muted loop playsInline preload="none"
        disablePictureInPicture disableRemotePlayback aria-hidden="true" tabIndex={-1}
        className={started ? 'is-on' : undefined}
        onPlaying={() => { setPlaying(true); setStarted(true) }} onPause={() => setPlaying(false)}
      />
      <button type="button" className="clip__btn" aria-label={playing ? 'Pause video' : 'Play video'} onClick={toggle}>
        {playing ? <PauseIcon size={24} /> : <PlayIcon size={24} />}
      </button>
    </div>
  )
}
