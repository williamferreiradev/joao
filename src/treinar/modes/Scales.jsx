import { useEffect, useMemo, useRef, useState } from 'react'
import { emit, useStudentNotes } from '../bus.js'
import { getCtx, playNote } from '../../lib/synth.js'
import { SCALES, scale, pcOf, KEYS, pretty } from '../theory.js'
import { IconEar, IconRestart, IconShuffle } from '../components/Icons.jsx'
import { Feedback, KeyPicker, Seg, Stat, useFeedback } from './ui.jsx'

export default function Scales({ setMarks, setFlats, bpm }) {
  const [tonic, setTonic] = useState(0)
  const [kind, setKind] = useState('maior')
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState(0)
  const [show, setShow] = useState('proxima')
  const [startT, setStartT] = useState(null)
  const [time, setTime] = useState(0)
  const [msg, say] = useFeedback()
  const timers = useRef([])
  const sc = useMemo(() => scale(tonic, kind), [tonic, kind])
  const done = step >= sc.pcs.length

  const reset = () => { setStep(0); setErrors(0); setStartT(null); setTime(0) }
  useEffect(reset, [tonic, kind])
  useEffect(() => { setFlats(sc.flats) }, [sc])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  useEffect(() => {
    const m = {}
    if (show === 'todas') sc.pcs.forEach((p) => { m[p] = 'hint' })
    sc.pcs.slice(0, step).forEach((p) => { m[p] = 'done' })
    if (!done && show !== 'nenhuma') m[sc.pcs[step]] = 'next'
    setMarks(m)
  }, [sc, step, show, done])

  useStudentNotes((midi) => {
    if (done) return
    if (pcOf(midi) === sc.pcs[step]) {
      emit('flash', { midi, kind: 'ok' })
      const t0 = startT ?? performance.now()
      if (startT == null) setStartT(t0)
      const n = step + 1
      setStep(n)
      if (n >= sc.pcs.length) {
        const secs = (performance.now() - t0) / 1000
        setTime(secs)
        say(errors === 0 ? `Perfeita! Escala completa em ${secs.toFixed(1)}s sem erros.` : `Escala completa em ${secs.toFixed(1)}s, com ${errors} ${errors === 1 ? 'erro' : 'erros'}.`, 'ok')
      }
    } else {
      emit('flash', { midi, kind: 'bad' })
      setErrors((e) => e + 1)
      say(`A próxima nota é ${sc.names[step]}.`, 'bad')
    }
  })

  const listen = () => {
    timers.current.forEach(clearTimeout)
    const ac = getCtx()
    const dur = 30 / bpm
    const seq = []
    let m = 60 + tonic
    sc.pcs.forEach((p, i) => { if (i) { m++; while (pcOf(m) !== p) m++ } seq.push(m) })
    seq.forEach((mm, i) => playNote(mm, 0.7, ac.currentTime + 0.05 + i * dur))
  }

  return (
    <div className="tr-mode">
      <div className="tr-mode__head">
        <div>
          <h1 className="tr-title">Escalas</h1>
          <p className="tr-sub">Toque nota por nota, subindo, da tônica até a oitava.</p>
        </div>
        <Seg value={show} onChange={setShow} label="Ajuda no teclado" options={[['proxima', 'Próxima'], ['todas', 'Todas'], ['nenhuma', 'Nenhuma']]} />
      </div>
      <div className="tr-controls">
        <KeyPicker value={tonic} onChange={setTonic} />
        <Seg label="Escala" value={kind} onChange={setKind} options={Object.entries(SCALES).map(([id, s]) => [id, s.label])} />
      </div>

      <div className={`tr-stage tr-stage--scale ${done ? 'is-won' : ''}`}>
        <span className="tr-stage__tag">{pretty(KEYS[tonic].name)} · {SCALES[kind].label}</span>
        <ol className="tr-steps">
          {sc.names.map((n, i) => (
            <li key={i} className={i < step ? 'is-done' : i === step ? 'is-now' : ''}><small>{i + 1}</small>{n}</li>
          ))}
        </ol>
        <div className="tr-progress"><i style={{ width: `${(step / sc.pcs.length) * 100}%` }} /></div>
        <Feedback msg={msg} />
        <div className="tr-actions">
          <button className="tr-btn" onClick={listen}><IconEar />Ouvir escala</button>
          <button className="tr-btn" onClick={reset}><IconRestart />Recomeçar</button>
          <button className={`tr-btn ${done ? 'tr-btn--primary' : ''}`} onClick={() => setTonic((t) => { let n; do { n = Math.floor(Math.random() * 12) } while (n === t); return n })}><IconShuffle />Outro tom</button>
          <Stat value={errors} label="Erros" />
          {done && <Stat value={`${time.toFixed(1)}s`} label="Tempo" accent />}
        </div>
      </div>
    </div>
  )
}
