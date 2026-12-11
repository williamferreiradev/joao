import { useEffect, useMemo, useRef, useState } from 'react'
import { getCtx, playChord } from '../../lib/synth.js'
import { PROGRESSIONS, progressionChords, prefersFlats, voicing, KEYS, pretty } from '../theory.js'
import { IconBulb, IconPlay, IconRestart, IconStop } from '../components/Icons.jsx'
import { Feedback, KeyPicker, Slots, Stat, useChordGoal, useFeedback } from './ui.jsx'

export default function Progressions({ setMarks, setFlats, bpm }) {
  const [progId, setProgId] = useState('pop')
  const [tonic, setTonic] = useState(0)
  const [step, setStep] = useState(0)
  const [laps, setLaps] = useState(0)
  const [hint, setHint] = useState(true)
  const [playing, setPlaying] = useState(-1)
  const [msg, say] = useFeedback()
  const timers = useRef([])
  const prog = PROGRESSIONS.find((p) => p.id === progId)
  const chords = useMemo(() => progressionChords(prog, tonic), [prog, tonic])
  const current = chords[step]

  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; setPlaying(-1) }
  useEffect(() => { stop(); setStep(0); setLaps(0) }, [progId, tonic])
  useEffect(() => stop, [])
  useEffect(() => { setFlats(prefersFlats(tonic)) }, [tonic])

  const got = useChordGoal(playing >= 0 ? null : current, {
    onDone: () => {
      const n = step + 1
      if (n >= chords.length) { setLaps((l) => l + 1); say('Volta completa! Mais uma, agora mais rápido.', 'ok'); setStep(0) }
      else { say(`${current.name} certo. Agora ${chords[n].name}.`, 'ok'); setStep(n) }
    },
    onMiss: () => say(`Essa nota não está em ${current.name}.`, 'bad'),
  })

  useEffect(() => {
    const m = {}
    const c = chords[playing >= 0 ? playing : step]
    if (playing >= 0 || hint) c.pcs.forEach((p) => { m[p] = 'hint' })
    if (playing < 0) got.forEach((p) => { m[p] = 'done' })
    setMarks(m)
  }, [chords, step, playing, hint, got])

  const listen = () => {
    if (playing >= 0) return stop()
    const ac = getCtx()
    const bar = (60 / bpm) * 4
    const t0 = ac.currentTime + 0.05
    chords.forEach((c, i) => {
      playChord(voicing(c), t0 + i * bar)
      playChord(voicing(c), t0 + i * bar + bar / 2, 0.012)
      timers.current.push(setTimeout(() => setPlaying(i), i * bar * 1000))
    })
    timers.current.push(setTimeout(() => setPlaying(-1), chords.length * bar * 1000))
  }

  return (
    <div className="tr-mode tr-mode--prog">
      <div className="tr-mode__head">
        <div>
          <h1 className="tr-title">Progressões</h1>
          <p className="tr-sub">Sequências de acordes que estão em milhares de músicas. Escolha uma e toque em loop.</p>
        </div>
        <Stat value={laps} label="Voltas completas" accent />
      </div>

      <div className="tr-prog">
        <ul className="tr-prog__list" aria-label="Progressões">
          {PROGRESSIONS.map((p) => (
            <li key={p.id}>
              <button className={p.id === progId ? 'is-on' : ''} onClick={() => setProgId(p.id)} aria-pressed={p.id === progId}>
                <span><b>{p.name}</b><small>{p.style}</small></span>
                <em>{p.steps.map((s) => s.roman).join(' – ')}</em>
              </button>
            </li>
          ))}
        </ul>

        <div className="tr-prog__main">
          <KeyPicker value={tonic} onChange={setTonic} />
          <ol className="tr-timeline" style={{ '--n': chords.length }}>
            {chords.map((c, i) => (
              <li key={i} className={`${playing >= 0 ? (i === playing ? 'is-now' : '') : i === step ? 'is-now' : i < step ? 'is-done' : ''}`}>
                <small>{c.roman}</small><b>{c.name}</b>
              </li>
            ))}
          </ol>
          <div className="tr-stage tr-stage--compact">
            <span className="tr-stage__tag">{playing >= 0 ? 'Ouvindo' : `Acorde ${step + 1} de ${chords.length} · ${pretty(KEYS[tonic].name)}`}</span>
            <div className="tr-stage__big tr-stage__big--md" key={step + current.name}>{(playing >= 0 ? chords[playing] : current).name}</div>
            <div className="tr-stage__long">{(playing >= 0 ? chords[playing] : current).long}</div>
            {playing < 0 && <Slots target={current} got={got} reveal={hint} />}
            <Feedback msg={msg} />
            <div className="tr-actions">
              <button className="tr-btn tr-btn--primary" onClick={listen}>{playing >= 0 ? <IconStop /> : <IconPlay />}{playing >= 0 ? 'Parar' : `Ouvir a ${bpm} BPM`}</button>
              <button className={`tr-btn ${hint ? 'is-on' : ''}`} onClick={() => setHint(!hint)}><IconBulb />Notas no teclado</button>
              <button className="tr-btn" onClick={() => { setStep(0); setLaps(0) }}><IconRestart />Recomeçar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
