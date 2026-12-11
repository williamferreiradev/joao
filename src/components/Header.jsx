import { useEffect, useState } from 'react'
import { nav, site } from '../data/site.js'
import { whatsappLink } from '../lib/links.js'
import Logo from './Logo.jsx'
import './Header.css'

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    nav.forEach(({ id }) => { const el = document.getElementById(id); if (el) io.observe(el) })
    return () => { window.removeEventListener('scroll', onScroll); io.disconnect() }
  }, [])

  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])

  return (
    <header className={`header ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <div className="container header__bar">
        <a href="#topo" className="header__brand" aria-label={`${site.name}, início`} onClick={() => setOpen(false)}>
          <Logo />
          <span className="header__name">{site.name}<small>{site.role}</small></span>
        </a>
        <nav className="header__nav" aria-label="Principal">
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} className={active === n.id ? 'is-active' : ''} onClick={() => setOpen(false)}>{n.label}</a>
          ))}
          <a href="/treinar/" className="header__train">Treinar</a>
        </nav>
        <a href={whatsappLink()} target="_blank" rel="noreferrer" className="btn btn--primary header__cta" data-magnetic>Agendar aula</a>
        <button className="header__burger" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
      </div>
      <div className="header__drawer" aria-hidden={!open}>
        {nav.map((n, i) => (
          <a key={n.id} href={`#${n.id}`} style={{ '--i': i }} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>{n.label}</a>
        ))}
        <a href="/treinar/" style={{ '--i': nav.length }} tabIndex={open ? 0 : -1}>Treinar online</a>
        <a href={whatsappLink()} target="_blank" rel="noreferrer" className="btn btn--primary" tabIndex={open ? 0 : -1}>Agendar aula experimental</a>
      </div>
    </header>
  )
}
