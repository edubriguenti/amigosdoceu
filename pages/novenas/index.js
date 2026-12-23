import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Layout from '../../components/Layout';
import SEO from '../../components/SEO';
import useNovena from '../../hooks/useNovena';
import ImagemSagrada from '../../components/ImagemSagrada';
import CategoriasRapidas from '../../components/CategoriasRapidas';
import { useGaleriaNaUrl } from '../../hooks/useGaleriaNaUrl';
import { categoriasDe, filtrarPrecesPor } from '../../lib/filtroOracoes';
import { iconeDaCategoria } from '../../lib/iconesCategoria';
import novenas from '../../data/novenas.json';
import { novenaDaEpoca } from '../../lib/novenasDaEpoca';
import { diaLocal } from '../../lib/datas';

const CATEGORIAS = categoriasDe(novenas);
const semBusca = () => {};

export default function NovenasPage() {
  const { categoria, setCategoria } = useGaleriaNaUrl({
    base: '/novenas',
    categorias: CATEGORIAS,
    query: '',
    setQuery: semBusca
  });
  const { novenas: novenasUsuario, isLoaded } = useNovena();
  // Novena em época (ex.: Natal de 16 a 24/12): depende do relógio do usuário, só após a hidratação.
  const [daEpoca, setDaEpoca] = useState(null);
  useEffect(() => setDaEpoca(novenaDaEpoca(diaLocal())), []);

  // A novena em época vem primeiro
  const novenasFiltradas = filtrarPrecesPor(novenas, { categoria })
    .sort((a, b) => (b.slug === daEpoca?.slug) - (a.slug === daEpoca?.slug));

  // Verificar se uma novena está em progresso
  const getNovenaStatus = (slug) => {
    const emProgresso = novenasUsuario.emProgresso.find(n => n.slug === slug);
    const completadas = novenasUsuario.completadas.filter(n => n.slug === slug);

    if (emProgresso) {
      const progresso = Math.round((emProgresso.diasCompletados.length / emProgresso.duracao) * 100);
      return { tipo: 'em_progresso', progresso };
    }

    if (completadas.length > 0) {
      return { tipo: 'completada', vezes: completadas.length };
    }

    return { tipo: 'nao_iniciada' };
  };

  return (
    <Layout>
      <SEO
        title="Novenas Católicas"
        description="Nove dias de oração intensa. Conheça novenas tradicionais: Nossa Senhora Aparecida, Espírito Santo, Santo Antônio e muitas outras."
        url="https://amigosdoceu.vercel.app/novenas"
        keywords="novenas, nossa senhora aparecida, espírito santo, santo antônio, oração nove dias, devoção"
      />
      <header className="max-w-3xl mx-auto text-center pt-10 pb-6">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-neutral-100 mb-3">
          Novenas Católicas
        </h1>
        <p className="text-lg text-neutral-300">
          Aprofunde sua vida de oração com novenas tradicionais e acompanhe seu progresso
        </p>
      </header>

      {/* Estatísticas do usuário */}
      {isLoaded && (novenasUsuario.emProgresso.length > 0 || novenasUsuario.completadas.length > 0) && (
        <section className="pb-6">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-serif font-bold text-neutral-100 mb-4">
                Suas Novenas
              </h2>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-4 text-center">
                  <div className="text-3xl font-bold text-cosmic-blue-light mb-1">
                    {novenasUsuario.emProgresso.length}
                  </div>
                  <div className="text-sm text-neutral-300">Em Progresso</div>
                </div>
                <div className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-4 text-center">
                  <div className="text-3xl font-bold text-emerald-300 mb-1">
                    {novenasUsuario.completadas.length}
                  </div>
                  <div className="text-sm text-neutral-300">Completadas</div>
                </div>
                <div className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-4 text-center">
                  <div className="text-3xl font-bold text-cosmic-gold mb-1">
                    {novenas.length}
                  </div>
                  <div className="text-sm text-neutral-300">Disponíveis</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <CategoriasRapidas
        rotulo="Categorias de novenas"
        rotuloTodos="Todas"
        categorias={CATEGORIAS}
        ativa={categoria}
        onSelecionar={setCategoria}
        total={novenas.length}
      />

      {/* Grade de novenas */}
      <section className="py-6">
        <div>
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {novenasFiltradas.map((novena, index) => {
                const status = isLoaded ? getNovenaStatus(novena.slug) : { tipo: 'nao_iniciada' };

                return (
                  <motion.div
                    key={novena.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    className="rounded-2xl border border-cosmic-border bg-cosmic-surface overflow-hidden hover:border-cosmic-gold/50 transition-colors"
                  >
                    {/* Imagem */}
                    <div className="relative h-48 bg-cosmic-surface-2">
                      <ImagemSagrada
                        src={novena.imagem}
                        icone={iconeDaCategoria(novena.categoria)}
                        alt=""
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                        className="object-cover"
                      />

                      {/* Badge de status */}
                      {status.tipo !== 'nao_iniciada' && (
                        <div className="absolute top-3 right-3">
                          {status.tipo === 'em_progresso' ? (
                            <span className="inline-block bg-accent-600 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
                              {status.progresso}% completo
                            </span>
                          ) : (
                            <span className="inline-block bg-green-700 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
                              ✓ Completada {status.vezes}x
                            </span>
                          )}
                        </div>
                      )}

                      {daEpoca?.slug === novena.slug && (
                        <div className="absolute top-3 left-3">
                          <span className="inline-block bg-secondary-500 text-neutral-900 text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
                            Em época: dia {daEpoca.dia} de {daEpoca.duracao}
                          </span>
                        </div>
                      )}

                      {/* Badge da categoria */}
                      <div className="absolute bottom-3 left-3">
                        <span className="inline-block bg-cosmic-bg/80 backdrop-blur-sm text-neutral-100 text-xs font-semibold px-3 py-1 rounded-full">
                          {novena.categoria}
                        </span>
                      </div>
                    </div>

                    {/* Conteúdo */}
                    <div className="p-5">
                      <h3 className="text-xl font-serif font-bold text-neutral-100 mb-2">
                        {novena.nome}
                      </h3>

                      <p className="text-sm text-neutral-300 mb-4 line-clamp-2">
                        {novena.descricao}
                      </p>

                      {/* Informações */}
                      <div className="flex items-center gap-4 mb-4 text-sm text-neutral-400">
                        <div className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span>{novena.duracao} dias</span>
                        </div>
                        {novena.dataFesta && (
                          <div className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>{novena.dataFesta}</span>
                          </div>
                        )}
                      </div>

                      {/* Tags */}
                      {novena.tags && novena.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {novena.tags.slice(0, 2).map((tag, idx) => (
                            <span
                              key={idx}
                              className="inline-block bg-white/10 text-neutral-300 text-xs px-2 py-1 rounded"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Link */}
                      <Link
                        href={`/novenas/${novena.slug}`}
                        className="inline-flex items-center min-h-11 text-cosmic-blue-light hover:text-cosmic-gold font-medium text-sm transition-colors group"
                      >
                        {status.tipo === 'em_progresso' ? 'Continuar novena' : 'Ver novena'}
                        <svg
                          className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 border-t border-cosmic-border">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-serif font-bold text-neutral-100 mb-4">
              Explore Mais Recursos de Oração
            </h2>
            <p className="text-neutral-300 mb-8">
              Fortaleça sua vida espiritual com orações tradicionais e com o seu caderno de intenções.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/oracoes"
                className="px-8 py-3 rounded-full transition-colors font-medium bg-cosmic-gold text-[#1b1406] hover:bg-amber-300"
              >
                Ver Orações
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
