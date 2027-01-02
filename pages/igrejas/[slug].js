import FavoritoButton from '../../components/FavoritoButton'
import SEO from '../../components/SEO'
import PaginaLugar from '../../components/lugares/PaginaLugar'
import igrejas from '../../data/igrejas.json'
import { getPaginaLugar } from '../../lib/paginaLugar'
import { seoIgreja } from '../../lib/seoLugares'

export async function getStaticPaths() {
  return {
    paths: igrejas.filter((i) => i.slug).map((i) => ({ params: { slug: i.slug } })),
    fallback: false,
  }
}

export async function getStaticProps({ params }) {
  const props = getPaginaLugar('igreja', params.slug)
  return props ? { props } : { notFound: true }
}

export default function IgrejaPage({ item, dados }) {
  return (
    <>
      <SEO {...seoIgreja(item)} />
      <PaginaLugar
        item={item}
        dados={dados}
        base="/igrejas"
        favorito={<FavoritoButton tipo="igrejas" item={item} variant="button" size="md" />}
        icone="⛪"
        altImagem={`Fotografia de ${item.nome}${item.cidade ? ', ' + item.cidade : ''}`}
      >
        <p className="text-lg text-neutral-200 leading-relaxed">{item.descricao}</p>
        {item.importancia && (
          <p className="mt-4 border-l-4 border-cosmic-gold bg-cosmic-surface p-4 text-neutral-200">
            <strong>Importância:</strong> {item.importancia}
          </p>
        )}
      </PaginaLugar>
    </>
  )
}
