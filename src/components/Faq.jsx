import { useState } from 'react'
import { faq } from '../data/site.js'
import { PlusIcon } from './Icons.jsx'
import './Faq.css'

export default function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="section faq" id="faq">
      <div className="container faq__grid">
        <div>
          <p className="label" data-reveal>Dúvidas</p>
          <h2 className="display h2" data-reveal="2">Perguntas frequentes.</h2>
          <p className="lead faq__lead" data-reveal="3">Não achou sua dúvida? Manda uma mensagem que eu respondo pessoalmente.</p>
        </div>
        <div className="faq__list">
          {faq.map((f, i) => (
            <div key={f.q} className={`faq__item ${open === i ? 'is-open' : ''}`} data-reveal={String(Math.min(i + 1, 4))}>
              <button id={`faq-q-${i}`} aria-expanded={open === i} aria-controls={`faq-a-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                <span>{f.q}</span><PlusIcon />
              </button>
              <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className="faq__answer">
                <div><p>{f.a}</p></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
