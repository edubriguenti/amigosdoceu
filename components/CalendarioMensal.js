import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { hrefDiaCalendario, lerDiaDaQuery } from '../lib/calendarioLink'
import { getCalendarioMes, getCelebracaoDoDia, getProximaCelebracaoApos, getSantosPorSlugs, getTransferenciaDoDia } from '../lib/calendarUtils'
import { diaLocal } from '../lib/datas'
import { tempoLiturgico, textoTransferencia } from '../lib/tempoLiturgico'
import { antifonaDoO, diaDoTempo } from '../lib/diaDoTempo'
import AntifonaDoDia from './AntifonaDoDia'
import SeloTempo from './SeloTempo'

const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

// Faixa do tempo litúrgico no pé de cada dia. O branco (Natal, Páscoa) vira dourado para aparecer no fundo claro.
const FAIXA_TEMPO = { roxo: '#9333EA', rosa: '#EC4899', verde: '#16A34A', vermelho: '#DC2626', branco: '#D4A017' }

export default function CalendarioMensal({ mesInicial, anoInicial, albumHrefs = {}, rezarHrefs = {} }) {
  const hoje = new Date()
  const [mes, setMes] = useState(mesInicial || hoje.getMonth() + 1)
  const [ano, setAno] = useState(anoInicial || hoje.getFullYear())

  const [diaSelecionado, setDiaSelecionado] = useState(null)
  const painelRef = useRef(null)

  // No celular o detalhe fica abaixo da grade, fora da tela: traz para a vista ao selecionar.
  useEffect(() => {
    if (diaSelecionado) painelRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [diaSelecionado])

  // Link direto `/calendario?dia=YYYY-MM-DD`: abre o mês e o painel do dia (também de um dia comum).
  const router = useRouter()
  const diaDaUrl = router.isReady ? lerDiaDaQuery(router.query.dia)?.iso : undefined
  useEffect(() => {
    const alvo = lerDiaDaQuery(diaDaUrl)
    if (!alvo) return
    setMes(alvo.mes)
    setAno(alvo.ano)
    setDiaSelecionado(alvo.dia)
  }, [diaDaUrl])

  // Mantém a URL em dia com a seleção, para o painel aberto poder ser compartilhado e sobreviver ao recarregar.
  const selecionarDia = (dia) => {
    setDiaSelecionado(dia)
    const iso = dia ? `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}` : null
    if (!iso && !router.query.dia) return
    router.replace(iso ? hrefDiaCalendario(iso) : '/calendario', undefined, { shallow: true, scroll: false })
  }

  const calendario = getCalendarioMes(mes, ano)

  const mesAnterior = () => {
    selecionarDia(null)
    if (mes === 1) {
      setMes(12)
      setAno(ano - 1)
    } else {
      setMes(mes - 1)
    }
  }

  const mesSeguinte = () => {
    selecionarDia(null)
    if (mes === 12) {
      setMes(1)
      setAno(ano + 1)
    } else {
      setMes(mes + 1)
    }
  }

  const mesAtual = () => {
    selecionarDia(null)
    setMes(hoje.getMonth() + 1)
    setAno(hoje.getFullYear())
  }

  const celebracaoSelecionada = diaSelecionado
    ? getCelebracaoDoDia(new Date(ano, mes - 1, diaSelecionado))
    : null
  // Dia sem celebração: o painel oferece o caminho para a próxima, em vez de ficar mudo.
  const proximaCelebracao =
    diaSelecionado && !celebracaoSelecionada
      ? getProximaCelebracaoApos(new Date(ano, mes - 1, diaSelecionado))
      : null
  const irParaDia = (iso) => {
    const [a, m, d] = iso.split('-').map(Number)
    router.replace(hrefDiaCalendario(iso), undefined, { shallow: true, scroll: false })
    setMes(m)
    setAno(a)
    setDiaSelecionado(d)
  }
  const irParaCelebracao = (celebracao) => irParaDia(diaLocal(celebracao.data))
  // Celebração própria do dia que, neste ano, foi transferida (ex.: Epifania no domingo, no Brasil).
  const transferidaSelecionada = diaSelecionado
    ? celebracaoSelecionada?.transferida || getTransferenciaDoDia(new Date(ano, mes - 1, diaSelecionado))
    : null
  const avisoTransferida = transferidaSelecionada && (
    <p className="text-sm text-gray-700 mt-2">
      {textoTransferencia(transferidaSelecionada)}{' '}
      <button
        type="button"
        onClick={() => irParaDia(transferidaSelecionada.para)}
        className="inline-flex items-center min-h-11 text-left text-blue-800 font-medium hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700"
      >
        Ir para o dia →
      </button>
    </p>
  )
  const santosSelecionados = getSantosPorSlugs(celebracaoSelecionada?.santos)
  const tempoSelecionado = diaSelecionado ? tempoLiturgico(diaLocal(new Date(ano, mes - 1, diaSelecionado))) : null

  const isoSelecionado = diaSelecionado ? diaLocal(new Date(ano, mes - 1, diaSelecionado)) : null

  // Criar array de dias do calendário
  const dias = []

  // Adicionar espaços vazios antes do primeiro dia
  for (let i = 0; i < calendario.diaSemanaInicio; i++) {
    dias.push(null)
  }

  // Adicionar os dias do mês
  for (let dia = 1; dia <= calendario.diasNoMes; dia++) {
    const data = new Date(ano, mes - 1, dia)
    const celebracao = getCelebracaoDoDia(data)
    const tempo = tempoLiturgico(diaLocal(data))
    const ehHoje =
      dia === hoje.getDate() &&
      mes === hoje.getMonth() + 1 &&
      ano === hoje.getFullYear()

    dias.push({
      dia,
      data,
      celebracao,
      tempo,
      ehHoje
    })
  }

  // Tempos litúrgicos que o mês atravessa, na ordem (ex.: "Tempo Comum · Tempo do Advento").
  const temposDoMes = [...new Map(dias.filter(Boolean).map((d) => [d.tempo.id, d.tempo])).values()]

  // Função para determinar a cor de fundo baseada no tipo de celebração
  const getCorCelebracao = (tipo) => {
    switch (tipo) {
      case 'Solenidade':
        return 'bg-amber-100 border-amber-400'
      case 'Festa':
        return 'bg-blue-100 border-blue-400'
      case 'Memória':
        return 'bg-green-100 border-green-400'
      case 'Comemoração':
        return 'bg-purple-100 border-purple-400'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Cabeçalho de navegação */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={mesAnterior}
          className="px-4 py-2 bg-cosmic-surface-2 border border-cosmic-border text-neutral-100 hover:border-cosmic-gold/60 rounded transition"
        >
          ← Anterior
        </button>

        <div className="text-center">
          <h2 className="text-3xl font-serif">{calendario.mesNome} {ano}</h2>
          <p className="mt-1 flex flex-wrap justify-center gap-x-3 text-sm text-neutral-300">
            {temposDoMes.map((t) => (
              <span key={t.id} className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: FAIXA_TEMPO[t.cor === 'rosa' ? 'roxo' : t.cor] }} aria-hidden="true" />
                {t.nome}
              </span>
            ))}
          </p>
          <button
            onClick={mesAtual}
            className="inline-flex items-center min-h-11 text-sm text-neutral-300 hover:text-white"
          >
            Voltar para hoje
          </button>
        </div>

        <button
          onClick={mesSeguinte}
          className="px-4 py-2 bg-cosmic-surface-2 border border-cosmic-border text-neutral-100 hover:border-cosmic-gold/60 rounded transition"
        >
          Próximo →
        </button>
      </div>

      {/* Grid do calendário */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Cabeçalho dos dias da semana */}
        <div className="grid grid-cols-7 bg-gray-100 border-b">
          {diasSemana.map(dia => (
            <div
              key={dia}
              className="p-3 text-center font-semibold text-gray-700 border-r last:border-r-0"
            >
              {dia}
            </div>
          ))}
        </div>

        {/* Dias do mês */}
        <div className="grid grid-cols-7">
          {dias.map((item, index) => {
            if (!item) {
              return (
                <div
                  key={`empty-${index}`}
                  className="aspect-square border-r border-b last:border-r-0 bg-gray-50"
                />
              )
            }

            const { dia, celebracao, tempo, ehHoje } = item

            const selecionado = diaSelecionado === dia
            const classes = `aspect-square border-r border-b last:border-r-0 p-1 sm:p-2 relative overflow-hidden text-left ${
              celebracao ? getCorCelebracao(celebracao.tipo) : 'bg-white border-gray-200'
            } ${ehHoje ? 'ring-2 ring-amber-500' : ''} ${selecionado ? 'ring-2 ring-inset ring-blue-700' : ''}`
            const conteudo = (
              <div className="flex flex-col h-full">
                <div className={`text-sm font-semibold sm:mb-1 ${ehHoje ? 'text-amber-700' : 'text-gray-700'}`}>
                  {dia}
                </div>

                {celebracao && (
                  <div className="hidden sm:block flex-1 overflow-hidden">
                    <div className="text-xs font-medium text-gray-900 leading-tight mb-1">
                      {celebracao.nome}
                    </div>
                    <div className="text-xs text-gray-600">{celebracao.tipo}</div>
                  </div>
                )}

                {ehHoje && (
                  <div className="absolute top-1 right-1 w-2 h-2 bg-amber-500 rounded-full" />
                )}
                <div
                  className="absolute inset-x-0 bottom-0 h-1"
                  style={{ backgroundColor: FAIXA_TEMPO[tempo.cor] }}
                  aria-hidden="true"
                />
              </div>
            )

            return (
              <button
                key={dia}
                type="button"
                onClick={() => selecionarDia(selecionado ? null : dia)}
                aria-pressed={selecionado}
                aria-label={`${dia} de ${calendario.mesNome}: ${celebracao ? `${celebracao.nome}, ${celebracao.tipo}` : 'sem celebração'}; ${tempo.rotulo}`}
                className={`${classes} hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700`}
              >
                {conteudo}
              </button>
            )
          })}
        </div>
      </div>

      {/* Legenda */}
      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-amber-100 border border-amber-400 rounded" />
          <span>Solenidade</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-100 border border-blue-400 rounded" />
          <span>Festa</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-100 border border-green-400 rounded" />
          <span>Memória</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-purple-100 border border-purple-400 rounded" />
          <span>Comemoração</span>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral-300">
        <span>Faixa do tempo:</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-4 h-1 rounded" style={{ backgroundColor: FAIXA_TEMPO.roxo }} aria-hidden="true" />Advento e Quaresma</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-4 h-1 rounded" style={{ backgroundColor: FAIXA_TEMPO.branco }} aria-hidden="true" />Natal e Páscoa</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-4 h-1 rounded" style={{ backgroundColor: FAIXA_TEMPO.verde }} aria-hidden="true" />Tempo Comum</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-4 h-1 rounded" style={{ backgroundColor: FAIXA_TEMPO.vermelho }} aria-hidden="true" />Paixão e Pentecostes</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-4 h-1 rounded" style={{ backgroundColor: FAIXA_TEMPO.rosa }} aria-hidden="true" />Gaudete e Laetare</span>
      </div>


      {/* Detalhe do dia selecionado */}
      <div ref={painelRef} aria-live="polite" className="mt-4 scroll-mb-24">
        {celebracaoSelecionada ? (
          <div className={`p-4 rounded-lg border ${getCorCelebracao(celebracaoSelecionada.tipo)}`}>
            <div className="text-sm font-medium text-gray-700">
              {diaSelecionado} de {calendario.mesNome} · {celebracaoSelecionada.tipo}
            </div>
            <div className="text-lg font-semibold text-gray-900 mt-1">{celebracaoSelecionada.nome}</div>
            <SeloTempo tempo={tempoSelecionado} claro className="mt-1" />
            <p className="text-sm text-gray-700 mt-1">{celebracaoSelecionada.descricao}</p>
            {celebracaoSelecionada.transferidaDe && (
              <p className="text-sm text-gray-700 mt-2">
                {textoTransferencia({ de: celebracaoSelecionada.transferidaDe, motivo: celebracaoSelecionada.motivoTransferencia })}
              </p>
            )}
            {avisoTransferida}
            {celebracaoSelecionada.cede && (
              <p className="text-sm text-gray-700 mt-2">
                Neste ano, {celebracaoSelecionada.cede.nome} ({celebracaoSelecionada.cede.tipo.toLowerCase()}) cede lugar a esta celebração.
                {getSantosPorSlugs(celebracaoSelecionada.cede.santos).map((santo) => (
                  <Link key={santo.slug} href={`/santos/${santo.slug}`} className="ml-2 inline-flex items-center min-h-11 text-blue-800 font-medium hover:underline">
                    {santo.nome} →
                  </Link>
                ))}
              </p>
            )}
            {santosSelecionados.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                {santosSelecionados.map(santo => (
                  <div key={santo.slug} className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <Link
                      href={`/santos/${santo.slug}`}
                      className="inline-flex items-center min-h-11 text-sm text-blue-800 font-medium hover:underline"
                    >
                      {santo.nome} →
                    </Link>
                    {albumHrefs[santo.slug] && (
                      <Link
                        href={albumHrefs[santo.slug]}
                        className="inline-flex items-center min-h-11 text-sm text-blue-800 font-medium hover:underline"
                      >
                        Ver no Álbum →
                      </Link>
                    )}
                    {rezarHrefs[santo.slug]?.oracao && (
                      <Link
                        href={rezarHrefs[santo.slug].oracao}
                        className="inline-flex items-center min-h-11 text-sm text-blue-800 font-medium hover:underline"
                      >
                        Rezar →
                      </Link>
                    )}
                    {rezarHrefs[santo.slug]?.novena && (
                      <Link
                        href={rezarHrefs[santo.slug].novena}
                        className="inline-flex items-center min-h-11 text-sm text-blue-800 font-medium hover:underline"
                      >
                        Novena →
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
            {celebracaoSelecionada.aparicoes?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                {celebracaoSelecionada.aparicoes.map(slug => (
                  <Link
                    key={slug}
                    href={`/aparicoes/${slug}`}
                    className="inline-flex items-center min-h-11 text-sm text-blue-800 font-medium hover:underline"
                  >
                    Conhecer a aparição →
                  </Link>
                ))}
              </div>
            )}
            {celebracaoSelecionada.cristo?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                {celebracaoSelecionada.cristo.map(slug => (
                  <Link
                    key={slug}
                    href={`/vida-de-cristo?evento=${slug}`}
                    className="inline-flex items-center min-h-11 text-sm text-blue-800 font-medium hover:underline"
                  >
                    Ver na Vida de Cristo →
                  </Link>
                ))}
              </div>
            )}
            {celebracaoSelecionada.igrejas?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                {celebracaoSelecionada.igrejas.map(slug => (
                  <Link
                    key={slug}
                    href={`/igrejas/${slug}`}
                    className="inline-flex items-center min-h-11 text-sm text-blue-800 font-medium hover:underline"
                  >
                    Conhecer a igreja →
                  </Link>
                ))}
              </div>
            )}
          </div>
        ) : diaSelecionado ? (
          <div className="p-4 rounded-lg border bg-white border-gray-200">
            <div className="text-sm font-medium text-gray-700">{diaSelecionado} de {calendario.mesNome}</div>
            <SeloTempo tempo={tempoSelecionado} claro className="mt-1" />
            <div className="text-lg font-semibold text-gray-900 mt-1">{diaDoTempo(isoSelecionado)?.titulo}</div>
            <p className="text-sm text-gray-700 mt-1">{diaDoTempo(isoSelecionado)?.texto}</p>
            <AntifonaDoDia antifona={antifonaDoO(isoSelecionado)} claro className="mt-3" />
            {avisoTransferida}
            {proximaCelebracao && (
              <button
                type="button"
                onClick={() => irParaCelebracao(proximaCelebracao)}
                className="mt-2 inline-flex items-center min-h-11 text-left text-sm text-blue-800 font-medium hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700"
              >
                Próxima: {proximaCelebracao.nome} ({proximaCelebracao.diaNumero} de {proximaCelebracao.mesNome}) →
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
        <div className="mt-8">
          <h3 className="text-2xl font-serif mb-4">Celebrações de {calendario.mesNome}</h3>
          <div className="space-y-3">
            {calendario.celebracoes.map((celebracao, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`p-4 rounded-lg border ${getCorCelebracao(celebracao.tipo)}`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold text-gray-900">{celebracao.nome}</div>
                    <div className="text-sm text-gray-600 mt-1">{celebracao.descricao}</div>
                  </div>
                  <div className="text-sm font-medium text-gray-700 whitespace-nowrap ml-4">
                    {celebracao.dia} de {celebracao.mesNome}
                  </div>
                </div>
                {celebracao.santos && celebracao.santos.length > 0 && (
                  <div className="mt-2">
                    <Link
                      href={`/santos/${celebracao.santos[0]}`}
                      className="inline-flex items-center min-h-11 text-sm text-blue-800 hover:underline"
                    >
                      Ver biografia do santo →
                    </Link>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
