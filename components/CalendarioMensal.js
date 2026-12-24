import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { hrefDiaCalendario, lerDiaDaQuery, linksDaCelebracao, somarMeses } from '../lib/calendarioLink'
import { getCalendarioMes, getCelebracaoDoDia, getProximaCelebracaoApos, getSantosPorSlugs, getTransferenciaDoDia, mesesNomes } from '../lib/calendarUtils'
import { dateDeIso, diaLocal } from '../lib/datas'
import { tempoLiturgico, textoTransferencia } from '../lib/tempoLiturgico'
import { antifonaDoO, diaDoTempo } from '../lib/diaDoTempo'
import AntifonaDoDia from './AntifonaDoDia'
import SeloTempo from './SeloTempo'

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

// Faixa do tempo litúrgico no pé de cada dia (tons legíveis no fundo escuro).
const FAIXA_TEMPO = { roxo: '#A855F7', rosa: '#F472B6', verde: '#22C55E', vermelho: '#EF4444', branco: '#F5F5F5' }
const LEGENDA_TEMPO = [
  ['roxo', 'Advento e Quaresma'],
  ['branco', 'Natal e Páscoa'],
  ['verde', 'Tempo Comum'],
  ['vermelho', 'Paixão e Pentecostes'],
  ['rosa', 'Gaudete e Laetare'],
]

const ESTILO_TIPO = {
  Solenidade: { fundo: 'bg-[#3d3216]', borda: 'border-cosmic-gold/50', texto: 'text-amber-200' },
  Festa: { fundo: 'bg-[#1b3160]', borda: 'border-cosmic-blue-light/50', texto: 'text-blue-200' },
  Memória: { fundo: 'bg-[#14393a]', borda: 'border-emerald-400/50', texto: 'text-emerald-200' },
  Comemoração: { fundo: 'bg-[#37235f]', borda: 'border-cosmic-purple/60', texto: 'text-purple-200' },
}
const SEM_CELEBRACAO = { fundo: 'bg-cosmic-surface', borda: 'border-cosmic-border', texto: 'text-neutral-300' }
const estiloTipo = (tipo) => ESTILO_TIPO[tipo] || SEM_CELEBRACAO

const FOCO = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold'
const LINK = `inline-flex items-center min-h-11 text-left text-sm font-medium text-cosmic-gold hover:underline rounded ${FOCO}`
const BOTAO_MES = `inline-flex shrink-0 items-center justify-center gap-2 min-h-11 min-w-11 px-3 sm:px-4 rounded-lg bg-cosmic-surface-2 border border-cosmic-border text-neutral-100 hover:border-cosmic-gold/60 transition-colors ${FOCO}`

const PASSO_TECLA = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

const mesDe = (iso) => {
  const [ano, mes] = iso.split('-').map(Number)
  return { ano, mes }
}
const isoDe = (ano, mes, dia) => diaLocal(new Date(ano, mes - 1, dia))
const porExtenso = (iso) => {
  const d = dateDeIso(iso)
  return `${d.getDate()} de ${mesesNomes[d.getMonth()].toLowerCase()}`
}

function LinksCelebracao({ celebracao, nomes, className = '' }) {
  const links = linksDaCelebracao(celebracao, nomes)
  if (links.length === 0) return null
  return (
    <div className={`flex flex-wrap gap-x-5 ${className}`}>
      {links.map((l) => (
        <Link key={l.href} href={l.href} className={LINK}>{l.rotulo} →</Link>
      ))}
    </div>
  )
}

/**
 * Calendário do mês, com o painel do dia. `hojeServidor` (YYYY-MM-DD) é o "hoje" do HTML gerado:
 * a primeira renderização usa só ele, para servidor e navegador produzirem o mesmo HTML; a data
 * do usuário entra depois do mount. `nomes` = `{ 'tipo:slug': nome }` das entidades com página.
 */
export default function CalendarioMensal({ hojeServidor, nomes = {}, albumHrefs = {}, rezarHrefs = {} }) {
  const router = useRouter()
  const [hoje, setHoje] = useState(hojeServidor)
  const [{ ano, mes }, setVista] = useState(() => mesDe(hojeServidor))
  const [selecionado, setSelecionado] = useState(null)
  const painelRef = useRef(null)
  const gradeRef = useRef(null)

  useEffect(() => {
    const local = diaLocal()
    setHoje(local)
    setVista(mesDe(local))
  }, [])

  // Link direto `/calendario?dia=YYYY-MM-DD`: abre o mês e o painel do dia (também de um dia comum).
  // Fica depois do efeito acima, para o dia pedido na URL prevalecer sobre o mês de hoje.
  const diaDaUrl = router.isReady ? lerDiaDaQuery(router.query.dia)?.iso : undefined
  useEffect(() => {
    if (!diaDaUrl) return
    setVista(mesDe(diaDaUrl))
    setSelecionado(diaDaUrl)
  }, [diaDaUrl])

  // O detalhe pode estar fora da tela (abaixo da grade no celular, acima quando se vem da lista).
  const mostrarPainel = () => painelRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  useEffect(() => {
    if (selecionado) mostrarPainel()
  }, [selecionado])

  // Mantém a URL em dia com a seleção, para o painel aberto poder ser compartilhado e sobreviver ao recarregar.
  const selecionarDia = (iso) => {
    if (iso && iso === selecionado) mostrarPainel()
    setSelecionado(iso)
    if (iso) setVista(mesDe(iso))
    if (!iso && !router.query.dia) return
    router.replace(iso ? hrefDiaCalendario(iso) : '/calendario', undefined, { shallow: true, scroll: false })
  }
  const irParaMes = (vista) => {
    selecionarDia(null)
    setVista(vista)
  }

  // Setas do teclado andam pela grade (dentro do mês); Tab continua funcionando dia a dia.
  const aoTeclar = (evento) => {
    const passo = PASSO_TECLA[evento.key]
    const dia = Number(evento.target.closest('[data-dia]')?.dataset.dia)
    if (!passo || !dia) return
    evento.preventDefault()
    gradeRef.current?.querySelector(`[data-dia="${dia + passo}"]`)?.focus()
  }

  const calendario = getCalendarioMes(mes, ano)
  const anterior = somarMeses({ ano, mes }, -1)
  const seguinte = somarMeses({ ano, mes }, 1)
  const nomeDoMes = (v) => `${mesesNomes[v.mes - 1]} de ${v.ano}`

  const celebracaoPorDia = new Map(calendario.celebracoes.map((c) => [c.dia, c]))
  const dias = Array.from({ length: calendario.diasNoMes }, (_, i) => {
    const iso = isoDe(ano, mes, i + 1)
    return { dia: i + 1, iso, celebracao: celebracaoPorDia.get(i + 1) || null, tempo: tempoLiturgico(iso) }
  })
  const vaziosAntes = calendario.diaSemanaInicio
  const vaziosDepois = (7 - ((vaziosAntes + dias.length) % 7)) % 7
  // Tempos litúrgicos que o mês atravessa, na ordem (ex.: "Tempo Comum · Tempo do Advento").
  const temposDoMes = [...new Map(dias.map((d) => [d.tempo.id, d.tempo])).values()]

  const dataSelecionada = selecionado ? dateDeIso(selecionado) : null
  const celebracao = dataSelecionada ? getCelebracaoDoDia(dataSelecionada) : null
  // Dia sem celebração: o painel oferece o caminho para a próxima, em vez de ficar mudo.
  const proxima = dataSelecionada && !celebracao ? getProximaCelebracaoApos(dataSelecionada) : null
  const diaComum = selecionado && !celebracao ? diaDoTempo(selecionado) : null
  // Celebração própria do dia que, neste ano, foi transferida (ex.: Epifania no domingo, no Brasil).
  const transferida = dataSelecionada ? celebracao?.transferida || getTransferenciaDoDia(dataSelecionada) : null
  const estiloPainel = estiloTipo(celebracao?.tipo)

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="flex items-start justify-between gap-2 mb-6">
        <button type="button" onClick={() => irParaMes(anterior)} aria-label={`Mês anterior: ${nomeDoMes(anterior)}`} className={BOTAO_MES}>
          <span aria-hidden="true">←</span>
          <span className="hidden sm:inline">Anterior</span>
        </button>

        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-serif" aria-live="polite">{calendario.mesNome} {ano}</h2>
          <p className="mt-1 flex flex-wrap justify-center gap-x-3 text-sm text-neutral-300">
            {temposDoMes.map((t) => (
              <span key={t.id} className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: FAIXA_TEMPO[t.cor === 'rosa' ? 'roxo' : t.cor] }} aria-hidden="true" />
                {t.nome}
              </span>
            ))}
          </p>
          <button
            type="button"
            onClick={() => irParaMes(mesDe(hoje))}
            className={`inline-flex items-center min-h-11 px-2 text-sm text-neutral-300 hover:text-white rounded ${FOCO}`}
          >
            Voltar para hoje
          </button>
        </div>

        <button type="button" onClick={() => irParaMes(seguinte)} aria-label={`Próximo mês: ${nomeDoMes(seguinte)}`} className={BOTAO_MES}>
          <span className="hidden sm:inline">Próximo</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <div className="rounded-xl border border-cosmic-border overflow-hidden">
        <div className="grid grid-cols-7 bg-cosmic-surface-2" aria-hidden="true">
          {DIAS_SEMANA.map((dia) => (
            <div key={dia} className="py-3 text-center text-sm font-semibold text-neutral-300">{dia}</div>
          ))}
        </div>

        <div ref={gradeRef} onKeyDown={aoTeclar} className="grid grid-cols-7 gap-px bg-[#2a3050]">
          {Array.from({ length: vaziosAntes }, (_, i) => <div key={`antes-${i}`} className="bg-cosmic-bg" />)}
          {dias.map(({ dia, iso, celebracao: c, tempo }) => {
            const ehHoje = iso === hoje
            const aberto = iso === selecionado
            const estilo = estiloTipo(c?.tipo)
            return (
              <button
                key={dia}
                type="button"
                data-dia={dia}
                onClick={() => selecionarDia(aberto ? null : iso)}
                aria-pressed={aberto}
                aria-current={ehHoje ? 'date' : undefined}
                aria-label={`${dia} de ${calendario.mesNome}: ${c ? `${c.nome}, ${c.tipo}` : 'sem celebração'}; ${tempo.rotulo}`}
                className={`relative flex flex-col items-start aspect-square p-1 sm:p-2 overflow-hidden text-left transition hover:brightness-125 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cosmic-gold ${estilo.fundo} ${aberto ? 'ring-2 ring-inset ring-white' : ''}`}
              >
                <span
                  className={`inline-flex shrink-0 items-center justify-center min-w-6 h-6 px-1 rounded-full text-sm font-semibold ${
                    ehHoje ? 'bg-cosmic-gold text-[#1b1406]' : c ? 'text-white' : 'text-neutral-300'
                  }`}
                >
                  {dia}
                </span>
                {c && (
                  <span className="hidden sm:block mt-1 text-xs leading-tight">
                    <span className="block font-medium text-neutral-100">{c.nome}</span>
                    <span className={`block mt-0.5 ${estilo.texto}`}>{c.tipo}</span>
                  </span>
                )}
                <span className="absolute inset-x-0 bottom-0 h-1" style={{ backgroundColor: FAIXA_TEMPO[tempo.cor] }} aria-hidden="true" />
              </button>
            )
          })}
          {Array.from({ length: vaziosDepois }, (_, i) => <div key={`depois-${i}`} className="bg-cosmic-bg" />)}
        </div>
      </div>

      {/* Legenda */}
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-300">
        {Object.entries(ESTILO_TIPO).map(([tipo, estilo]) => (
          <li key={tipo} className="inline-flex items-center gap-2">
            <span className={`w-4 h-4 rounded border ${estilo.fundo} ${estilo.borda}`} aria-hidden="true" />
            {tipo}
          </li>
        ))}
      </ul>
      <ul aria-label="Faixa do tempo litúrgico" className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-300">
        {LEGENDA_TEMPO.map(([cor, texto]) => (
          <li key={cor} className="inline-flex items-center gap-1.5">
            <span className="w-4 h-1 rounded" style={{ backgroundColor: FAIXA_TEMPO[cor] }} aria-hidden="true" />
            {texto}
          </li>
        ))}
      </ul>

      {/* Detalhe do dia selecionado */}
      <div ref={painelRef} aria-live="polite" className="mt-4 scroll-mt-24 scroll-mb-24">
        {selecionado ? (
          <div className={`p-4 sm:p-5 rounded-xl border bg-cosmic-surface ${estiloPainel.borda}`}>
            <p className={`text-sm font-medium ${estiloPainel.texto}`}>
              {porExtenso(selecionado)}{celebracao && ` · ${celebracao.tipo}`}
            </p>
            <h3 className="text-xl font-serif text-white mt-1">{celebracao ? celebracao.nome : diaComum?.titulo}</h3>
            <SeloTempo tempo={tempoLiturgico(selecionado)} className="mt-1" />
            <p className="text-sm text-neutral-300 mt-2">{celebracao ? celebracao.descricao : diaComum?.texto}</p>
            {!celebracao && <AntifonaDoDia antifona={antifonaDoO(selecionado)} className="mt-3" />}
            {celebracao?.transferidaDe && (
              <p className="text-sm text-neutral-300 mt-2">
                {textoTransferencia({ de: celebracao.transferidaDe, motivo: celebracao.motivoTransferencia })}
              </p>
            )}
            {transferida && (
              <p className="text-sm text-neutral-300 mt-2">
                {textoTransferencia(transferida)}{' '}
                <button type="button" onClick={() => selecionarDia(transferida.para)} className={LINK}>Ir para o dia →</button>
              </p>
            )}
            {celebracao?.cede && (
              <div className="text-sm text-neutral-300 mt-2">
                <p>Neste ano, {celebracao.cede.nome} ({celebracao.cede.tipo.toLowerCase()}) cede lugar a esta celebração.</p>
                <LinksCelebracao celebracao={celebracao.cede} nomes={nomes} />
              </div>
            )}
            {getSantosPorSlugs(celebracao?.santos).map(({ slug, nome }) => (
              <div key={slug} className="mt-1 flex flex-wrap items-center gap-x-5">
                <Link href={`/santos/${slug}`} className={LINK}>{nome} →</Link>
                {albumHrefs[slug] && <Link href={albumHrefs[slug]} className={LINK}>Ver no Álbum →</Link>}
                {rezarHrefs[slug]?.oracao && <Link href={rezarHrefs[slug].oracao} className={LINK}>Rezar →</Link>}
                {rezarHrefs[slug]?.novena && <Link href={rezarHrefs[slug].novena} className={LINK}>Novena →</Link>}
              </div>
            ))}
            {celebracao && <LinksCelebracao celebracao={{ ...celebracao, santos: [] }} nomes={nomes} className="mt-1" />}
            {proxima && (
              <button type="button" onClick={() => selecionarDia(diaLocal(proxima.data))} className={`mt-2 ${LINK}`}>
                Próxima: {proxima.nome} ({porExtenso(diaLocal(proxima.data))}) →
              </button>
            )}
          </div>
        ) : (
          <p className="text-sm text-neutral-300">
            Toque em um dia para ver a celebração e o santo do dia. Os dias coloridos têm celebração.
          </p>
        )}
      </div>

      {/* Lista de celebrações do mês */}
      {calendario.celebracoes.length > 0 && (
        <section className="mt-10">
          <h3 className="text-2xl font-serif mb-4">Celebrações de {calendario.mesNome.toLowerCase()}</h3>
          <ul className="grid gap-3 md:grid-cols-2">
            {calendario.celebracoes.map((c) => {
              const iso = isoDe(ano, mes, c.dia)
              const estilo = estiloTipo(c.tipo)
              return (
                <li key={iso} className={`p-4 rounded-xl border bg-cosmic-surface ${estilo.borda}`}>
                  <p className={`text-xs font-medium ${estilo.texto}`}>{porExtenso(iso)} · {c.tipo}</p>
                  <h4 className="mt-1 font-semibold text-white">{c.nome}</h4>
                  <p className="text-sm text-neutral-300 mt-1">{c.descricao}</p>
                  <div className="mt-1 flex flex-wrap gap-x-5">
                    <LinksCelebracao celebracao={c} nomes={nomes} />
                    <button
                      type="button"
                      onClick={() => selecionarDia(iso)}
                      aria-label={`Ver o dia ${porExtenso(iso)} no calendário`}
                      className={`inline-flex items-center min-h-11 text-sm text-neutral-300 hover:text-white hover:underline rounded ${FOCO}`}
                    >
                      Ver o dia
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
