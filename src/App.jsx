import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import Mission from './components/Mission.jsx'
import HowItWorks from './components/HowItWorks.jsx'
import Impact from './components/Impact.jsx'
import Stories from './components/Stories.jsx'
import About from './components/About.jsx'
import Founder from './components/Founder.jsx'
import Research from './components/Research.jsx'
import GetInvolved from './components/GetInvolved.jsx'
import Sponsors from './components/Sponsors.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import Flourishes from './components/Flourishes.jsx'
import ContactSheet from './components/ContactSheet.jsx'
import CookieBanner from './components/CookieBanner.jsx'

export default function App() {
  // Sections above can change height once they are running, so land on /#section again.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    if (id && id !== 'top') requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }))
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">Skip to main content</a>
      <Navbar />
      <CookieBanner />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Marquee />
        <Mission />
        <HowItWorks />
        <Impact />
        <Stories />
        <About />
        <Founder />
        <Research />
        <GetInvolved />
        <Sponsors />
        <Contact />
      </main>
      <Footer />
      <Flourishes />
      <ContactSheet />
    </MotionConfig>
  )
}
