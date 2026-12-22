/**
 * Camada "Hoje" — única fonte das regras do dia (celebração, santos, figurinha, oração).
 *
 * SERVER-ONLY: use apenas em getStaticProps. Importa o calendário, os santos, as orações
 * e o catálogo do álbum; nunca importe este módulo em componentes (incharia o bundle).
 * O cliente recebe a janela de dias pronta e escolhe o dia via hooks/useDiaAtual.js.
 *
 * O "hoje" daqui é `dataBrasil()` (data civil de São Paulo) — ver lib/datas.js.
 */
import oracoes from '../data/oracoes.json'
import igrejas from '../data/igrejas.json'
import aparicoes from '../data/aparicoes.json'
import vidaCristo from '../data/vida-cristo.json'
import { getCelebracaoDoDia, getSantosPorSlugs, getProximasCelebracoes, getCorLiturgica, getTransferenciaDoDia } from './calendarUtils'
import { getFigurinhaDoDia, resumoFigurinha } from './albumData'
import { hash32 } from './albumCatalogo'
import { dataBrasil, dataPorExtenso, dateDeIso, diaLocal, somarDias } from './datas'
import { antifonaDoO, diaDoTempo, oracaoDoTempo, ORACAO_DO_TEMPO } from './diaDoTempo'
import { CORES_HEX, tempoLiturgico, textoTransferencia } from './tempoLiturgico'

const TRECHO_MAX = 180

function trecho(texto = '') {
  const limpo = texto.replace(/\s+/g, ' ').trim()
  if (limpo.length <= TRECHO_MAX) return limpo
  return `${limpo.slice(0, TRECHO_MAX).replace(/\s+\S*$/, '')}…`
}

/**
 * Oração do dia:
 * 0. oração que a própria celebração indica (`oracao: slug` no calendário, ex.: Finados);
 * 1. oração de oracoes.json cujo santoRelacionado é um dos santos do dia;
 * 2. senão, a oração do próprio santo do dia (santos.json);
 * 3. senão, a oração tradicional do tempo litúrgico (Angelus, Regina Caeli…);
 * 4. no Tempo Comum, rotação determinística pela data.
 */
export function oracaoDoDia(iso, santos = [], oracaoSlug = null) {
  const deOracoes = (o) => ({
    ref: `oracao:${o.slug}`,
    titulo: o.nome,
    texto: o.texto,
    trecho: trecho(o.texto),
    href: `/oracoes/${o.slug}`,
  })
  const daCelebracao = oracaoSlug && oracoes.find((x) => x.slug === oracaoSlug)
  if (daCelebracao) return deOracoes(daCelebracao)
  for (const santo of santos) {
    const o = oracoes.find((x) => x.santoRelacionado === santo.slug)
    if (o) return deOracoes(o)
  }
  const comOracao = santos.find((s) => s.oracao)
  if (comOracao) {
    return {
      ref: `santo:${comOracao.slug}`,
      titulo: `Oração a ${comOracao.nome}`,
      texto: comOracao.oracao,
      trecho: trecho(comOracao.oracao),
      href: `/santos/${comOracao.slug}#oracao`,
    }
  }
  const doTempo = oracoes.find((x) => x.slug === oracaoDoTempo(iso))
  if (doTempo) return deOracoes(doTempo)
  // As orações próprias de um tempo ficam fora da rotação (nada de Regina Caeli em julho).
  const rotacao = oracoes.filter((x) => !Object.values(ORACAO_DO_TEMPO).includes(x.slug))
  return deOracoes(rotacao[hash32(`oracao-do-dia:${iso}`) % rotacao.length])
}

/** Igrejas citadas por uma celebração (`igrejas: [slug]` no calendário) que existem no site. */
export function igrejasDaCelebracao(cel) {
  return (cel?.igrejas || [])
    .map((slug) => igrejas.find((i) => i.slug === slug))
    .filter(Boolean)
    .map((i) => ({ slug: i.slug, nome: i.nome }))
}

/** Aparições marianas citadas por uma celebração (`aparicoes: [slug]` no calendário) que existem no site. */
export function aparicoesDaCelebracao(cel) {
  return (cel?.aparicoes || [])
    .map((slug) => aparicoes.find((a) => a.slug === slug))
    .filter(Boolean)
    .map((a) => ({ slug: a.slug, nome: a.nome }))
}

/** Eventos da Vida de Cristo citados por uma celebração (`cristo: [slug]` no calendário) que existem no site. */
export function cristoDaCelebracao(cel) {
  return (cel?.cristo || [])
    .map((slug) => vidaCristo.find((v) => v.slug === slug))
    .filter(Boolean)
    .map((v) => ({ slug: v.slug, titulo: v.title }))
}

const JANELA_PROXIMA = 30

/** Próxima celebração depois de `iso` (até 30 dias), para os dias sem celebração. */
export function proximaCelebracaoApos(iso) {
  for (let i = 1; i <= JANELA_PROXIMA; i++) {
    const alvo = somarDias(iso, i)
    const cel = getCelebracaoDoDia(dateDeIso(alvo))
    if (cel) {
      return {
        nome: cel.nome,
        tipo: cel.tipo,
        emDias: i,
        iso: alvo,
        data: dataPorExtenso(alvo),
        santoSlug: cel.santos?.find((slug) => getSantosPorSlugs([slug]).length) || null,
        igrejaSlug: igrejasDaCelebracao(cel)[0]?.slug || null,
        aparicaoSlug: aparicoesDaCelebracao(cel)[0]?.slug || null,
        cristoSlug: cristoDaCelebracao(cel)[0]?.slug || null,
      }
    }
  }
  return null
}

/** Tempo litúrgico do dia, serializável e com o hex da cor (para o selo do bloco Hoje). */
export function resumoTempo(iso) {
  const t = tempoLiturgico(iso)
  if (!t) return null
  return { id: t.id, nome: t.nome, rotulo: t.rotulo, apelido: t.apelido, cor: t.cor, corHex: CORES_HEX[t.cor], descricao: t.descricao, falta: t.falta }
}

/** Tudo o que uma página precisa para exibir o dia `iso` (objeto serializável). */
export function montarDia(iso) {
  const date = dateDeIso(iso)
  const cel = getCelebracaoDoDia(date)
  const santosCompletos = cel ? getSantosPorSlugs(cel.santos) : []
  const fig = getFigurinhaDoDia(date)
  const oracao = oracaoDoDia(iso, santosCompletos, cel?.oracao)

  return {
    data: iso,
    celebracao: cel
      ? {
          nome: cel.nome,
          tipo: cel.tipo,
          descricao: cel.descricao || '',
          cor: cel.cor || null,
          corHex: getCorLiturgica(cel.cor),
          // Celebração fixa que, neste ano, cede lugar a uma móvel (ex.: Cristo Rei sobre Santa Cecília).
          cede: cel.cede ? { nome: cel.cede.nome, tipo: cel.cede.tipo } : null,
          // Celebração vinda de outro dia (ex.: Epifania no domingo, no Brasil).
          transferidaDe: cel.transferidaDe ? textoTransferencia({ de: cel.transferidaDe, motivo: cel.motivoTransferencia }) : null,
        }
      : null,
    // Celebração própria deste dia que, neste ano, é celebrada em outro (com o link para lá).
    transferida: (() => {
      const t = cel?.transferida || getTransferenciaDoDia(date)
      return t ? { nome: t.nome, iso: t.para, texto: textoTransferencia(t) } : null
    })(),
    tempo: resumoTempo(iso),
    diaDoTempo: cel ? null : diaDoTempo(iso),
    antifona: antifonaDoO(iso),
    proxima: cel ? null : proximaCelebracaoApos(iso),
    igrejas: igrejasDaCelebracao(cel),
    aparicoes: aparicoesDaCelebracao(cel),
    cristo: cristoDaCelebracao(cel),
    santos: santosCompletos.map((s) => ({
      slug: s.slug,
      nome: s.nome,
      imagem: s.imagem || null,
      descricao: s.descricao || '',
      periodo: s.periodo || null,
    })),
    // A figurinha do dia só é resgatada depois de rezar a oração do dia (oracaoRef).
    figurinha: fig ? { ...resumoFigurinha(fig.tipo, fig.slug), data: iso, oracaoRef: oracao.ref } : null,
    figurinhaEhSantoDoDia: Boolean(fig && fig.tipo === 'santo' && cel?.santos?.includes(fig.slug)),
    oracao,
  }
}

/**
 * Ontem, hoje e amanhã (base: data civil de São Paulo). A janela cobre usuários em
 * qualquer fuso sem que o cliente precise do calendário.
 */
export function janelaDeDias(now = new Date()) {
  const hojeServidor = dataBrasil(now)
  const dias = {}
  ;[-1, 0, 1].forEach((delta) => {
    const iso = somarDias(hojeServidor, delta)
    dias[iso] = montarDia(iso)
  })
  return { dias, hojeServidor }
}

/** Próximas solenidades/festas a partir de hoje (BR), serializáveis. */
export function proximasCelebracoes(limite = 10, now = new Date()) {
  return getProximasCelebracoes(limite, dateDeIso(dataBrasil(now))).map((c) => ({
    nome: c.nome,
    tipo: c.tipo,
    descricao: c.descricao,
    santos: c.santos || [],
    igrejas: igrejasDaCelebracao(c),
    aparicoes: aparicoesDaCelebracao(c),
    cristo: cristoDaCelebracao(c),
    diaNumero: c.diaNumero,
    mesNome: c.mesNome,
    iso: diaLocal(c.data),
  }))
}

export const REVALIDATE_HOJE = 3600
