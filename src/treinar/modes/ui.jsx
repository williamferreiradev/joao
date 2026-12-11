import { useEffect, useRef, useState } from 'react'
import { emit, useStudentNotes } from '../bus.js'
import { KEYS, pcOf, pretty } from '../theory.js'

export function KeyPicker({ value, onChange, label = 'Tom' }) {
  return (
    <div className="tr-field">
      <span className="tr-field__label">{label}</span>
      <div className="tr-keys" role="radiogroup" aria-label={label}>
        {KEYS.map((k) => (
          <button key={k.pc} role="radio" aria-checked={value === k.pc} className={value === k.pc ? 'is-on' : ''} onClick={() => onChange(k.pc)}>
            {pretty(k.name)}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Seg({ value, onChange, options, label }) {
  return (
    <div className="tr-field">
      {label && <span className="tr-field__label">{label}</span>}
      <div className="tr-seg" role="radiogroup" aria-label={label}>
        {options.map(([id, text]) => (
          <button key={id} role="radio" aria-checked={value === id} className={value === id ? 'is-on' : ''} onClick={() => onChange(id)}>{text}</button>
        ))}
      </div>
    </div>
  )
}

export function Stat({ value, label, accent }) {
  return (
    <div className={`tr-stat ${accent ? 'is-accent' : ''}`}>
      <b key={value}>{value}</b>
      <span>{label}</span>
    </div>
  )
}

export function Feedback({ msg }) {
  if (!msg) return <p className="tr-feedback" aria-live="polite">&nbsp;</p>
  return <p key={msg.id} className={`tr-feedback is-${msg.kind}`} aria-live="polite">{msg.text}</p>
}

export function useFeedback() {
  const [msg, setMsg] = useState(null)
  const say = (text, kind = 'info') => setMsg({ text, kind, id: performance.now() })
  return [msg, say]
}

// Confere um acorde nota a nota: nota certa acende verde, errada pisca vermelho.
export function useChordGoal(target, { onDone, onMiss } = {}) {
  const [got, setGot] = useState([])
  const gotRef = useRef([])
  const cb = useRef({ onDone, onMiss })
  cb.current = { onDone, onMiss }
  useEffect(() => { gotRef.current = []; setGot([]) }, [target])
  useStudentNotes((midi) => {
    if (!target) return
    const pc = pcOf(midi)
    if (target.pcs.includes(pc)) {
      emit('flash', { midi, kind: 'ok' })
      if (gotRef.current.includes(pc)) return
      gotRef.current = [...gotRef.current, pc]
      setGot(gotRef.current)
      if (target.pcs.every((p) => gotRef.current.includes(p))) cb.current.onDone?.()
    } else {
      emit('flash', { midi, kind: 'bad' })
      cb.current.onMiss?.(midi)
    }
  })
  return got
}

export function Slots({ target, got, reveal }) {
  return (
    <div className="tr-slots">
      {target.pcs.map((pc, i) => (
        <span key={i} className={got.includes(pc) ? 'is-done' : ''}>{reveal || got.includes(pc) ? target.notes[i] : ''}</span>
      ))}
    </div>
  )
}
