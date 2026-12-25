import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { AnimatePresence } from 'framer-motion'
import Layout from '../components/Layout'
import SEO from '../components/SEO'
import EventoCard from '../components/vida-cristo/EventoCard'
import EventoModal from '../components/vida-cristo/EventoModal'
import { coletar, useAlbum } from '../hooks/useAlbum'
import { getProgressoCristo } from '../lib/jornada'
import { BASE_VIDA_CRISTO, agruparPorFase, hrefEvento, lerEventoDaQuery, lerEventoDoHash, vizinhos } from '../lib/vidaCristo'
import eventos from '../data/vida-cristo.json'

const SEGUNDOS_POR_EVENTO = 8
const URL_PAGINA = 'https://amigosdoceu.vercel.app/vida-de-cristo'
const DESCRICAO = 'A vida de Jesus em 38 cenas, da Anunciação a Pentecostes: obras da arte sacra, a passagem bíblica de cada uma e modo apresentação.'

export async function getStaticProps() {
  const [{ resumoFigurinha }, { getRelacionadas }, { default: album }] = await Promise.all([
    import('../lib/albumData'),
    import('../lib/relacoes'),
    import('../data/album/album.json'),
  ])
  // Resumo das figurinhas dos eventos, para colar no álbum sem carregar o catálogo inteiro.
  const figurinhas = {}
  // Santos, igrejas etc. ligados a cada evento (lib/relacoes.js), só os eventos que têm conexões.
  const conexoes = {}
  eventos.forEach((e) => {
    const f = resumoFigurinha('cristo', e.slug)
    if (f) figurinhas[e.slug] = f
    const itens = getRelacionadas('cristo', e.slug).flatMap((g) => g.itens)
    if (itens.length) conexoes[e.slug] = itens.map(({ nome, href, rotulo }) => ({ nome, href, rotulo }))
  })
  return { props: { figurinhas, conexoes, fases: agruparPorFase(eventos, album.paginas) } }
}

const FOCO = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold'
const PRIMARIO = `inline-flex items-center justify-center min-h-12 rounded-full bg-cosmic-gold px-6 font-medium text-[#1b1406] transition-colors hover:bg-secondary-400 focus-visible:ring-offset-2 focus-visible:ring-offset-cosmic-bg ${FOCO}`
const SECUNDARIO = `inline-flex items-center justify-center min-h-12 rounded-full border border-cosmic-border bg-cosmic-surface-2 px-6 font-medium text-neutral-100 transition-colors hover:border-cosmic-gold/60 ${FOCO}`

export default function VidaDeCristo({ figurinhas = {}, conexoes = {}, fases = [] }) {
  const router = useRouter()
  const { loaded, estado } = useAlbum()
  // Slug do evento cuja figurinha acabou de ser colada. O aviso sai dentro do evento aberto:
  // flutuando, cobriria o "Próximo" a cada cena.
  const [recemColada, setRecemColada] = useState(null)

  // A URL é a fonte da verdade: `?evento=` abre o evento e `&apresentacao=1` liga a apresentação.
  const slug = router.isReady ? lerEventoDaQuery(eventos, router.query.evento) : null
  const evento = slug ? eventos.find((e) => e.slug === slug) : null
  const apresentando = Boolean(slug) && router.query.apresentacao === '1'
  const { indice, anterior, proximo } = vizinhos(eventos, slug)

  // Aberto por um clique nesta página: fechar volta no histórico em vez de empilhar entradas.
  const abertoAqui = useRef(false)
  useEffect(() => {
    if (!slug) abertoAqui.current = false
  }, [slug])

  const trocar = useCallback(
    (href) => router.replace(href, undefined, { shallow: true, scroll: false }),
    [router]
  )
  const fechar = useCallback(() => {
    if (abertoAqui.current) router.back()
    else trocar(BASE_VIDA_CRISTO)
  }, [router, trocar])
  const marcarAbertoAqui = () => { abertoAqui.current = true }

  // Links antigos compartilhados como /vida-de-cristo#<slug>.
  useEffect(() => {
    if (!router.isReady) return
    const antigo = lerEventoDoHash(eventos, window.location.hash)
    if (antigo) trocar(hrefEvento(antigo))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady])

  // Abrir um evento cola a figurinha dele (o modo apresentação não cola).
  useEffect(() => {
    const figurinha = slug && !apresentando ? figurinhas[slug] : null
    if (figurinha && coletar(figurinha.id, 'visita').nova) setRecemColada(slug)
  }, [slug, apresentando, figurinhas])

  // Apresentação: avança sozinha e para no último evento.
  useEffect(() => {
    if (!apresentando) return
    const t = setTimeout(
      () => trocar(hrefEvento(proximo ?? slug, { apresentacao: Boolean(proximo) })),
      SEGUNDOS_POR_EVENTO * 1000
    )
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apresentando, slug])

  const irPara = (destino) => destino && (() => trocar(hrefEvento(destino, { apresentacao: apresentando })))

  // Progresso real: eventos contemplados, os mesmos da Minha Jornada. Antes de carregar, zero (igual ao HTML).
  const coletadas = loaded ? estado.coletadas : {}
  const progresso = getProgressoCristo(coletadas, eventos)
  const porFase = useMemo(
    () => fases.map((f) => ({ ...f, eventos: f.slugs.map((s) => eventos.find((e) => e.slug === s)) })),
    [fases]
  )
  const seguinte = progresso.proximo

  return (
    <Layout>
      <SEO
        title="Vida de Cristo em Imagens"
        description={DESCRICAO}
        url={URL_PAGINA}
        keywords="vida de Jesus, vida de Cristo, Natal, Paixão, Ressurreição, arte sacra, evangelho"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Vida de Cristo em Imagens',
          description: DESCRICAO,
          numberOfItems: eventos.length,
          itemListElement: eventos.map((e, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: e.title,
            url: `https://amigosdoceu.vercel.app${hrefEvento(e.slug)}`,
          })),
        }}
      />

      <section className="mx-auto max-w-3xl py-10 text-center md:py-14">
        <h1 className="font-serif text-4xl text-neutral-100 md:text-5xl">Vida de Cristo em Imagens</h1>
        <p className="mt-4 text-lg leading-relaxed text-neutral-300">
          Da Anunciação a Pentecostes, {eventos.length} cenas para contemplar, cada uma com uma obra
          da arte sacra e a passagem bíblica.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={hrefEvento((seguinte ?? eventos[0]).slug)}
            shallow
            scroll={false}
            onClick={marcarAbertoAqui}
            className={PRIMARIO}
          >
            {progresso.vistos === 0 && 'Começar a jornada'}
            {progresso.vistos > 0 && (seguinte ? `Continuar: ${seguinte.title}` : 'Rever do início')}
          </Link>
          <Link
            href={hrefEvento(eventos[0].slug, { apresentacao: true })}
            shallow
            scroll={false}
            onClick={marcarAbertoAqui}
            className={SECUNDARIO}
          >
            ▶ Modo apresentação
          </Link>
        </div>
      </section>

      <nav
        aria-label="Fases da vida de Cristo"
        className="sticky top-14 z-30 -mx-4 border-b border-cosmic-border bg-cosmic-bg/95 px-4 py-2 backdrop-blur-sm md:top-16 md:-mx-6 md:px-6"
      >
        <div className="flex items-center gap-3">
          <div
            role="progressbar"
            aria-label="Eventos contemplados"
            aria-valuemin={0}
            aria-valuemax={progresso.total}
            aria-valuenow={progresso.vistos}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-cosmic-surface-2"
          >
            <div className="h-full rounded-full bg-cosmic-gold" style={{ width: `${(progresso.vistos / progresso.total) * 100}%` }} />
          </div>
          <span className="whitespace-nowrap text-xs text-neutral-300">
            {progresso.vistos} de {progresso.total} contemplados
          </span>
        </div>
        <ul className="relative mt-2 flex gap-2 overflow-x-auto">
          {porFase.map((f) => (
            <li key={f.id} className="shrink-0">
              <a href={`#fase-${f.id}`} className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 text-sm font-medium text-neutral-100 hover:bg-white/10 focus-visible:ring-inset ${FOCO}`}>
                <span aria-hidden="true">{f.icone}</span>
                {f.titulo}
                <span className="text-neutral-400 tabular-nums">
                  {getProgressoCristo(coletadas, f.eventos).vistos}/{f.eventos.length}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Um só listener: os cartões são links, e basta saber que o evento foi aberto daqui. */}
      <div onClick={(e) => { if (e.target.closest('a[href*="evento="]') && !e.metaKey && !e.ctrlKey && !e.shiftKey) marcarAbertoAqui() }}>
        {porFase.map((f) => (
          <section key={f.id} id={`fase-${f.id}`} aria-labelledby={`titulo-${f.id}`} className="scroll-mt-44 pt-10 md:pt-14">
            <h2 id={`titulo-${f.id}`} className="font-serif text-2xl text-neutral-100 md:text-3xl">
              <span aria-hidden="true">{f.icone}</span> {f.titulo}
            </h2>
            <p className="mt-1 text-neutral-300">{f.descricao}</p>
            <ol className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {f.eventos.map((e) => (
                <li key={e.slug}>
                  <EventoCard evento={e} visto={Boolean(figurinhas[e.slug] && coletadas[figurinhas[e.slug].id])} />
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <blockquote className="mx-auto max-w-2xl py-14 text-center font-serif text-lg italic leading-relaxed text-neutral-300">
        &ldquo;Eu sou o caminho, a verdade e a vida. Ninguém vem ao Pai senão por mim.&rdquo;
        <footer className="mt-2 font-sans text-sm font-semibold not-italic text-cosmic-gold">João 14,6</footer>
      </blockquote>

      <AnimatePresence>
        {evento && (
          <EventoModal
            key="evento"
            evento={evento}
            indice={indice}
            total={eventos.length}
            fase={fases.find((f) => f.slugs.includes(slug))?.titulo}
            conexoes={conexoes[slug]}
            figurinha={figurinhas[slug]}
            figurinhaNova={recemColada === slug}
            apresentando={apresentando}
            onFechar={fechar}
            onAnterior={irPara(anterior)}
            onProximo={irPara(proximo)}
            onPararApresentacao={() => trocar(hrefEvento(slug))}
          />
        )}
      </AnimatePresence>
    </Layout>
  )
}
