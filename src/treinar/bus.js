import { useEffect, useRef } from 'react'

// Barramento de eventos: toda nota (tela, teclado do PC, MIDI, looper) passa por aqui.
// noteon/noteoff { midi, source }   flash { midi, kind: 'ok' | 'bad' }   success { text }
export const bus = new EventTarget()
export const emit = (type, detail = {}) => bus.dispatchEvent(new CustomEvent(type, { detail }))

export function useBus(type, handler) {
  const ref = useRef(handler)
  ref.current = handler
  useEffect(() => {
    const h = (e) => ref.current(e.detail)
    bus.addEventListener(type, h)
    return () => bus.removeEventListener(type, h)
  }, [type])
}

// notas que vêm do aluno (o looper não conta nos exercícios)
export function useStudentNotes(handler) {
  useBus('noteon', (d) => { if (d.source !== 'loop') handler(d.midi) })
}
