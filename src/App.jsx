import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import About from './components/About.jsx'
import Stats from './components/Stats.jsx'
import Lessons from './components/Lessons.jsx'
import Portfolio from './components/Portfolio.jsx'
import Students from './components/Students.jsx'
import Testimonials from './components/Testimonials.jsx'
import Plans from './components/Plans.jsx'
import Faq from './components/Faq.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import WhatsAppButton from './components/WhatsAppButton.jsx'
import { useReveal } from './lib/useReveal.js'
import { useEffects } from './lib/useEffects.js'

export default function App() {
  useReveal()
  useEffects()
  return (
    <>
      <div className="progress" aria-hidden="true" />
      <Header />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Stats />
        <Lessons />
        <Portfolio />
        <Students />
        <Testimonials />
        <Plans />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
