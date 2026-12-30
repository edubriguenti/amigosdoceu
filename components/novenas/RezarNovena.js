import { useState } from 'react';
import Link from 'next/link';
import ModalBase from '../album/ModalBase';
import { TextosDoDia } from './DiasDaNovena';
import { useOracoes } from '../../hooks/useOracoes';

const primario =
  'inline-flex items-center justify-center min-h-12 px-6 rounded-full font-semibold bg-cosmic-gold text-[#1b1406] hover:bg-amber-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white';
const secundario =
  'inline-flex items-center justify-center min-h-12 px-6 rounded-full font-medium border border-white/20 bg-white/5 text-neutral-100 hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold';

/**
 * Um dia da novena, para rezar sem distração: textos do dia, orações finais e "Amém".
 * Fechar antes do "Amém" não marca nada.
 *
 * @param {Object} dia - Dia da novena (fixo enquanto o painel está aberto)
 * @param {Object|null} proximo - Próximo dia ainda não rezado depois deste (null = foi o último)
 * @param {Array} encerramento - [{ nome, texto }] orações que encerram o dia
 */
export default function RezarNovena({ novena, dia, proximo, intencao, encerramento, onAmem, onConcluir, onClose }) {
  const [rezado, setRezado] = useState(false);
  const { resumo } = useOracoes();

  const amem = () => {
    onAmem(dia.dia);
    setRezado(true);
  };

  return (
    <ModalBase onClose={onClose} label={`${novena.nome}, dia ${dia.dia}`} className="w-full max-w-xl">
      <div className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-6 sm:p-8">
        <div className="flex items-start justify-between gap-3">
          <p className="pt-3 text-sm text-neutral-300">
            {novena.nome} · Dia {dia.dia} de {novena.duracao}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="-mr-2 -mt-1 w-11 h-11 shrink-0 rounded-full text-2xl text-neutral-300 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold"
          >
            ×
          </button>
        </div>

        {!rezado ? (
          <>
            <h2 className="mt-1 mb-6 font-serif text-3xl font-bold text-neutral-100">{dia.titulo}</h2>
            {intencao && (
              <div className="mb-6 rounded-xl border border-cosmic-gold/30 bg-cosmic-gold/10 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-cosmic-gold">Minha intenção</p>
                <p className="mt-1 text-neutral-100 whitespace-pre-line break-words">{intencao}</p>
              </div>
            )}
            <TextosDoDia dia={dia} />
            <div className="mt-6 border-t border-cosmic-border pt-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-cosmic-gold">Para encerrar</p>
              {encerramento.map((o) => (
                <details key={o.nome} className="group">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-neutral-100 [&::-webkit-details-marker]:hidden rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold">
                    {o.nome}
                    <span aria-hidden="true" className="text-neutral-300 transition-transform group-open:rotate-180">▾</span>
                  </summary>
                  <p className="pb-3 text-neutral-200 leading-relaxed">{o.texto}</p>
                </details>
              ))}
            </div>
            <button type="button" onClick={amem} className={`mt-6 w-full ${primario}`}>
              Amém 🙏
            </button>
          </>
        ) : (
          <div className="mt-4 text-center" role="status">
            <p className="text-4xl" aria-hidden="true">🙏</p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-neutral-100">
              {proximo ? `Dia ${dia.dia} rezado` : `Você rezou os ${novena.duracao} dias`}
            </h2>
            <p className="mt-2 text-neutral-300">
              {proximo
                ? `Amanhã, dia ${proximo.dia}: ${proximo.titulo}.`
                : 'Conclua a novena para guardá-la no seu histórico.'}
            </p>
            {resumo.sequencia > 0 && (
              <p className="mt-2 text-sm text-neutral-400">
                🔥 {resumo.sequencia === 1 ? 'Oração de hoje registrada' : `${resumo.sequencia} dias seguidos de oração`}
              </p>
            )}
            <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
              {proximo ? (
                <>
                  <button type="button" onClick={onClose} className={primario}>Fechar</button>
                  <Link href="/minha-jornada" className={secundario}>Minha Jornada</Link>
                </>
              ) : (
                <button type="button" onClick={onConcluir} className={primario}>Concluir a novena</button>
              )}
            </div>
          </div>
        )}
      </div>
    </ModalBase>
  );
}
