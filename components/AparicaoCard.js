import Link from 'next/link'
import ImagemSagrada from './ImagemSagrada'
import FavoritoButton from './FavoritoButton'

export default function AparicaoCard({ aparicao }) {
  return (
    <div className="relative group">
      <Link href={`/aparicoes/${aparicao.slug}`} className="block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold">
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-cosmic-surface">
          <ImagemSagrada
              src={aparicao.imagem}
              icone="🌹"
              alt={`Aparição mariana em ${aparicao.local}${aparicao.data ? ' — ' + aparicao.data : ''}`}
              sizes="(max-width: 1024px) 50vw, 33vw"
              className="object-cover transform group-hover:scale-105 transition"
            />
        </div>
        <div className="mt-2 sm:mt-3">
          <h3 className="font-serif text-base leading-snug sm:text-lg">{aparicao.nome}</h3>
          <p className="text-sm text-neutral-400 mt-1">{aparicao.local}</p>
          <p className="text-xs text-neutral-400 mt-1">{aparicao.data}</p>
        </div>
      </Link>
      <div className="favorito-sobreposto absolute right-0.5 top-0.5">
        <FavoritoButton tipo="aparicoes" item={aparicao} size="sm" />
      </div>
    </div>
  )
}
