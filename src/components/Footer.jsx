import { nav, site } from '../data/site.js'
import { whatsappLink, instagramLink } from '../lib/links.js'
import Logo from './Logo.jsx'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__keys" aria-hidden="true">
        {Array.from({ length: 52 }, (_, i) => <span key={i} className={[1, 3, 6, 8, 10].includes(i % 12) ? 'b' : ''} />)}
      </div>
      <div className="container footer__grid">
        <div className="footer__brand">
          <Logo size={48} />
          <div>
            <strong>{site.name}</strong>
            <p>{site.role} · {site.city}</p>
          </div>
        </div>
        <nav className="footer__nav" aria-label="Rodapé">
          {nav.map((n) => <a key={n.id} href={`#${n.id}`}>{n.label}</a>)}
          <a href="/treinar/">Treinar</a>
        </nav>
        <div className="footer__social">
          <a href={whatsappLink()} target="_blank" rel="noreferrer">WhatsApp</a>
          <a href={instagramLink} target="_blank" rel="noreferrer">Instagram</a>
        </div>
      </div>
      <div className="container footer__bottom">
        <span>© {new Date().getFullYear()} {site.name}. Todos os direitos reservados.</span>
        <a href="#topo">Voltar ao topo ↑</a>
      </div>
    </footer>
  )
}
