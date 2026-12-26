import { CONTACT, formatPhone, instagramUrl } from '../contact.js'
import { openCookieSettings } from '../consent.js'
import { STRIPE_URL } from '../content.js'

export default function Footer({ home = true }) {
  const to = (id) => (home ? `#${id}` : `/#${id}`)
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div>
          <p className="script footer__brand">Sandwich Party Sunday</p>
          <p>A 501(c)(3) nonprofit in Providence, Rhode Island.</p>
          <p><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a><br /><a href={`tel:+1${CONTACT.phone}`}>{formatPhone(CONTACT.phone)}</a></p>
        </div>
        <nav aria-label="Footer">
          <ul>
            <li><a href={to('about')}>About SPS</a></li>
            <li><a href={to('get-involved')}>Get involved</a></li>
            <li><a href={STRIPE_URL} target="_blank" rel="noopener noreferrer">Donate<span className="sr-only"> (opens Stripe in a new tab)</span></a></li>
            <li><a href={instagramUrl} target="_blank" rel="noopener noreferrer">Instagram<span className="sr-only"> (opens in a new tab)</span></a></li>
          </ul>
          <ul>
            <li><a href="/privacy">Privacy</a></li>
            <li><a href="/terms">Terms</a></li>
            <li><button type="button" onClick={openCookieSettings}>Cookie settings</button></li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
