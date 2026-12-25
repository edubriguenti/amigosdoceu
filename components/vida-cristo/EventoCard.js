import Link from 'next/link'
import ImagemSagrada from '../ImagemSagrada'
import { hrefEvento } from '../../lib/vidaCristo'

/**
 * Evento na linha do tempo. É um link de verdade (`?evento=<slug>`): abre em outra aba,
 * funciona sem JavaScript no destino e o "voltar" do navegador fecha o evento.
 * No celular é uma linha compacta; a partir de `sm`, um cartão com a pintura em cima.
 */
export default function EventoCard({ evento, visto }) {
  return (
    <Link
      href={hrefEvento(evento.slug)}
      shallow
      scroll={false}
      className="group flex h-full gap-4 rounded-xl border border-cosmic-border bg-cosmic-surface p-3 transition-colors hover:border-cosmic-gold/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold sm:flex-col sm:gap-0 sm:overflow-hidden sm:p-0"
    >
      <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg bg-cosmic-surface-2 sm:h-auto sm:w-full sm:rounded-none sm:aspect-[4/3]">
        <ImagemSagrada
          src={evento.imageUrl}
          icone="✝️"
          alt=""
          sizes="(max-width: 639px) 112px, (max-width: 1023px) 50vw, 33vw"
          className="object-cover object-top"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col sm:p-5">
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-neutral-400">
          <span className="tabular-nums">{[evento.id, evento.scripture].filter(Boolean).join(' · ')}</span>
          {visto && <span className="font-medium text-cosmic-gold">✓ Contemplado</span>}
        </p>
        <h3 className="mt-1 font-serif text-lg leading-snug text-neutral-100 group-hover:text-cosmic-gold sm:text-xl">
          {evento.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-neutral-300 sm:mt-2 sm:line-clamp-none">
          {evento.description}
        </p>
        {(evento.obra || evento.artist) && (
          <p className="mt-auto hidden pt-3 text-xs text-neutral-400 sm:block">
            {[evento.obra, evento.artist].filter(Boolean).join(', ')}
          </p>
        )}
      </div>
    </Link>
  )
}
