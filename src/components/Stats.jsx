import { useEffect, useRef, useState } from 'react'
import { stats } from '../data/site.js'
import './Stats.css'

function Counter({ value, suffix = '', prefix, isStatic }) {
  const ref = useRef(null)
  const [n, setN] = useState(isStatic ? value : 0)
  useEffect(() => {
    if (isStatic) return
    const el = ref.current
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / 1400)
        setN(Math.round(value * (1 - (1 - p) ** 3)))
        if (p < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    io.observe(el)
    return () => io.disconnect()
  }, [value, isStatic])
  return <span ref={ref}>{prefix ?? n}{suffix}</span>
}

export default function Stats() {
  return (
    <section className="stats" aria-label="Números">
      <div className="container stats__grid">
        {stats.map((s, i) => (
          <div className="stats__item" key={s.label} data-reveal={String(i + 1)}>
            <strong className="stats__value"><Counter value={s.value} suffix={s.suffix} prefix={s.prefix} isStatic={s.static} /></strong>
            <span className="stats__label">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
