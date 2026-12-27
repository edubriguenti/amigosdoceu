import { useMemo, useRef } from 'react'
import CategoriasRapidas from './CategoriasRapidas'
import FilterPanel from './FilterPanel'
import SearchBar from './SearchBar'
import { useGaleriaNaUrl } from '../hooks/useGaleriaNaUrl'
import { filtrarPorCategoria } from '../lib/categoriasLugares'
import { aplicarFiltros, contarOpcoes } from '../lib/filtrosGaleria'
import { ordenar } from '../lib/searchUtils'

const NADA = []

/**
 * Galeria com categorias, busca e, quando há `grupos`, filtros e ordenação; o estado mora
 * na URL (useGaleriaNaUrl). Usada por /santos, /igrejas e /aparicoes.
 *
 * `itens`, `categorias`, `grupos` e `ordens` precisam ser constantes de módulo.
 * `nomes` = { um, varios, vazio }; `renderItem(item)` desenha o cartão.
 */
export default function GaleriaFiltrada({
  base,
  itens,
  categorias,
  categoriasComTotal,
  rotuloCategorias,
  grupos = NADA,
  ordens = NADA,
  buscar,
  placeholder,
  nomes,
  renderItem,
  grade = 'sm:grid-cols-2 lg:grid-cols-3',
}) {
  const { query, setQuery, categoria, setCategoria, filtros, setFiltros, ordem, setOrdem, limpar, algumFiltro } =
    useGaleriaNaUrl({ base, categorias, grupos, ordens })
  const resultadosRef = useRef(null)

  const encontrados = useMemo(
    () => filtrarPorCategoria(categorias, buscar(itens, query), categoria),
    [categorias, buscar, itens, query, categoria]
  )
  const contagens = useMemo(() => contarOpcoes(encontrados, grupos, filtros), [encontrados, grupos, filtros])
  const resultados = useMemo(
    () => ordenar(aplicarFiltros(encontrados, grupos, filtros), ordem),
    [encontrados, grupos, filtros, ordem]
  )

  const n = resultados.length
  const nome = itens.length === 1 ? nomes.um : nomes.varios

  return (
    <>
      <div className="mb-4">
        <CategoriasRapidas
          rotulo={rotuloCategorias}
          categorias={categoriasComTotal}
          ativa={categoria}
          onSelecionar={setCategoria}
          total={itens.length}
        />
      </div>

      <div className="mb-3">
        <SearchBar query={query} onQueryChange={setQuery} placeholder={placeholder} />
      </div>

      {grupos.length > 0 && (
        <FilterPanel
          grupos={grupos}
          filtros={filtros}
          onFiltros={setFiltros}
          contagens={contagens}
          ordens={ordens}
          ordem={ordem}
          onOrdem={setOrdem}
          total={n}
          onLimpar={limpar}
          onVerResultados={() => resultadosRef.current?.scrollIntoView({ block: 'start' })}
        />
      )}

      <section ref={resultadosRef} aria-labelledby="titulo-resultados" className="scroll-mt-20 pt-5">
        <h2 id="titulo-resultados" className="sr-only">Resultados</h2>
        <p role="status" className="mb-4 text-sm text-neutral-400">
          {n === itens.length ? `${n} ${nome}` : `${n} de ${itens.length} ${nome}`}
        </p>

        {n > 0 ? (
          <div className={`grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-8 ${grade}`}>
            {resultados.map(renderItem)}
          </div>
        ) : (
          <div className="rounded-xl border border-cosmic-border bg-cosmic-surface px-4 py-12 text-center">
            <p className="mb-2 text-lg text-neutral-100">{nomes.vazio}</p>
            <p className="mb-6 text-sm text-neutral-400">Tente outra palavra ou menos filtros.</p>
            {algumFiltro && (
              <button
                type="button"
                onClick={limpar}
                className="min-h-[44px] rounded-full bg-cosmic-gold px-6 text-sm font-semibold text-[#1b1406] hover:bg-amber-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cosmic-surface"
              >
                Limpar busca e filtros
              </button>
            )}
          </div>
        )}
      </section>
    </>
  )
}
