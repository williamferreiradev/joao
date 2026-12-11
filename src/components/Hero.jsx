import { lazy, Suspense } from 'react'
import { hero } from '../data/site.js'
import { whatsappLink } from '../lib/links.js'
import { ArrowIcon, WhatsAppIcon } from './Icons.jsx'
import './Hero.css'

const Keyboard3D = lazy(() => import('./Keyboard3D.jsx'))

// notas flutuando no palco (posições fixas para não mudar a cada render)
const NOTES = Array.from({ length: 14 }, (_, i) => {
  const r = (n) => ((Math.sin(i * 97.13 + n * 13.7) + 1) / 2)
  return { left: `${4 + r(1) * 92}%`, size: 14 + r(2) * 22, dur: 9 + r(3) * 10, delay: -r(4) * 18, glyph: ['♪', '♫', '♩', '♬'][i % 4] }
})

export default function Hero() {
  const words = hero.title.split(' ')
  return (
    <section className="hero" id="topo">
      <div className="hero__media" aria-hidden="true">
        {hero.video
          ? <video src={hero.video} muted loop playsInline autoPlay poster={hero.image} />
          : <picture>
              <source media="(max-width: 700px)" srcSet={hero.imageMobile} />
              <img src={hero.image} alt="" />
            </picture>}
        <div className="hero__beam hero__beam--a" />
        <div className="hero__beam hero__beam--b" />
        <div className="hero__shade" />
        <div className="hero__notes">
          {NOTES.map((n, i) => (
            <span key={i} style={{ left: n.left, fontSize: n.size, animationDuration: `${n.dur}s`, animationDelay: `${n.delay}s` }}>{n.glyph}</span>
          ))}
        </div>
        <div className="hero__grain" />
      </div>

      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="hero__kicker">
            <span className="hero__eq" aria-hidden="true"><i /><i /><i /><i /></span>
            {hero.kicker}
          </p>
          <h1 className="display hero__title" aria-label={hero.title}>
            {words.map((w, i) => (
              <span key={i}>
                <span className="hero__word" aria-hidden="true"><span style={{ animationDelay: `${0.15 + i * 0.08}s` }}>{w}</span></span>{' '}
              </span>
            ))}
          </h1>
          <p className="hero__text hero__in" style={{ animationDelay: '.7s' }}>{hero.text}</p>
          <div className="hero__actions hero__in" style={{ animationDelay: '.85s' }}>
            <a className="btn btn--primary btn--shine" data-magnetic href={whatsappLink()} target="_blank" rel="noreferrer"><WhatsAppIcon />{hero.primary}</a>
            <a className="btn btn--ghost" data-magnetic href="#aulas">{hero.secondary}<ArrowIcon /></a>
          </div>
          <ul className="hero__trust hero__in" style={{ animationDelay: '1s' }}>
            {hero.trust.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
      </div>

      <div className="hero__kb hero__in" style={{ animationDelay: '.5s' }}>
        <Suspense fallback={<div className="kb3d__stage" />}>
          <Keyboard3D />
        </Suspense>
      </div>

      <a href="#sobre" className="hero__scroll" aria-label="Rolar para a próxima seção"><span /></a>
    </section>
  )
}
