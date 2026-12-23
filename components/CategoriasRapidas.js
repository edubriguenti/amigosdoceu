// Atalhos de categoria de uma galeria (santos, igrejas, aparições): um toque filtra.
// Botões com aria-pressed, alvo de 44px, rolagem horizontal no celular.
import { useEffect, useRef } from 'react'

export default function CategoriasRapidas({ categorias, ativa, onSelecionar, total, rotulo = 'Categorias', rotuloTodos = 'Todos' }) {
  const lista = useRef(null)

  // Com a categoria vinda da URL, mostra o chip ativo mesmo fora da área visível.
  // Rola só a lista horizontal (não a página), por isso não usa scrollIntoView.
  useEffect(() => {
    const el = lista.current?.querySelector('[aria-pressed="true"]')
    const box = lista.current
    if (!el || !box) return
    box.scrollLeft = Math.max(0, el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2)
  }, [ativa])

  const base =
    'shrink-0 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full border text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400'
  const inativa = 'border-white/20 bg-white/5 text-neutral-100 hover:bg-white/10'
  const selecionada = 'border-secondary-400 bg-secondary-400 text-neutral-900'

  return (
    <nav aria-label={rotulo} className="-mx-4 px-4 sm:mx-0 sm:px-0">
      <ul ref={lista} className="relative flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible">
        <li className="shrink-0">
          <button
            type="button"
            aria-pressed={!ativa}
            onClick={() => onSelecionar(null)}
            className={`${base} ${!ativa ? selecionada : inativa}`}
          >
            {rotuloTodos} <span className="opacity-70">{total}</span>
          </button>
        </li>
        {categorias.map(c => (
          <li key={c.id} className="shrink-0">
            <button
              type="button"
              aria-pressed={ativa === c.id}
              onClick={() => onSelecionar(ativa === c.id ? null : c.id)}
              className={`${base} ${ativa === c.id ? selecionada : inativa}`}
            >
              <span aria-hidden="true">{c.icone}</span>
              {c.rotulo} <span className="opacity-70">{c.total}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
