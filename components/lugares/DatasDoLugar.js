import { useEffect, useState } from 'react'
import Link from 'next/link'
import { hrefDiaCalendario } from '../../lib/calendarioLink'
import { diaLocal } from '../../lib/datas'
import { proximaCelebrada } from '../../lib/tempoLiturgico'

/** Celebrações ligadas ao lugar, com link para a próxima vez em que são celebradas. */
export default function DatasDoLugar({ celebracoes }) {
  // A data de hoje só é lida depois do mount: a página é estática.
  const [hoje, setHoje] = useState(null)
  useEffect(() => setHoje(diaLocal()), [])

  if (!celebracoes.length) return null
  return (
    <ul aria-label="No calendário litúrgico" className="mb-4 flex flex-wrap gap-2">
      {celebracoes.map((c) => (
        <li key={`${c.mes}-${c.dia}`}>
          <Link
            href={hoje ? hrefDiaCalendario(proximaCelebrada(c.mes, c.dia, hoje)) : '/calendario'}
            className="inline-flex min-h-11 items-center rounded-2xl border border-cosmic-gold/40 bg-cosmic-gold/10 px-4 py-1.5 text-sm text-cosmic-gold hover:bg-cosmic-gold/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold"
          >
            <span><span aria-hidden="true">📅 </span>{c.data}: {c.nome}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
