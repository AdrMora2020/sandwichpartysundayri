import { motion } from 'framer-motion'
import { Analytics } from '@vercel/analytics/react'
import Navbar from './components/Navbar.jsx'
import HeartReveal from './components/HeartReveal.jsx'
import AboutSPS from './components/AboutSPS.jsx'
import Founder from './components/Founder.jsx'
import { Science, Where, Vision, Donate, Connect } from './components/ContentSections.jsx'
import SponsorLogo from './components/SponsorLogo.jsx'
import Crumbs from './components/Crumbs.jsx'
import Marquee from './components/Marquee.jsx'
import Facts from './components/Facts.jsx'
import Flourishes from './components/Flourishes.jsx'
import ContactSheet from './components/ContactSheet.jsx'
import { CONTACT, formatPhone } from './contact.js'

/* Fade/rise-in wrapper for sections as they enter the viewport */
function Reveal({ children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  )
}

// slug = filename to drop into public/sponsors/ (e.g. papa-ginos.png)
const SPONSORS = [
  { name: 'Desires by Mikolay', slug: 'desires-by-mikolay' },
  { name: "Papa Gino's", slug: 'papa-ginos' },
  { name: 'Digital Document Solutions', slug: 'digital-document-solutions' },
  { name: "D'Angelo Grilled Sandwiches", slug: 'dangelo' },
  { name: 'Chipotle', slug: 'chipotle' },
  { name: 'Navigant Credit Union', slug: 'navigant' },
]

export default function App() {
  return (
    <div className="grain" id="top">
      <Navbar />
      <Flourishes />

      {/* 1. Scroll-driven heart hero */}
      <HeartReveal />

      {/* 2. Confucius quote */}
      <section className="section section--quote">
        <Crumbs variant={0} />
        <div className="wrap">
          <Reveal>
            <p className="quote__mark">
              &ldquo;Everything has beauty, but not everyone sees it&rdquo;
              <span className="quote__by">Confucius</span>
            </p>
          </Reveal>
        </div>
      </section>

      {/* Retro ribbon transition */}
      <Marquee tone="grape" />

      {/* 3. Mission statement */}
      <section className="section" id="mission">
        <Crumbs variant={1} />
        <div className="wrap">
          <Reveal>
            <span className="kicker">Our Mission</span>
            <h2 className="section__title">Mission Statement</h2>
          </Reveal>
          <div className="mission">
            <Reveal delay={0.05}>
              <div className="mission__body">
                <p>
                  At Sandwich Party Sunday (SPS), we believe that lasting change begins from within.
                  Through the simple act of sharing bagged lunches, we create opportunities for genuine
                  conversation and human connection with members of Rhode Island's poverty-stricken communities.
                </p>
                <p>
                  Each interaction is a chance to spark hope, joy, and the mindset shift that inspires personal
                  transformation. By fostering these positive inner changes, we help individuals align with the
                  resources and support they need to rise out of poverty.
                </p>
                <p>
                  Together, we're not just feeding people; we're nourishing spirits, rebuilding community, and
                  creating unity in Rhode Island.
                </p>
                <div className="mission__signoff">
                  <img className="mission__avatar" src="/team/lucas-johnson.png"
                    alt="Lucas Johnson, Executive Director of Sandwich Party Sunday"
                    onError={(e) => { e.currentTarget.style.display = 'none' }} />
                  <p className="mission__sig">Peace &amp; Love<br /><span>Lucas Johnson</span><small>Executive Director</small></p>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <aside className="mission__aside">
                <figure className="polaroid">
                  <img src="/team/founder-action.png" alt="Volunteers bagging lunches at a Sandwich Party Sunday in Rhode Island"
                    onError={(e) => { e.currentTarget.closest('.polaroid').style.display = 'none' }} />
                  <figcaption>Sunday mornings, Rhode Island</figcaption>
                </figure>
              </aside>
            </Reveal>
          </div>
        </div>
      </section>

      {/* By the numbers */}
      <Facts />

      {/* 4. About SPS: story, goals, in-action videos */}
      <AboutSPS />

      {/* 5. Meet the Founder: Lucas's story */}
      <Founder />

      {/* 6 to 8. Sidebar-linked sections */}
      <Science />
      <Where />
      <Vision />
      <Donate />

      {/* Ribbon into the thank-you */}
      <Marquee tone="punch" />

      {/* 9. Sponsors */}
      <section className="section section--sponsors" id="sponsors">
        <Crumbs variant={2} />
        <div className="wrap">
          <Reveal>
            <span className="kicker">Thank You</span>
            <h2 className="section__title">Sponsors</h2>
            <p style={{ maxWidth: '52ch', margin: '0 auto', color: 'var(--ink-soft)', fontSize: 18 }}>
              Thank you to all of the sponsors of Sandwich Party Sunday and contributing towards the change
              Sandwich Party Sunday is trying to create!
            </p>
          </Reveal>

          {/* Featured donation moment */}
          <Reveal delay={0.05}>
            <div className="donor-spotlight">
              <div className="donor-spotlight__photo">
                <img src="/photos/navigant-photo.jpg"
                  alt="Lucas Johnson accepting a $5,000 donation check from Navigant Credit Union"
                  onError={(e) => { e.currentTarget.closest('.donor-spotlight').classList.add('no-photo') }} />
              </div>
              <div className="donor-spotlight__body">
                <span className="donor-spotlight__tag">Featured Sponsor</span>
                <h3>A $5,000 gift from Navigant Credit Union</h3>
                <p>
                  Navigant Credit Union stepped up in a huge way, presenting Sandwich Party Sunday with a
                  <strong> $5,000 donation</strong> to keep the bagged lunches coming. Generosity like this is what
                  turns Sundays into real change across Rhode Island.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.05}>
            <div className="sponsor-grid">
              {SPONSORS.map((s) => (
                <SponsorLogo key={s.slug} name={s.name} slug={s.slug} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 10. Connect */}
      <Connect />

      {/* 11. Footer */}
      <footer className="footer">
        <div className="wrap">
          <span className="script" style={{ fontSize: 22, color: 'var(--punch)' }}>Sandwich Party Sunday</span>
          <nav style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <a href="#about-sps">About</a>
            <a href="#donate">Donate</a>
            <a href="#connect">Connect</a>
          </nav>
          <p className="footer__contact">
            <span>{CONTACT.email}</span>
            {CONTACT.phone && <span>{formatPhone(CONTACT.phone)}</span>}
          </p>
        </div>
      </footer>

      <ContactSheet />
      <Analytics />
    </div>
  )
}
