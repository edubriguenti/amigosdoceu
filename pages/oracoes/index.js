import { useMemo, useState } from 'react';
import Link from 'next/link';
import Layout from '../../components/Layout';
import SEO from '../../components/SEO';
import OracaoCard from '../../components/OracaoCard';
import CategoriasRapidas from '../../components/CategoriasRapidas';
import { useGaleriaNaUrl } from '../../hooks/useGaleriaNaUrl';
import { categoriasDe, filtrarPrecesPor } from '../../lib/filtroOracoes';
import oracoes from '../../data/oracoes.json';

const CATEGORIAS = categoriasDe(oracoes);

export default function OracoesPage() {
  const [busca, setBusca] = useState('');
  const { categoria, setCategoria } = useGaleriaNaUrl({
    base: '/oracoes',
    categorias: CATEGORIAS,
    query: busca,
    setQuery: setBusca
  });

  const oracoesFiltradas = useMemo(
    () => filtrarPrecesPor(oracoes, { consulta: busca, categoria }),
    [busca, categoria]
  );

  return (
    <Layout>
      <SEO
        title="Orações Católicas"
        description="Coleção de orações tradicionais católicas: Pai Nosso, Ave Maria, Glória, Credo, terços e mais. Pesquise por categoria ou intenção."
        url="https://amigosdoceu.vercel.app/oracoes"
        keywords="orações católicas, pai nosso, ave maria, terço, credo, oração, devocionário"
      />
      <header className="max-w-3xl mx-auto text-center pt-10 pb-6">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-neutral-100 mb-3">
          Orações Católicas
        </h1>
        <p className="text-lg text-neutral-300 mb-6">
          Encontre orações tradicionais e devocionais para fortalecer sua vida de oração
        </p>
        <input
          type="search"
          aria-label="Buscar orações"
          placeholder="Buscar por nome, intenção ou trecho..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="w-full px-5 py-3 border border-white/20 bg-cosmic-bg text-neutral-100 placeholder:text-neutral-500 rounded-lg focus:ring-2 focus:ring-cosmic-gold focus:border-transparent"
        />
      </header>

      <div className="mb-4">
        <CategoriasRapidas
          rotulo="Categorias de orações"
          rotuloTodos="Todas"
          categorias={CATEGORIAS}
          ativa={categoria}
          onSelecionar={setCategoria}
          total={oracoes.length}
        />
      </div>

      <p className="text-sm text-neutral-400" role="status" aria-live="polite">
        {oracoesFiltradas.length === oracoes.length
          ? `${oracoes.length} orações disponíveis`
          : `${oracoesFiltradas.length} de ${oracoes.length} orações`}
      </p>

      {/* Grade de orações */}
      <section className="py-6">
        <div>
          {oracoesFiltradas.length === 0 ? (
            <div className="max-w-2xl mx-auto text-center py-16">
              <div className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-8">
                <svg
                  className="w-20 h-20 mx-auto text-neutral-600 mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <h3 className="text-2xl font-serif font-bold text-neutral-100 mb-2">
                  Nenhuma oração encontrada
                </h3>
                <p className="text-neutral-300 mb-4">
                  Não encontramos orações que correspondam à sua busca.
                </p>
                <button
                  onClick={() => {
                    setBusca('');
                    setCategoria(null);
                  }}
                  className="min-h-[44px] px-6 rounded-full font-medium transition-colors bg-cosmic-gold text-[#1b1406] hover:bg-amber-300"
                >
                  Limpar filtros
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {oracoesFiltradas.map((oracao, index) => (
                <OracaoCard key={oracao.id} oracao={oracao} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 border-t border-cosmic-border">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-serif font-bold text-neutral-100 mb-4">
              Explore Mais Recursos Devocionais
            </h2>
            <p className="text-neutral-300 mb-8">
              Fortaleça sua vida de oração com novenas e com o seu caderno de intenções.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/novenas"
                className="px-8 py-3 rounded-full transition-colors font-medium bg-cosmic-gold text-[#1b1406] hover:bg-amber-300"
              >
                Ver Novenas
              </Link>
              <Link
                href="/intencoes"
                className="px-8 py-3 rounded-full transition-colors font-medium border border-white/20 bg-white/5 text-neutral-100 hover:bg-white/10"
              >
                Minhas Intenções
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
