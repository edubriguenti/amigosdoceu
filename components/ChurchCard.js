import Link from 'next/link'
import ImagemSagrada from './ImagemSagrada'
import FavoritoButton from './FavoritoButton'

export default function ChurchCard({ church }) {
  return (
    <div className="relative group">
      <Link href={`/igrejas/${church.slug}`} className="block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-cosmic-surface">
          <ImagemSagrada
            src={church.imagem}
            icone="⛪"
            alt={church.nome}
            sizes="(max-width: 1024px) 50vw, 33vw"
            className="object-cover transform group-hover:scale-105 transition"
          />
        </div>
        <div className="mt-2 sm:mt-3">
          <h3 className="font-serif text-base leading-snug sm:text-lg">{church.nome}</h3>
          <p className="text-sm text-neutral-400 mb-1">{church.local}</p>
          <p className="mt-1 hidden text-sm text-neutral-400 sm:line-clamp-2">{church.descricao}</p>
        </div>
      </Link>
      <div className="favorito-sobreposto absolute right-0.5 top-0.5">
        <FavoritoButton tipo="igrejas" item={church} size="sm" />
      </div>
    </div>
  )
}
