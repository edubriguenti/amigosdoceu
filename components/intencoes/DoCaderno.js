import { abertas } from '../../lib/intencoesRegras'

/** Atalhos para preencher a intenção da novena com uma do caderno. `ativa` = id escolhido. */
export default function DoCaderno({ intencoes, ativa, onEscolher }) {
  const lista = abertas(intencoes)
  if (!lista.length) return null
  return (
    <div className="my-3">
      <p className="mb-2 text-sm text-neutral-300">Ou escolha do seu caderno:</p>
      <ul className="flex max-h-40 flex-wrap gap-2 overflow-y-auto p-0.5">
        {lista.map((i) => (
          <li key={i.id} className="max-w-full">
            <button
              type="button"
              aria-pressed={ativa === i.id}
              onClick={() => onEscolher(i)}
              className={`block min-h-11 max-w-full truncate rounded-full border px-4 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold ${
                ativa === i.id ? 'border-cosmic-gold bg-cosmic-gold/15 text-cosmic-gold' : 'border-white/20 bg-white/5 text-neutral-100 hover:bg-white/10'
              }`}
            >
              {i.texto}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
