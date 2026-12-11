import { about, site } from '../data/site.js'
import './About.css'

export default function About() {
  return (
    <section className="section about" id="sobre">
      <div className="container about__grid">
        <figure className="about__photo" data-reveal data-wipe>
          <img data-parallax="-0.06" src="/media/joao-estudio.jpg" alt={`${site.name} no estúdio, sentado entre dois teclados`} loading="lazy" width="635" height="861" />
          <figcaption className="about__badge">
            <strong>10+</strong>
            <span>anos ensinando teclado</span>
          </figcaption>
        </figure>
        <div className="about__copy">
          <p className="label" data-reveal>Sobre mim</p>
          <h2 className="display h2" data-reveal="2">{about.title}</h2>
          {about.paragraphs.map((p, i) => <p className="lead about__p" key={i} data-reveal="3">{p}</p>)}
          <ul className="about__list">
            {about.highlights.map((h, i) => (
              <li key={h.title} data-spot data-reveal={String(i + 2)}>
                <span className="about__key" aria-hidden="true" />
                <div><h3 className="h3">{h.title}</h3><p>{h.text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
