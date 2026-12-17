import Layout from '../../components/Layout'
import SEO from '../../components/SEO'
import ChurchGallery from '../../components/ChurchGallery'
import SearchBar from '../../components/SearchBar'
import FilterPanel from '../../components/FilterPanel'
import SearchResults from '../../components/SearchResults'
import { useSearch } from '../../hooks/useSearch'
import CategoriasRapidas from '../../components/CategoriasRapidas'
import { useGaleriaNaUrl } from '../../hooks/useGaleriaNaUrl'
import { getUniqueValues } from '../../lib/searchUtils'
import { CATEGORIAS_IGREJAS, contarPorCategoria, filtrarPorCategoria } from '../../lib/categoriasLugares'
import { useMemo } from 'react'
import churches from '../../data/igrejas.json'
import { motion } from 'framer-motion'

const CATEGORIAS_COM_TOTAL = contarPorCategoria(CATEGORIAS_IGREJAS, churches)

export default function IgrejasPage() {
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
  } = useSearch(churches, 'churches');

  const { categoria, setCategoria } = useGaleriaNaUrl({
    base: '/igrejas',
    categorias: CATEGORIAS_IGREJAS,
    query,
    setQuery
  })

  // A categoria é um filtro a mais, aplicado sobre busca + filtros.
  const results = useMemo(
    () => filtrarPorCategoria(CATEGORIAS_IGREJAS, resultadosBusca, categoria),
    [resultadosBusca, categoria]
  )
  const count = results.length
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
      options: getUniqueValues(churches, 'pais').filter(Boolean)
    },
    {
      key: 'tipos',
      label: 'Tipo',
      type: 'checkbox',
      options: getUniqueValues(churches, 'tipo').filter(Boolean)
    },
    {
      key: 'estilos',
      label: 'Estilo Arquitetônico',
      type: 'checkbox',
      options: getUniqueValues(churches, 'estiloArquitetonico').filter(Boolean)
    },
    {
      key: 'tags',
      label: 'Tags',
      type: 'checkbox',
      options: getUniqueValues(churches, 'tags').filter(Boolean)
    }
  ];

  const sortOptions = [
    { value: 'nome', label: 'Nome (A-Z)' },
    { value: 'nome-desc', label: 'Nome (Z-A)' },
    { value: 'capacidade', label: 'Capacidade (Maior)' },
    { value: 'capacidade-asc', label: 'Capacidade (Menor)' },
    { value: 'ano', label: 'Ano (Mais Antiga)' },
    { value: 'ano-desc', label: 'Ano (Mais Recente)' }
  ];

  return (
    <Layout>
      <SEO
        title="Igrejas e Basílicas"
        description="Templos sagrados do cristianismo: basílicas, catedrais e santuários ao redor do mundo. Pesquise por país, cidade, estilo arquitetônico ou capacidade."
        url="https://amigosdoceu.vercel.app/igrejas"
        keywords="basílicas, catedrais, igrejas católicas, santuários, arquitetura sacra, peregrinação"
      />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <section className="py-12">
          <div className="max-w-3xl mb-8">
            <h1 className="text-4xl font-serif mb-4">Igrejas e Paróquias</h1>
            <p className="text-lg text-neutral-300">
              Descubra os templos mais importantes e sagrados do cristianismo ao redor do mundo.
              Desde basílicas milenares até santuários de peregrinação, cada igreja conta uma
              história única de fé, arte e devoção que atravessou gerações.
            </p>
          </div>

          <div className="mb-5">
            <CategoriasRapidas
              rotulo="Categorias de igrejas"
              categorias={CATEGORIAS_COM_TOTAL}
              ativa={categoria}
              onSelecionar={setCategoria}
              total={churches.length}
            />
          </div>

          {/* Barra de busca */}
          <div className="mb-6">
            <SearchBar
              query={query}
              onQueryChange={setQuery}
              placeholder="Buscar por nome, país, estilo..."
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
            totalCount={churches.length}
            sortBy={sortBy}
            onSortChange={setSortBy}
            sortOptions={sortOptions}
            emptyMessage="Nenhuma igreja encontrada"
            onClear={algumFiltro ? limparTudo : undefined}
          >
            <ChurchGallery churches={results} />
          </SearchResults>
        </section>
      </motion.div>
    </Layout>
  )
}
