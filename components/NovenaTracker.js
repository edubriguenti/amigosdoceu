import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { diaLocal } from '../lib/datas';

/**
 * Componente de acompanhamento de novena com progresso e dias
 * @param {Object} novena - Dados completos da novena
 * @param {Object} api - Retorno de useNovena(), compartilhado com a página (uma única fonte de estado)
 * @param {Function} onFinalizar - Chamada depois que a novena vai para o histórico
 */
export default function NovenaTracker({ novena, api, onFinalizar }) {
  const {
    getNovenaEmProgresso,
    marcarDiaCompleto,
    desmarcarDiaCompleto,
    getProgresso,
    isDiaCompleto,
    completarNovena,
    isNovenaCompleta
  } = api;

  const [diaExpandido, setDiaExpandido] = useState(null);
  const novenaEmProgresso = getNovenaEmProgresso(novena.slug);
  const progresso = getProgresso(novena.slug);

  if (!novenaEmProgresso) {
    return null;
  }

  const toque = new Date(novenaEmProgresso.ultimaAtualizacao || novenaEmProgresso.dataInicio || NaN);
  const rezouHoje =
    progresso.diasCompletados > 0 && !Number.isNaN(toque.getTime()) && diaLocal(toque) === diaLocal();
  const pronta = progresso.diasCompletados >= novena.duracao;
  const proximoDia = novena.dias.find((d) => !isDiaCompleto(novena.slug, d.dia));

  const handleToggleDia = (numeroDia) => {
    if (isDiaCompleto(novena.slug, numeroDia)) {
      desmarcarDiaCompleto(novena.slug, numeroDia);
    } else {
      marcarDiaCompleto(novena.slug, numeroDia);
    }
  };

  const handleCompletarNovena = () => {
    completarNovena(novena.slug);
    onFinalizar?.();
  };

  return (
    <div className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-4 sm:p-6 mb-8">
      {/* Cabeçalho com progresso */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-2xl font-serif font-bold text-neutral-100">
            Seu Progresso
          </h3>
          <span className="text-cosmic-gold font-bold text-2xl">
            {progresso.percentual}%
          </span>
        </div>

        {/* Barra de progresso */}
        <div className="w-full bg-white/10 rounded-full h-4 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progresso.percentual}%` }}
            transition={{ duration: 0.5 }}
            className="bg-cosmic-gold h-full rounded-full"
          />
        </div>

        {/* Informações do progresso */}
        <div className="flex justify-between mt-3 text-sm text-neutral-400">
          <span>{progresso.diasCompletados} de {novena.duracao} dias completados</span>
          <span>{progresso.diasRestantes} dias restantes</span>
        </div>

        {/* Linha do tempo: um marco por dia */}
        <ol className="mt-4 flex items-center justify-between gap-1" aria-label="Dias da novena">
          {novena.dias.map((dia) => {
            const feito = isDiaCompleto(novena.slug, dia.dia);
            const atual = !feito && proximoDia?.dia === dia.dia;
            const estado = feito ? 'rezado' : atual ? 'próximo' : 'pendente';
            return (
              <li
                key={dia.dia}
                aria-label={`Dia ${dia.dia}: ${estado}`}
                aria-current={atual ? 'step' : undefined}
                className={`flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                  feito
                    ? 'border-cosmic-gold bg-cosmic-gold text-[#1b1406]'
                    : atual
                      ? 'border-cosmic-gold text-cosmic-gold ring-2 ring-cosmic-gold/30'
                      : 'border-white/20 text-neutral-400'
                }`}
              >
                <span aria-hidden="true">{feito ? '✓' : dia.dia}</span>
              </li>
            );
          })}
        </ol>

        {/* Dia atual sugerido */}
        {!pronta && proximoDia && (
          <div className="mt-4 p-3 rounded-lg border border-cosmic-gold/30 bg-cosmic-gold/10">
            <p className="text-sm text-neutral-100">
              <strong>Dia {proximoDia.dia} de {novena.duracao}:</strong> {proximoDia.titulo}
            </p>
            {rezouHoje && (
              <p className="text-sm text-neutral-300 mt-1">
                🌙 Você já rezou hoje. Volte amanhã para o Dia {proximoDia.dia}.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Lista de dias */}
      <div className="space-y-3">
        <h4 className="font-semibold text-lg text-neutral-100 mb-4">Dias da Novena</h4>

        {novena.dias.map((dia, index) => {
          const numeroDia = dia.dia;
          const completo = isDiaCompleto(novena.slug, numeroDia);
          const expandido = diaExpandido === numeroDia;

          return (
            <div
              key={numeroDia}
              className={`border rounded-lg overflow-hidden transition-all ${
                completo
                  ? 'border-cosmic-gold/40 bg-cosmic-gold/10'
                  : 'border-cosmic-border bg-cosmic-surface-2'
              }`}
            >
              {/* Cabeçalho do dia */}
              <div className="p-3 sm:p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  {/* Checkbox */}
                  <button
                    onClick={() => handleToggleDia(numeroDia)}
                    aria-pressed={completo}
                    aria-label={`${completo ? 'Desmarcar' : 'Marcar'} o dia ${numeroDia} como rezado`}
                    className="w-11 h-11 shrink-0 flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold"
                  >
                    <span
                      className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${
                        completo ? 'bg-cosmic-gold border-cosmic-gold' : 'border-white/40'
                      }`}
                    >
                    {completo && (
                      <motion.svg
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-4 h-4 text-[#1b1406]"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={3}
                          d="M5 13l4 4L19 7"
                        />
                      </motion.svg>
                    )}
                    </span>
                  </button>

                  {/* Título do dia */}
                  <div className="flex-1">
                    <h5 className={`font-semibold ${completo ? 'text-cosmic-gold' : 'text-neutral-100'}`}>
                      Dia {numeroDia}: {dia.titulo}
                    </h5>
                    {dia.intencao && (
                      <p className="text-sm text-neutral-400 mt-1">
                        Intenção: {dia.intencao}
                      </p>
                    )}
                  </div>
                </div>

                {/* Botão expandir */}
                <button
                  onClick={() => setDiaExpandido(expandido ? null : numeroDia)}
                  aria-expanded={expandido}
                  aria-label={`${expandido ? 'Recolher' : 'Ver'} o conteúdo do dia ${numeroDia}`}
                  className="ml-2 w-11 h-11 shrink-0 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors"
                >
                  <motion.svg
                    animate={{ rotate: expandido ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="w-5 h-5 text-neutral-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </motion.svg>
                </button>
              </div>

              {/* Conteúdo expandido */}
              <AnimatePresence>
                {expandido && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 border-t border-cosmic-border pt-4 space-y-4">
                      {/* Leitura */}
                      {dia.leitura && (
                        <div>
                          <h6 className="font-semibold text-sm text-neutral-200 mb-1">
                            📖 Leitura:
                          </h6>
                          <p className="text-sm text-neutral-300">{dia.leitura}</p>
                        </div>
                      )}

                      {/* Meditação */}
                      {dia.meditacao && (
                        <div>
                          <h6 className="font-semibold text-sm text-neutral-200 mb-1">
                            🙏 Meditação:
                          </h6>
                          <p className="text-sm text-neutral-300 leading-relaxed">
                            {dia.meditacao}
                          </p>
                        </div>
                      )}

                      {/* Oração */}
                      {dia.oracao && (
                        <div>
                          <h6 className="font-semibold text-sm text-neutral-200 mb-1">
                            ✝️ Oração do Dia:
                          </h6>
                          <p className="text-sm text-neutral-100 leading-relaxed italic bg-white/5 p-3 rounded">
                            {dia.oracao}
                          </p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Botão de completar novena */}
      {isNovenaCompleta(novena.slug) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-4 rounded-lg border border-cosmic-gold/50 bg-cosmic-gold/10 text-center"
        >
          <p className="text-neutral-100 font-semibold mb-3">
            🎉 Parabéns! Você completou toda a novena!
          </p>
          <button
            onClick={handleCompletarNovena}
            className="min-h-11 px-6 rounded-full font-semibold transition-colors bg-cosmic-gold text-[#1b1406] hover:bg-amber-300"
          >
            Finalizar Novena
          </button>
        </motion.div>
      )}
    </div>
  );
}
