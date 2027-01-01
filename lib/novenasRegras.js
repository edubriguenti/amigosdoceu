/**
 * Regras das novenas do usuário: lógica pura (sem React, sem localStorage), usada por
 * hooks/useNovena.js, lib/jornada.js e pelas telas.
 *
 * Estado: { emProgresso: [novena], completadas: [novena] }, com
 * novena = { slug, nome, duracao, dataInicio, diasCompletados: [n], datas: { [n]: 'YYYY-MM-DD' }, intencao, … }.
 * `intencaoId` liga a uma intenção do caderno (lib/intencoesRegras.js), ou null.
 * `datas` guarda em que dia civil cada dia da novena foi rezado. Novenas começadas antes de
 * esse campo existir não o têm: nelas vale a data da última alteração (`ultimaAtualizacao`).
 */
import { dateDeIso, diaLocal } from './datas.js'

export const NOVENAS_VAZIO = Object.freeze({ emProgresso: Object.freeze([]), completadas: Object.freeze([]) })

const DIA_ISO = /^\d{4}-\d{2}-\d{2}$/

/** Ref da novena na lista de orações rezadas (lib/oracoesRezadas.js). */
export const refOracaoNovena = (slug) => `novena:${slug}`

function normalizarNovena(n) {
  if (!n || typeof n !== 'object' || typeof n.slug !== 'string' || typeof n.nome !== 'string') return null
  const duracao = Number.isInteger(Number(n.duracao)) && Number(n.duracao) > 0 ? Number(n.duracao) : 9
  const dias = (Array.isArray(n.diasCompletados) ? n.diasCompletados : [])
    .filter((d) => Number.isInteger(d) && d >= 1 && d <= duracao)
  const diasCompletados = [...new Set(dias)].sort((a, b) => a - b)
  const datas = {}
  diasCompletados.forEach((d) => {
    const iso = n.datas?.[d]
    if (typeof iso === 'string' && DIA_ISO.test(iso)) datas[d] = iso
  })
  return { ...n, duracao, diasCompletados, datas, intencao: typeof n.intencao === 'string' ? n.intencao : '', intencaoId: typeof n.intencaoId === 'string' ? n.intencaoId : null }
}

/** Garante o formato; o que estiver corrompido é descartado. */
export function normalizarNovenas(bruto) {
  const lista = (v) => (Array.isArray(v) ? v.map(normalizarNovena).filter(Boolean) : [])
  return { emProgresso: lista(bruto?.emProgresso), completadas: lista(bruto?.completadas) }
}

export const novenaEmProgresso = (estado, slug) => estado.emProgresso.find((n) => n.slug === slug) || null

const alterar = (estado, slug, fn) => ({
  ...estado,
  emProgresso: estado.emProgresso.map((n) => (n.slug === slug ? fn(n) : n)),
})

/** Começa a novena. Se ela já está em andamento, não muda nada (o progresso não se perde). */
export function iniciar(estado, novena, { agora, intencao = '', intencaoId = null }) {
  if (novenaEmProgresso(estado, novena.slug)) return estado
  const nova = {
    id: novena.id,
    slug: novena.slug,
    nome: novena.nome,
    imagem: novena.imagem,
    duracao: novena.duracao,
    dataInicio: agora,
    diasCompletados: [],
    datas: {},
    intencao: intencao.trim(),
    intencaoId,
  }
  return { ...estado, emProgresso: [...estado.emProgresso, nova] }
}

/** Marca `dia` como rezado em `hoje` (ISO). Marcar de novo mantém a data original. */
export function marcarDia(estado, slug, dia, { hoje, agora }) {
  return alterar(estado, slug, (n) => {
    if (n.diasCompletados.includes(dia) || dia < 1 || dia > n.duracao) return n
    return {
      ...n,
      diasCompletados: [...n.diasCompletados, dia].sort((a, b) => a - b),
      datas: { ...n.datas, [dia]: hoje },
      ultimaAtualizacao: agora,
    }
  })
}

/** Desfaz a marcação. Não mexe em `ultimaAtualizacao`: desmarcar não é rezar. */
export function desmarcarDia(estado, slug, dia) {
  return alterar(estado, slug, (n) => {
    const { [dia]: _, ...datas } = n.datas
    return { ...n, diasCompletados: n.diasCompletados.filter((d) => d !== dia), datas }
  })
}

export function definirIntencao(estado, slug, intencao, intencaoId = null) {
  return alterar(estado, slug, (n) => ({ ...n, intencao: intencao.trim(), intencaoId }))
}

/** Leva a novena para o histórico; só se todos os dias foram rezados. */
export function concluir(estado, slug, { agora }) {
  const n = novenaEmProgresso(estado, slug)
  if (!n || n.diasCompletados.length < n.duracao) return estado
  return {
    emProgresso: estado.emProgresso.filter((x) => x.slug !== slug),
    completadas: [{ ...n, dataCompletada: agora }, ...estado.completadas],
  }
}

export function cancelar(estado, slug) {
  return { ...estado, emProgresso: estado.emProgresso.filter((n) => n.slug !== slug) }
}

/**
 * Situação de uma novena em andamento no dia `hoje` (ISO):
 * { marcados, percentual, proximoDia (null se pronta), pronta, rezouHoje, ultimoRezado, diasParada }.
 * `proximoDia` é o primeiro ainda não rezado; `ultimoRezado`, o dia da novena rezado por último;
 * `diasParada`, há quantos dias foi essa oração (null se nada foi rezado).
 */
export function situacao(novena, hoje) {
  const { duracao, diasCompletados, datas } = novena
  const marcados = diasCompletados.length
  let proximoDia = null
  for (let d = 1; d <= duracao && !proximoDia; d++) if (!diasCompletados.includes(d)) proximoDia = d

  let ultimaData = null
  let ultimoRezado = marcados ? diasCompletados[marcados - 1] : null
  diasCompletados.forEach((d) => {
    if (datas[d] && (!ultimaData || datas[d] >= ultimaData)) {
      ultimaData = datas[d]
      ultimoRezado = d
    }
  })
  if (!ultimaData && marcados) {
    const toque = new Date(novena.ultimaAtualizacao || novena.dataInicio || NaN)
    if (!Number.isNaN(toque.getTime())) ultimaData = diaLocal(toque)
  }

  return {
    marcados,
    percentual: Math.round((marcados / duracao) * 100),
    proximoDia,
    pronta: marcados >= duracao,
    rezouHoje: ultimaData === hoje,
    ultimoRezado,
    diasParada: ultimaData ? Math.max(0, Math.round((dateDeIso(hoje) - dateDeIso(ultimaData)) / 86400000)) : null,
  }
}

/** Novenas em andamento com a situação de cada uma, a tocada mais recentemente primeiro. */
export function emAndamento(estado, hoje) {
  const toque = (n) => new Date(n.ultimaAtualizacao || n.dataInicio || 0).getTime() || 0
  return [...estado.emProgresso]
    .sort((a, b) => toque(b) - toque(a))
    .map((n) => ({ slug: n.slug, nome: n.nome, duracao: n.duracao, ...situacao(n, hoje) }))
}

/** Endereço da novena; com `rezar`, a página já abre a oração do próximo dia. */
export const hrefNovena = (slug, { rezar = false } = {}) => `/novenas/${slug}${rezar ? '?rezar=1' : ''}`
