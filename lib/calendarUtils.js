import calendarioData from '../data/calendario-liturgico.json'
import santosData from '../data/santos.json'
import { celebracaoMovel, grauDoTipo, prevalece, transferenciaNoDia } from './tempoLiturgico'
import { diaLocal } from './datas'

// Mapeamento de meses em português
const mesesPt = {
  1: 'janeiro',
  2: 'fevereiro',
  3: 'marco',
  4: 'abril',
  5: 'maio',
  6: 'junho',
  7: 'julho',
  8: 'agosto',
  9: 'setembro',
  10: 'outubro',
  11: 'novembro',
  12: 'dezembro'
}

const mesesNomes = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

// Cores litúrgicas
const coresLiturgicas = {
  branco: '#FFFFFF',
  vermelho: '#DC2626',
  verde: '#16A34A',
  roxo: '#9333EA',
  rosa: '#EC4899'
}

/**
 * Obtém a celebração litúrgica para uma data específica
 * @param {Date} date - Data a ser consultada
 * @returns {Object|null} - Objeto com informações da celebração ou null
 */
export function getCelebracaoDoDia(date) {
  const mes = mesesPt[date.getMonth() + 1]
  const dia = date.getDate().toString()
  const iso = diaLocal(date)
  // Transferências do ano (lib/tempoLiturgico.js → transferenciasFixas): a celebração fixa deste dia
  // pode ter ido para outro (`sai`) e a de outro dia pode ter vindo para este (`chega`).
  const { sai, chega } = transferenciaNoDia(iso)
  const doDia = calendarioData[mes]?.[dia] || null
  const daqui = sai ? null : doDia
  let fixa = daqui
  let deslocada = null
  if (chega) {
    const [m, d] = chega.mmdd.split('-').map(Number)
    const vinda = calendarioData[mesesPt[m]]?.[String(d)]
    if (vinda) {
      const transferida = { ...vinda, transferidaDe: chega.de, motivoTransferencia: chega.motivo }
      // A transferida (sempre uma solenidade) prevalece sobre a memória ou festa própria do dia.
      if (daqui && grauDoTipo(daqui.tipo) < grauDoTipo(vinda.tipo)) {
        deslocada = transferida
      } else {
        deslocada = daqui
        fixa = transferida
      }
    }
  }
  // Celebrações móveis (Cinzas, Páscoa, Pentecostes…) vêm de lib/tempoLiturgico.js; a de grau
  // maior prevalece. Quando a móvel vence, a fixa fica registrada em `cede` (para o aviso na UI).
  const movel = celebracaoMovel(iso)
  const escolhida = prevalece(fixa, movel ? { ...movel, movel: true } : null)
  const perdedora = escolhida !== fixa && fixa ? fixa : deslocada
  // A fixa deste dia que foi celebrar em outro dia (ex.: Epifania no domingo), para o aviso na UI.
  const transferida = sai && doDia ? { nome: doDia.nome, tipo: doDia.tipo, para: sai.para, motivo: sai.motivo } : null
  if (!escolhida) return null
  const cede = perdedora
    ? { nome: perdedora.nome, tipo: perdedora.tipo, santos: perdedora.santos || [] }
    : null

  return {
    ...escolhida,
    ...(cede ? { cede } : {}),
    ...(transferida ? { transferida } : {}),
    data: date,
    diaNumero: dia,
    mesNome: mesesNomes[date.getMonth()]
  }
}

/**
 * Celebração fixa deste dia que, neste ano, é celebrada em outro (`{ nome, tipo, para, motivo }`),
 * ou `null`. Serve aos dias que ficaram sem celebração por causa da transferência.
 * @param {Date} date
 */
export function getTransferenciaDoDia(date) {
  const { sai } = transferenciaNoDia(diaLocal(date))
  const doDia = sai ? calendarioData[mesesPt[date.getMonth() + 1]]?.[date.getDate().toString()] : null
  return doDia ? { nome: doDia.nome, tipo: doDia.tipo, para: sai.para, motivo: sai.motivo } : null
}

/**
 * Primeira celebração depois de `date` (exclusive), até 366 dias à frente; `null` se não houver.
 * @param {Date} date
 */
export function getProximaCelebracaoApos(date) {
  for (let i = 1; i <= 366; i++) {
    const celebracao = getCelebracaoDoDia(new Date(date.getFullYear(), date.getMonth(), date.getDate() + i))
    if (celebracao) return celebracao
  }
  return null
}

/**
 * Obtém santos do dia com base nos slugs
 * @param {string[]} slugs - Array de slugs dos santos
 * @returns {Array} - Array de objetos de santos
 */
export function getSantosPorSlugs(slugs) {
  if (!slugs || slugs.length === 0) return []

  return slugs
    .map(slug => santosData.find(santo => santo.slug === slug))
    .filter(Boolean)
}

/**
 * Obtém todas as celebrações de um mês
 * @param {number} mes - Número do mês (1-12)
 * @param {number} ano - Ano
 * @returns {Array} - Array de celebrações do mês
 */
export function getCelebracoesMes(mes, ano) {
  const celebracoes = []
  const diasNoMes = new Date(ano, mes, 0).getDate()

  // Dia a dia (e não pelas chaves do JSON) para incluir as celebrações móveis do ano.
  for (let dia = 1; dia <= diasNoMes; dia++) {
    const celebracao = getCelebracaoDoDia(new Date(ano, mes - 1, dia))
    if (celebracao) celebracoes.push({ ...celebracao, dia })
  }

  return celebracoes
}

/**
 * Obtém informações do calendário para um mês completo
 * @param {number} mes - Número do mês (1-12)
 * @param {number} ano - Ano
 * @returns {Object} - Objeto com informações do calendário
 */
export function getCalendarioMes(mes, ano) {
  const primeiroDia = new Date(ano, mes - 1, 1)
  const ultimoDia = new Date(ano, mes, 0)
  const diasNoMes = ultimoDia.getDate()
  const diaSemanaInicio = primeiroDia.getDay() // 0 = Domingo

  const celebracoes = getCelebracoesMes(mes, ano)

  return {
    mes,
    ano,
    mesNome: mesesNomes[mes - 1],
    diasNoMes,
    diaSemanaInicio,
    celebracoes,
    primeiroDia,
    ultimoDia
  }
}

/**
 * Verifica se uma data tem celebração litúrgica
 * @param {Date} date - Data a ser verificada
 * @returns {boolean}
 */
export function temCelebracao(date) {
  return getCelebracaoDoDia(date) !== null
}

/**
 * Obtém próximas celebrações importantes
 * @param {number} limite - Número máximo de celebrações a retornar
 * @param {Date} aPartirDe - Data inicial (padrão: agora)
 * @returns {Array} - Array de próximas celebrações
 */
export function getProximasCelebracoes(limite = 5, aPartirDe = new Date()) {
  const hoje = new Date(aPartirDe)
  hoje.setHours(0, 0, 0, 0)
  const proximasCelebracoes = []

  // Buscar pelos próximos 365 dias
  for (let i = 0; i < 365 && proximasCelebracoes.length < limite; i++) {
    const data = new Date(hoje)
    data.setDate(data.getDate() + i)

    const celebracao = getCelebracaoDoDia(data)
    if (celebracao && (celebracao.tipo === 'Solenidade' || celebracao.tipo === 'Festa')) {
      proximasCelebracoes.push(celebracao)
    }
  }

  return proximasCelebracoes
}

/**
 * Formata uma data em português
 * @param {Date} date - Data a ser formatada
 * @returns {string} - Data formatada
 */
export function formatarData(date) {
  const dia = date.getDate()
  const mes = mesesNomes[date.getMonth()]
  const ano = date.getFullYear()

  return `${dia} de ${mes} de ${ano}`
}

/**
 * Obtém a cor litúrgica
 * @param {string} cor - Nome da cor
 * @returns {string} - Código hexadecimal da cor
 */
export function getCorLiturgica(cor) {
  return coresLiturgicas[cor] || coresLiturgicas.branco
}

export { mesesNomes, mesesPt, coresLiturgicas }
