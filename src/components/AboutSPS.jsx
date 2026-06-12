import { motion } from 'framer-motion'
import AutoVideo from './AutoVideo.jsx'
import Crumbs from './Crumbs.jsx'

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

const GOALS = [
  { n: 1, text: 'Give every individual a sense of hope and joy.' },
  { n: 2, text: 'Spread love through a community that constantly consumes negative emotional states.' },
  { n: 3, text: "Instill a sense of control over one's life." },
]

export default function AboutSPS() {
  return (
    <section className="section section--about" id="about-sps">
      <Crumbs variant={2} />
      <div className="wrap">
        <Reveal>
          <span className="kicker">Who We Are</span>
          <h2 className="section__title">About SPS</h2>
        </Reveal>

        <div className="about-grid">
          <Reveal delay={0.05}>
            <div className="about-card">
              <p>
                Sandwich Party Sunday is a filed non-profit organization <strong>(501c3)</strong> I
                executively direct to practice the change I plan on creating world-wide, one bagged lunch
                at a time. Handing out bagged lunches is the icebreaker I use to spark a conversation with
                disadvantaged individuals.
              </p>
              <p>
                Conversation is the most important component of Sandwich Party Sunday — meaningful
                conversations that instill a sense of control over one's life, and spark that internal
                motivation it takes to succeed in this world.
              </p>
              <p>
                Changing the emotional status of just one individual has proven to me that a community
                saturated in negative and limiting emotional states can not only change, but excel. And
                there's real science behind the strategy of increasing the positivity in our community.
              </p>
              <a className="about-link" href="#science">Here is the science →</a>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <figure className="about-photo">
              <img src="/photos/sunday-1.jpg"
                alt="A Sandwich Party Sunday volunteer carrying bagged lunches through downtown Providence"
                onError={(e) => { e.currentTarget.closest('.about-photo').style.display = 'none' }} />
              <figcaption>Out on the streets of Providence</figcaption>
            </figure>
          </Reveal>
        </div>

        <div className="goals">
          <Reveal>
            <h3 className="goals__title">Goals of SPS</h3>
          </Reveal>
          <div className="goals__grid">
            {GOALS.map((g, i) => (
              <Reveal key={g.n} delay={0.05 * i}>
                <div className="goal">
                  <span className="goal__n">{g.n}</span>
                  <p>{g.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal>
          <div className="about-action">
            <AutoVideo
              src="/videos/in-action.mp4"
              caption="My only video in action (that I didn't know was taken) — because we don't believe in recording these lovely human beings at their lowest."
              ratio="3 / 4"
            />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
