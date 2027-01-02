import FavoritoButton from '../../components/FavoritoButton'
import SEO from '../../components/SEO'
import PaginaLugar from '../../components/lugares/PaginaLugar'
import aparicoes from '../../data/aparicoes.json'
import { getPaginaLugar } from '../../lib/paginaLugar'
import { seoAparicao } from '../../lib/seoLugares'

export async function getStaticPaths() {
  return {
    paths: aparicoes.filter((a) => a.slug).map((a) => ({ params: { slug: a.slug } })),
    fallback: false,
  }
}

export async function getStaticProps({ params }) {
  const props = getPaginaLugar('aparicao', params.slug)
  return props ? { props } : { notFound: true }
}

export default function AparicaoPage({ item, dados }) {
  return (
    <>
      <SEO {...seoAparicao(item)} />
      <PaginaLugar
        item={item}
        dados={dados}
        base="/aparicoes"
        favorito={<FavoritoButton tipo="aparicoes" item={item} variant="button" size="md" />}
        icone="🌹"
        altImagem={`Imagem da aparição mariana em ${item.local}`}
      >
        <h2 className="text-2xl font-serif mb-3">História da aparição</h2>
        <p className="text-neutral-200 leading-relaxed">{item.historia}</p>
      </PaginaLugar>
    </>
  )
}
