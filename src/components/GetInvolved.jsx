import { useState } from 'react'
import { MAP_URL, STRIPE_URL, SUNDAY } from '../content.js'
import { travel } from '../scrollTo.js'
import Builder from './Builder.jsx'
import ContactForm from './ContactForm.jsx'
import Photo from './Photo.jsx'
import Reveal from './Reveal.jsx'
import { ClockIcon, ExternalIcon, PinIcon } from './Icons.jsx'

export default function GetInvolved() {
  const [interest, setInterest] = useState('')
  const [draft, setDraft] = useState('')

  const choose = (value) => {
    setInterest(value)
    travel(document.getElementById('form'))
    document.getElementById('f-name').focus({ preventScroll: true })
  }

  return (
    <section className="section section--pb section--below-drip" id="get-involved" aria-labelledby="involved-h">
      <div className="wrap">
        <h2 className="h2" id="involved-h">Get involved</h2>

        <Builder onDone={(text) => { setDraft(text); choose('contribute') }} />

        <div className="paths">
          <div className="path path--grape" id="sunday">
            <h3 tabIndex={-1}>Join us Sunday</h3>
            <p>Come for lunch, come to help, or both.</p>
            <dl>
              <div><dt><ClockIcon size={22} /><span className="sr-only">When</span></dt><dd>{SUNDAY.when}</dd></div>
              <div><dt><PinIcon size={22} /><span className="sr-only">Where</span></dt><dd>{SUNDAY.where}<br />{SUNDAY.address}</dd></div>
            </dl>
            <a className="btn btn--punch" href={MAP_URL} target="_blank" rel="noopener noreferrer">Get directions<span className="sr-only"> (opens Google Maps in a new tab)</span> <ExternalIcon size={18} /></a>
          </div>

          <div className="path path--cream">
            <h3>Support</h3>
            <p>Give money through Stripe, or donate supplies like peanut butter.</p>
            <div className="path__row">
              <a className="btn btn--grape" href={STRIPE_URL} target="_blank" rel="noopener noreferrer">Donate<span className="sr-only"> (opens Stripe in a new tab)</span> <ExternalIcon size={18} /></a>
              <button type="button" className="btn btn--line" onClick={() => choose('supplies')}>Donate supplies</button>
            </div>
          </div>

          <div className="path path--photo">
            <Photo name="friends" sizes="(max-width: 1099px) 92vw, 400px" alt="Two friends in purple Sandwich Party Sunday shirts and food prep gloves throwing up hand signs and having a laugh." />
          </div>
        </div>

        <div className="join" id="form">
          <ContactForm interest={interest} setInterest={setInterest} draft={draft} />
          <Reveal className="join__photo">
            <Photo name="peace" sizes="(max-width: 899px) 1px, 420px" alt="Two friends with their arms around each other, flashing peace signs behind a table full of packed lunch bags." />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
