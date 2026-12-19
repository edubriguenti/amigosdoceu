import Link from 'next/link'
import Layout from '../../components/Layout'
import SEO from '../../components/SEO'
import Gallery from '../../components/Gallery'
import SearchBar from '../../components/SearchBar'
import FilterPanel from '../../components/FilterPanel'
import SearchResults from '../../components/SearchResults'
import { useSearch } from '../../hooks/useSearch'
import CategoriasSantos from '../../components/santos/CategoriasSantos'
import { getUniqueValues } from '../../lib/searchUtils'
import {
  contarPorCategoria,
  filtrarPorCategoria,
  lerCategoriaDaQuery,
  opcoesDeTags
} from '../../lib/santosCategorias'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import saints from '../../data/santos.json'
import { motion } from 'framer-motion'

const CATEGORIAS_COM_TOTAL = contarPorCategoria(saints)

export default function SantosPage() {
  const router = useRouter()
  const [categoria, setCategoria] = useState(null)
  const [pronto, setPronto] = useState(false)
  const {
    query,
    setQuery,
    filters,
    updateFilter,
    sortBy,
    setSortBy,
    results: resultadosBusca,
    clearFilters,
    hasActiveFilters
  } = useSearch(saints, 'saints');

  // A categoria é um filtro a mais: aplicada sobre o resultado de busca + filtros.
  const results = useMemo(
    () => filtrarPorCategoria(resultadosBusca, categoria),
    [resultadosBusca, categoria]
  )
  const count = results.length

  // Lê ?q= e ?categoria= uma vez, quando o roteador está pronto (link compartilhável).
  useEffect(() => {
    if (!router.isReady || pronto) return
    const q = router.query.q
    if (typeof q === 'string' && q.trim()) setQuery(q)
    setCategoria(lerCategoriaDaQuery(router.query.categoria))
    setPronto(true)
  }, [router.isReady, router.query, pronto, setQuery])

  // Mantém a URL em sincronia sem criar histórico a cada tecla.
  useEffect(() => {
    if (!pronto) return
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (categoria) params.set('categoria', categoria)
    const qs = params.toString()
    router.replace(qs ? `/santos?${qs}` : '/santos', undefined, { shallow: true, scroll: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, categoria, pronto])

  const algumFiltro = hasActiveFilters || Boolean(categoria)
  const limparTudo = () => {
    clearFilters()
    setCategoria(null)
  }

  // Extrair valores únicos para os filtros
  const availableFilters = [
    {
      key: 'paises',
      label: 'País',
      type: 'checkbox',
      options: getUniqueValues(saints, 'pais').filter(Boolean)
    },
    {
      key: 'periodos',
      label: 'Período',
      type: 'checkbox',
      options: getUniqueValues(saints, 'periodo').filter(Boolean)
    },
    {
      key: 'ordensReligiosas',
      label: 'Ordem Religiosa',
      type: 'checkbox',
      options: getUniqueValues(saints, 'ordemReligiosa').filter(Boolean)
    },
    {
      key: 'tags',
      label: 'Tags',
      type: 'checkbox',
      options: opcoesDeTags(saints)
    },
    {
      key: 'doutorIgreja',
      label: 'Apenas Doutores da Igreja',
      type: 'boolean'
    }
  ];

  const sortOptions = [
    { value: 'nome', label: 'Nome (A-Z)' },
    { value: 'nome-desc', label: 'Nome (Z-A)' },
    { value: 'popularidade', label: 'Popularidade (Maior)' },
    { value: 'popularidade-asc', label: 'Popularidade (Menor)' },
    { value: 'canonizacao', label: 'Canonização (Mais Recente)' },
    { value: 'canonizacao-asc', label: 'Canonização (Mais Antiga)' }
  ];

  return (
    <Layout>
      <SEO
        title="Santos Católicos"
        description="Galeria contemplativa com vidas de santos, mártires e doutores da Igreja. Pesquise por nome, padroado, ordem religiosa, país ou período histórico."
        url="https://amigosdoceu.vercel.app/santos"
        keywords="santos católicos, padroeiros, mártires, doutores da igreja, vidas dos santos, hagiografia"
      />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <section className="py-12">
          <div className="max-w-3xl mb-6">
            <h1 className="text-4xl font-serif mb-3">Santos</h1>
            <p className="text-lg text-neutral-300">
              {saints.length} homens e mulheres que dedicaram a vida a Deus e ao próximo.
              Escolha uma categoria, busque por nome ou refine pelos filtros.
            </p>
            <Link
              href="/padroeiros"
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-cosmic-gold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold rounded"
            >
              🛡️ Procurando um padroeiro? Veja quem protege cada causa →
            </Link>
          </div>

          {/* Categorias rápidas */}
          <div className="mb-5">
            <CategoriasSantos
              categorias={CATEGORIAS_COM_TOTAL}
              ativa={categoria}
              onSelecionar={setCategoria}
              total={saints.length}
            />
          </div>

          {/* Barra de busca */}
          <div className="mb-6">
            <SearchBar
              query={query}
              onQueryChange={setQuery}
              placeholder="Buscar por nome, país, ordem..."
            />
          </div>

          {/* Painel de filtros */}
          <div className="mb-8">
            <FilterPanel
              filters={filters}
              onFilterChange={updateFilter}
              availableFilters={availableFilters}
              resultCount={count}
              onClearFilters={limparTudo}
              hasActiveFilters={algumFiltro}
            />
          </div>

          {/* Resultados */}
          <SearchResults
            count={count}
            totalCount={saints.length}
            sortBy={sortBy}
            onSortChange={setSortBy}
            sortOptions={sortOptions}
            emptyMessage="Nenhum santo encontrado"
            onClear={algumFiltro ? limparTudo : undefined}
          >
            <Gallery saints={results} />
          </SearchResults>
        </section>
      </motion.div>
    </Layout>
  )
}
