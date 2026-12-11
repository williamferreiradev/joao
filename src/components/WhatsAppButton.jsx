import { useEffect, useState } from 'react'
import { whatsappLink } from '../lib/links.js'
import { WhatsAppIcon } from './Icons.jsx'

export default function WhatsAppButton() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 0.6)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <a href={whatsappLink()} target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp" className={`wa-fab ${show ? 'is-on' : ''}`}>
      <WhatsAppIcon />
    </a>
  )
}
