const primario =
  'inline-flex items-center justify-center min-h-12 px-6 rounded-full font-semibold bg-cosmic-gold text-[#1b1406] hover:bg-amber-300 transition-colors';
const secundario =
  'inline-flex items-center justify-center min-h-11 px-5 rounded-full font-medium border border-white/20 bg-white/5 text-neutral-100 hover:bg-white/10 transition-colors';

/**
 * Onde a pessoa está na novena e o que fazer agora.
 * @param {Object} novena - Dados da novena
 * @param {Object} progresso - A novena em andamento (useNovena)
 * @param {Object} situacao - situacao() de lib/novenasRegras.js
 */
export default function NovenaTracker({ novena, progresso, situacao, onRezar, onConcluir }) {
  const { marcados, percentual, proximoDia, pronta, rezouHoje, diasParada } = situacao;
  const proximo = novena.dias.find((d) => d.dia === proximoDia);

  return (
    <section aria-labelledby="progresso-titulo" className="rounded-2xl border border-cosmic-gold/40 bg-cosmic-surface p-4 sm:p-6 mb-8">
      <h2 id="progresso-titulo" className="text-xs font-semibold uppercase tracking-widest text-cosmic-gold">
        {marcados} de {novena.duracao} dias rezados
      </h2>

      {/* Linha do tempo: um marco por dia */}
      <ol className="mt-4 flex items-center justify-between gap-1" aria-label="Dias da novena">
        {novena.dias.map(({ dia }) => {
          const feito = progresso.diasCompletados.includes(dia);
          const atual = dia === proximoDia;
          return (
            <li
              key={dia}
              aria-label={`Dia ${dia}: ${feito ? 'rezado' : atual ? 'próximo' : 'pendente'}`}
              aria-current={atual ? 'step' : undefined}
              className={`flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                feito
                  ? 'border-cosmic-gold bg-cosmic-gold text-[#1b1406]'
                  : atual
                    ? 'border-cosmic-gold text-cosmic-gold ring-2 ring-cosmic-gold/30'
                    : 'border-white/20 text-neutral-400'
              }`}
            >
              <span aria-hidden="true">{feito ? '✓' : dia}</span>
            </li>
          );
        })}
      </ol>
      <div className="mt-4 h-2 rounded-full bg-white/10 overflow-hidden" aria-hidden="true">
        <div className="h-full rounded-full bg-cosmic-gold transition-all" style={{ width: `${percentual}%` }} />
      </div>

      <div className="mt-6 text-center">
        {pronta ? (
          <>
            <p className="font-serif text-2xl text-neutral-100">Você rezou os {novena.duracao} dias</p>
            <button type="button" onClick={onConcluir} className={`mt-4 ${primario}`}>Concluir a novena</button>
          </>
        ) : (
          <>
            <p className="text-sm text-neutral-300">
              {rezouHoje
                ? '✓ Rezada hoje. Amanhã:'
                : diasParada >= 2
                  ? `Sua última oração nesta novena foi há ${diasParada} dias. Continue de onde parou:`
                  : 'Hoje:'}
            </p>
            <p className="mt-1 font-serif text-2xl text-neutral-100">
              Dia {proximoDia}: {proximo.titulo}
            </p>
            <button type="button" onClick={() => onRezar(proximoDia)} className={`mt-4 ${rezouHoje ? secundario : primario}`}>
              {rezouHoje ? `Rezar o dia ${proximoDia} agora` : `Rezar o dia ${proximoDia}`}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
