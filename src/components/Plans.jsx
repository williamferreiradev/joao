import { plans } from '../data/site.js'
import { whatsappLink } from '../lib/links.js'
import { CheckIcon } from './Icons.jsx'
import './Plans.css'

export default function Plans() {
  return (
    <section className="section section--alt plans" id="formatos">
      <div className="container">
        <div className="section-head section-head--split">
          <div>
            <p className="label" data-reveal>Formatos</p>
            <h2 className="display h2" data-reveal="2">Escolha como quer estudar.</h2>
          </div>
          <p className="lead" data-reveal="3">Horários flexíveis durante a semana. Valores e disponibilidade direto no WhatsApp.</p>
        </div>
        <div className="plans__grid">
          {plans.map((p, i) => (
            <article key={p.name} className={`plans__card ${p.featured ? 'is-featured' : ''}`} data-tilt data-spot data-reveal={String(i + 1)}>
              {p.featured && <span className="plans__badge">Mais procurado</span>}
              <h3 className="display plans__name">{p.name}</h3>
              <p className="plans__text">{p.text}</p>
              <ul>{p.items.map((it) => <li key={it}><CheckIcon />{it}</li>)}</ul>
              <a className={`btn ${p.featured ? 'btn--primary btn--shine' : 'btn--ghost'}`} target="_blank" rel="noreferrer"
                href={whatsappLink(`Olá, João! Tenho interesse nas aulas no formato ${p.name}.`)}>Quero esse formato</a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
