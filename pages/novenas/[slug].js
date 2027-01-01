import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { coletar } from '../../hooks/useAlbum';
import { AnimatePresence, motion } from 'framer-motion';
import Layout from '../../components/Layout';
import SEO from '../../components/SEO';
import NovenaTracker from '../../components/NovenaTracker';
import DiasDaNovena from '../../components/novenas/DiasDaNovena';
import RezarNovena from '../../components/novenas/RezarNovena';
import ImagemSagrada from '../../components/ImagemSagrada';
import { iconeDaCategoria } from '../../lib/iconesCategoria';
import useNovena, {
  iniciarNovena, marcarDiaCompleto, desmarcarDiaCompleto, atualizarIntencao, completarNovena, cancelarNovena,
} from '../../hooks/useNovena';
import useIntencoes, { registrarRezadas } from '../../hooks/useIntencoes';
import DoCaderno from '../../components/intencoes/DoCaderno';
import { diaLocal } from '../../lib/datas';
import { hrefNovena, situacao } from '../../lib/novenasRegras';
import rosario from '../../data/rosario.json';
import novenas from '../../data/novenas.json';
import santos from '../../data/santos.json';
import Link from 'next/link';
import EntidadesRelacionadas from '../../components/EntidadesRelacionadas';
import { getRelacionadas } from '../../lib/relacoes';
import { resumoFigurinha } from '../../lib/albumData';
import { seoNovena } from '../../lib/seoOracoes';

export async function getStaticPaths() {
  const paths = novenas.map((novena) => ({
    params: { slug: novena.slug },
  }));

  return { paths, fallback: false };
}

export async function getStaticProps({ params }) {
  const novena = novenas.find((n) => n.slug === params.slug);

  // Buscar santo relacionado, se houver
  let santoRelacionado = null;
  if (novena.santoRelacionado) {
    santoRelacionado = santos.find(s => s.slug === novena.santoRelacionado) || null;
  }

  return {
    props: {
      novena,
      santoRelacionado,
      encerramento: ['paiNosso', 'aveMaria', 'gloria'].map((id) => ({
        nome: rosario.oracoes[id].nome,
        texto: rosario.oracoes[id].texto,
      })),
      // o santo já aparece no card acima; aqui entram as demais conexões
      relacionadas: getRelacionadas('novena', novena.slug, { excluirTipos: ['santo'] }),
      figurinhaSanto: santoRelacionado ? resumoFigurinha('santo', santoRelacionado.slug) : null,
    },
  };
}

export default function NovenaPage({ novena, santoRelacionado, relacionadas, figurinhaSanto, encerramento }) {
  const router = useRouter();
  const { getNovenaEmProgresso, getHistoricoNovena, isLoaded } = useNovena();

  // null = ainda não editou nesta visita: vale a intenção salva
  const [rascunho, setRascunho] = useState(null); // { texto, id } (id = intenção do caderno)
  const [concluidaAgora, setConcluidaAgora] = useState(false);
  const [figurinhaNova, setFigurinhaNova] = useState(false);
  const [intencaoSalva, setIntencaoSalva] = useState(false);
  // { dia, proximo } fixos enquanto o painel está aberto (marcar o dia muda o "próximo")
  const [rezando, setRezando] = useState(null);
  const conclusao = useRef(null);

  const novenaEmProgresso = isLoaded ? getNovenaEmProgresso(novena.slug) : null;
  const historico = isLoaded ? getHistoricoNovena(novena.slug) : [];
  const estado = novenaEmProgresso ? situacao(novenaEmProgresso, diaLocal()) : null;
  const { intencoes } = useIntencoes();
  // Intenção vinda do caderno: vale o texto de lá, mesmo que tenha sido editado depois.
  const doCaderno = intencoes.find((i) => i.id === novenaEmProgresso?.intencaoId);
  const intencaoSalvaTexto = doCaderno?.texto ?? novenaEmProgresso?.intencao ?? '';
  const intencaoTexto = rascunho ? rascunho.texto : intencaoSalvaTexto;
  const intencaoId = rascunho ? rascunho.id : doCaderno?.id ?? null;

  const abrirDia = (numero, diasCompletados = novenaEmProgresso?.diasCompletados || []) => {
    setRezando({
      dia: novena.dias.find((d) => d.dia === numero),
      proximo: novena.dias.find((d) => d.dia !== numero && !diasCompletados.includes(d.dia)) || null,
    });
  };

  // Link "Rezar o dia de hoje" (home e Minha Jornada): abre a oração e limpa a URL,
  // para voltar ou recarregar não reabrir o painel.
  const pedidoParaRezar = router.isReady && isLoaded && router.query.rezar === '1';
  useEffect(() => {
    if (!pedidoParaRezar) return;
    if (estado && !estado.pronta && !estado.rezouHoje) abrirDia(estado.proximoDia);
    router.replace(hrefNovena(novena.slug), undefined, { shallow: true, scroll: false });
    // Só o pedido dispara; o resto é o estado do momento em que ele chega.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedidoParaRezar]);

  useEffect(() => {
    if (concluidaAgora) conclusao.current?.scrollIntoView({ block: 'center' });
  }, [concluidaAgora]);

  const handleConcluir = () => {
    completarNovena(novena.slug);
    setRezando(null);
    setRascunho(null);
    setConcluidaAgora(true);
    if (santoRelacionado) {
      setFigurinhaNova(coletar(`santo:${santoRelacionado.slug}`, 'novena').nova);
    }
  };

  const handleIniciarNovena = () => {
    iniciarNovena(novena, intencaoTexto, intencaoId);
    setRascunho(null);
    setConcluidaAgora(false);
    abrirDia(1, []);
  };

  const handleCancelarNovena = () => {
    if (confirm('Tem certeza que deseja cancelar esta novena? Seu progresso será perdido.')) {
      cancelarNovena(novena.slug);
      setRascunho(null);
    }
  };

  const handleSalvarIntencao = () => {
    atualizarIntencao(novena.slug, intencaoTexto, intencaoId);
    setRascunho(null);
    setIntencaoSalva(true);
  };

  return (
    <Layout>
      <SEO {...seoNovena(novena)} />
      {/* Breadcrumb */}
      <div className="py-1">
        <div>
          <nav className="text-sm flex flex-wrap items-center">
            <Link href="/" className="inline-flex items-center min-h-11 text-cosmic-blue-light hover:text-cosmic-gold">
              Início
            </Link>
            <span className="mx-2 text-neutral-400">/</span>
            <Link href="/novenas" className="inline-flex items-center min-h-11 text-cosmic-blue-light hover:text-cosmic-gold">
              Novenas
            </Link>
            <span className="mx-2 text-neutral-400">/</span>
            <span className="text-neutral-300">{novena.nome}</span>
          </nav>
        </div>
      </div>

      {/* Conteúdo principal */}
      <div className="py-8">
        <div>
          <div className="max-w-5xl mx-auto">
            {/* Cabeçalho */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-6 md:p-8 mb-8"
            >
              {/* Imagem */}
              {novena.imagem && !novenaEmProgresso && (
                <div className="relative aspect-[4/3] mb-6 rounded-xl overflow-hidden bg-cosmic-surface-2 max-w-md mx-auto">
                  <ImagemSagrada
                    src={novena.imagem}
                    icone={iconeDaCategoria(novena.categoria)}
                    alt={novena.nome}
                    inteira
                    priority
                    sizes="(min-width: 768px) 448px, 100vw"
                    className="object-contain"
                  />
                </div>
              )}

              {/* Categoria */}
              <div className="text-center mb-4">
                <span className="inline-block bg-white/10 text-cosmic-gold text-sm font-semibold px-4 py-2 rounded-full">
                  {novena.categoria}
                </span>
              </div>

              {/* Título */}
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-neutral-100 mb-4 text-center">
                {novena.nome}
              </h1>

              {/* Descrição */}
              <p className="text-lg text-neutral-300 mb-6 text-center">
                {novena.descricao}
              </p>

              {/* Informações */}
              <div className="flex flex-wrap justify-center gap-6 mb-6 text-neutral-400">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>{novena.duracao} dias</span>
                </div>
                {novena.dataFesta && (
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Festa: {novena.dataFesta}</span>
                  </div>
                )}
              </div>

              {/* Tags */}
              {novena.tags && novena.tags.length > 0 && !novenaEmProgresso && (
                <div className="flex flex-wrap justify-center gap-2">
                  {novena.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="inline-block bg-white/10 text-neutral-300 text-sm px-3 py-1 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Histórico de completadas */}
              {historico.length > 0 && (
                <div className="mt-6 p-4 rounded-lg border border-emerald-400/30 bg-emerald-400/10">
                  <p className="text-center text-emerald-200">
                    <strong>🎉 Você já completou esta novena {historico.length} {historico.length === 1 ? 'vez' : 'vezes'}!</strong>
                  </p>
                </div>
              )}
            </motion.div>

            {/* Conclusão: aparece logo depois de finalizar */}
            {concluidaAgora && !novenaEmProgresso && (
              <motion.div
                ref={conclusao}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                role="status"
                className="rounded-2xl border border-cosmic-gold/50 bg-cosmic-surface p-6 md:p-8 mb-8 text-center"
              >
                <p className="text-4xl mb-2" aria-hidden="true">🙏</p>
                <h2 className="text-2xl font-serif font-bold text-neutral-100 mb-2">
                  Novena concluída
                </h2>
                <p className="text-neutral-300 mb-4">
                  Você rezou os {novena.duracao} dias. Que sua intenção seja ouvida.
                </p>
                {figurinhaNova && santoRelacionado && (
                  <p className="mb-4 text-cosmic-gold font-medium">
                    🃏 Nova figurinha no álbum: {santoRelacionado.nome}
                  </p>
                )}
                <div className="flex flex-wrap justify-center gap-3">
                  {figurinhaSanto && (
                    <Link href={figurinhaSanto.href} className="inline-flex items-center min-h-11 px-5 rounded-full transition-colors font-medium bg-cosmic-gold text-[#1b1406] hover:bg-amber-300">
                      Ver no Álbum
                    </Link>
                  )}
                  <Link href="/minha-jornada" className="inline-flex items-center min-h-11 px-5 rounded-full transition-colors font-medium border border-white/20 bg-white/5 text-neutral-100 hover:bg-white/10">
                    Minha Jornada
                  </Link>
                </div>
              </motion.div>
            )}

            {/* Botão de iniciar/cancelar novena */}
            {!novenaEmProgresso ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-6 md:p-8 mb-8"
              >
                <h2 className="text-2xl font-serif font-bold text-neutral-100 mb-4 text-center">
                  Rezar esta novena
                </h2>
                <p className="text-neutral-300 mb-6 text-center">
                  Um dia de cada vez: leitura, meditação e oração. O site guarda em que dia você está.
                </p>

                {/* Formulário de intenção */}
                <div className="max-w-2xl mx-auto mb-6">
                  <label htmlFor="novena-intencao-inicio" className="block text-sm font-medium text-neutral-200 mb-2">
                    Sua Intenção (opcional)
                  </label>
                  <textarea
                    id="novena-intencao-inicio"
                    value={intencaoTexto}
                    onChange={(e) => setRascunho({ texto: e.target.value, id: null })}
                    placeholder="Escreva a intenção pela qual você está rezando esta novena..."
                    rows={3}
                    className="w-full px-4 py-2 resize-none border border-white/20 bg-cosmic-bg text-neutral-100 placeholder:text-neutral-500 rounded-lg focus:ring-2 focus:ring-cosmic-gold focus:border-transparent"
                  />
                  <DoCaderno intencoes={intencoes} ativa={intencaoId} onEscolher={(i) => { setRascunho({ texto: i.texto, id: i.id }); setIntencaoSalva(false); }} />
                </div>

                <div className="text-center">
                  <button
                    onClick={handleIniciarNovena}
                    className="min-h-11 px-8 py-3 rounded-full transition-colors font-medium text-lg bg-cosmic-gold text-[#1b1406] hover:bg-amber-300"
                  >
                    Começar e rezar o 1º dia
                  </button>
                </div>
              </motion.div>
            ) : (
              <>
                <NovenaTracker
                  novena={novena}
                  progresso={novenaEmProgresso}
                  situacao={estado}
                  onRezar={(dia) => abrirDia(dia)}
                  onConcluir={handleConcluir}
                />

                {/* Campo de intenção editável */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-6 mb-8"
                >
                  <h2 className="text-xl font-serif font-bold text-neutral-100 mb-3">
                    Sua Intenção
                  </h2>
                  <textarea
                    aria-label="Sua intenção de oração"
                    value={intencaoTexto}
                    onChange={(e) => {
                      setRascunho({ texto: e.target.value, id: null });
                      setIntencaoSalva(false);
                    }}
                    placeholder="Escreva sua intenção de oração..."
                    rows={3}
                    className="w-full px-4 py-2 resize-none mb-3 border border-white/20 bg-cosmic-bg text-neutral-100 placeholder:text-neutral-500 rounded-lg focus:ring-2 focus:ring-cosmic-gold focus:border-transparent"
                  />
                  <DoCaderno intencoes={intencoes} ativa={intencaoId} onEscolher={(i) => { setRascunho({ texto: i.texto, id: i.id }); setIntencaoSalva(false); }} />
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={handleSalvarIntencao}
                      className="min-h-11 px-4 rounded-full transition-colors font-medium text-sm bg-cosmic-gold text-[#1b1406] hover:bg-amber-300"
                    >
                      Salvar Intenção
                    </button>
                    <button
                      onClick={handleCancelarNovena}
                      className="min-h-11 px-4 rounded-full transition-colors font-medium text-sm border border-white/20 bg-white/5 text-neutral-100 hover:bg-white/10"
                    >
                      Cancelar Novena
                    </button>
                    <span role="status" className="text-sm text-emerald-300">
                      {intencaoSalva ? '✓ Intenção salva' : ''}
                    </span>
                  </div>
                </motion.div>

              </>
            )}

            <DiasDaNovena
              dias={novena.dias}
              progresso={novenaEmProgresso && {
                diasCompletados: novenaEmProgresso.diasCompletados,
                onAlternar: (dia, rezado) => (rezado ? desmarcarDiaCompleto : marcarDiaCompleto)(novena.slug, dia),
              }}
            />

            {/* Santo relacionado */}
            {santoRelacionado && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-6"
              >
                <h3 className="text-xl font-serif font-bold text-neutral-100 mb-4">
                  Santo Relacionado
                </h3>
                <Link
                  href={`/santos/${santoRelacionado.slug}`}
                  className="flex items-center gap-4 hover:bg-white/5 p-4 rounded-lg transition-colors"
                >
                  <div className="relative w-20 h-20 shrink-0 rounded-full overflow-hidden">
                    <ImagemSagrada src={santoRelacionado.imagem} icone="✨" compacto alt="" sizes="80px" className="object-cover" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-neutral-100 text-lg">
                      {santoRelacionado.nome}
                    </h4>
                    {santoRelacionado.descricao && (
                      <p className="text-sm text-neutral-300 line-clamp-2 mt-1">
                        {santoRelacionado.descricao}
                      </p>
                    )}
                    <p className="text-sm text-cosmic-blue-light mt-2">
                      Ver santo →
                    </p>
                  </div>
                </Link>
              </motion.div>
            )}
          </div>
        </div>
      </div>
      <EntidadesRelacionadas grupos={relacionadas} titulo="Relacionada a" />
      {figurinhaSanto && (
        <p className="max-w-4xl mx-auto px-4 mt-6 pb-4">
          <Link href={figurinhaSanto.href} className="inline-flex items-center min-h-11 text-sm text-cosmic-blue-light hover:underline">
            🃏 Ver a figurinha de {santoRelacionado.nome} no Álbum Sagrado →
          </Link>
        </p>
      )}

      <AnimatePresence>
        {rezando && (
          <RezarNovena
            key="rezar-novena"
            novena={novena}
            dia={rezando.dia}
            proximo={rezando.proximo}
            intencao={intencaoSalvaTexto}
            encerramento={encerramento}
            onAmem={(dia) => {
              marcarDiaCompleto(novena.slug, dia);
              if (doCaderno) registrarRezadas([doCaderno.id]);
            }}
            onConcluir={handleConcluir}
            onClose={() => setRezando(null)}
          />
        )}
      </AnimatePresence>
    </Layout>
  );
}
