import { useRef } from 'react'
import { useInView } from 'framer-motion'
import { FRIEND_QUOTES, FRIEND_VIDEOS, STORIES } from '../stories.js'
import { ExternalIcon } from './Icons.jsx'
import Thread from './Thread.jsx'

function Story({ s, lead }) {
  const ref = useRef(null)
  const near = useInView(ref, { margin: '-34% 0px -34% 0px' }) // on touch screens the bag in the middle opens
  return (
    <li ref={ref} className={`bag${lead ? ' bag--lead' : ''}${near ? ' is-near' : ''}`}>
      <img className="bag__lunch" src="/logo/lunch-480.webp" width="480" height="408" loading="lazy" decoding="async" alt="" />
      <div className="bag__paper">
        {s.image && <img src={s.image.src} alt={s.image.alt} loading="lazy" decoding="async" />}
        {lead && !s.image && <img className="bag__stamp" src="/logo/heart-560.webp" width="560" height="528" loading="lazy" decoding="async" alt="" />}
        <h3><a href={s.url} target="_blank" rel="noopener noreferrer">{s.headline || s.outlet}<span className="sr-only"> (opens in a new tab)</span></a></h3>
        <p className="bag__meta">
          <strong>{s.headline ? s.outlet : 'A feature on Sandwich Party Sunday'}</strong>
          {s.date && <span>{s.date}</span>}
        </p>
        <ExternalIcon size={20} className="bag__go" />
      </div>
    </li>
  )
}

function Friends() {
  if (!FRIEND_QUOTES.length && !FRIEND_VIDEOS.length) return null
  return (
    <div className="friends">
      <h3 className="h3">In our friends&rsquo; words</h3>
      {FRIEND_QUOTES.length > 0 && (
        <div className="quotes">
          {FRIEND_QUOTES.map((q) => (
            <figure key={q.quote} className="quote"><blockquote>&ldquo;{q.quote}&rdquo;</blockquote><figcaption>{q.name}</figcaption></figure>
          ))}
        </div>
      )}
      {FRIEND_VIDEOS.map((v) => (
        <figure key={v.src} className="friend-video" style={v.width && v.height ? { '--shape': v.width / v.height } : undefined}>
          <video controls preload="none" playsInline poster={v.poster} aria-label={v.title}>
            <source src={v.src} type="video/mp4" />
            {v.captions && <track kind="captions" src={v.captions} srcLang="en" label="English" default />}
          </video>
          <figcaption>{v.title}</figcaption>
          {v.transcript && <details><summary>Read the transcript</summary><p>{v.transcript}</p></details>}
        </figure>
      ))}
    </div>
  )
}

// Every story comes in a lunch bag, the way SPS hands out lunch.
export default function Stories() {
  return (
    <section className="section section--below-drip has-thread" id="stories" aria-labelledby="stories-h">
      <Thread route="stories" />
      <div className="wrap">
        <h2 className="h2" id="stories-h">Featured stories</h2>
        <ul className="bags" role="list">{STORIES.map((s, i) => <Story key={s.url} s={s} lead={i === 0} />)}</ul>
        <Friends />
      </div>
    </section>
  )
}
