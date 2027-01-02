import Link from 'next/link'
import ImagemSagrada from './ImagemSagrada'
import { miniaturaWikimedia } from './album/Figurinha'

/** Cartão pequeno (<li>) que leva a um santo, igreja ou aparição. */
export default function CartaoEntidade({ href, nome, imagem, icone, acima, children }) {
  return (
    <li className="min-w-0">
      <Link
        href={href}
        className="group flex h-full items-start gap-4 rounded-xl border border-cosmic-border bg-cosmic-surface/60 p-3 hover:border-cosmic-gold/50 hover:bg-cosmic-surface transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold"
      >
        <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-cosmic-surface-2">
          <ImagemSagrada src={miniaturaWikimedia(imagem)} icone={icone} compacto alt="" sizes="64px" className="object-cover object-top" />
        </span>
        <span className="min-w-0">
          {acima && <span className="block text-sm text-cosmic-gold">{acima}</span>}
          <span className="block font-serif text-lg leading-snug text-neutral-100 group-hover:text-cosmic-gold transition-colors">
            {nome}
          </span>
          {children && <span className="mt-1 block text-sm text-neutral-300">{children}</span>}
        </span>
      </Link>
    </li>
  )
}
