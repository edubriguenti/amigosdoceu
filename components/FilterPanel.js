import { useRef, useState } from 'react';
import { alternarFiltro, filtrosAtivos } from '../lib/filtrosGaleria';

const FOCO = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold';
const VISIVEIS = 8; // opções por grupo antes de "Ver mais"

function Grupo({ grupo, escolhidos, contagem, onAlternar }) {
  const [tudo, setTudo] = useState(false);
  const { opcoes } = grupo;
  // As escolhidas nunca ficam escondidas atrás do "Ver mais".
  const visiveis = tudo ? opcoes : opcoes.filter((o, i) => i < VISIVEIS || escolhidos.includes(o.id));
  const resto = opcoes.length - visiveis.length;

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-neutral-200">{grupo.rotulo}</legend>
      <div className="flex flex-wrap gap-2">
        {visiveis.map((o) => {
          const ligado = escolhidos.includes(o.id);
          const n = contagem[o.id] || 0;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={ligado}
              disabled={!ligado && n === 0}
              onClick={() => onAlternar(grupo.key, o.id)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${FOCO} ${
                ligado
                  ? 'border-cosmic-gold bg-cosmic-gold/15 text-cosmic-gold'
                  : 'border-white/15 bg-white/5 text-neutral-200 enabled:hover:bg-white/10'
              }`}
            >
              {ligado && <span aria-hidden="true">✓</span>}
              {o.rotulo} <span className="opacity-70">{n}</span>
            </button>
          );
        })}
        {(resto > 0 || tudo) && opcoes.length > VISIVEIS && (
          <button
            type="button"
            aria-expanded={tudo}
            onClick={() => setTudo(!tudo)}
            className={`inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm text-cosmic-gold hover:underline ${FOCO}`}
          >
            {tudo ? 'Ver menos' : `Ver mais ${resto}`}
            <span className="sr-only"> em {grupo.rotulo}</span>
          </button>
        )}
      </div>
    </fieldset>
  );
}

/**
 * Barra da galeria: botão de filtros, ordenação, filtros ligados e o painel.
 * `grupos` vem de montarGrupos() e `contagens` de contarOpcoes().
 */
export default function FilterPanel({
  grupos,
  filtros,
  onFiltros,
  contagens,
  ordens,
  ordem,
  onOrdem,
  total,
  onLimpar,
  onVerResultados,
}) {
  const [aberto, setAberto] = useState(false);
  const botao = useRef(null);
  const ativos = filtrosAtivos(grupos, filtros);
  const alternar = (key, id) => onFiltros(alternarFiltro(filtros, key, id));

  const fechar = () => {
    setAberto(false);
    botao.current?.focus({ preventScroll: true });
  };

  return (
    <div onKeyDown={(e) => { if (e.key === 'Escape' && aberto) fechar(); }}>
      <div className="flex gap-2 sm:gap-3">
        <button
          ref={botao}
          type="button"
          aria-expanded={aberto}
          aria-controls="painel-filtros"
          onClick={() => setAberto(!aberto)}
          className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors ${FOCO} ${
            ativos.length
              ? 'border-cosmic-gold/60 text-cosmic-gold hover:bg-cosmic-gold/10'
              : 'border-white/20 text-neutral-100 hover:bg-white/10'
          }`}
        >
          Filtros{ativos.length > 0 && ` (${ativos.length})`}
          <svg
            aria-hidden="true"
            className={`h-4 w-4 transition-transform ${aberto ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        <label className="flex min-w-0 flex-1 items-center gap-2 text-sm text-neutral-400 sm:ml-auto sm:flex-none">
          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Ordenar por</span>
          <select
            value={ordem}
            onChange={(e) => onOrdem(e.target.value)}
            className="min-h-[44px] w-full min-w-0 cursor-pointer rounded-lg border border-white/20 bg-cosmic-surface px-3 text-sm text-neutral-100 focus:border-cosmic-gold focus:outline-none focus:ring-1 focus:ring-cosmic-gold"
          >
            {ordens.map((o) => (
              <option key={o.value} value={o.value} className="bg-cosmic-surface">
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {aberto && (
        <div
          id="painel-filtros"
          role="group"
          aria-label="Filtros"
          className="mt-3 space-y-6 rounded-xl border border-cosmic-border bg-cosmic-surface p-4 sm:p-6"
        >
          {grupos.map((g) => (
            <Grupo
              key={g.key}
              grupo={g}
              escolhidos={filtros[g.key] || []}
              contagem={contagens[g.key] || {}}
              onAlternar={alternar}
            />
          ))}
          <button
            type="button"
            onClick={() => {
              fechar();
              onVerResultados?.();
            }}
            className={`min-h-[44px] w-full rounded-full bg-cosmic-gold px-6 text-sm font-semibold text-[#1b1406] hover:bg-amber-300 sm:w-auto ${FOCO} focus-visible:ring-offset-2 focus-visible:ring-offset-cosmic-surface`}
          >
            {total === 0 ? 'Fechar filtros' : `Ver ${total} ${total === 1 ? 'resultado' : 'resultados'}`}
          </button>
        </div>
      )}

      {ativos.length > 0 && (
        <ul aria-label="Filtros ligados" className="mt-3 flex flex-wrap items-center gap-2">
          {ativos.map((f) => (
            <li key={`${f.key}:${f.id}`}>
              <button
                type="button"
                onClick={() => alternar(f.key, f.id)}
                aria-label={`Remover filtro ${f.rotulo}`}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border border-cosmic-gold/50 bg-cosmic-gold/10 px-4 text-sm text-cosmic-gold hover:bg-cosmic-gold/20 ${FOCO}`}
              >
                {f.rotulo} <span aria-hidden="true">✕</span>
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={onLimpar}
              className={`min-h-[44px] rounded-lg px-3 text-sm text-neutral-300 underline hover:text-white ${FOCO}`}
            >
              Limpar tudo
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
