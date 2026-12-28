import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dobrarLinha, escaparTexto, eventosDoCalendario, linksDeAssinatura, montarIcs } from '../lib/ics.js'
import { NOVENAS_DA_EPOCA } from '../lib/novenasDaEpoca.js'

const desdobrar = (ics) => ics.replace(/\r\n /g, '')

test('escaparTexto protege os caracteres especiais do formato', () => {
  assert.equal(escaparTexto('a, b; c\\d\ne'), 'a\\, b\\; c\\\\d\\ne')
  assert.equal(escaparTexto(null), '')
})

test('dobrarLinha: no máximo 75 bytes por linha, sem partir acentos nem emojis', () => {
  const linha = `SUMMARY:${'Coração 🙏 '.repeat(30)}`
  const dobrada = dobrarLinha(linha)
  for (const parte of dobrada.split('\r\n')) assert.ok(Buffer.byteLength(parte) <= 75)
  assert.equal(desdobrar(dobrada), linha)
  assert.equal(dobrarLinha('curta'), 'curta')
})

test('montarIcs: evento de dia inteiro, fim no dia seguinte (inclusive na virada do ano)', () => {
  const ics = montarIcs(
    [{ uid: 'x-1', iso: '2027-12-31', titulo: 'São Silvestre, papa', descricao: 'Memória', url: 'https://exemplo/x' }],
    { nome: 'Teste', geradoEm: new Date('2026-12-28T10:11:12.345Z') }
  )
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n') && ics.endsWith('END:VCALENDAR\r\n'))
  assert.ok(!/[^\r]\n/.test(ics), 'toda linha termina em CRLF')
  const texto = desdobrar(ics)
  assert.match(texto, /DTSTAMP:20261228T101112Z\r\n/)
  assert.match(texto, /DTSTART;VALUE=DATE:20271231\r\nDTEND;VALUE=DATE:20280101\r\n/)
  assert.match(texto, /SUMMARY:São Silvestre\\, papa\r\n/)
  assert.match(texto, /DESCRIPTION:Memória\\n\\nhttps:\/\/exemplo\/x\r\n/)
})

test('eventosDoCalendario: memórias só quando pedidas; novenas e ordem por data', () => {
  const celebracoesDoMes = (mes) =>
    mes === 3 ? [{ dia: 19, nome: 'São José', tipo: 'Solenidade' }, { dia: 7, nome: 'Perpétua', tipo: 'Memória' }] : []
  const base = { anos: [2027, 2028], celebracoesDoMes, novenas: NOVENAS_DA_EPOCA, site: 'https://s' }
  const principais = eventosDoCalendario(base)
  const todas = eventosDoCalendario({ ...base, todas: true })
  assert.ok(!principais.some((e) => e.titulo === 'Perpétua'))
  assert.equal(todas.length, principais.length + 2)
  assert.equal(principais.length, 2 * (1 + NOVENAS_DA_EPOCA.length))
  assert.deepEqual(todas.map((e) => e.iso), todas.map((e) => e.iso).sort())
  assert.equal(new Set(todas.map((e) => e.uid)).size, todas.length, 'uid único')
  assert.equal(todas.find((e) => e.titulo === 'São José').url, 'https://s/calendario?dia=2027-03-19')
})

test('linksDeAssinatura: https, webcal e Google, com e sem memórias', () => {
  const l = linksDeAssinatura(true)
  assert.equal(l.https, 'https://amigosdoceu.vercel.app/calendario.ics?tipos=todas')
  assert.equal(l.webcal, 'webcal://amigosdoceu.vercel.app/calendario.ics?tipos=todas')
  assert.equal(new URL(l.google).searchParams.get('cid'), l.webcal)
  assert.ok(!linksDeAssinatura().https.includes('?'))
})

test('o código que vai para todas as páginas não importa o calendário nem os santos', () => {
  for (const arquivo of ['pages/_app.js', 'components/NotificacoesLiturgicas.js', 'lib/notificacoes.js']) {
    const fonte = readFileSync(new URL(`../${arquivo}`, import.meta.url), 'utf8')
    assert.doesNotMatch(fonte, /^import .*(calendarUtils|\.json)/m, arquivo)
  }
})
