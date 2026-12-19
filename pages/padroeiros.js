import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Layout from '../components/Layout'
import SEO from '../components/SEO'
import SearchBar from '../components/SearchBar'
import santos from '../data/santos.json'
import {
  montarPadroados,
  filtrarPadroados,
  lerConsultaDaQuery,
  hrefPadroeiros
} from '../lib/padroeiros'

const PADROADOS = montarPadroados(santos)

export default function Padroeiros() {
  const router = useRouter()
  const [consulta, setConsulta] = useState('')
  const [pronto, setPronto] = useState(false)

  // Lê ?q= uma vez e depois mantém a URL em sincronia (link compartilhável).
  useEffect(() => {
    if (!router.isReady || pronto) return
    setConsulta(lerConsultaDaQuery(router.query.q))
    setPronto(true)
  }, [router.isReady, router.query, pronto])

  useEffect(() => {
    if (!pronto) return
    router.replace(hrefPadroeiros(consulta), undefined, { shallow: true, scroll: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consulta, pronto])

  const lista = useMemo(() => filtrarPadroados(PADROADOS, consulta), [consulta])

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Padroados dos santos católicos',
    numberOfItems: PADROADOS.length,
    itemListElement: PADROADOS.slice(0, 50).map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: `Padroeiro de ${t.rotulo}: ${t.santos.map(s => s.nome).join(', ')}`
    }))
  }

  return (
    <Layout>
      <SEO
        title="Padroeiros: qual santo protege quem?"
        description="Encontre o santo padroeiro de cada causa, profissão, lugar ou situação: estudantes, músicos, causas impossíveis, famílias, doentes e muito mais."
        url="https://amigosdoceu.vercel.app/padroeiros"
        keywords="padroeiros, santo padroeiro, padroeiro dos estudantes, padroeiro das causas impossíveis, padroeiro dos músicos, padroado dos santos"
        structuredData={structuredData}
      />
      <section className="py-12">
        <div className="max-w-3xl mb-6">
          <h1 className="text-4xl font-serif mb-3">Padroeiros</h1>
          <p className="text-lg text-neutral-300">
            A quem pedir ajuda? {PADROADOS.length} causas, profissões e lugares, cada um com os santos
            que a Igreja lhes deu como protetores. Busque pelo assunto ou pelo nome do santo.
          </p>
        </div>

        <div className="mb-3 max-w-2xl">
          <SearchBar
            query={consulta}
            onQueryChange={setConsulta}
            placeholder="Ex.: estudantes, músicos, causas impossíveis..."
          />
        </div>
        <p className="mb-8 text-sm text-neutral-400" role="status" aria-live="polite">
          {lista.length === PADROADOS.length
            ? `${PADROADOS.length} padroados`
            : `${lista.length} de ${PADROADOS.length} padroados`}
        </p>

        {lista.length === 0 ? (
          <div className="rounded-xl border border-cosmic-border bg-cosmic-surface p-8 text-center">
            <p className="text-neutral-200 mb-2">Nenhum padroado encontrado para “{consulta}”.</p>
            <p className="text-sm text-neutral-400 mb-4">
              Tente outra palavra ou veja todos os santos.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setConsulta('')}
                className="inline-flex min-h-[44px] items-center rounded-full border border-cosmic-gold/60 px-5 text-sm text-cosmic-gold hover:bg-cosmic-gold/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold"
              >
                Limpar busca
              </button>
              <Link
                href="/santos"
                className="inline-flex min-h-[44px] items-center rounded-full border border-cosmic-border px-5 text-sm text-neutral-200 hover:bg-cosmic-surface-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold"
              >
                Ver todos os santos
              </Link>
            </div>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {lista.map(t => (
              <li
                key={t.id}
                className="rounded-xl border border-cosmic-border bg-cosmic-surface p-5"
              >
                <h2 className="mb-3 font-serif text-xl text-cosmic-gold">{t.rotulo}</h2>
                <ul className="space-y-1">
                  {t.santos.map(s => (
                    <li key={s.slug}>
                      <Link
                        href={`/santos/${s.slug}`}
                        className="flex min-h-[44px] items-center rounded-lg px-2 text-neutral-100 hover:bg-cosmic-surface-2 hover:text-cosmic-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold"
                      >
                        {s.nome}
                        <span aria-hidden="true" className="ml-auto text-neutral-500">→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Layout>
  )
}
