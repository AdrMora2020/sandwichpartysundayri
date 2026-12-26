import { MotionConfig } from 'framer-motion'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import ContactSheet from '../components/ContactSheet.jsx'
import CookieBanner from '../components/CookieBanner.jsx'
import Privacy from './Privacy.jsx'
import Terms from './Terms.jsx'

export default function Legal({ page }) {
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">Skip to main content</a>
      <Navbar home={false} />
      <CookieBanner home={false} />
      <main id="main" tabIndex={-1} className="legal">
        <article className="wrap legal__wrap">
          {page === 'terms' ? <Terms /> : <Privacy />}
        </article>
      </main>
      <Footer home={false} />
      <ContactSheet />
    </MotionConfig>
  )
}
