import { motion } from 'framer-motion'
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

// "About Me" — the founder's personal story, paired with a candid shot of him
// bagging lunches on a Sunday. Photo gracefully hides itself if the file is missing.
export default function Founder() {
  return (
    <section className="section section--founder" id="founder">
      <Crumbs variant={1} />
      <div className="wrap">
        <Reveal>
          <span className="kicker">About Me</span>
          <h2 className="section__title">Meet the Founder</h2>
        </Reveal>

        <div className="founder-grid">
          <Reveal delay={0.05}>
            <figure className="founder-photo">
              <img
                src="/team/lucas-johnson.png"
                alt="Portrait of Lucas Johnson, founder of Sandwich Party Sunday"
                onError={(e) => { e.currentTarget.closest('.founder-photo').style.display = 'none' }}
              />
              <figcaption>Lucas Johnson — Founder &amp; Executive Director</figcaption>
            </figure>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="founder-copy">
              <p className="founder-hi">Hello, beautiful soul.</p>
              <p>
                My name is <strong>Lucas Johnson</strong>, and I'm a student at the University of Rhode Island
                pursuing a degree in <strong>neuroscience</strong> — with dreams of working in research one day, to
                help change the way our world understands its own thoughts and emotions.
              </p>
              <p>
                I started Sandwich Party Sunday independently in the summer of <strong>'24</strong>, with a goal of
                improving the overall emotional status of our disadvantaged community in Rhode Island — a community
                saturated in negative thoughts and self-beliefs — one bagged lunch at a time.
              </p>
              <p>
                It's a goal I'll continue to pursue and amplify in the summer of <strong>'25</strong> and beyond.
              </p>
              <p className="founder-sign">Peace &amp; Love,<br /><span>Lucas</span></p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
