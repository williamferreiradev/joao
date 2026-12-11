import { useEffect, useMemo, useState } from 'react'
import { playChord } from '../../lib/synth.js'
import { chord, voicing } from '../theory.js'
import { IconBulb, IconEar, IconSkip, IconRestart } from '../components/Icons.jsx'
import { Feedback, Slots, Stat, useChordGoal, useFeedback } from './ui.jsx'

const GROUPS = [
  ['maiores', 'Maiores', ['']],
  ['menores', 'Menores', ['m']],
  ['dim', 'Diminutos', ['dim']],
  ['setimas', 'Com sétima', ['7', '7M', 'm7']],
]
const FLAT_ROOTS = new Set([1, 3, 8, 10])
const load = () => { try { return Number(localStorage.getItem('tr-best')) || 0 } catch { return 0 } }

function makeChallenge(types, prev) {
  for (let i = 0; i < 20; i++) {
    const root = Math.floor(Math.random() * 12)
    const type = types[Math.floor(Math.random() * types.length)]
    const c = chord(root, type, FLAT_ROOTS.has(root))
    if (!prev || c.name !== prev.name) return c
  }
  return chord(0, '')
}

export default function ChordQuiz({ setMarks, setFlats }) {
  const [groups, setGroups] = useState(['maiores', 'menores'])
  const types = useMemo(() => GROUPS.filter((g) => groups.includes(g[0])).flatMap((g) => g[2]), [groups])
  const [target, setTarget] = useState(() => makeChallenge(['', 'm']))
  const [hint, setHint] = useState(false)
  const [score, setScore] = useState({ points: 0, streak: 0, hits: 0, misses: 0, best: load() })
  const [won, setWon] = useState(false)
  const [msg, say] = useFeedback()

  const next = (t = types) => { setTarget((p) => makeChallenge(t, p)); setHint(false); setWon(false) }

  const got = useChordGoal(won ? null : target, {
    onDone: () => {
      setWon(true)
      setScore((s) => {
        const gain = 10 + Math.min(s.streak, 10) * 2
        const streak = s.streak + 1
        const best = Math.max(s.best, streak)
        try { localStorage.setItem('tr-best', best) } catch { /* sem armazenamento */ }
        say(`Isso! ${target.name} certinho. +${gain}`, 'ok')
        return { ...s, points: s.points + gain, streak, best, hits: s.hits + 1 }
      })
      setTimeout(() => next(), 950)
    },
    onMiss: () => {
      setScore((s) => ({ ...s, streak: 0, misses: s.misses + 1 }))
      say('Essa nota não faz parte do acorde.', 'bad')
    },
  })

  useEffect(() => { setFlats(FLAT_ROOTS.has(target.root)) }, [target])
  useEffect(() => {
    const m = {}
    if (hint) target.pcs.forEach((p) => { m[p] = 'hint' })
    got.forEach((p) => { m[p] = 'done' })
    setMarks(m)
  }, [hint, got, target])

  const toggleGroup = (id) => {
    const nextGroups = groups.includes(id) ? groups.filter((g) => g !== id) : [...groups, id]
    if (!nextGroups.length) return
    setGroups(nextGroups)
    next(GROUPS.filter((g) => nextGroups.includes(g[0])).flatMap((g) => g[2]))
  }
  const acc = score.hits + score.misses ? Math.round((score.hits / (score.hits + score.misses)) * 100) : 100

  return (
    <div className="tr-mode">
      <div className="tr-mode__head">
        <div>
          <h1 className="tr-title">Acordes</h1>
          <p className="tr-sub">Toque as notas do acorde, em qualquer ordem e em qualquer oitava.</p>
        </div>
        <div className="tr-chips" aria-label="Tipos de acorde">
          {GROUPS.map(([id, label]) => (
            <button key={id} className={`tr-chip-btn ${groups.includes(id) ? 'is-on' : ''}`} aria-pressed={groups.includes(id)} onClick={() => toggleGroup(id)}>{label}</button>
          ))}
        </div>
      </div>

      <div className={`tr-stage ${won ? 'is-won' : ''}`}>
        <span className="tr-stage__tag">Toque</span>
        <div className="tr-stage__big" key={target.name}>{target.name}</div>
        <div className="tr-stage__long">{target.long}</div>
        <Slots target={target} got={won ? target.pcs : got} reveal={hint} />
        <Feedback msg={msg} />
        <div className="tr-actions">
          <button className="tr-btn" onClick={() => playChord(voicing(target))}><IconEar />Ouvir</button>
          <button className={`tr-btn ${hint ? 'is-on' : ''}`} onClick={() => setHint(!hint)}><IconBulb />Dica</button>
          <button className="tr-btn" onClick={() => { setScore((s) => ({ ...s, streak: 0 })); next() }}><IconSkip />Pular</button>
        </div>
      </div>

      <div className="tr-stats">
        <Stat value={score.points} label="Pontos" accent />
        <Stat value={score.streak} label="Sequência" />
        <Stat value={score.best} label="Recorde" />
        <Stat value={`${acc}%`} label="Precisão" />
        <button className="tr-link" onClick={() => setScore((s) => ({ points: 0, streak: 0, hits: 0, misses: 0, best: s.best }))}><IconRestart />Zerar placar</button>
      </div>
    </div>
  )
}
