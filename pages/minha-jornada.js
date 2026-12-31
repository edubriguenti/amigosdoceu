import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Layout from '../components/Layout'
import SEO from '../components/SEO'
import { useAlbum } from '../hooks/useAlbum'
import { diaLocal } from '../lib/datas'
import useNovena from '../hooks/useNovena'
import { emAndamento, hrefNovena } from '../lib/novenasRegras'
import { useProgresso } from '../hooks/useProgresso'
import { useFavoritos } from '../hooks/useFavoritos'
import { useOracoes } from '../hooks/useOracoes'
import { usePeregrinacoes } from '../hooks/usePeregrinacoes'
import useDiaAtual from '../hooks/useDiaAtual'
import { getPaginas } from '../lib/albumData'
import { mapaDeTrilhas } from '../lib/conexoesData'
import { trilhaParaContinuar } from '../lib/conexoesProgresso'
import { getRotas } from '../lib/peregrinacoesData'
import { janelaDeDias, REVALIDATE_HOJE } from '../lib/hoje'
import { getIntencoesResumo, getPeregrinacoesResumo, getProgressoCristo, getRosarioStats, INTENCOES_PADRAO, ROSARIO_PADRAO } from '../lib/jornada'
import vidaCristo from '../data/vida-cristo.json'

// Totais estáticos + o dia (ISR, para saber a oração de hoje); o progresso é lido do navegador após o mount.
export async function getStaticProps() {
  return {
    revalidate: REVALIDATE_HOJE,
    props: {
      ...janelaDeDias(),
      paginas: getPaginas().map((p) => ({ slug: p.slug, titulo: p.titulo, icone: p.icone || null, ids: [...p.figurinhaIds] })),
      eventos: vidaCristo.map((e) => ({ slug: e.slug, titulo: e.title })),
      trilhas: mapaDeTrilhas(),
      rotas: getRotas().map((r) => ({ slug: r.slug, nome: r.nome, etapas: r.etapas.map((e) => ({ numero: e.numero, origem: e.origem, destino: e.destino })) })),
    },
  }
}

const MISTERIOS = { gozosos: 'Gozosos', dolorosos: 'Dolorosos', gloriosos: 'Gloriosos', luminosos: 'Luminosos' }
// Domingo → sábado
const MISTERIO_DO_DIA = ['gloriosos', 'gozosos', 'dolorosos', 'gloriosos', 'luminosos', 'dolorosos', 'gozosos']

const botao =
  'inline-flex min-h-[44px] items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold'
const botaoPrimario = `${botao} bg-cosmic-gold text-[#1b1406] hover:bg-amber-300`
const botaoSecundario = `${botao} border border-cosmic-border bg-cosmic-surface-2 text-neutral-100 hover:border-cosmic-gold/60`

function Barra({ valor, total, rotulo }) {
  const pct = total ? Math.round((valor / total) * 100) : 0
  return (
    <div
      className="h-2 rounded-full bg-cosmic-surface-2 overflow-hidden"
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={rotulo}
    >
      <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-cosmic-gold transition-[width] duration-700" style={{ width: `${pct}%` }} />
    </div>
  )
}

function Esqueleto({ className = '' }) {
  return <div className={`rounded-2xl border border-cosmic-border bg-cosmic-surface/50 animate-pulse ${className}`} aria-hidden="true" />
}

function Cartao({ icone, titulo, numero, contexto, children, acao }) {
  return (
    <section className="rounded-2xl border border-cosmic-border bg-cosmic-surface/60 p-5 flex flex-col min-h-[12rem]">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
        <span aria-hidden="true">{icone}</span> {titulo}
      </h2>
      <p className="mt-3 font-serif text-3xl text-neutral-100">{numero}</p>
      {contexto && <p className="mt-1 text-sm text-neutral-400">{contexto}</p>}
      {children}
      <div className="mt-auto pt-4">{acao}</div>
    </section>
  )
}

function CartaoAlbum({ paginas, coletadas }) {
  const porPagina = paginas.map((p) => ({ ...p, n: p.ids.filter((id) => coletadas[id]).length, total: p.ids.length }))
  const total = porPagina.reduce((s, p) => s + p.total, 0)
  const tenho = porPagina.reduce((s, p) => s + p.n, 0)
  const completo = total > 0 && tenho === total
  const incompletas = porPagina.filter((p) => p.n < p.total)
  // Continuar pela página menos completa (proporcionalmente); destacar as mais perto do fim.
  const continuar = [...incompletas].sort((a, b) => a.n / a.total - b.n / b.total)[0]
  const quase = [...incompletas].filter((p) => p.n > 0).sort((a, b) => (a.total - a.n) - (b.total - b.n)).slice(0, 3)

  return (
    <section className="rounded-3xl border border-cosmic-gold/30 bg-gradient-to-br from-cosmic-surface via-cosmic-surface/80 to-cosmic-bg p-6 md:p-8 shadow-[0_30px_60px_-30px_rgba(0,0,0,.8)]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-cosmic-gold">📖 Álbum Sagrado</h2>
          <p className="mt-3 font-serif text-4xl md:text-5xl text-neutral-100">
            {tenho} <span className="text-neutral-500 text-2xl md:text-3xl">/ {total}</span>
          </p>
          <p className="mt-1 text-neutral-300">
            {completo ? '🎉 Álbum completo!' : tenho === 0 ? 'Seu álbum ainda está em branco.' : 'Continue colecionando.'}
          </p>
        </div>
        <Link href={continuar ? `/album-sagrado/${continuar.slug}` : '/album-sagrado'} className={botaoPrimario}>
          {completo ? 'Ver álbum' : tenho === 0 ? 'Abrir o álbum' : 'Continuar'} →
        </Link>
      </div>
      <div className="mt-5">
        <Barra valor={tenho} total={total} rotulo="Progresso do álbum" />
      </div>
      {quase.length > 0 && (
        <ul className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {quase.map((p) => (
            <li key={p.slug}>
              <Link href={`/album-sagrado/${p.slug}`} className="block rounded-xl border border-cosmic-border bg-cosmic-bg/40 p-3 hover:border-cosmic-gold/50 transition-colors">
                <span className="block text-sm text-neutral-100 truncate">
                  {p.icone && <span aria-hidden="true">{p.icone} </span>}
                  {p.titulo}
                </span>
                <span className="block text-xs text-neutral-400 mb-2">
                  Faltam {p.total - p.n} de {p.total}
                </span>
                <Barra valor={p.n} total={p.total} rotulo={`Progresso em ${p.titulo}`} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function CartaoOracoes({ resumo, oracaoDeHoje, rezouAOracaoDeHoje }) {
  const { diasRezados, sequencia } = resumo
  return (
    <section className="rounded-2xl border border-cosmic-border bg-cosmic-surface/60 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="flex-1 min-w-0">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
          <span aria-hidden="true">🙏</span> Orações
        </h2>
        <p className="mt-3 font-serif text-3xl text-neutral-100">
          {diasRezados === 0 ? 'Nenhum dia ainda' : diasRezados === 1 ? '1 dia de oração' : `${diasRezados} dias de oração`}
        </p>
        <p className="mt-1 text-sm text-neutral-400">
          {sequencia > 1 ? `🔥 ${sequencia} dias seguidos` : sequencia === 1 ? 'Sequência começou' : 'Comece sua sequência hoje'}
          {oracaoDeHoje && (rezouAOracaoDeHoje ? ' · ✓ Oração de hoje rezada' : ` · Hoje: ${oracaoDeHoje.titulo}`)}
        </p>
      </div>
      <Link href={rezouAOracaoDeHoje ? '/oracoes' : '/#hoje'} className={rezouAOracaoDeHoje ? botaoSecundario : botaoPrimario}>
        {rezouAOracaoDeHoje ? 'Ver orações' : 'Rezar a oração de hoje'} →
      </Link>
    </section>
  )
}

function CartaoCristo({ progresso }) {
  const { vistos, total, proximo } = progresso
  return (
    <Cartao
      icone="✝️"
      titulo="Vida de Cristo"
      numero={`${vistos} / ${total}`}
      contexto={proximo ? `Próximo: ${proximo.titulo}` : 'Você contemplou todos os eventos.'}
      acao={
        <Link href={proximo ? `/vida-de-cristo?evento=${encodeURIComponent(proximo.slug)}` : '/vida-de-cristo'} className={vistos ? botaoPrimario : botaoSecundario}>
          {proximo ? (vistos ? 'Continuar' : 'Começar') : 'Rever'} →
        </Link>
      }
    >
      <div className="mt-3">
        <Barra valor={vistos} total={total} rotulo="Progresso na Vida de Cristo" />
      </div>
    </Cartao>
  )
}

function CartaoRosario({ stats, misterioDeHoje }) {
  const minutos = Math.round(stats.tempoTotal / 60)
  const contexto = stats.emProgresso
    ? `Terço em andamento${stats.misterioAtual && MISTERIOS[stats.misterioAtual] ? ` · Mistérios ${MISTERIOS[stats.misterioAtual]}` : ''}`
    : stats.completos
      ? `${minutos} min em oração`
      : `Hoje: Mistérios ${MISTERIOS[misterioDeHoje]}`
  return (
    <Cartao
      icone="📿"
      titulo="Rosário"
      numero={stats.completos === 1 ? '1 completo' : `${stats.completos} completos`}
      contexto={contexto}
      acao={
        <Link href="/rosario" className={stats.emProgresso ? botaoPrimario : botaoSecundario}>
          {stats.emProgresso ? 'Retomar' : 'Rezar o terço de hoje'} →
        </Link>
      }
    />
  )
}

function CartaoNovenas({ novenas }) {
  const andamento = emAndamento(novenas, diaLocal())
  const ativa = andamento[0]
  const concluidas = novenas.completadas.length
  return (
    <Cartao
      icone="🕯️"
      titulo="Novenas"
      numero={ativa ? `${ativa.marcados} / ${ativa.duracao} dias` : concluidas ? `${concluidas} concluída${concluidas > 1 ? 's' : ''}` : 'Nenhuma ainda'}
      contexto={
        ativa
          ? `${ativa.nome}${ativa.rezouHoje ? ' · ✓ rezada hoje' : ''}${andamento.length > 1 ? ` · +${andamento.length - 1} em andamento` : ''}`
          : 'Nove dias de oração por uma intenção.'
      }
      acao={
        <Link
          href={ativa ? hrefNovena(ativa.slug, { rezar: !ativa.pronta && !ativa.rezouHoje }) : '/novenas'}
          className={ativa && !(ativa.rezouHoje && !ativa.pronta) ? botaoPrimario : botaoSecundario}
        >
          {!ativa ? 'Começar uma novena' : ativa.pronta ? 'Concluir' : ativa.rezouHoje ? 'Ver novena' : `Rezar o dia ${ativa.proximoDia}`} →
        </Link>
      }
    >
      {ativa && (
        <div className="mt-3">
          <Barra valor={ativa.marcados} total={ativa.duracao} rotulo={`Progresso na ${ativa.nome}`} />
        </div>
      )}
    </Cartao>
  )
}

function CartaoConexoes({ progresso, trilhas }) {
  const comecou = progresso.xp > 0
  const trilha = comecou ? trilhaParaContinuar(trilhas, progresso.conexoesDescobertas) : null
  return (
    <Cartao
      icone="🧭"
      titulo="Conexões da Bíblia"
      numero={`Nível ${progresso.nivel}`}
      contexto={`${progresso.titulo} · ${progresso.xp} XP${progresso.streak ? ` · 🔥 ${progresso.streak} dia${progresso.streak > 1 ? 's' : ''}` : ''}`}
      acao={
        <Link href={trilha ? `/conexoes/trilhas/${trilha.id}` : '/conexoes'} className={trilha ? botaoPrimario : botaoSecundario}>
          {trilha ? (trilha.lidas > 0 ? 'Continuar trilha' : 'Começar outra trilha') : comecou ? 'Rever as conexões' : 'Começar a explorar'} →
        </Link>
      }
    >
      <p className="mt-2 text-xs text-neutral-400">
        {progresso.trilhasConcluidas.length} de {trilhas.length} trilhas concluídas
        {trilha && ` · ${trilha.nome}: ${trilha.lidas} de ${trilha.total} lidas`}
      </p>
    </Cartao>
  )
}

function CartaoPeregrinacoes({ resumos }) {
  // Mostra a rota em andamento com mais etapas feitas; sem nenhuma, convida a começar.
  const emAndamento = resumos.filter((r) => r.feitas > 0 && r.proxima).sort((a, b) => b.feitas - a.feitas)[0]
  const concluidas = resumos.filter((r) => r.total > 0 && !r.proxima)
  const r = emAndamento || concluidas[0] || null
  if (!r) {
    return (
      <Cartao
        icone="🥾"
        titulo="Peregrinações"
        numero={`${resumos.length} rotas`}
        contexto="Roteiros etapa por etapa para caminhar de verdade."
        acao={
          <Link href="/peregrinacoes" className={botaoSecundario}>
            Escolher um caminho →
          </Link>
        }
      />
    )
  }
  return (
    <Cartao
      icone="🥾"
      titulo="Peregrinações"
      numero={`${r.feitas} / ${r.total}`}
      contexto={r.proxima ? `${r.nome} · próxima: ${r.proxima.origem} → ${r.proxima.destino}` : `${r.nome} · caminho concluído`}
      acao={
        <Link href={r.proxima ? `/peregrinacoes/${r.slug}?etapa=${r.proxima.numero}` : `/peregrinacoes/${r.slug}`} className={r.proxima ? botaoPrimario : botaoSecundario}>
          {r.proxima ? `Continuar na etapa ${r.proxima.numero}` : 'Rever o caminho'} →
        </Link>
      }
    >
      <div className="mt-3">
        <Barra valor={r.feitas} total={r.total} rotulo={`Etapas feitas no ${r.nome}`} />
      </div>
    </Cartao>
  )
}

export default function MinhaJornada({ paginas, eventos, trilhas, rotas, dias, hojeServidor }) {
  const album = useAlbum()
  const oracoes = useOracoes()
  const dia = useDiaAtual(dias, hojeServidor)
  const { novenas, isLoaded: novenasLoaded } = useNovena()
  const progresso = useProgresso(trilhas)
  const { getTotalCount, loaded: favoritosLoaded } = useFavoritos()
  const peregrinacoes = usePeregrinacoes()

  const [rosario, setRosario] = useState(ROSARIO_PADRAO)
  const [intencoes, setIntencoes] = useState(INTENCOES_PADRAO)
  const [misterioDeHoje, setMisterioDeHoje] = useState('gozosos')
  const [lido, setLido] = useState(false)

  useEffect(() => {
    setRosario(getRosarioStats())
    setIntencoes(getIntencoesResumo())
    setMisterioDeHoje(MISTERIO_DO_DIA[new Date().getDay()])
    setLido(true)
  }, [])

  const cristo = useMemo(() => getProgressoCristo(album.estado.coletadas, eventos), [album.estado.coletadas, eventos])
  const resumosPeregrinacoes = useMemo(() => getPeregrinacoesResumo(rotas, peregrinacoes.estado), [rotas, peregrinacoes.estado])
  const totalFavoritos = getTotalCount()
  const pronto = lido && album.loaded && oracoes.loaded && novenasLoaded && progresso.loaded && favoritosLoaded && peregrinacoes.loaded

  return (
    <Layout>
      <SEO
        title="Minha Jornada"
        description="Seu caminho pelo Amigos do Céu: álbum, Vida de Cristo, rosário, novenas, conexões bíblicas e peregrinações em um só lugar."
        url="https://amigosdoceu.vercel.app/minha-jornada"
        noindex
      />
      <div className="py-10 max-w-5xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-serif mb-3">✨ Minha Jornada</h1>
          <p className="text-lg text-neutral-300">Seu caminho pelo Amigos do Céu. Continue de onde parou.</p>
          <p className="mt-2 text-xs text-neutral-400">🔒 Tudo aqui fica salvo só neste navegador.</p>
        </header>

        {pronto ? (
          <div className="space-y-6">
            <CartaoAlbum paginas={paginas} coletadas={album.estado.coletadas} />

            <CartaoOracoes
              resumo={oracoes.resumo}
              oracaoDeHoje={dia?.oracao}
              rezouAOracaoDeHoje={Boolean(dia?.oracao && oracoes.rezouHoje(dia.oracao.ref))}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CartaoCristo progresso={cristo} />
              <CartaoRosario stats={rosario} misterioDeHoje={misterioDeHoje} />
              <CartaoNovenas novenas={novenas} />
              <CartaoConexoes progresso={progresso} trilhas={trilhas} />
              <div className="sm:col-span-2">
                <CartaoPeregrinacoes resumos={resumosPeregrinacoes} />
              </div>
            </div>

            <nav aria-label="Atalhos pessoais" className="flex flex-col sm:flex-row gap-3">
              <Link href="/favoritos" className="flex-1 flex items-center justify-between rounded-2xl border border-cosmic-border bg-cosmic-surface/40 px-5 py-4 hover:border-cosmic-gold/50 transition-colors">
                <span>❤️ Favoritos</span>
                <span className="text-neutral-400 text-sm">{totalFavoritos} →</span>
              </Link>
              <Link href="/intencoes" className="flex-1 flex items-center justify-between rounded-2xl border border-cosmic-border bg-cosmic-surface/40 px-5 py-4 hover:border-cosmic-gold/50 transition-colors">
                <span>🙏 Minhas intenções</span>
                <span className="text-neutral-400 text-sm">
                  {intencoes.total}
                  {intencoes.rezadasNaSemana > 0 && ` · ${intencoes.rezadasNaSemana} rezada${intencoes.rezadasNaSemana > 1 ? 's' : ''} nesta semana`} →
                </span>
              </Link>
            </nav>
          </div>
        ) : (
          <div className="space-y-6">
            <Esqueleto className="h-56" />
            <Esqueleto className="h-28" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <Esqueleto key={i} className="h-48" />
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
