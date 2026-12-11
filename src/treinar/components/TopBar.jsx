import Logo from '../../components/Logo.jsx'
import { site } from '../../data/site.js'
import { IconBack } from './Icons.jsx'

const MIDI_TEXT = {
  searching: 'Procurando teclado MIDI…',
  on: 'MIDI conectado',
  off: 'Conecte um teclado MIDI',
  unsupported: 'MIDI indisponível neste navegador',
  denied: 'MIDI bloqueado',
}

export default function TopBar({ midi }) {
  return (
    <header className="tr-top">
      <a href="/" className="tr-top__brand" aria-label={`${site.name}, voltar ao site`}>
        <Logo size={36} />
        <span><strong>Estúdio de treino</strong><small>{site.name}</small></span>
      </a>
      <span className={`tr-chip tr-chip--midi is-${midi.state}`} title={midi.name || MIDI_TEXT[midi.state]}>
        <i />{midi.state === 'on' ? midi.name : MIDI_TEXT[midi.state]}
      </span>
      <a href="/" className="tr-top__back"><IconBack /><span>Voltar ao site</span></a>
    </header>
  )
}
