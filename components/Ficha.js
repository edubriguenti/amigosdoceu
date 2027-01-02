import { Fragment } from 'react'
import Link from 'next/link'

const FOCO = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold rounded'

/**
 * Ficha de um santo, igreja ou aparição. `linhas` e `temas` vêm prontos de lib/fichaSanto.js
 * ou lib/fichaLugar.js (getStaticProps); `larga` faz a linha ocupar a largura toda.
 */
export default function Ficha({ linhas, temas }) {
  if (!linhas.length && !temas.length) return null
  return (
    <section aria-labelledby="ficha-titulo" className="mt-6 rounded-2xl border border-cosmic-border bg-cosmic-surface/50 p-5">
      <h2 id="ficha-titulo" className="text-xs font-semibold uppercase tracking-widest text-cosmic-gold mb-2">
        Ficha
      </h2>
      <dl className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2">
        {linhas.map(({ rotulo, valores, larga }) => (
          <div key={rotulo} className={larga ? 'col-span-full' : 'min-w-0'}>
            <dt className="text-sm text-neutral-400">{rotulo}</dt>
            <dd className="flex min-h-11 flex-wrap items-center gap-x-4 text-neutral-100">
              {valores.map(({ texto, href }) => (
                <Fragment key={texto}>
                  {href ? (
                    <Link href={href} className={`inline-flex min-h-11 min-w-11 items-center text-cosmic-blue-light hover:underline ${FOCO}`}>
                      {texto}
                    </Link>
                  ) : (
                    <span>{texto}</span>
                  )}
                </Fragment>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      {temas.length > 0 && (
        <ul aria-label="Temas" className="mt-3 flex flex-wrap gap-2">
          {temas.map(({ texto, href }) => (
            <li key={texto}>
              {href ? (
                <Link
                  href={href}
                  className="inline-flex min-h-11 items-center rounded-full border border-cosmic-border bg-cosmic-surface px-4 text-sm text-neutral-100 hover:border-cosmic-gold/50 hover:text-cosmic-gold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold"
                >
                  {texto}
                </Link>
              ) : (
                <span className="inline-flex min-h-11 items-center px-2 text-sm text-neutral-400">{texto}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
