import { useEffect, useMemo, useRef, useState } from 'react'
import { emit, useBus } from '../bus.js'
import { midiName, pcOf } from '../theory.js'
import './Piano.css'

const BLACK = new Set([1, 3, 6, 8, 10])

// Teclado na tela. marks: { [pc]: 'hint' | 'next' | 'done' }  held: Set de midi pressionados.
export default function Piano({ from, to, marks = {}, held, labels, flats, octave }) {
  const [flash, setFlash] = useState({})
  const ref = useRef(null)
  const active = useRef(new Map()) // pointerId -> midi

  const { whites, blacks } = useMemo(() => {
    const w = []
    const b = []
    for (let m = from; m <= to; m++) {
      if (BLACK.has(pcOf(m))) b.push({ midi: m, left: w.length })
      else w.push(m)
    }
    return { whites: w, blacks: b }
  }, [from, to])

  useBus('flash', ({ midi, kind }) => {
    setFlash((f) => ({ ...f, [midi]: kind }))
    setTimeout(() => setFlash((f) => { const n = { ...f }; delete n[midi]; return n }), 380)
  })

  const keyAt = (x, y) => document.elementFromPoint(x, y)?.closest?.('[data-midi]')
  const press = (id, el) => {
    const midi = Number(el.dataset.midi)
    const prev = active.current.get(id)
    if (prev === midi) return
    if (prev != null) emit('noteoff', { midi: prev, source: 'screen' })
    active.current.set(id, midi)
    emit('noteon', { midi, source: 'screen' })
  }
  const release = (id) => {
    const prev = active.current.get(id)
    if (prev != null) emit('noteoff', { midi: prev, source: 'screen' })
    active.current.delete(id)
  }

  useEffect(() => {
    const el = ref.current
    const down = (e) => {
      const k = e.target.closest('[data-midi]')
      if (!k) return
      e.preventDefault()
      el.releasePointerCapture?.(e.pointerId)
      press(e.pointerId, k)
    }
    const move = (e) => {
      if (!active.current.has(e.pointerId)) return
      const k = keyAt(e.clientX, e.clientY)
      if (k && el.contains(k)) press(e.pointerId, k)
    }
    const up = (e) => release(e.pointerId)
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [])

  const cls = (m) => {
    const c = []
    if (held?.has(m)) c.push('is-down')
    const mk = marks[pcOf(m)]
    if (mk) c.push(`is-${mk}`)
    if (flash[m]) c.push(`is-${flash[m]}`)
    return c.join(' ')
  }
  const pcOct = (octave + 1) * 12

  return (
    <div className="piano" ref={ref} style={{ '--whites': whites.length }} role="group" aria-label="Teclado de treino">
      {whites.map((m) => (
        <button key={m} type="button" tabIndex={-1} className={`piano__w ${cls(m)}`} data-midi={m} aria-label={midiName(m, flats)}>
          {m >= pcOct && m < pcOct + 17 && <span className="piano__pc" aria-hidden="true" />}
          {(labels || pcOf(m) === 0) && <span className="piano__label">{labels ? midiName(m, flats).replace(/\d/, '') : midiName(m)}</span>}
          <i className="piano__dot" />
        </button>
      ))}
      {blacks.map(({ midi, left }) => (
        <button key={midi} type="button" tabIndex={-1} className={`piano__b ${cls(midi)}`} data-midi={midi}
          style={{ left: `calc(${left} * 100% / var(--whites))` }} aria-label={midiName(midi, flats)}>
          {labels && <span className="piano__label">{midiName(midi, flats).replace(/\d/, '')}</span>}
          <i className="piano__dot" />
        </button>
      ))}
    </div>
  )
}
