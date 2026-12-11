import { midiName } from '../theory.js'
import './Staff.css'

// Pauta em clave de sol com as últimas notas tocadas (acordes ficam empilhados).
const LETTER = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 }
const GAP = 12
const BOTTOM = 96 // linha do Mi4
const W = 360

const step = (name) => LETTER[name[0]] + 7 * Number(name.match(/-?\d+$/)[0])
const yOf = (s) => BOTTOM - (s - 30) * (GAP / 2)

export default function Staff({ notes, flats }) {
  // agrupa notas tocadas juntas (até 90 ms) na mesma coluna
  const cols = []
  notes.forEach((n) => {
    const last = cols[cols.length - 1]
    if (last && n.t - last.t < 90 && last.items.length < 5) last.items.push(n)
    else cols.push({ t: n.t, items: [n] })
  })
  const shown = cols.slice(-5)
  return (
    <svg className="staff" viewBox={`0 0 ${W} 150`} role="img" aria-label="Pauta com as últimas notas tocadas">
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1="14" x2={W - 14} y1={BOTTOM - i * GAP} y2={BOTTOM - i * GAP} className="staff__line" />)}
      <text x="18" y={BOTTOM + 14} className="staff__clef">𝄞</text>
      {shown.length === 0 && <text x={W / 2 + 24} y={BOTTOM - 18} className="staff__empty" textAnchor="middle">Toque uma nota</text>}
      {shown.map((c, ci) => {
        const x = 92 + ci * 56
        const fresh = ci === shown.length - 1
        return (
          <g key={c.t + '-' + ci} className={fresh ? 'staff__col is-fresh' : 'staff__col'}>
            {c.items.map((n, k) => {
              const name = midiName(n.midi, flats)
              const s = step(name)
              const y = yOf(s)
              const ledgers = []
              for (let l = 28; l >= s; l -= 2) ledgers.push(yOf(l))
              for (let l = 40; l <= s; l += 2) ledgers.push(yOf(l))
              const acc = name.includes('#') ? '♯' : name.includes('b') ? '♭' : ''
              return (
                <g key={k}>
                  {ledgers.map((ly) => <line key={ly} x1={x - 12} x2={x + 12} y1={ly} y2={ly} className="staff__line" />)}
                  {acc && <text x={x - 22} y={y + 5} className="staff__acc">{acc}</text>}
                  <ellipse cx={x} cy={y} rx="7.5" ry="5.6" transform={`rotate(-20 ${x} ${y})`} className="staff__note" />
                </g>
              )
            })}
            <text x={x} y="142" textAnchor="middle" className="staff__name">{c.items.map((n) => midiName(n.midi, flats).replace(/\d/, '')).join(' ')}</text>
          </g>
        )
      })}
    </svg>
  )
}
