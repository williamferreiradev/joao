import { useEffect, useRef, useState } from 'react'
import { emit, useBus } from './bus.js'

// teclado do computador: A W S E D F T G Y H U J K O L P Ç  (Z/X mudam a oitava)
const ROW = ['a', 'w', 's', 'e', 'd', 'f', 't', 'g', 'y', 'h', 'u', 'j', 'k', 'o', 'l', 'p', 'ç', ';']
const OFF = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 16]

export function useComputerKeys() {
  const [octave, setOctave] = useState(4)
  const held = useRef(new Map())
  useEffect(() => {
    const down = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.target.closest?.('input, textarea, select')) return
      const k = e.key.toLowerCase()
      if (k === 'z') return setOctave((o) => Math.max(2, o - 1))
      if (k === 'x') return setOctave((o) => Math.min(6, o + 1))
      const i = ROW.indexOf(k)
      if (i < 0 || held.current.has(k)) return
      const midi = (octave + 1) * 12 + OFF[i]
      held.current.set(k, midi)
      emit('noteon', { midi, source: 'pc' })
    }
    const up = (e) => {
      const k = e.key.toLowerCase()
      const midi = held.current.get(k)
      if (midi == null) return
      held.current.delete(k)
      emit('noteoff', { midi, source: 'pc' })
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [octave])
  return [octave, setOctave]
}

export function useMidi() {
  const [status, setStatus] = useState({ state: 'searching', name: '' })
  useEffect(() => {
    if (!navigator.requestMIDIAccess) { setStatus({ state: 'unsupported', name: '' }); return }
    let access
    const bind = () => {
      const inputs = [...access.inputs.values()]
      setStatus(inputs.length ? { state: 'on', name: inputs[0].name } : { state: 'off', name: '' })
      inputs.forEach((input) => {
        input.onmidimessage = ({ data: [cmd, note, vel] }) => {
          const type = cmd & 0xf0
          if (type === 0x90 && vel > 0) emit('noteon', { midi: note, source: 'midi', velocity: vel / 127 })
          else if (type === 0x80 || (type === 0x90 && vel === 0)) emit('noteoff', { midi: note, source: 'midi' })
        }
      })
    }
    navigator.requestMIDIAccess().then((a) => { access = a; bind(); a.onstatechange = bind })
      .catch(() => setStatus({ state: 'denied', name: '' }))
    return () => { if (access) access.onstatechange = null }
  }, [])
  return status
}

// looper estilo pedal: grava, toca em loop, para e limpa
export function useLooper() {
  const [state, setState] = useState('empty') // empty | rec | play | stop
  const [length, setLength] = useState(0)
  const events = useRef([])
  const start = useRef(0)
  const timers = useRef([])

  useBus('noteon', (d) => {
    if (state === 'rec' && d.source !== 'loop') events.current.push({ midi: d.midi, t: performance.now() - start.current })
  })

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  const play = (len) => {
    clearTimers()
    const cycle = () => {
      events.current.forEach((ev) => {
        timers.current.push(setTimeout(() => {
          emit('noteon', { midi: ev.midi, source: 'loop' })
          timers.current.push(setTimeout(() => emit('noteoff', { midi: ev.midi, source: 'loop' }), 220))
        }, ev.t))
      })
      timers.current.push(setTimeout(cycle, len))
    }
    cycle()
    setState('play')
  }

  const rec = () => {
    if (state === 'rec') {
      const len = Math.max(500, performance.now() - start.current)
      setLength(len)
      if (events.current.length) play(len)
      else setState('empty')
      return
    }
    clearTimers()
    events.current = []
    start.current = performance.now()
    setState('rec')
  }
  const toggle = () => {
    if (state === 'play') { clearTimers(); setState('stop') }
    else if (state === 'stop') play(length)
  }
  const clear = () => { clearTimers(); events.current = []; setLength(0); setState('empty') }
  useEffect(() => () => clearTimers(), [])
  return { state, length, rec, toggle, clear, count: events.current.length }
}
