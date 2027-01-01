import { useState, useEffect } from 'react';
import Link from 'next/link';
import { coletar } from '../hooks/useAlbum';
import { registrarOracaoHoje, useOracoes } from '../hooks/useOracoes';
import { refOracaoRosario } from '../lib/rosarioConclusao';
import { motion, AnimatePresence } from 'framer-motion';
import useRosario from '../hooks/useRosario';
import useIntencoes, { registrarRezadas } from '../hooks/useIntencoes';
import OferecerPor from './intencoes/OferecerPor';
import rosarioData from '../data/rosario.json';
import ModoContemplativo from './rosario/ModoContemplativo';

export default function RosarioVirtual({ figurinhas = {} }) {
  const {
    misterioAtual,
    decadaAtual,
    passoAtual,
    passos,
    emProgresso,
    pausado,
    intencoes: idsOferecidos,
    tempoDecorrido,
    estatisticas,
    iniciarRosario,
    retomar,
    pausar,
    avancar,
    voltar,
    irParaDecada,
    encerrar,
    resetarEstatisticas,
    getMisterioDoDia,
    formatarTempo,
    calcularProgresso
  } = useRosario();

  const [mostrarEstatisticas, setMostrarEstatisticas] = useState(false);
  const [figurinhaNova, setFigurinhaNova] = useState(false);
  const [contemplativo, setContemplativo] = useState(false);
  // Só depois do mount: o dia da semana do build (HTML estático) não é o do usuário.
  const [misterioDoDia, setMisterioDoDia] = useState(null);
  useEffect(() => setMisterioDoDia(getMisterioDoDia()), [getMisterioDoDia]);
  const { loaded: oracoesCarregadas, resumo: resumoOracoes } = useOracoes();

  // Passo atual; além do último passo, o rosário está completo
  const oracaoAtual = emProgresso
    ? (passoAtual < passos.length ? passos[passoAtual] : { tipo: 'completo' })
    : null;

  const figurinhaConclusao = misterioAtual ? figurinhas[misterioAtual] : null;
  const chegouAoFim = oracaoAtual?.tipo === 'completo';

  // Ao terminar a última Ave-Maria, cola a figurinha de Cristo do mistério (idempotente:
  // coletar() lê/grava o localStorage de forma síncrona, então o Strict Mode não duplica).
  // O terço também conta como oração do dia na sequência (registrarOracaoHoje é idempotente).
  useEffect(() => {
    const ref = chegouAoFim ? refOracaoRosario(misterioAtual) : null;
    if (ref) registrarOracaoHoje(ref);
  }, [chegouAoFim, misterioAtual]);

  useEffect(() => {
    if (!chegouAoFim || !figurinhaConclusao) {
      setFigurinhaNova(false);
      return;
    }
    if (coletar(figurinhaConclusao.id, 'rosario').nova) setFigurinhaNova(true);
  }, [chegouAoFim, figurinhaConclusao]);

  // O terço rezado até o fim conta, uma vez no dia, para cada intenção por que foi oferecido.
  const { intencoes, loaded: intencoesCarregadas } = useIntencoes();
  const [escolhidas, setEscolhidas] = useState([]);
  useEffect(() => {
    if (chegouAoFim) registrarRezadas(idsOferecidos);
  }, [chegouAoFim, idsOferecidos]);
  const oferecidas = intencoes.filter((i) => idsOferecidos.includes(i.id)).map((i) => i.texto);

  const mostrarContemplativo = contemplativo && emProgresso && !chegouAoFim;

  // Tela de seleção de mistério
  if (!emProgresso) {
    return (
      <div className="py-10">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-neutral-100 mb-4">
              Rosário Virtual
            </h1>
            <p className="text-lg text-neutral-300">
              Reze o Santo Rosário com acompanhamento visual e espiritual
            </p>
          </motion.div>

          {intencoesCarregadas && (
            <OferecerPor intencoes={intencoes} escolhidas={escolhidas} onMudar={setEscolhidas} />
          )}

          {/* Seleção de Mistério */}
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            {Object.entries(rosarioData.misterios).map(([tipo, dados], index) => {
              const ehDoDia = tipo === misterioDoDia;

              return (
                <motion.button
                  key={tipo}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => {
                    iniciarRosario(tipo, escolhidas);
                    setEscolhidas([]);
                  }}
                  className={`relative p-6 rounded-2xl border bg-cosmic-surface hover:bg-cosmic-surface-2 transition-colors text-left ${
                    ehDoDia ? 'border-cosmic-gold ring-2 ring-cosmic-gold' : 'border-cosmic-border'
                  }`}
                  style={{ borderLeft: `6px solid ${dados.cor}` }}
                >
                  {ehDoDia && (
                    <span className="absolute top-4 right-4 bg-cosmic-gold text-[#1b1406] text-xs font-bold px-3 py-1 rounded-full">
                      Hoje
                    </span>
                  )}
                  <h3 className="text-2xl font-serif font-bold mb-2 pr-14 text-neutral-100">
                    {dados.nome}
                  </h3>
                  <p className="text-sm text-neutral-400 mb-4">{dados.dia}</p>
                  <ul className="space-y-1">
                    {dados.lista.slice(0, 2).map((mist, i) => (
                      <li key={i} className="text-sm text-neutral-300">
                        {mist.numero}. {mist.titulo}
                      </li>
                    ))}
                    <li className="text-sm text-neutral-400 italic">
                      e mais {dados.lista.length - 2} mistérios...
                    </li>
                  </ul>
                </motion.button>
              );
            })}
          </div>

          {/* Estatísticas */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-6 md:p-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-serif font-bold text-neutral-100">
                Suas Estatísticas
              </h2>
              {estatisticas.rosariosCompletos > 0 && (
                <button
                  onClick={() => {
                    if (confirm('Apagar as estatísticas do rosário? Não dá para desfazer.')) resetarEstatisticas();
                  }}
                  className="min-h-11 px-2 text-sm text-neutral-400 hover:text-red-300 transition-colors"
                >
                  Resetar
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-cosmic-gold mb-1">
                  {estatisticas.rosariosCompletos}
                </div>
                <div className="text-sm text-neutral-400">Rosários Completos</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-cosmic-gold mb-1">
                  {Math.floor(estatisticas.tempoTotal / 60)}
                </div>
                <div className="text-sm text-neutral-400">Minutos em Oração</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-cosmic-gold mb-1">
                  {estatisticas.porMisterio.gozosos + estatisticas.porMisterio.dolorosos +
                   estatisticas.porMisterio.gloriosos + estatisticas.porMisterio.luminosos}
                </div>
                <div className="text-sm text-neutral-400">Total de Mistérios</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-cosmic-gold mb-1">
                  {estatisticas.ultimoRosario
                    ? new Date(estatisticas.ultimoRosario).toLocaleDateString('pt-BR')
                    : '-'}
                </div>
                <div className="text-sm text-neutral-400">Último Rosário</div>
              </div>
            </div>

            {estatisticas.rosariosCompletos > 0 && (
              <div className="mt-8 pt-6 border-t border-cosmic-border">
                <h3 className="text-sm font-semibold text-neutral-200 mb-4">Por tipo de mistério</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(estatisticas.porMisterio).map(([tipo, count]) => (
                    <div key={tipo} className="text-center">
                      <div className="text-2xl font-bold mb-1 text-neutral-100 border-b-2 mx-auto w-10" style={{ borderColor: rosarioData.misterios[tipo].cor }}>
                        {count}
                      </div>
                      <div className="text-xs text-neutral-400 capitalize">{tipo}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    );
  }

  // Tela de rosário em progresso
  const misterioInfo = rosarioData.misterios[misterioAtual];
  const progresso = calcularProgresso();
  const estaCompleto = oracaoAtual?.tipo === 'completo';

  return (
    <div className="py-6">
      {mostrarContemplativo && (
        <ModoContemplativo
          passos={passos}
          passoAtual={passoAtual}
          cor={misterioInfo.cor}
          nomeMisterio={misterioInfo.nome}
          oferecidas={oferecidas}
          tempo={formatarTempo(tempoDecorrido)}
          pausado={pausado}
          onAvancar={avancar}
          onVoltar={voltar}
          onPausar={pausar}
          onRetomar={retomar}
          onSair={() => setContemplativo(false)}
        />
      )}
      <div className="max-w-6xl mx-auto">
        {/* Header com timer e progresso */}
        <div className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-serif font-bold text-neutral-100 border-l-4 pl-3" style={{ borderColor: misterioInfo.cor }}>
                {misterioInfo.nome}
              </h2>
              <p className="text-sm text-neutral-400">{misterioInfo.dia}</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-cosmic-gold mb-1">
                {formatarTempo(tempoDecorrido)}
              </div>
              <div className="text-sm text-neutral-400">Tempo de oração</div>
            </div>
          </div>

          {/* Barra de progresso */}
          <div className="relative h-3 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progresso}%` }}
              transition={{ duration: 0.3 }}
              className="h-full rounded-full"
              style={{ backgroundColor: misterioInfo.cor }}
            />
          </div>
          <div className="text-center text-sm text-neutral-400 mt-2">
            {progresso}% completo
          </div>
          {oferecidas.length > 0 && !estaCompleto && (
            <p className="mt-3 border-t border-cosmic-border pt-3 text-sm text-neutral-200 break-words">
              <span className="font-semibold text-cosmic-gold">Oferecido por:</span> {oferecidas.join(' · ')}
            </p>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Oração atual */}
          <div className="md:col-span-2">
            <AnimatePresence mode="wait">
              {estaCompleto ? (
                <motion.div
                  key="completo"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-8 text-center"
                >
                  <div className="text-6xl mb-4">🙏</div>
                  <h3 className="text-3xl font-serif font-bold text-cosmic-gold mb-4">
                    Rosário Completo!
                  </h3>
                  <p className="text-lg text-neutral-200 mb-2">
                    Você completou os {misterioInfo.nome}
                  </p>
                  <p className="text-neutral-400 mb-6">
                    Tempo total: {formatarTempo(tempoDecorrido)}
                  </p>
                  {oracoesCarregadas && resumoOracoes.sequencia > 0 && (
                    <p className="mb-2 text-neutral-300">
                      🔥 {resumoOracoes.sequencia === 1
                        ? 'Oração de hoje registrada: 1 dia de sequência'
                        : `${resumoOracoes.sequencia} dias seguidos de oração`}
                    </p>
                  )}
                  {oferecidas.length > 0 && (
                    <div className="mx-auto mb-4 max-w-md rounded-xl border border-cosmic-gold/30 bg-cosmic-gold/10 p-4">
                      <p className="text-xs font-semibold uppercase tracking-widest text-cosmic-gold">Você rezou por</p>
                      <ul className="mt-1 text-neutral-100">
                        {oferecidas.map((t, i) => <li key={i} className="break-words">{t}</li>)}
                      </ul>
                      <p className="mt-2 text-sm text-neutral-300">
                        Anotado em <Link href="/intencoes" className="underline">Minhas Intenções</Link>.
                      </p>
                    </div>
                  )}
                  {figurinhaConclusao && (
                    <p role="status" className="mb-6 text-cosmic-gold font-medium">
                      {figurinhaNova ? '🃏 Nova figurinha no álbum: ' : '🃏 Figurinha deste mistério: '}
                      <Link href={figurinhaConclusao.href} className="underline">
                        {figurinhaConclusao.nome}
                      </Link>
                    </p>
                  )}
                  <div className="flex flex-wrap gap-4 justify-center">
                    <button
                      onClick={encerrar}
                      className="px-8 py-3 rounded-xl font-semibold transition-colors bg-cosmic-gold text-[#1b1406] hover:bg-amber-300"
                    >
                      Concluir
                    </button>
                    <Link
                      href="/minha-jornada"
                      className="px-8 py-3 rounded-xl font-semibold transition-colors border border-white/20 bg-white/5 text-neutral-100 hover:bg-white/10"
                    >
                      Minha Jornada
                    </Link>
                  </div>
                </motion.div>
              ) : oracaoAtual?.tipo === 'misterio' ? (
                <motion.div
                  key={`misterio-${oracaoAtual.decada}`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-6 md:p-8"
                >
                  <div className="text-center mb-6">
                    <span className="inline-block px-4 py-2 rounded-full border text-sm font-semibold mb-4 text-neutral-100"
                          style={{ backgroundColor: misterioInfo.cor + '33', borderColor: misterioInfo.cor }}>
                      {oracaoAtual.decada + 1}ª Década
                    </span>
                  </div>
                  <h3 className="text-2xl font-serif font-bold text-neutral-100 mb-4 text-center">
                    {oracaoAtual.misterio.titulo}
                  </h3>
                  <div className="bg-white/5 rounded-xl p-6 mb-6">
                    <p className="text-neutral-300 italic text-center">
                      {oracaoAtual.misterio.reflexao}
                    </p>
                  </div>
                  <div className="text-center">
                    <span className="text-sm font-semibold text-cosmic-gold">
                      Fruto: {oracaoAtual.misterio.fruto}
                    </span>
                  </div>
                </motion.div>
              ) : oracaoAtual?.tipo === 'oracao' ? (
                <motion.div
                  key={`oracao-${passoAtual}`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-6 md:p-8"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-serif font-bold text-neutral-100">
                      {oracaoAtual.oracao.nome}
                    </h3>
                    {oracaoAtual.aveMaria && (
                      <span className="text-lg font-semibold text-cosmic-gold">
                        {oracaoAtual.aveMaria}/10
                      </span>
                    )}
                  </div>
                  {oracaoAtual.intencao && (
                    <div className="bg-white/5 rounded-lg p-4 mb-6">
                      <p className="text-sm font-semibold text-cosmic-blue-light">
                        Intenção: {oracaoAtual.intencao}
                      </p>
                    </div>
                  )}
                  <p className="text-lg text-neutral-200 leading-relaxed">
                    {oracaoAtual.oracao.texto}
                  </p>
                  {oracaoAtual.conta && (
                    <div className="mt-6 flex items-center justify-center">
                      <div className={`w-4 h-4 rounded-full ${
                        oracaoAtual.conta === 'cruz' ? 'bg-secondary-500' :
                        oracaoAtual.conta === 'grande' ? 'bg-cosmic-blue' : 'bg-neutral-400'
                      }`} />
                      <span className="ml-2 text-sm text-neutral-400">
                        {oracaoAtual.conta === 'cruz' ? 'Crucifixo' :
                         oracaoAtual.conta === 'grande' ? 'Conta grande' : 'Conta pequena'}
                      </span>
                    </div>
                  )}
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Controles */}
            {!estaCompleto && (
              <div className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-6 mt-6">
                <div className="flex items-center justify-center gap-4">
                  <button
                    onClick={voltar}
                    aria-label="Passo anterior"
                    disabled={passoAtual === 0}
                    className="p-4 rounded-xl border border-white/20 bg-white/5 text-neutral-100 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>

                  <button
                    onClick={pausado ? retomar : pausar}
                    aria-label={pausado ? 'Retomar' : 'Pausar'}
                    className="p-4 rounded-xl bg-cosmic-gold text-[#1b1406] hover:bg-amber-300 transition-colors"
                  >
                    {pausado ? (
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    ) : (
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                      </svg>
                    )}
                  </button>

                  <button
                    onClick={avancar}
                    aria-label="Próximo passo"
                    className="p-4 rounded-xl bg-cosmic-gold text-[#1b1406] hover:bg-amber-300 transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>

                  <button
                    aria-label="Cancelar rosário"
                    onClick={() => {
                      if (confirm('Deseja realmente cancelar este rosário?')) {
                        encerrar();
                      }
                    }}
                    className="p-4 rounded-xl border border-red-400/30 bg-red-400/10 hover:bg-red-400/20 text-red-300 transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="mt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setContemplativo(true)}
                    className="min-h-[44px] px-5 rounded-xl border-2 border-cosmic-gold text-cosmic-gold font-semibold hover:bg-cosmic-gold/10 transition-colors"
                  >
                    🕯️ Modo contemplativo (tela cheia)
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar com mistérios */}
          <div className="md:col-span-1">
            <div className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-6 md:sticky md:top-20">
              <h3 className="text-lg font-serif font-bold text-neutral-100 mb-4">
                Mistérios
              </h3>
              <div className="space-y-3">
                {misterioInfo.lista.map((mist, index) => (
                  <button
                    key={index}
                    onClick={() => irParaDecada(index)}
                    disabled={estaCompleto}
                    className={`w-full text-left p-3 rounded-lg transition-all ${
                      decadaAtual === index
                        ? 'border'
                        : 'hover:bg-white/5'
                    }`}
                    aria-current={decadaAtual === index ? 'step' : undefined}
                    style={decadaAtual === index ? {
                      backgroundColor: misterioInfo.cor + '33',
                      borderColor: misterioInfo.cor
                    } : {}}
                  >
                    <div className="flex items-start gap-2">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold text-neutral-100"
                      style={{ borderColor: misterioInfo.cor }}>
                        {mist.numero}
                      </span>
                      <span className="text-sm text-neutral-200 leading-tight">
                        {mist.titulo}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
