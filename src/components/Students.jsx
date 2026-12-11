import { students } from '../data/site.js'
import './Students.css'

export default function Students() {
  return (
    <section className="section section--alt students" id="alunos">
      <div className="container">
        <div className="section-head section-head--split">
          <div>
            <p className="label" data-reveal>Alunos</p>
            <h2 className="display h2" data-reveal="2">{students.title}.</h2>
          </div>
          <p className="lead" data-reveal="3">{students.text}</p>
        </div>
        <div className="students__profiles">
          {students.profiles.map((p, i) => (
            <article key={p.title} className="students__profile" data-spot data-tilt data-reveal={String(i + 1)}>
              <span className="students__num" aria-hidden="true">{['C', 'E', 'G', 'B'][i]}</span>
              <h3 className="h3">{p.title}</h3>
              <p>{p.text}</p>
            </article>
          ))}
        </div>

        <div className="students__journey">
          <h3 className="display students__jtitle" data-reveal>A jornada de um aluno no primeiro ano</h3>
          <ol className="students__track">
            {students.journey.map((j, i) => (
              <li key={j.when} data-reveal={String(i + 1)} style={{ '--p': (i + 1) / students.journey.length }}>
                <span className="students__when">{j.when}</span>
                <span className="students__bar"><i /></span>
                <p>{j.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
