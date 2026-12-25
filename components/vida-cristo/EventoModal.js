import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import ModalBase from '../album/ModalBase'
import ImagemSagrada from '../ImagemSagrada'
import { hrefEvento } from '../../lib/vidaCristo'

const FOCO = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold'
const BOTAO = `inline-flex items-center justify-center min-h-11 rounded-full border border-cosmic-border bg-cosmic-surface-2 px-4 text-sm font-medium text-neutral-100 transition-colors hover:border-cosmic-gold/60 disabled:opacity-40 disabled:pointer-events-none ${FOCO}`
const LINK = 'inline-flex items-center min-h-11 font-medium text-cosmic-blue-light underline underline-offset-2 hover:text-white'

function Compartilhar({ evento }) {
  const [aviso, setAviso] = useState('')
  const link = () => window.location.origin + hrefEvento(evento.slug)

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(link())
      setAviso('Link copiado.')
    } catch {
      setAviso(`Não foi possível copiar. O link é ${link()}`)
    }
  }
  const whatsapp = () => {
    const texto = `${evento.title}, na Vida de Cristo em imagens: ${link()}`
    window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank', 'noopener')
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <button type="button" onClick={whatsapp} className={BOTAO}>Enviar no WhatsApp</button>
      <button type="button" onClick={copiar} className={BOTAO}>Copiar link</button>
      <p role="status" className="min-w-0 break-words text-sm text-neutral-300">{aviso}</p>
    </div>
  )
}

/**
 * Evento aberto: pintura, texto, conexões e navegação. A imagem e o texto rolam juntos;
 * o cabeçalho e os botões ficam sempre visíveis.
 */
export default function EventoModal({
  evento, indice, total, fase, conexoes, figurinha, figurinhaNova,
  apresentando, onFechar, onAnterior, onProximo, onPararApresentacao,
}) {
  const rolagem = useRef(null)

  // Evento novo começa do topo.
  useEffect(() => { rolagem.current?.scrollTo?.(0, 0) }, [evento.slug])

  useEffect(() => {
    const tecla = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'ArrowLeft') onAnterior?.()
      if (e.key === 'ArrowRight') onProximo?.()
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [onAnterior, onProximo])

  return (
    <ModalBase onClose={onFechar} label={evento.title} className="w-full max-w-4xl">
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-2xl border border-cosmic-border bg-cosmic-surface shadow-2xl">
        <header className="flex items-center gap-3 border-b border-cosmic-border py-2 pl-4 pr-2">
          <div className="min-w-0 flex-1" aria-live={apresentando ? 'off' : 'polite'}>
            <h2 className="font-serif text-lg leading-tight text-neutral-100 md:text-2xl">{evento.title}</h2>
            <p className="text-xs text-neutral-400 md:text-sm">{indice + 1} de {total}{fase ? `, ${fase}` : ''}</p>
          </div>
          <button type="button" onClick={onFechar} aria-label="Fechar" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-2xl text-neutral-300 hover:bg-cosmic-surface-2 hover:text-white ${FOCO}`}>
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <div ref={rolagem} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="relative h-[42dvh] min-h-[180px] overflow-hidden bg-cosmic-bg md:h-[50dvh]">
            <ImagemSagrada
              key={evento.slug}
              src={evento.imageUrl}
              icone="✝️"
              inteira
              alt={evento.obra ? `${evento.obra}${evento.artist ? `, de ${evento.artist}` : ''}` : evento.title}
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-contain"
              priority
            />
          </div>
          <div className="p-4 md:p-6">
            {(evento.obra || evento.artist) && (
              <p className="mb-3 text-xs text-neutral-400">
                Obra: {[evento.obra, evento.artist].filter(Boolean).join(', ')}
              </p>
            )}
            <p className="text-base leading-relaxed text-neutral-100 md:text-lg">{evento.description}</p>
            {evento.scripture && <p className="mt-2 text-sm font-medium text-cosmic-gold">📖 {evento.scripture}</p>}

            {!apresentando && (
              <>
                {conexoes?.length > 0 && (
                  <p className="mt-3 flex flex-wrap items-center gap-x-4 text-sm text-neutral-300">
                    <span>🔗 Neste evento:</span>
                    {conexoes.map((c) => (
                      <Link key={c.href} href={c.href} title={c.rotulo} className={LINK}>{c.nome}</Link>
                    ))}
                  </p>
                )}
                {figurinha && (
                  <p role="status" className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-neutral-300">
                    {figurinhaNova && <span>🃏 Nova figurinha colada no seu álbum.</span>}
                    <Link href={figurinha.href} className={LINK}>
                      {figurinhaNova ? 'Ver no álbum' : 'Ver a figurinha no Álbum Sagrado'}
                    </Link>
                  </p>
                )}
                <Compartilhar key={evento.slug} evento={evento} />
              </>
            )}
          </div>
        </div>

        <footer className="flex items-center justify-between gap-2 border-t border-cosmic-border p-2 md:px-4">
          <button type="button" onClick={onAnterior} disabled={!onAnterior} className={BOTAO}>← Anterior</button>
          {apresentando && (
            <button type="button" onClick={onPararApresentacao} className={BOTAO}>Pausar</button>
          )}
          <button type="button" onClick={onProximo} disabled={!onProximo} className={BOTAO}>Próximo →</button>
        </footer>
      </div>
    </ModalBase>
  )
}
