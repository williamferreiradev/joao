// Piano elétrico sintetizado com Web Audio: sem arquivos de som.
let ctx, master

function init() {
  if (ctx) return ctx
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  master = ctx.createGain()
  master.gain.value = 0.32
  const comp = ctx.createDynamicsCompressor()
  master.connect(comp).connect(ctx.destination)
  return ctx
}

export const noteName = (midi) =>
  ['Dó', 'Dó#', 'Ré', 'Ré#', 'Mi', 'Fá', 'Fá#', 'Sol', 'Sol#', 'Lá', 'Lá#', 'Si'][midi % 12] + (Math.floor(midi / 12) - 1)

export function playNote(midi, velocity = 0.8) {
  const ac = init()
  if (ac.state === 'suspended') ac.resume()
  const f = 440 * 2 ** ((midi - 69) / 12)
  const t = ac.currentTime
  const out = ac.createGain()
  out.gain.setValueAtTime(0, t)
  out.gain.linearRampToValueAtTime(velocity, t + 0.008)
  out.gain.exponentialRampToValueAtTime(velocity * 0.35, t + 0.35)
  out.gain.exponentialRampToValueAtTime(0.0001, t + 2.4)
  const lp = ac.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(5200, t)
  lp.frequency.exponentialRampToValueAtTime(1400, t + 1.2)
  out.connect(lp).connect(master)
  // fundamental + harmônicos com decaimento diferente = timbre de "Rhodes"
  ;[[1, 'sine', 1], [2, 'sine', 0.35], [3, 'triangle', 0.12], [4.01, 'sine', 0.08]].forEach(([mult, type, amp], i) => {
    const o = ac.createOscillator()
    const g = ac.createGain()
    o.type = type
    o.frequency.value = f * mult
    g.gain.setValueAtTime(amp, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + (i ? 0.9 / i : 2.4))
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + 2.5)
  })
}
