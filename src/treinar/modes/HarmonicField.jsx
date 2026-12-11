import { useEffect, useMemo, useRef, useState } from 'react'
import { getCtx, playChord } from '../../lib/synth.js'
import { harmonicField, prefersFlats, voicing, KEYS, pretty } from '../theory.js'
import { IconBulb, IconEar, IconPlay, IconSkip, IconStop } from '../components/Icons.jsx'
import { Feedback, KeyPicker, Seg, Slots, Stat, useChordGoal, useFeedback } from './ui.jsx'

export default function HarmonicField({ setMarks, setFlats, bpm }) {
  const [tonic, setTonic] = useState(0)
  const [mode, setMode] = useState('maior')
  const [size, setSize] = useState('triades')
  const [view, setView] = useState('explorar')
  const [sel, setSel] = useState(null)
  const [playing, setPlaying] = useState(-1)
  const timers = useRef([])
  const field = useMemo(() => harmonicField(tonic, mode, size === 'tetrades'), [tonic, mode, size])
  const keyName = pretty(KEYS[tonic].name) + (mode === 'menor' ? 'm' : '')

  // treino de graus
  const [deg, setDeg] = useState(() => Math.floor(Math.random() * 7))
  const [hint, setHint] = useState(false)
  const [won, setWon] = useState(false)
  const [hits, setHits] = useState(0)
  const [msg, say] = useFeedback()
  const target = view === 'treinar' && !won ? field[deg] : null
  const nextDeg = () => { setDeg((d) => { let n; do { n = Math.floor(Math.random() * 7) } while (n === d); return n }); setHint(false); setWon(false) }
  const got = useChordGoal(target, {
    onDone: () => { setWon(true); setHits((h) => h + 1); say(`Isso! O grau ${field[deg].roman} de ${keyName} é ${field[deg].name}.`, 'ok'); setTimeout(nextDeg, 1100) },
    onMiss: () => say(`Essa nota não está no grau ${field[deg].roman}.`, 'bad'),
  })

  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; setPlaying(-1) }
  useEffect(() => stop, [])
  useEffect(() => { stop(); setSel(null) }, [tonic, mode, size, view])
  useEffect(() => { setFlats(prefersFlats(tonic, mode === 'menor')) }, [tonic, mode])

  useEffect(() => {
    const m = {}
    if (view === 'explorar') {
      const c = field[playing >= 0 ? playing : sel ?? -1]
      if (c) c.pcs.forEach((p) => { m[p] = 'hint' })
    } else {
      if (hint) field[deg].pcs.forEach((p) => { m[p] = 'hint' })
      got.forEach((p) => { m[p] = 'done' })
    }
    setMarks(m)
  }, [view, sel, playing, field, deg, hint, got])

  const playField = () => {
    if (playing >= 0) return stop()
    const ac = getCtx()
    const beat = 60 / bpm
    const t0 = ac.currentTime + 0.05
    field.forEach((c, i) => {
      playChord(voicing(c), t0 + i * beat * 2)
      timers.current.push(setTimeout(() => setPlaying(i), i * beat * 2000))
    })
    timers.current.push(setTimeout(() => setPlaying(-1), field.length * beat * 2000))
  }

  return (
    <div className="tr-mode">
      <div className="tr-mode__head">
        <div>
          <h1 className="tr-title">Campo harmônico</h1>
          <p className="tr-sub">Os sete acordes que nascem de cada tom. Explore ou treine os graus.</p>
        </div>
        <Seg value={view} onChange={setView} options={[['explorar', 'Explorar'], ['treinar', 'Treinar graus']]} />
      </div>

      <div className="tr-controls">
        <KeyPicker value={tonic} onChange={setTonic} />
        <Seg label="Modo" value={mode} onChange={setMode} options={[['maior', 'Maior'], ['menor', 'Menor']]} />
        <Seg label="Acordes" value={size} onChange={setSize} options={[['triades', 'Tríades'], ['tetrades', 'Tétrades']]} />
      </div>

      {view === 'explorar' ? (
        <>
          <div className="tr-field-grid">
            {field.map((c, i) => (
              <button key={i} className={`tr-degree ${sel === i ? 'is-sel' : ''} ${playing === i ? 'is-play' : ''}`}
                onClick={() => { setSel(i); playChord(voicing(c)) }}>
                <span className="tr-degree__roman">{c.roman}</span>
                <span className="tr-degree__name">{c.name}</span>
                <span className="tr-degree__notes">{c.notes.join(' · ')}</span>
              </button>
            ))}
          </div>
          <div className="tr-actions">
            <button className="tr-btn tr-btn--primary" onClick={playField}>{playing >= 0 ? <IconStop /> : <IconPlay />}{playing >= 0 ? 'Parar' : `Ouvir o campo de ${keyName}`}</button>
            <span className="tr-note">Clique num grau para ouvir e ver as notas no teclado.</span>
          </div>
        </>
      ) : (
        <div className={`tr-stage ${won ? 'is-won' : ''}`}>
          <span className="tr-stage__tag">Toque o grau, no tom de {keyName}</span>
          <div className="tr-stage__big" key={deg + keyName}>{field[deg].roman}</div>
          <div className="tr-stage__long">{hint || won ? `${field[deg].name} · ${field[deg].long}` : 'Qual acorde é esse?'}</div>
          <Slots target={field[deg]} got={won ? field[deg].pcs : got} reveal={hint} />
          <Feedback msg={msg} />
          <div className="tr-actions">
            <button className="tr-btn" onClick={() => playChord(voicing(field[deg]))}><IconEar />Ouvir</button>
            <button className={`tr-btn ${hint ? 'is-on' : ''}`} onClick={() => setHint(!hint)}><IconBulb />Dica</button>
            <button className="tr-btn" onClick={nextDeg}><IconSkip />Outro grau</button>
            <Stat value={hits} label="Acertos" accent />
          </div>
        </div>
      )}
    </div>
  )
}
