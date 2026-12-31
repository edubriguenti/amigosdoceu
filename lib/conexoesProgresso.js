import { somarDias } from './datas.js'

/**
 * Regras puras do progresso em Conexões da Bíblia (sem React nem localStorage).
 *
 * - Uma conexão conta quando é lida (a tela decide: ver hooks/useLeitura.js), uma vez só.
 * - Uma trilha está concluída quando todas as suas conexões foram lidas; o bônus vem uma vez.
 * - A sequência conta dias civis do usuário (`diaLocal()`), nunca UTC: no Brasil, o dia UTC
 *   vira às 21h.
 *
 * `trilhas` é sempre `[{ id, nome, conexoes: [id] }]` (mapaDeTrilhas em lib/conexoesData.js).
 */

export const XP_CONEXAO = 10
export const XP_DESAFIO = 25
export const XP_TRILHA = 50
export const XP_POR_NIVEL = 200

const TITULOS = [
  { min: 13, nome: 'Guardião das Promessas' },
  { min: 8, nome: 'Discípulo' },
  { min: 4, nome: 'Buscador da Verdade' },
  { min: 1, nome: 'Peregrino' },
]

export const PROGRESSO_VAZIO = Object.freeze({
  xp: 0,
  conexoesDescobertas: [],
  trilhasConcluidas: [],
  desafiosRespondidos: {},
  ultimaAtividade: null,
  streak: 0,
})

const ehObjeto = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v)

/** Garante tipos válidos mesmo com localStorage antigo ou corrompido. */
export function normalizarProgresso(bruto) {
  const e = ehObjeto(bruto) ? bruto : {}
  const num = (v) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : 0)
  const ids = (v) => (Array.isArray(v) ? [...new Set(v.filter((id) => typeof id === 'string'))] : [])
  return {
    xp: num(e.xp),
    conexoesDescobertas: ids(e.conexoesDescobertas),
    trilhasConcluidas: ids(e.trilhasConcluidas),
    desafiosRespondidos: ehObjeto(e.desafiosRespondidos) ? e.desafiosRespondidos : {},
    ultimaAtividade: typeof e.ultimaAtividade === 'string' ? e.ultimaAtividade : null,
    streak: num(e.streak),
  }
}

/**
 * `ultimaAtividade` pode ser "amanhã": até 12/2026 ela era gravada em UTC, então quem usou o
 * site à noite tem a data do dia seguinte. Vale como hoje, sem quebrar a sequência.
 */
const ativoHoje = (ultima, hoje) => ultima === hoje || ultima === somarDias(hoje, 1)

function tocarAtividade(estado, hoje) {
  const { ultimaAtividade: ultima, streak } = estado
  if (ativoHoje(ultima, hoje)) return estado
  return { ...estado, ultimaAtividade: hoje, streak: ultima === somarDias(hoje, -1) ? streak + 1 : 1 }
}

/** Sequência que vale hoje: zera quando se passou um dia inteiro sem atividade. */
export function sequenciaAtual({ ultimaAtividade, streak }, hoje) {
  return ativoHoje(ultimaAtividade, hoje) || ultimaAtividade === somarDias(hoje, -1) ? streak : 0
}

/**
 * Conclui (com o bônus) as trilhas já lidas por inteiro e ainda não registradas. Devolve o
 * mesmo estado se não houver nenhuma. Serve também a quem leu tudo antes de o bônus existir.
 */
export function concluirTrilhas(estado, trilhas) {
  const lidas = new Set(estado.conexoesDescobertas)
  const novas = trilhas.filter(
    (t) => t.conexoes.length > 0 && !estado.trilhasConcluidas.includes(t.id) && t.conexoes.every((id) => lidas.has(id))
  )
  if (novas.length === 0) return { estado, novas }
  return {
    estado: {
      ...estado,
      xp: estado.xp + novas.length * XP_TRILHA,
      trilhasConcluidas: [...estado.trilhasConcluidas, ...novas.map((t) => t.id)],
    },
    novas,
  }
}

/** Registra a leitura de uma conexão: `{ estado, nova, trilha, xpGanho }` (`trilha` = concluída agora). */
export function lerConexao(estado, conexaoId, { hoje, trilhas }) {
  if (estado.conexoesDescobertas.includes(conexaoId)) {
    return { estado: tocarAtividade(estado, hoje), nova: false, trilha: null, xpGanho: 0 }
  }
  const lida = tocarAtividade(
    { ...estado, xp: estado.xp + XP_CONEXAO, conexoesDescobertas: [...estado.conexoesDescobertas, conexaoId] },
    hoje
  )
  const { estado: final, novas } = concluirTrilhas(lida, trilhas)
  return { estado: final, nova: true, trilha: novas[0] || null, xpGanho: final.xp - estado.xp }
}

/** Resposta do desafio `dia` (o do desafio mostrado). A primeira vale; repetir não muda nada. */
export function responderDesafio(estado, { dia, hoje, id, escolha, acertou }) {
  if (estado.desafiosRespondidos[dia]) return estado
  return tocarAtividade(
    {
      ...estado,
      xp: estado.xp + (acertou ? XP_DESAFIO : 0),
      desafiosRespondidos: { ...estado.desafiosRespondidos, [dia]: { id, escolha, acertou } },
    },
    hoje
  )
}

export function nivelDe(xp) {
  const nivel = Math.floor(xp / XP_POR_NIVEL) + 1
  return { nivel, xpAtualNoNivel: xp % XP_POR_NIVEL, titulo: TITULOS.find((t) => nivel >= t.min).nome }
}

/** Primeira conexão da lista ainda não lida; com todas lidas, a primeira. */
export function proximaALer(conexoes, lidas) {
  return conexoes.find((c) => !lidas.includes(c.id)) || conexoes[0] || null
}

export const contarLidas = (trilha, lidas) => trilha.conexoes.filter((id) => lidas.includes(id)).length

/** Trilha para continuar: a mais adiantada entre as começadas e, sem nenhuma, a primeira por ler. */
export function trilhaParaContinuar(trilhas, lidas) {
  return (
    trilhas
      .map((t) => ({ id: t.id, nome: t.nome, total: t.conexoes.length, lidas: contarLidas(t, lidas) }))
      .filter((t) => t.lidas < t.total)
      .sort((a, b) => b.lidas / b.total - a.lidas / a.total)[0] || null
  )
}

/** Desafio do dia, o mesmo para todos naquela data (hash da data inteira). */
export function escolherDesafio(desafios, iso) {
  let h = 0
  for (let i = 0; i < iso.length; i++) h = (h * 31 + iso.charCodeAt(i)) | 0
  return { ...desafios[Math.abs(h) % desafios.length], data: iso }
}
