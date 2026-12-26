import Link from 'next/link'
import ImagemSagrada from './ImagemSagrada'
import { tipoFavorito } from '../lib/favoritosRegras'

const ACAO =
  'flex min-h-11 flex-1 items-center justify-center px-2 text-sm font-medium text-neutral-300 transition-colors hover:bg-cosmic-surface-2 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cosmic-gold'

/** Item guardado em /favoritos: abre a página do item e traz as ações do contexto (favoritos ou lista). */
export default function FavoritoCartao({ item, onListas, onRemover, rotuloRemover }) {
  const tipo = tipoFavorito(item.tipo)
  return (
    <li className="flex flex-col overflow-hidden rounded-xl border border-cosmic-border bg-cosmic-surface">
      <Link
        href={tipo.href(item.slug)}
        className="group block flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cosmic-gold"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-cosmic-surface-2">
          <ImagemSagrada
            src={item.imagem}
            icone={tipo.icone}
            alt=""
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover object-top transition group-hover:scale-105"
          />
        </div>
        <div className="p-3">
          <h3 className="font-serif text-base leading-snug text-neutral-100 group-hover:text-cosmic-gold">{item.nome}</h3>
          {item.detalhe && <p className="mt-1 text-xs text-neutral-400">{item.detalhe}</p>}
        </div>
      </Link>
      <div className="flex divide-x divide-cosmic-border border-t border-cosmic-border">
        {onListas && (
          <button type="button" onClick={onListas} className={ACAO} aria-label={`Listas de ${item.nome}`}>
            Listas
          </button>
        )}
        <button type="button" onClick={onRemover} className={ACAO} aria-label={`${rotuloRemover}: ${item.nome}`}>
          {rotuloRemover}
        </button>
      </div>
    </li>
  )
}
