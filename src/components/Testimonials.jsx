import { useEffect, useState } from 'react'
import { testimonials } from '../data/site.js'
import { ArrowIcon } from './Icons.jsx'
import './Testimonials.css'

export default function Testimonials() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const n = testimonials.length
  const go = (d) => setI((v) => (v + d + n) % n)

  useEffect(() => {
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => go(1), 6500)
    return () => clearInterval(id)
  }, [paused, n])

  return (
    <section className="section testimonials" id="depoimentos" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="container testimonials__grid">
        <div className="testimonials__head">
          <p className="label" data-reveal>Depoimentos</p>
          <h2 className="display h2" data-reveal="2">Quem estuda comigo, toca.</h2>
          <div className="testimonials__nav" data-reveal="3">
            <button onClick={() => go(-1)} aria-label="Depoimento anterior" className="is-prev"><ArrowIcon /></button>
            <span className="testimonials__count"><b>{String(i + 1).padStart(2, '0')}</b> / {String(n).padStart(2, '0')}</span>
            <button onClick={() => go(1)} aria-label="Próximo depoimento"><ArrowIcon /></button>
          </div>
          {import.meta.env.DEV && <p className="testimonials__note">Depoimentos de exemplo: troque pelos reais em src/data/site.js.</p>}
        </div>
        <div className="testimonials__stage" data-reveal="2" aria-live="polite">
          {testimonials.map((t, k) => {
            const pos = (k - i + n) % n
            return (
              <figure key={t.name} className="testimonials__card" data-pos={pos > 2 ? 'hidden' : pos} aria-hidden={pos !== 0}>
                <span className="testimonials__quote" aria-hidden="true">“</span>
                <blockquote>{t.text}</blockquote>
                <figcaption>
                  <span className="testimonials__avatar" aria-hidden="true">{t.name.charAt(0)}</span>
                  <span><strong>{t.name}</strong><small>{t.role}</small></span>
                  <span className="testimonials__stars" aria-label="5 estrelas">★★★★★</span>
                </figcaption>
              </figure>
            )
          })}
        </div>
      </div>
    </section>
  )
}
