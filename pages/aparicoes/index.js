import { useMemo, useState } from 'react'
import Layout from '../../components/Layout'
import SEO from '../../components/SEO'
import AparicaoCard from '../../components/AparicaoCard'
import SearchBar from '../../components/SearchBar'
import CategoriasRapidas from '../../components/CategoriasRapidas'
import { useGaleriaNaUrl } from '../../hooks/useGaleriaNaUrl'
import {
  CATEGORIAS_APARICOES,
  buscarAparicoes,
  contarPorCategoria,
  filtrarPorCategoria
} from '../../lib/categoriasLugares'
import aparicoes from '../../data/aparicoes.json'
import { motion } from 'framer-motion'

const CATEGORIAS_COM_TOTAL = contarPorCategoria(CATEGORIAS_APARICOES, aparicoes)

export default function AparicoesPage() {
  const [query, setQuery] = useState('')
  const { categoria, setCategoria } = useGaleriaNaUrl({
    base: '/aparicoes',
    categorias: CATEGORIAS_APARICOES,
    query,
    setQuery
  })

  const resultados = useMemo(
    () => filtrarPorCategoria(CATEGORIAS_APARICOES, buscarAparicoes(aparicoes, query), categoria),
    [query, categoria]
  )
  const algumFiltro = Boolean(categoria) || query.trim() !== ''
  const limpar = () => {
    setQuery('')
    setCategoria(null)
  }

  return (
    <Layout>
      <SEO
        title="Aparições de Nossa Senhora"
        description="Locais sagrados onde Nossa Senhora apareceu. Conheça a história, mensagens e impacto das aparições marianas reconhecidas pela Igreja Católica."
        url="https://amigosdoceu.vercel.app/aparicoes"
        keywords="aparições marianas, nossa senhora, fátima, lourdes, guadalupe, mensagens marianas, mariologia"
      />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <section className="py-12">
          <div className="max-w-3xl mb-8">
            <h1 className="text-4xl font-serif mb-4">Aparições de Nossa Senhora</h1>
            <p className="text-lg text-neutral-300">
              Ao longo da história, Nossa Senhora apareceu em diversos lugares do mundo, trazendo mensagens
              de amor, paz e conversão. Conheça os principais locais de aparições marianas reconhecidas
              pela Igreja Católica, suas histórias e o impacto que causaram na vida de milhões de fiéis.
            </p>
          </div>

          <div className="mb-5">
            <CategoriasRapidas
              rotulo="Categorias de aparições"
              categorias={CATEGORIAS_COM_TOTAL}
              ativa={categoria}
              onSelecionar={setCategoria}
              total={aparicoes.length}
            />
          </div>

          <div className="mb-6">
            <SearchBar query={query} onQueryChange={setQuery} placeholder="Buscar por lugar, país, século..." />
          </div>

          <p className="text-sm text-neutral-400" role="status" aria-live="polite">
            {algumFiltro ? `${resultados.length} de ${aparicoes.length} aparições` : `${aparicoes.length} aparições`}
          </p>

          {resultados.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 py-8">
              {resultados.map(a => (
                <AparicaoCard key={a.slug} aparicao={a} />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center">
              <p className="text-lg text-neutral-300 mb-4">Nenhuma aparição encontrada</p>
              <button
                type="button"
                onClick={limpar}
                className="min-h-[44px] px-5 rounded-full border border-secondary-400 text-secondary-300 hover:bg-white/10"
              >
                Limpar busca e filtros
              </button>
            </div>
          )}
        </section>
      </motion.div>
    </Layout>
  )
}
