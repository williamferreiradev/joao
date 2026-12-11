import { useEffect, useRef, useState } from 'react'
import { playNote } from '../lib/synth.js'
import { useBus } from './bus.js'
import { useComputerKeys, useLooper, useMidi } from './inputs.js'
import TopBar from './components/TopBar.jsx'
import Rack from './components/Rack.jsx'
import Piano from './components/Piano.jsx'
import Staff from './components/Staff.jsx'
import { IconChord, IconField, IconFree, IconProg, IconScale } from './components/Icons.jsx'
import ChordQuiz from './modes/ChordQuiz.jsx'
import HarmonicField from './modes/HarmonicField.jsx'
import Scales from './modes/Scales.jsx'
import Progressions from './modes/Progressions.jsx'
import FreePlay from './modes/FreePlay.jsx'

const MODES = [
  { id: 'acordes', label: 'Acordes', desc: 'Desafios com placar', Icon: IconChord, Comp: ChordQuiz },
  { id: 'campo', label: 'Campo harmônico', desc: 'Graus de cada tom', Icon: IconField, Comp: HarmonicField },
  { id: 'escalas', label: 'Escalas', desc: 'Nota por nota', Icon: IconScale, Comp: Scales },
  { id: 'progressoes', label: 'Progressões', desc: 'Sequências de músicas', Icon: IconProg, Comp: Progressions },
  { id: 'livre', label: 'Tocar livre', desc: 'Reconhece o acorde', Icon: IconFree, Comp: FreePlay },
]
const fromHash = () => (MODES.some((m) => m.id === location.hash.slice(1)) ? location.hash.slice(1) : 'acordes')

function useWidth() {
  const [w, setW] = useState(innerWidth)
  useEffect(() => { const on = () => setW(innerWidth); addEventListener('resize', on); return () => removeEventListener('resize', on) }, [])
  return w
}

export default function TreinarApp() {
  const [mode, setMode] = useState(fromHash)
  const [marks, setMarks] = useState({})
  const [flats, setFlats] = useState(false)
  const [held, setHeld] = useState(() => new Set())
  const [notes, setNotes] = useState([])
  const [bpm, setBpm] = useState(90)
  const [labels, setLabels] = useState(false)
  const [rackOpen, setRackOpen] = useState(false)
  const [session, setSession] = useState({ count: 0, start: 0 })
  const [, tick] = useState(0)
  const [octave, setOctave] = useComputerKeys()
  const midi = useMidi()
  const looper = useLooper()
  const width = useWidth()
  const base = (octave + 1) * 12

  useEffect(() => {
    const on = () => setMode(fromHash())
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  useEffect(() => { const id = setInterval(() => tick((t) => t + 1), 1000); return () => clearInterval(id) }, [])

  // vozes do teclado MIDI: seguram enquanto a tecla está apertada; o pedal de sustain prende o som
  const voices = useRef(new Map())
  const midiDown = useRef(new Set())
  const pedal = useRef(false)
  const releaseVoice = (m) => { voices.current.get(m)?.release(); voices.current.delete(m) }

  useBus('noteon', ({ midi: m, velocity, source }) => {
    if (source === 'midi') {
      releaseVoice(m)
      midiDown.current.add(m)
      voices.current.set(m, playNote(m, velocity ?? 0.8, 0, true))
      if (width < 700 && (m < base || m > base + 12)) setOctave(Math.min(6, Math.max(2, Math.floor(m / 12) - 1)))
    } else playNote(m, velocity ?? 0.8)
    setHeld((h) => new Set(h).add(m))
    setNotes((n) => [...n.slice(-40), { midi: m, t: performance.now() }])
    if (source !== 'loop') setSession((s) => ({ count: s.count + 1, start: s.start || Date.now() }))
  })
  useBus('noteoff', ({ midi: m, source }) => {
    if (source === 'midi') { midiDown.current.delete(m); if (!pedal.current) releaseVoice(m) }
    setHeld((h) => { const n = new Set(h); n.delete(m); return n })
  })
  useBus('sustain', ({ on }) => {
    pedal.current = on
    if (!on) [...voices.current.keys()].forEach((m) => { if (!midiDown.current.has(m)) releaseVoice(m) })
  })
  useBus('allnotesoff', () => { [...voices.current.keys()].forEach(releaseVoice); midiDown.current.clear(); setHeld(new Set()) })

  const pick = (id) => { history.replaceState(null, '', `#${id}`); setMode(id); setMarks({}) }
  const current = MODES.find((m) => m.id === mode)
  const Comp = current.Comp

  // faixa do teclado conforme a largura da tela
  const [from, to] = width >= 1200 ? [48, 84] : width >= 700 ? [60, 84] : [base, base + 12]
  const mins = session.start ? Math.floor((Date.now() - session.start) / 60000) : 0
  const secs = session.start ? Math.floor((Date.now() - session.start) / 1000) % 60 : 0

  return (
    <div className="tr">
      <TopBar midi={midi} />
      <button className={`tr-rack-toggle ${rackOpen ? 'is-on' : ''}`} onClick={() => setRackOpen(!rackOpen)} aria-expanded={rackOpen}>
        Som, metrônomo e looper <span aria-hidden="true">{rackOpen ? '−' : '+'}</span>
      </button>
      <div className={`tr-rack-wrap ${rackOpen ? 'is-open' : ''}`}>
        <Rack bpm={bpm} setBpm={setBpm} looper={looper} />
      </div>

      <div className="tr-body">
        <nav className="tr-nav" aria-label="Modos de treino">
          {MODES.map(({ id, label, desc, Icon }) => (
            <button key={id} className={mode === id ? 'is-on' : ''} aria-current={mode === id ? 'page' : undefined} onClick={() => pick(id)}>
              <span className="tr-nav__icon"><Icon /></span>
              <span className="tr-nav__text"><b>{label}</b><small>{desc}</small></span>
            </button>
          ))}
        </nav>

        <main className="tr-panel">
          <Comp key={mode} setMarks={setMarks} setFlats={setFlats} bpm={bpm} held={held} />
        </main>

        <aside className="tr-side">
          <section className="tr-card">
            <h2 className="tr-card__title">Pauta</h2>
            <Staff notes={notes} flats={flats} />
          </section>
          <section className="tr-card tr-session">
            <h2 className="tr-card__title">Sessão de hoje</h2>
            <div className="tr-session__row">
              <div><b>{session.count}</b><span>notas tocadas</span></div>
              <div><b>{mins}:{String(secs).padStart(2, '0')}</b><span>de prática</span></div>
            </div>
          </section>
          <section className="tr-card tr-keys-help">
            <h2 className="tr-card__title">Atalhos do teclado</h2>
            <p>Use o teclado do computador como piano:</p>
            <div className="tr-kbd-row">{['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K'].map((k) => <kbd key={k}>{k}</kbd>)}<span>brancas</span></div>
            <div className="tr-kbd-row tr-kbd-row--black">{['W', 'E', 'T', 'Y', 'U'].map((k) => <kbd key={k}>{k}</kbd>)}<span>pretas</span></div>
            <div className="tr-kbd-row"><kbd>Z</kbd><kbd>X</kbd><span>muda a oitava (agora: Dó{octave})</span></div>
            <p className="tr-muted">Tem teclado MIDI? Conecte no USB e use o Chrome ou o Edge.</p>
          </section>
        </aside>
      </div>

      <div className="tr-dock">
        <div className="tr-dock__bar">
          <span className="tr-dock__title">{current.label}</span>
          <div className="tr-dock__oct">
            <button onClick={() => setOctave((o) => Math.max(2, o - 1))} aria-label="Oitava abaixo">−</button>
            <span>Oitava {octave}</span>
            <button onClick={() => setOctave((o) => Math.min(6, o + 1))} aria-label="Oitava acima">+</button>
          </div>
          <button className={`tr-switch tr-switch--sm ${labels ? 'is-on' : ''}`} role="switch" aria-checked={labels} onClick={() => setLabels(!labels)}><i />Nomes das notas</button>
        </div>
        <div className="tr-dock__keys">
          <Piano from={from} to={to} marks={marks} held={held} labels={labels} flats={flats} octave={octave} />
        </div>
      </div>
    </div>
  )
}
