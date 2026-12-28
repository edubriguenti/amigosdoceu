import { getCelebracoesMes } from '../lib/calendarUtils'
import { dataBrasil } from '../lib/datas'
import { eventosDoCalendario, montarIcs } from '../lib/ics'
import { NOVENAS_DA_EPOCA } from '../lib/novenasDaEpoca'
import { SITE_URL } from '../lib/seoOracoes'

/**
 * Calendário para assinar: `/calendario.ics` (solenidades, festas e novenas) ou
 * `/calendario.ics?tipos=todas` (também as memórias). Cobre o ano atual e o próximo, então quem
 * assina recebe as datas móveis de cada ano sem fazer nada.
 */
export async function getServerSideProps({ query, res }) {
  const ano = Number(dataBrasil().slice(0, 4))
  const todas = query.tipos === 'todas'
  const eventos = eventosDoCalendario({
    anos: [ano, ano + 1],
    todas,
    celebracoesDoMes: getCelebracoesMes,
    novenas: NOVENAS_DA_EPOCA,
    site: SITE_URL,
  })
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8')
  res.setHeader('Content-Disposition', 'inline; filename="amigos-do-ceu.ics"')
  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=86400')
  res.end(montarIcs(eventos, { nome: 'Amigos do Céu: calendário litúrgico' }))
  return { props: {} }
}

// Nunca é renderizada: a resposta é o arquivo escrito acima.
export default function CalendarioIcs() {
  return null
}
