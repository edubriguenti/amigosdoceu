/**
 * Os dias da novena, com o texto inteiro de cada um. Está sempre no HTML da página (<details>),
 * então dá para ler antes de começar e os buscadores encontram o texto.
 *
 * Com `progresso` ({ diasCompletados, onAlternar }), cada dia ganha a marca de rezado.
 */
export function TextosDoDia({ dia, className = '' }) {
  const rotulo = 'text-xs font-semibold uppercase tracking-widest text-cosmic-gold'
  return (
    <div className={`space-y-5 ${className}`}>
      {dia.leitura && (
        <div>
          <p className={rotulo}>Leitura</p>
          <p className="mt-1 text-neutral-100">{dia.leitura}</p>
        </div>
      )}
      {dia.meditacao && (
        <div>
          <p className={rotulo}>Meditação</p>
          <p className="mt-1 text-neutral-200 leading-relaxed">{dia.meditacao}</p>
        </div>
      )}
      {dia.oracao && (
        <div>
          <p className={rotulo}>Oração do dia</p>
          <p className="mt-1 font-serif text-lg text-neutral-100 leading-relaxed">{dia.oracao}</p>
        </div>
      )}
      {dia.intencao && (
        <div>
          <p className={rotulo}>Intenção do dia</p>
          <p className="mt-1 text-neutral-200">{dia.intencao}</p>
        </div>
      )}
    </div>
  );
}

export default function DiasDaNovena({ dias, progresso }) {
  return (
    <section aria-labelledby="dias-titulo" className="rounded-2xl border border-cosmic-border bg-cosmic-surface p-4 sm:p-6 mb-8">
      <h2 id="dias-titulo" className="text-2xl font-serif font-bold text-neutral-100 mb-1">
        Os {dias.length} dias
      </h2>
      <p className="text-sm text-neutral-400 mb-4">
        {progresso ? 'Toque no círculo para marcar um dia que você rezou fora do site.' : 'Toque em um dia para ler.'}
      </p>
      <ol className="space-y-3">
        {dias.map((dia) => {
          const rezado = Boolean(progresso?.diasCompletados.includes(dia.dia));
          return (
            <li
              key={dia.dia}
              className={`flex items-start rounded-lg border ${
                rezado ? 'border-cosmic-gold/40 bg-cosmic-gold/10' : 'border-cosmic-border bg-cosmic-surface-2'
              }`}
            >
              {progresso && (
                <button
                  type="button"
                  onClick={() => progresso.onAlternar(dia.dia, rezado)}
                  aria-pressed={rezado}
                  aria-label={`Dia ${dia.dia} rezado`}
                  className="m-1 w-11 h-11 shrink-0 flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold"
                >
                  <span
                    aria-hidden="true"
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-sm font-bold ${
                      rezado ? 'bg-cosmic-gold border-cosmic-gold text-[#1b1406]' : 'border-white/40'
                    }`}
                  >
                    {rezado ? '✓' : ''}
                  </span>
                </button>
              )}
              <details className="group flex-1 min-w-0">
                <summary
                  className={`flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 py-2 pr-4 rounded-lg [&::-webkit-details-marker]:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold ${
                    progresso ? 'pl-1' : 'pl-4'
                  }`}
                >
                  <h3 className={`font-semibold ${rezado ? 'text-cosmic-gold' : 'text-neutral-100'}`}>
                    Dia {dia.dia}: {dia.titulo}
                  </h3>
                  <span aria-hidden="true" className="text-neutral-300 transition-transform group-open:rotate-180">▾</span>
                </summary>
                <TextosDoDia dia={dia} className={`pb-5 pr-4 pt-2 ${progresso ? 'pl-1' : 'pl-4'}`} />
              </details>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
