import Logo from '../../components/Logo.jsx'
import { site } from '../../data/site.js'
import { IconBack } from './Icons.jsx'
import MidiPanel from './MidiPanel.jsx'

export default function TopBar({ midi }) {
  return (
    <header className="tr-top">
      <a href="/" className="tr-top__brand" aria-label={`${site.name}, voltar ao site`}>
        <Logo size={36} />
        <span><strong>Estúdio de treino</strong><small>{site.name}</small></span>
      </a>
      <MidiPanel midi={midi} />
      <a href="/" className="tr-top__back"><IconBack /><span>Voltar ao site</span></a>
    </header>
  )
}
