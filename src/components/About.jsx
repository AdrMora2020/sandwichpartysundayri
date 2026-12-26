import { ABOUT } from '../content.js'
import Creed from './Creed.jsx'
import Edge from './Edge.jsx'
import Goals from './Goals.jsx'
import Photo from './Photo.jsx'
import Reveal from './Reveal.jsx'
import Thread from './Thread.jsx'

export default function About() {
  return (
    <section className="section section--deep section--about has-thread" id="about" aria-labelledby="about-h">
      <Edge seed={5.2} />
      <Thread route="about" />
      <div className="wrap">
        <div className="about">
          <div className="prose">
            <h2 className="h2" id="about-h">About SPS</h2>
            {ABOUT.map((t) => <p key={t.slice(0, 20)}>{t}</p>)}
          </div>
          <Reveal className="about__photos">
            <Photo name="assembly" sizes="(max-width: 899px) 70vw, 380px" alt="A long table of people in purple shirts spreading peanut butter and jelly and bagging lunches together." />
            <Photo name="street" sizes="(max-width: 899px) 40vw, 220px" alt="Someone in a Sandwich Party Sunday shirt carrying supplies along a sunny downtown Providence sidewalk." />
          </Reveal>
        </div>
        <Creed />
      </div>
      <Goals />
    </section>
  )
}
