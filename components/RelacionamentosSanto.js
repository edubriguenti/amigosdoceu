import Link from 'next/link'
import ImagemSagrada from './ImagemSagrada'
import { miniaturaWikimedia } from './album/Figurinha'

function CartaoSanto({ santo, acima, children }) {
  return (
    <li className="min-w-0">
      <Link
        href={`/santos/${santo.slug}`}
        className="group flex h-full items-start gap-4 rounded-xl border border-cosmic-border bg-cosmic-surface/60 p-3 hover:border-cosmic-gold/50 hover:bg-cosmic-surface transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold"
      >
        <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-cosmic-surface-2">
          <ImagemSagrada src={miniaturaWikimedia(santo.imagem)} icone="✨" compacto alt="" sizes="64px" className="object-cover object-top" />
        </span>
        <span className="min-w-0">
          {acima && <span className="block text-sm text-cosmic-gold">{acima}</span>}
          <span className="block font-serif text-lg leading-snug text-neutral-100 group-hover:text-cosmic-gold transition-colors">
            {santo.nome}
          </span>
          {children && <span className="mt-1 block text-sm text-neutral-300">{children}</span>}
        </span>
      </Link>
    </li>
  )
}

/**
 * Santos ligados a este: relações cadastradas (`relacoes`) e sugestões por características
 * em comum (`parecidos`). Os dois vêm prontos de lib/fichaSanto.js (getStaticProps).
 */
export default function RelacionamentosSanto({ relacoes, parecidos }) {
  return (
    <>
      {relacoes.length > 0 && (
        <section aria-labelledby="santos-relacionados" className="max-w-4xl mx-auto px-4 mt-12">
          <h2 id="santos-relacionados" className="text-2xl font-serif mb-5">Santos relacionados</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {relacoes.map((r) => (
              <CartaoSanto
                key={`${r.slug}-${r.rotulo}`}
                santo={r}
                acima={<><span aria-hidden="true">{r.icone}</span> {r.rotulo}</>}
              >
                {r.descricao}
              </CartaoSanto>
            ))}
          </ul>
        </section>
      )}
      {parecidos.length > 0 && (
        <section aria-labelledby="santos-parecidos" className="max-w-4xl mx-auto px-4 mt-12">
          <h2 id="santos-parecidos" className="text-2xl font-serif mb-5">Conheça também</h2>
          <ul className="grid gap-3 md:grid-cols-3">
            {parecidos.map((s) => (
              <CartaoSanto key={s.slug} santo={s}>Em comum: {s.motivos.join(', ')}</CartaoSanto>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
