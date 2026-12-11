import { useEffect, useRef, useState } from 'react'
import { click, getCtx, setDelay, setTimbre } from '../../lib/synth.js'
import { IconPlay, IconRec, IconStop, IconTrash } from './Icons.jsx'

const TIMBRES = [['piano', 'Piano'], ['orgao', 'Órgão'], ['synth', 'Synth']]

function Metronome({ bpm, setBpm }) {
  const [on, setOn] = useState(false)
  const [beat, setBeat] = useState(-1)
  const bpmRef = useRef(bpm)
  const taps = useRef([])
  bpmRef.current = bpm

  useEffect(() => {
    if (!on) return
    const ac = getCtx()
    let next = ac.currentTime + 0.06
    let n = 0
    const timers = []
    const id = setInterval(() => {
      while (next < ac.currentTime + 0.12) {
        const b = n % 4
        click(next, b === 0)
        timers.push(setTimeout(() => setBeat(b), Math.max(0, (next - ac.currentTime) * 1000)))
        next += 60 / bpmRef.current
        n++
      }
    }, 25)
    return () => { clearInterval(id); timers.forEach(clearTimeout); setBeat(-1) }
  }, [on])

  const tap = () => {
    const now = performance.now()
    taps.current = [...taps.current.filter((t) => now - t < 2500), now].slice(-5)
    if (taps.current.length >= 2) {
      const d = (taps.current.at(-1) - taps.current[0]) / (taps.current.length - 1)
      setBpm(Math.round(Math.min(220, Math.max(40, 60000 / d))))
    }
  }

  return (
    <div className="tr-rack__group tr-metro">
      <span className="tr-rack__label">Metrônomo</span>
      <div className="tr-metro__row">
        <button className={`tr-icon-btn ${on ? 'is-on' : ''}`} onClick={() => setOn(!on)} aria-label={on ? 'Parar metrônomo' : 'Ligar metrônomo'}>
          {on ? <IconStop /> : <IconPlay />}
        </button>
        <div className="tr-metro__beats" aria-hidden="true">
          {[0, 1, 2, 3].map((b) => <i key={b} className={beat === b ? (b === 0 ? 'is-accent' : 'is-on') : ''} />)}
        </div>
        <button className="tr-step" onClick={() => setBpm(Math.max(40, bpm - 1))} aria-label="Diminuir BPM">−</button>
        <label className="tr-metro__bpm" htmlFor="tr-bpm"><b>{bpm}</b> BPM</label>
        <button className="tr-step" onClick={() => setBpm(Math.min(220, bpm + 1))} aria-label="Aumentar BPM">+</button>
        <input id="tr-bpm" type="range" min="40" max="220" value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="tr-range" />
        <button className="tr-ghost-btn" onClick={tap}>Tap</button>
      </div>
    </div>
  )
}

function Looper({ looper }) {
  const { state, length, rec, toggle, clear } = looper
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    if (state !== 'rec') return
    const t0 = performance.now()
    const id = setInterval(() => setElapsed(performance.now() - t0), 100)
    return () => { clearInterval(id); setElapsed(0) }
  }, [state])
  const secs = ((state === 'rec' ? elapsed : length) / 1000).toFixed(1)
  const text = { empty: 'Grave uma ideia', rec: 'Gravando…', play: 'Tocando em loop', stop: 'Loop pausado' }[state]
  return (
    <div className="tr-rack__group tr-looper">
      <span className="tr-rack__label">Looper</span>
      <div className="tr-looper__row">
        <button className={`tr-icon-btn tr-icon-btn--rec ${state === 'rec' ? 'is-on' : ''}`} onClick={rec} aria-label={state === 'rec' ? 'Terminar gravação e tocar' : 'Gravar'}>
          <IconRec />
        </button>
        <button className="tr-icon-btn" onClick={toggle} disabled={state === 'empty' || state === 'rec'} aria-label={state === 'play' ? 'Pausar loop' : 'Tocar loop'}>
          {state === 'play' ? <IconStop /> : <IconPlay />}
        </button>
        <button className="tr-icon-btn" onClick={clear} disabled={state === 'empty'} aria-label="Apagar loop"><IconTrash /></button>
        <span className={`tr-looper__status is-${state}`}>{text}{state !== 'empty' && <em>{secs}s</em>}</span>
      </div>
    </div>
  )
}

export default function Rack({ bpm, setBpm, looper }) {
  const [timbre, setT] = useState('piano')
  const [delay, setD] = useState(false)
  return (
    <div className="tr-rack">
      <div className="tr-rack__group">
        <span className="tr-rack__label">Timbre</span>
        <div className="tr-seg" role="radiogroup" aria-label="Timbre">
          {TIMBRES.map(([id, label]) => (
            <button key={id} role="radio" aria-checked={timbre === id} className={timbre === id ? 'is-on' : ''}
              onClick={() => { setT(id); setTimbre(id) }}>{label}</button>
          ))}
        </div>
      </div>
      <div className="tr-rack__group">
        <span className="tr-rack__label">Efeito</span>
        <button className={`tr-switch ${delay ? 'is-on' : ''}`} role="switch" aria-checked={delay} onClick={() => { setD(!delay); setDelay(!delay) }}>
          <i />Eco
        </button>
      </div>
      <Metronome bpm={bpm} setBpm={setBpm} />
      <Looper looper={looper} />
    </div>
  )
}
