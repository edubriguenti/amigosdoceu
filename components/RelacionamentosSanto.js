import CartaoEntidade from './CartaoEntidade'

const doSanto = (s) => ({ href: `/santos/${s.slug}`, nome: s.nome, imagem: s.imagem, icone: '✨' })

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
              <CartaoEntidade
                key={`${r.slug}-${r.rotulo}`}
                {...doSanto(r)}
                acima={<><span aria-hidden="true">{r.icone}</span> {r.rotulo}</>}
              >
                {r.descricao}
              </CartaoEntidade>
            ))}
          </ul>
        </section>
      )}
      {parecidos.length > 0 && (
        <section aria-labelledby="santos-parecidos" className="max-w-4xl mx-auto px-4 mt-12">
          <h2 id="santos-parecidos" className="text-2xl font-serif mb-5">Conheça também</h2>
          <ul className="grid gap-3 md:grid-cols-3">
            {parecidos.map((s) => (
              <CartaoEntidade key={s.slug} {...doSanto(s)}>Em comum: {s.motivos.join(', ')}</CartaoEntidade>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
