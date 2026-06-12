import { motion } from 'framer-motion'
import Crumbs from './Crumbs.jsx'
import ScienceArt from './ScienceArt.jsx'
import Polaroid from './Polaroid.jsx'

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

// Each menu link lands on one of these. Copy is from the Canva where available, and clearly
// marked placeholders where the client still needs to supply details.
export function Science() {
  return (
    <section className="section" id="science">
      <Crumbs variant={0} />
      <div className="wrap">
        <Reveal><span className="kicker">The Why</span><h2 className="section__title">Science Behind the Change</h2></Reveal>
        <div className="science-grid">
          <Reveal delay={0.05}>
            <div className="science-copy">
              <p className="lead">
                There's real psychology behind a bagged lunch. A single positive interaction can shift a person's
                emotional state — and emotional states are contagious. When we lift one individual out of a negative,
                limiting headspace, that change ripples outward through their whole community.
              </p>
              <p className="lead">
                By saturating Rhode Island's most challenged neighborhoods with hope, optimism, and genuine human
                connection, Sandwich Party Sunday helps people align with the internal motivation it takes to rise — and
                helps entire communities not just change, but excel.
              </p>
              <div className="sci-chips">
                <span className="sci-chip"><b>1.</b> Emotional contagion</span>
                <span className="sci-chip"><b>2.</b> Positive priming</span>
                <span className="sci-chip"><b>3.</b> Community ripple effect</span>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <ScienceArt />
          </Reveal>
        </div>
      </div>
    </section>
  )
}

export function Where() {
  return (
    <section className="section section--tint" id="where">
      <Crumbs variant={1} />
      <div className="wrap narrow">
        <Reveal><span className="kicker">Find Us</span><h2 className="section__title">Where &amp; When</h2></Reveal>
        <Reveal delay={0.05}>
          <p className="lead">
            Join us every Sunday — meeting people where they are, sharing a bagged lunch, and starting a
            conversation.
          </p>
          <div className="info-cards">
            <div className="info-card"><h3>When</h3><p>Every Sunday<br />11:00 AM</p></div>
            <div className="info-card"><h3>Where</h3><p>Mathewson Street Church<br />Providence, RI</p></div>
            <div className="info-card"><h3>Who</h3><p>Anyone who needs a meal and a moment.</p></div>
          </div>
          <p className="muted-note">Rain or shine — come hungry, leave lifted.</p>
        </Reveal>
        <div className="snap-row">
          <Polaroid src="/photos/sunday-1.jpg" rot={-4}
            alt="A volunteer in a Sandwich Party Sunday shirt carrying bagged lunches through downtown Providence"
            caption="Out on the streets" />
        </div>
      </div>
    </section>
  )
}

export function Vision() {
  return (
    <section className="section" id="vision">
      <Crumbs variant={2} />
      <div className="wrap narrow">
        <Reveal><span className="kicker">What's Next</span><h2 className="section__title">Vision for the Future</h2></Reveal>
        <Reveal delay={0.05}>
          <p className="lead">
            The goal is simple and enormous: practice the change we want to create world-wide, one bagged lunch at a
            time. We're building toward a movement that spreads compassion further than any one neighborhood — until
            kindness is the default, not the exception.
          </p>
        </Reveal>
        <div className="snap-row">
          <Polaroid src="/photos/sunday-4.jpg" rot={3}
            alt="The full Sandwich Party Sunday volunteer team posing together in front of a mural"
            caption="The Sunday crew" />
        </div>
      </div>
    </section>
  )
}

export function Donate() {
  return (
    <section className="section section--donate" id="donate">
      <Crumbs variant={0} />
      <div className="wrap narrow center">
        <Reveal><span className="kicker">Get Involved</span><h2 className="section__title">Friend &amp; Fundraising</h2></Reveal>
        <Reveal delay={0.05}>
          <p className="lead">
            Every dollar becomes another lunch, another conversation, another spark of hope. Give what you can — or
            lend your hands on a Sunday.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="offer-cards">
            <div className="offer-card">
              <h3>Community Service Hours</h3>
              <p>
                As a filed non-profit charity, SPS can sign off on community service hours for <strong>all
                ages</strong>.
              </p>
            </div>
            <div className="offer-card">
              <h3>A Feeling That Stays</h3>
              <p>
                Volunteering gives a wonderful sense of self-fulfillment — a feeling that never fades after
                participating each Sunday.
              </p>
            </div>
            <div className="offer-card">
              <h3>Mutual Benefit</h3>
              <p>
                We're always forming partnerships with our sponsors — the more donations we receive, the more we can
                do for them in return.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="snap-row">
          <Polaroid src="/photos/sunday-2.jpg" rot={-3}
            alt="Volunteers assembling peanut butter and jelly sandwiches along a long table"
            caption="Assembly line of love" />
        </div>

        <Reveal delay={0.15}>
          <div className="cta-row">
            {/* TODO: replace # with the real donation link (GoFundMe / PayPal / Stripe) */}
            <a className="btn btn--primary" href="#" target="_blank" rel="noopener noreferrer">Donate Here</a>
            <a className="btn btn--ghost" href="#connect">Volunteer with us</a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export function Connect() {
  return (
    <section className="section section--tint" id="connect">
      <Crumbs variant={1} />
      <div className="wrap narrow center">
        <Reveal><span className="kicker">Say Hello</span><h2 className="section__title">Connect with SPS</h2></Reveal>
        <Reveal delay={0.05}>
          <p className="lead">Follow the journey, share it, or reach out to get involved.</p>
          <div className="snap-row">
            <Polaroid src="/photos/sunday-3.jpg" rot={4}
              alt="Volunteers wheeling a cart of food supplies through downtown Providence"
              caption="Loading up for Sunday" />
          </div>
          <div className="connect-row">
            <a className="connect-link" href="https://www.instagram.com/sandwichpartysundayri?utm_source=qr" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a className="connect-link" href="mailto:lucasj61106@gmail.com">Email</a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
