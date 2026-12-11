import { useEffect, useRef, useState } from 'react'
import { midiName } from '../theory.js'
import './MidiPanel.css'

const LABEL = {
  unsupported: 'MIDI indisponível',
  insecure: 'MIDI precisa de HTTPS',
  idle: 'Conectar teclado MIDI',
  asking: 'Aguardando permissão…',
  denied: 'MIDI bloqueado',
  nodevice: 'Nenhum teclado conectado',
  on: 'MIDI conectado',
}

const isMac = /Mac|iPhone|iPad/.test(navigator.platform || '')
const isFirefox = /Firefox/.test(navigator.userAgent)
const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent)

export default function MidiPanel({ midi }) {
  const { status, devices, selected, setSelected, connect, sustain, last } = midi
  const [open, setOpen] = useState(false)
  const [blink, setBlink] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!last) return
    setBlink(true)
    const id = setTimeout(() => setBlink(false), 120)
    return () => clearTimeout(id)
  }, [last])

  useEffect(() => {
    if (!open) return
    const out = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', out)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc) }
  }, [open])

  // primeiro clique já pede a permissão
  const onChip = () => {
    if (status === 'idle') connect()
    setOpen(true)
  }
  const name = status === 'on' ? (selected === 'all' ? devices[0]?.name : devices.find((d) => d.id === selected)?.name) : LABEL[status]

  return (
    <div className="midi" ref={ref}>
      <button className={`midi__chip is-${status} ${blink ? 'is-blink' : ''}`} onClick={() => (open ? setOpen(false) : onChip())} aria-expanded={open} aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="8" cy="11" r="1.3" fill="currentColor" /><circle cx="16" cy="11" r="1.3" fill="currentColor" /><circle cx="12" cy="8" r="1.3" fill="currentColor" /><circle cx="9.5" cy="15" r="1.3" fill="currentColor" /><circle cx="14.5" cy="15" r="1.3" fill="currentColor" /></svg>
        <span className="midi__chip-text">{name}</span>
        <i className="midi__led" />
      </button>

      {open && (
        <div className="midi__pop" role="dialog" aria-label="Teclado MIDI">
          <div className="midi__head">
            <strong>Teclado MIDI</strong>
            <span className={`midi__badge is-${status}`}>{LABEL[status]}</span>
          </div>

          {status === 'on' && (
            <>
              <div className="midi__devices" role="radiogroup" aria-label="Aparelho">
                {devices.length > 1 && (
                  <label className={selected === 'all' ? 'is-on' : ''}>
                    <input type="radio" name="midi-dev" checked={selected === 'all'} onChange={() => setSelected('all')} />
                    <span><b>Todos os aparelhos</b><small>{devices.length} conectados</small></span>
                  </label>
                )}
                {devices.map((d) => (
                  <label key={d.id} className={selected === d.id || devices.length === 1 ? 'is-on' : ''}>
                    <input type="radio" name="midi-dev" checked={selected === d.id || devices.length === 1} onChange={() => setSelected(d.id)} />
                    <span><b>{d.name}</b><small>{d.maker || 'Entrada MIDI'}</small></span>
                  </label>
                ))}
              </div>
              <div className="midi__monitor">
                <div>
                  <span className="midi__k">Última nota</span>
                  <b>{last ? midiName(last.midi) : '—'}</b>
                </div>
                <div className="midi__vel">
                  <span className="midi__k">Força {last ? last.velocity : ''}</span>
                  <span className="midi__bar"><i style={{ width: `${last ? (last.velocity / 127) * 100 : 0}%` }} /></span>
                </div>
                <div>
                  <span className="midi__k">Pedal</span>
                  <b className={sustain ? 'is-on' : ''}>{sustain ? 'Apertado' : 'Solto'}</b>
                </div>
              </div>
              <p className="midi__tip">{last ? 'Tudo certo. Toque e o estúdio responde na hora, com a força da tecla e o pedal.' : 'Toque uma tecla para testar a conexão.'}</p>
            </>
          )}

          {status === 'nodevice' && (
            <div className="midi__help">
              <p>A permissão está liberada, mas nenhum teclado apareceu.</p>
              <ol>
                <li>Ligue o teclado e conecte o cabo USB (ou o adaptador USB-MIDI).</li>
                <li>Feche outros programas que estejam usando o teclado, como DAWs.</li>
                <li>Ele aparece aqui sozinho assim que for detectado.</li>
              </ol>
            </div>
          )}

          {status === 'asking' && <p className="midi__help">Clique em <b>Permitir</b> no aviso que o navegador mostrou perto da barra de endereço.</p>}

          {status === 'idle' && (
            <div className="midi__help">
              <p>Conecte seu teclado no USB e clique abaixo. O navegador vai pedir permissão.</p>
              <button className="midi__cta" onClick={connect}>Conectar teclado MIDI</button>
            </div>
          )}

          {status === 'denied' && (
            <div className="midi__help">
              <p>O navegador bloqueou o acesso ao MIDI neste site. Para liberar:</p>
              <ol>
                <li>Clique no ícone à esquerda do endereço do site (cadeado ou controles).</li>
                <li>Em <b>Dispositivos MIDI</b>, escolha <b>Permitir</b>.</li>
                <li>Recarregue a página.</li>
              </ol>
              <div className="midi__row">
                <button className="midi__cta" onClick={() => location.reload()}>Recarregar página</button>
                <button className="midi__ghost" onClick={connect}>Tentar de novo</button>
              </div>
              <p className="midi__small">Se estiver usando o navegador de dentro de um aplicativo, abra o site no Chrome ou no Edge.</p>
            </div>
          )}

          {status === 'unsupported' && (
            <div className="midi__help">
              <p>{isSafari ? 'O Safari (e todo navegador de iPhone e iPad) não tem suporte a teclado MIDI.' : isFirefox ? 'O Firefox só libera MIDI com uma permissão extra do site.' : 'Este navegador não tem suporte a teclado MIDI.'}</p>
              <p>Use o <b>Google Chrome</b> ou o <b>Microsoft Edge</b> {isMac ? 'no Mac' : 'no computador'} ou no Android.</p>
            </div>
          )}

          {status === 'insecure' && <p className="midi__help">O MIDI só funciona em sites com HTTPS. Abra pelo endereço com https://.</p>}
        </div>
      )}
    </div>
  )
}
