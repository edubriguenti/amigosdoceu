import Link from 'next/link'
import ImagemSagrada from './ImagemSagrada'
import FavoritoButton from './FavoritoButton'

export default function SaintCard({ saint }) {
  return (
    <div className="relative group">
      <Link href={`/santos/${saint.slug}`} className="block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold">
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-cosmic-surface">
          <ImagemSagrada
              src={saint.imagem}
              icone="✨"
              inteira
              alt={`Imagem de ${saint.nome}${saint.periodo ? ' — ' + saint.periodo : ''}`}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-contain transform group-hover:scale-105 transition"
            />
        </div>
        <div className="mt-2 sm:mt-3">
          <h3 className="font-serif text-base leading-snug sm:text-lg">{saint.nome}</h3>
          <p className="mt-1 hidden text-sm text-neutral-400 sm:line-clamp-2">{saint.descricao}</p>
        </div>
      </Link>
      <div className="favorito-sobreposto absolute right-0.5 top-0.5">
        <FavoritoButton tipo="santos" item={saint} size="sm" />
      </div>
    </div>
  )
}
