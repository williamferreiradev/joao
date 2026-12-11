// Sons sintetizados com Web Audio: sem arquivos de áudio.
let ctx, master, dry, wet, delay
let timbre = 'piano'

function init() {
  if (ctx) return ctx
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  master = ctx.createGain()
  master.gain.value = 0.32
  const comp = ctx.createDynamicsCompressor()
  master.connect(comp).connect(ctx.destination)
  dry = ctx.createGain()
  dry.connect(master)
  // eco opcional (delay com realimentação)
  wet = ctx.createGain()
  wet.gain.value = 0
  delay = ctx.createDelay(1)
  delay.delayTime.value = 0.28
  const fb = ctx.createGain()
  fb.gain.value = 0.38
  const tone = ctx.createBiquadFilter()
  tone.type = 'lowpass'
  tone.frequency.value = 3000
  wet.connect(delay).connect(tone).connect(fb).connect(delay)
  tone.connect(master)
  return ctx
}

export function getCtx() {
  const ac = init()
  if (ac.state === 'suspended') ac.resume()
  return ac
}

export const setTimbre = (t) => { timbre = t }
export const setDelay = (on) => { getCtx(); wet.gain.value = on ? 0.45 : 0 }

export const noteName = (midi) =>
  ['Dó', 'Dó#', 'Ré', 'Ré#', 'Mi', 'Fá', 'Fá#', 'Sol', 'Sol#', 'Lá', 'Lá#', 'Si'][midi % 12] + (Math.floor(midi / 12) - 1)

const PARTIALS = {
  // [multiplicador, forma, amplitude, decaimento]
  piano: [[1, 'sine', 1, 2.4], [2, 'sine', 0.35, 0.9], [3, 'triangle', 0.12, 0.45], [4.01, 'sine', 0.08, 0.3]],
  orgao: [[0.5, 'sine', 0.5, 1.6], [1, 'sine', 0.8, 1.6], [2, 'sine', 0.45, 1.6], [3, 'sine', 0.25, 1.6], [4, 'sine', 0.15, 1.6]],
  synth: [[1, 'sawtooth', 0.5, 1.4], [1.006, 'sawtooth', 0.45, 1.4], [0.5, 'square', 0.2, 1.4]],
}

export function playNote(midi, velocity = 0.8, when = 0) {
  const ac = getCtx()
  const f = 440 * 2 ** ((midi - 69) / 12)
  const t = Math.max(ac.currentTime, when)
  const isPiano = timbre === 'piano'
  const out = ac.createGain()
  const v = velocity * (timbre === 'synth' ? 0.5 : timbre === 'orgao' ? 0.6 : 1)
  out.gain.setValueAtTime(0, t)
  out.gain.linearRampToValueAtTime(v, t + (isPiano ? 0.008 : 0.03))
  if (isPiano) out.gain.exponentialRampToValueAtTime(v * 0.35, t + 0.35)
  out.gain.exponentialRampToValueAtTime(0.0001, t + (isPiano ? 2.4 : 1.6))
  const lp = ac.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(timbre === 'synth' ? 3800 : 5200, t)
  lp.frequency.exponentialRampToValueAtTime(timbre === 'synth' ? 900 : 1400, t + 1.2)
  out.connect(lp)
  lp.connect(dry)
  lp.connect(wet)
  PARTIALS[timbre].forEach(([mult, type, amp, dec]) => {
    const o = ac.createOscillator()
    const g = ac.createGain()
    o.type = type
    o.frequency.value = f * mult
    g.gain.setValueAtTime(amp, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dec)
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + 2.5)
  })
}

export function playChord(midis, when = 0, strum = 0.025) {
  midis.forEach((m, i) => playNote(m, 0.6, (when || getCtx().currentTime) + i * strum))
}

// clique do metrônomo
export function click(when, accent = false) {
  const ac = getCtx()
  const o = ac.createOscillator()
  const g = ac.createGain()
  o.type = 'triangle'
  o.frequency.value = accent ? 1500 : 950
  g.gain.setValueAtTime(0, when)
  g.gain.linearRampToValueAtTime(accent ? 0.9 : 0.5, when + 0.002)
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.06)
  o.connect(g).connect(master)
  o.start(when)
  o.stop(when + 0.08)
}
