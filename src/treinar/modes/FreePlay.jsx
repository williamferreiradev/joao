import { useEffect, useRef, useState } from 'react'
import { useStudentNotes } from '../bus.js'
import { detectChord, midiName } from '../theory.js'

// Toque livre: reconhece o acorde que está soando.
export default function FreePlay({ setMarks, setFlats, held }) {
  const recent = useRef([])
  const [current, setCurrent] = useState(null)
  const [history, setHistory] = useState([])
  const [count, setCount] = useState(0)
  const [last, setLast] = useState([])

  useEffect(() => { setMarks({}); setFlats(false) }, [])

  useStudentNotes((midi) => {
    const now = performance.now()
    recent.current = [...recent.current.filter((n) => now - n.t < 1200), { midi, t: now }]
    setCount((c) => c + 1)
    setLast((l) => [...l, midi].slice(-12))
    const pool = held.size >= 3 ? [...held, midi] : recent.current.map((n) => n.midi)
    const c = detectChord(pool)
    if (c) {
      setCurrent(c)
      setHistory((h) => (h[0]?.name === c.name ? h : [c, ...h].slice(0, 10)))
    }
  })

  return (
    <div className="tr-mode">
      <div className="tr-mode__head">
        <div>
          <h1 className="tr-title">Tocar livre</h1>
          <p className="tr-sub">Toque o que quiser. Eu reconheço o acorde e mostro as notas na pauta.</p>
        </div>
      </div>
      <div className="tr-stage">
        <span className="tr-stage__tag">Acorde reconhecido</span>
        <div className={`tr-stage__big ${current ? '' : 'is-empty'}`} key={current?.name}>{current ? current.name : '—'}</div>
        <div className="tr-stage__long">{current ? `${current.long} · ${current.notes.join(' · ')}` : 'Toque três notas ou mais juntas'}</div>
        <div className="tr-played" aria-label="Últimas notas">
          {last.length ? last.map((m, i) => <span key={i + '-' + m} className={i === last.length - 1 ? 'is-new' : ''}>{midiName(m)}</span>) : <em>As notas que você tocar aparecem aqui.</em>}
        </div>
      </div>
      <div className="tr-history">
        <span className="tr-field__label">Histórico · {count} {count === 1 ? 'nota tocada' : 'notas tocadas'}</span>
        <div className="tr-history__row">
          {history.length ? history.map((c, i) => <span key={i + c.name} className={i === 0 ? 'is-new' : ''}>{c.name}</span>) : <em>Nenhum acorde ainda. Tente Dó, Mi e Sol juntos.</em>}
        </div>
      </div>
    </div>
  )
}
