import { useState } from 'react'
import { GIFTS, SPONSORS } from '../content.js'
import Photo from './Photo.jsx'
import Reveal from './Reveal.jsx'

// If a logo file is missing, the sponsor's name takes its place.
function Logo({ name, slug }) {
  const [lost, setLost] = useState(false)
  if (lost) return <span>{name}</span>
  return <img src={`/sponsors/${slug}.webp`} alt={name} loading="lazy" decoding="async" onError={() => setLost(true)} />
}

export default function Sponsors() {
  return (
    <section className="section" id="sponsors" aria-labelledby="sponsors-h">
      <div className="wrap">
        <div className="gifts">
          <div className="gifts__say">
            <h2 className="h2" id="sponsors-h">Thank you to our sponsors</h2>
            <p>We are grateful to everyone who shows up for this community.</p>
          </div>
          {GIFTS.map((g) => (
            <Reveal as="figure" className="gift" key={g.photo}>
              <Photo name={g.photo} sizes="(max-width: 699px) 90vw, (max-width: 899px) 45vw, 390px" alt={g.alt} />
              <figcaption><strong>{g.what}</strong>{g.who}<span>{g.date}</span></figcaption>
            </Reveal>
          ))}
        </div>
        <ul className="sponsors" role="list">
          {SPONSORS.map((s) => <li key={s.slug}><Logo {...s} /></li>)}
        </ul>
      </div>
    </section>
  )
}
