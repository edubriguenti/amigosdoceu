import Link from 'next/link'
import { abertas } from '../../lib/intencoesRegras'

/** Antes do terço: por quais intenções do caderno ele será rezado. `escolhidas` = [id]. */
export default function OferecerPor({ intencoes, escolhidas, onMudar }) {
  const lista = abertas(intencoes)
  const alternar = (id) => onMudar(escolhidas.includes(id) ? escolhidas.filter((e) => e !== id) : [...escolhidas, id])

  if (!lista.length) {
    return (
      <p className="mb-8 text-center text-neutral-300">
        <Link href="/intencoes" className="inline-flex min-h-11 items-center text-cosmic-blue-light hover:text-cosmic-gold">
          Reza por alguém? Anote uma intenção para oferecer este terço →
        </Link>
      </p>
    )
  }
  return (
    <fieldset className="mb-8 min-w-0 rounded-2xl border border-cosmic-border bg-cosmic-surface p-4 sm:p-5">
      <legend className="px-2 font-serif text-lg text-neutral-100">Oferecer este terço por</legend>
      <div className="max-h-56 overflow-y-auto">
        {lista.map((i) => (
          <label key={i.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-neutral-100 hover:bg-cosmic-surface-2">
            <input
              type="checkbox"
              checked={escolhidas.includes(i.id)}
              onChange={() => alternar(i.id)}
              className="h-5 w-5 shrink-0 accent-cosmic-gold"
            />
            <span className="line-clamp-2 min-w-0 break-words">{i.texto}</span>
          </label>
        ))}
      </div>
      <p className="mt-2 px-2 text-sm text-neutral-400">Opcional. Depois, escolha os mistérios abaixo.</p>
    </fieldset>
  )
}
