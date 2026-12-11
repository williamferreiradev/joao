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

// Teclado MIDI: pede permissão no clique, lista os aparelhos, reconecta sozinho
// ao plugar/desplugar e envia notas com força (velocity) e pedal de sustain.
// status: unsupported | insecure | idle | asking | denied | nodevice | on
export function useMidi() {
  const [status, setStatus] = useState(() => (!window.isSecureContext ? 'insecure' : navigator.requestMIDIAccess ? 'idle' : 'unsupported'))
  const [devices, setDevices] = useState([])
  const [selected, setSelected] = useState('all')
  const [sustain, setSustain] = useState(false)
  const [last, setLast] = useState(null) // { midi, velocity, t }
  const access = useRef(null)
  const sel = useRef('all')
  sel.current = selected

  const onMessage = (input) => (e) => {
    if (sel.current !== 'all' && sel.current !== input.id) return
    const [cmd, a = 0, b = 0] = e.data
    const type = cmd & 0xf0
    if (type === 0x90 && b > 0) {
      const velocity = Math.max(0.12, (b / 127) ** 0.8)
      emit('noteon', { midi: a, source: 'midi', velocity })
      setLast({ midi: a, velocity: b, t: performance.now(), device: input.name })
    } else if (type === 0x80 || (type === 0x90 && b === 0)) {
      emit('noteoff', { midi: a, source: 'midi' })
    } else if (type === 0xb0 && a === 64) {
      const on = b >= 64
      setSustain(on)
      emit('sustain', { on })
    } else if (type === 0xb0 && (a === 123 || a === 120)) {
      emit('allnotesoff', {})
    }
  }

  const bind = () => {
    const inputs = [...access.current.inputs.values()].filter((i) => i.state !== 'disconnected')
    inputs.forEach((i) => { i.onmidimessage = onMessage(i) })
    setDevices(inputs.map((i) => ({ id: i.id, name: i.name || 'Teclado MIDI', maker: i.manufacturer || '' })))
    setStatus(inputs.length ? 'on' : 'nodevice')
    if (sel.current !== 'all' && !inputs.some((i) => i.id === sel.current)) setSelected('all')
  }

  const connect = async () => {
    if (!navigator.requestMIDIAccess || !window.isSecureContext) return
    setStatus('asking')
    try {
      const a = await navigator.requestMIDIAccess({ sysex: false })
      access.current = a
      a.onstatechange = bind
      bind()
      try { localStorage.setItem('tr-midi', '1') } catch { /* sem armazenamento */ }
    } catch {
      setStatus('denied')
    }
  }

  // se a permissão já foi dada antes, conecta sem perguntar
  useEffect(() => {
    if (!navigator.requestMIDIAccess || !window.isSecureContext) return
    let perm
    const check = async () => {
      try {
        perm = await navigator.permissions.query({ name: 'midi' })
        if (perm.state === 'granted') connect()
        else if (perm.state === 'denied') setStatus('denied')
        perm.onchange = () => { if (perm.state === 'granted') connect(); else if (perm.state === 'denied') setStatus('denied') }
      } catch {
        let saved = false
        try { saved = localStorage.getItem('tr-midi') === '1' } catch { /* sem armazenamento */ }
        if (saved) connect()
      }
    }
    check()
    return () => {
      if (perm) perm.onchange = null
      if (access.current) {
        access.current.onstatechange = null
        access.current.inputs.forEach((i) => { i.onmidimessage = null })
      }
    }
  }, [])

  return { status, devices, selected, setSelected, connect, sustain, last }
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
