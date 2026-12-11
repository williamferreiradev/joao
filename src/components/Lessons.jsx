import { lessons } from '../data/site.js'
import { CheckIcon } from './Icons.jsx'
import './Lessons.css'

// Cada nível é uma "tecla": o cartão afunda e acende ao passar o mouse.
export default function Lessons() {
  return (
    <section className="section section--alt lessons" id="aulas">
      <div className="container">
        <div className="section-head section-head--split">
          <div>
            <p className="label" data-reveal>Aulas</p>
            <h2 className="display h2" data-reveal="2">Do primeiro acorde ao palco, em quatro níveis.</h2>
          </div>
          <p className="lead" data-reveal="3">Você começa no nível certo para você. A cada etapa, um repertório novo e uma habilidade que você leva para qualquer música.</p>
        </div>
        <div className="lessons__grid">
          {lessons.map((l, i) => (
            <article className="lessons__card" data-tilt data-spot key={l.title} data-reveal={String(i + 1)} style={{ '--n': i }}>
              <div className="lessons__top">
                <span className="lessons__level">{l.level}</span>
                <span className="lessons__meter" aria-hidden="true">{[0, 1, 2, 3].map((d) => <i key={d} className={d <= i ? 'on' : ''} />)}</span>
              </div>
              <h3 className="h3">{l.title}</h3>
              <p>{l.text}</p>
              <ul>{l.items.map((it) => <li key={it}><CheckIcon />{it}</li>)}</ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
