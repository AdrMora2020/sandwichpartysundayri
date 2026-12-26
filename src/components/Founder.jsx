import Photo from './Photo.jsx'
import Reveal from './Reveal.jsx'
import Thread from './Thread.jsx'

export default function Founder() {
  return (
    <section className="section has-thread" id="founder" aria-labelledby="founder-h">
      <Thread route="founder" />
      <div className="wrap founder">
        <Reveal as="figure" className="founder__photo">
          <Photo name="lucas" sizes="(max-width: 899px) 80vw, 420px" alt="Lucas Johnson, smiling, in a light blue sweater." />
          <figcaption><strong>Lucas Johnson</strong>Founder and Executive Director</figcaption>
        </Reveal>
        <div className="prose">
          <h2 className="h2" id="founder-h">Meet the founder</h2>
          <p className="script founder__hi">Hello, beautiful soul.</p>
          <p>My name is Lucas Johnson, and I&rsquo;m a student at the University of Rhode Island pursuing a degree in neuroscience, with dreams of working in research one day, to help change the way our world understands its own thoughts and emotions.</p>
          <p>I started Sandwich Party Sunday independently in the summer of 2023, with a goal of lifting the emotional wellbeing of our community in Rhode Island, one bagged lunch at a time.</p>
          <p>It&rsquo;s a goal I&rsquo;ll continue to pursue and amplify.</p>
          <p className="founder__sign">Peace &amp; Love, <span className="script">Lucas</span></p>
        </div>
      </div>
    </section>
  )
}
