import { useState } from 'react'
import { site } from '../data/site.js'
import { whatsappLink, instagramLink } from '../lib/links.js'
import { InstagramIcon, MailIcon, WhatsAppIcon } from './Icons.jsx'
import './Contact.css'

const levels = ['Nunca toquei', 'Toco um pouco', 'Já toco e quero evoluir']
const formats = ['Presencial', 'Online', 'Ainda não sei']

export default function Contact() {
  const [form, setForm] = useState({ name: '', level: levels[0], format: formats[0], goal: '' })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const msg = `Olá, João! Meu nome é ${form.name}.\nNível: ${form.level}\nFormato: ${form.format}` +
      (form.goal ? `\nObjetivo: ${form.goal}` : '') + '\nQuero agendar uma aula experimental.'
    window.open(whatsappLink(msg), '_blank', 'noopener')
  }

  return (
    <section className="section contact" id="contato">
      <div className="container">
        <div className="contact__box">
          <div className="contact__copy">
            <p className="label" data-reveal>Aula experimental</p>
            <h2 className="display h2" data-reveal="2">Sua primeira música começa na próxima aula.</h2>
            <p className="lead" data-reveal="3">Conte um pouco sobre você e eu respondo no WhatsApp com os horários disponíveis.</p>
            <ul className="contact__links" data-reveal="4">
              <li><a href={whatsappLink()} target="_blank" rel="noreferrer"><WhatsAppIcon />WhatsApp</a></li>
              <li><a href={instagramLink} target="_blank" rel="noreferrer"><InstagramIcon />@{site.instagram}</a></li>
              <li><a href={`mailto:${site.email}`}><MailIcon />{site.email}</a></li>
            </ul>
          </div>
          <form className="contact__form" onSubmit={submit} data-reveal="2">
            <label htmlFor="c-name">Seu nome</label>
            <input id="c-name" required value={form.name} onChange={set('name')} placeholder="Como posso te chamar?" autoComplete="name" />
            <fieldset>
              <legend>Você já toca?</legend>
              <div className="contact__chips">
                {levels.map((l) => (
                  <label key={l} className={form.level === l ? 'is-on' : ''}>
                    <input type="radio" name="level" value={l} checked={form.level === l} onChange={set('level')} />{l}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Formato</legend>
              <div className="contact__chips">
                {formats.map((l) => (
                  <label key={l} className={form.format === l ? 'is-on' : ''}>
                    <input type="radio" name="format" value={l} checked={form.format === l} onChange={set('format')} />{l}
                  </label>
                ))}
              </div>
            </fieldset>
            <label htmlFor="c-goal">O que você quer tocar? <span>(opcional)</span></label>
            <textarea id="c-goal" rows="3" value={form.goal} onChange={set('goal')} placeholder="Ex.: louvor, pop, tocar em banda..." />
            <button className="btn btn--primary btn--shine" data-magnetic type="submit"><WhatsAppIcon />Enviar pelo WhatsApp</button>
          </form>
        </div>
      </div>
    </section>
  )
}
