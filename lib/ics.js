/**
 * Calendário em formato iCalendar (RFC 5545): lógica pura, sem JSON nem React.
 *
 * `/calendario.ics` (pages/calendario.ics.js) publica as celebrações e o começo das novenas para a
 * pessoa assinar na agenda do celular ou do computador. Testado em `tests/ics.test.mjs`.
 */

export const ICS_URL = 'https://amigosdoceu.vercel.app/calendario.ics'

/** Tipos incluídos no calendário padrão; as memórias só entram com `?tipos=todas`. */
export const TIPOS_PRINCIPAIS = ['Solenidade', 'Festa', 'Comemoração']

/** Endereços para assinar o calendário (`todas` = inclui as memórias dos santos). */
export function linksDeAssinatura(todas = false) {
  const https = todas ? `${ICS_URL}?tipos=todas` : ICS_URL
  const webcal = https.replace(/^https:/, 'webcal:')
  return {
    https,
    webcal,
    google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`,
  }
}

/** Escapa um valor de texto (barra invertida, ponto e vírgula, vírgula e quebra de linha). */
export function escaparTexto(texto) {
  return String(texto ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n')
}

/** Quebra a linha em até 75 bytes UTF-8, sem partir um caractere; a continuação começa com espaço. */
export function dobrarLinha(linha) {
  const codificador = new TextEncoder()
  const partes = []
  let atual = ''
  let bytes = 0
  for (const caractere of linha) {
    const tamanho = codificador.encode(caractere).length
    if (bytes + tamanho > 75) {
      partes.push(atual)
      atual = ' '
      bytes = 1
    }
    atual += caractere
    bytes += tamanho
  }
  partes.push(atual)
  return partes.join('\r\n')
}

const compacta = (iso) => iso.replace(/-/g, '')

function diaSeguinte(iso) {
  const [ano, mes, dia] = iso.split('-').map(Number)
  return new Date(Date.UTC(ano, mes - 1, dia + 1)).toISOString().slice(0, 10)
}

/**
 * Monta o arquivo. `eventos` = `[{ uid, iso, titulo, descricao?, url? }]`, todos de dia inteiro.
 * O `uid` precisa ser estável: é por ele que a agenda atualiza o evento em vez de duplicá-lo.
 */
export function montarIcs(eventos, { nome, geradoEm = new Date() }) {
  const carimbo = `${geradoEm.toISOString().slice(0, 19).replace(/[-:]/g, '')}Z`
  const linhas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Amigos do Céu//Calendário Litúrgico//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escaparTexto(nome)}`,
    'REFRESH-INTERVAL;VALUE=DURATION:P1D',
    'X-PUBLISHED-TTL:P1D',
  ]
  for (const evento of eventos) {
    linhas.push(
      'BEGIN:VEVENT',
      `UID:${evento.uid}@amigosdoceu.vercel.app`,
      `DTSTAMP:${carimbo}`,
      `DTSTART;VALUE=DATE:${compacta(evento.iso)}`,
      `DTEND;VALUE=DATE:${compacta(diaSeguinte(evento.iso))}`,
      `SUMMARY:${escaparTexto(evento.titulo)}`
    )
    const descricao = [evento.descricao, evento.url].filter(Boolean).join('\n\n')
    if (descricao) linhas.push(`DESCRIPTION:${escaparTexto(descricao)}`)
    if (evento.url) linhas.push(`URL:${evento.url}`)
    linhas.push(
      'TRANSP:TRANSPARENT', // não marca a pessoa como ocupada
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escaparTexto(evento.titulo)}`,
      'TRIGGER;RELATED=START:PT8H', // 8h da manhã do próprio dia
      'END:VALARM',
      'END:VEVENT'
    )
  }
  linhas.push('END:VCALENDAR')
  return linhas.map(dobrarLinha).join('\r\n') + '\r\n'
}

/**
 * Eventos dos anos `anos`, em ordem de data. Recebe as fontes por parâmetro para continuar puro:
 * `celebracoesDoMes(mes, ano)` (lib/calendarUtils.js) e `novenas` (NOVENAS_DA_EPOCA).
 */
export function eventosDoCalendario({ anos, todas = false, celebracoesDoMes, novenas = [], site }) {
  const eventos = []
  for (const ano of anos) {
    for (let mes = 1; mes <= 12; mes++) {
      for (const c of celebracoesDoMes(mes, ano)) {
        if (!todas && !TIPOS_PRINCIPAIS.includes(c.tipo)) continue
        const iso = `${ano}-${String(mes).padStart(2, '0')}-${String(c.dia).padStart(2, '0')}`
        eventos.push({
          uid: `celebracao-${iso}`,
          iso,
          titulo: c.nome,
          descricao: [c.tipo, c.descricao].filter(Boolean).join('. '),
          url: `${site}/calendario?dia=${iso}`,
        })
      }
    }
    for (const n of novenas) {
      const iso = n.inicio(ano)
      if (!iso) continue
      eventos.push({
        uid: `${n.slug}-${ano}`,
        iso,
        titulo: `Começa a ${n.nome}`,
        descricao: `São ${n.duracao} dias de oração até ${n.festa}.`,
        url: `${site}/novenas/${n.slug}`,
      })
    }
  }
  return eventos.sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : 0))
}
