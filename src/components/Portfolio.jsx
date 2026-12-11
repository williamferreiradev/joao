import { useEffect, useState } from 'react'
import { portfolio } from '../data/site.js'
import { instagramLink } from '../lib/links.js'
import { CloseIcon, InstagramIcon, PlayIcon } from './Icons.jsx'
import './Portfolio.css'

export default function Portfolio() {
  const [open, setOpen] = useState(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open])

  return (
    <section className="section portfolio" id="portfolio">
      <div className="container">
        <div className="section-head section-head--split">
          <div>
            <p className="label" data-reveal>Portfólio</p>
            <h2 className="display h2" data-reveal="2">No palco e na sala de aula.</h2>
          </div>
          <p className="lead" data-reveal="3">Apresentações ao vivo, bastidores e o dia a dia das aulas. Mais vídeos no Instagram.</p>
        </div>
        <div className="portfolio__grid">
          {portfolio.map((p, i) => (
            <button key={p.src} className={`portfolio__item ${p.wide ? 'is-wide' : ''}`} data-spot data-wipe onClick={() => setOpen(p)} data-reveal={String(i + 1)} aria-label={`Abrir ${p.title}`}>
              {p.type === 'video'
                ? <video src={p.src} poster={p.poster} muted loop playsInline autoPlay preload="metadata" />
                : <img src={p.src} alt={p.title} loading="lazy" />}
              <span className="portfolio__meta">
                <span className="portfolio__tag">{p.tag}</span>
                <strong>{p.title}</strong>
              </span>
              {p.type === 'video' && <span className="portfolio__play"><PlayIcon /></span>}
            </button>
          ))}
          <a className="portfolio__item portfolio__ig" href={instagramLink} target="_blank" rel="noreferrer" data-reveal="4">
            <InstagramIcon />
            <strong>Mais vídeos no Instagram</strong>
            <span>@joaogabriel_rocha</span>
          </a>
        </div>
      </div>

      {open && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={open.title} onClick={() => setOpen(null)}>
          <button className="lightbox__close" aria-label="Fechar" onClick={() => setOpen(null)}><CloseIcon /></button>
          <div className="lightbox__body" onClick={(e) => e.stopPropagation()}>
            {open.type === 'video'
              ? <video src={open.src} poster={open.poster} controls autoPlay playsInline />
              : <img src={open.src} alt={open.title} />}
          </div>
        </div>
      )}
    </section>
  )
}
