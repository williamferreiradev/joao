import { site } from '../data/site.js'

// Monograma: três teclas brancas e duas pretas em laranja.
export default function Logo({ size = 40 }) {
  return (
    <span className="logo" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 40 40">
        <rect width="40" height="40" rx="10" fill="#141414" stroke="rgba(255,255,255,.14)" />
        {[8, 17, 26].map((x) => <rect key={x} x={x} y="9" width="7" height="22" rx="1.6" fill="#fff" />)}
        {[13, 22].map((x) => <rect key={x} x={x} y="9" width="5" height="13" rx="1.2" fill="#FF6A1A" />)}
      </svg>
      <span className="sr-only">{site.initials}</span>
    </span>
  )
}
