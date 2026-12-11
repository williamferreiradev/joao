import { marquee } from '../data/site.js'
import './Marquee.css'

export default function Marquee() {
  const row = [...marquee, ...marquee]
  return (
    <div className="marquee-wrap"><div className="marquee" aria-label="O que você aprende">
      <div className="marquee__track">
        {row.map((t, i) => <span key={i} aria-hidden={i >= marquee.length}>{t}</span>)}
      </div>
    </div></div>
  )
}
