import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { hrefDiaCalendario, lerDiaDaQuery, linksDaCelebracao, somarMeses } from '../lib/calendarioLink.js'

test('hrefDiaCalendario monta o link do dia', () => {
  assert.equal(hrefDiaCalendario('2026-11-17'), '/calendario?dia=2026-11-17')
})

test('lerDiaDaQuery lê o que hrefDiaCalendario escreve', () => {
  const href = hrefDiaCalendario('2026-11-17')
  const valor = new URL(href, 'https://exemplo.test').searchParams.get('dia')
  assert.deepEqual(lerDiaDaQuery(valor), { iso: '2026-11-17', ano: 2026, mes: 11, dia: 17 })
})

test('lerDiaDaQuery aceita parâmetro repetido (array) e espaços', () => {
  assert.equal(lerDiaDaQuery(['2026-01-06', '2026-02-02']).iso, '2026-01-06')
  assert.equal(lerDiaDaQuery(' 2026-12-25 ').iso, '2026-12-25')
})

test('lerDiaDaQuery recusa ausência, formato errado e datas que não existem', () => {
  for (const valor of [undefined, null, '', 17, 'amanha', '17/11/2026', '2026-11', '2026-1-7', '2026-13-01', '2026-00-10', '2026-11-00', '2026-11-31', '2026-02-29', '0000-01-01', '9999-01-01']) {
    assert.equal(lerDiaDaQuery(valor), null, `deveria recusar ${JSON.stringify(valor)}`)
  }
})

test('lerDiaDaQuery aceita 29 de fevereiro só em ano bissexto', () => {
  assert.equal(lerDiaDaQuery('2028-02-29').dia, 29)
  assert.equal(lerDiaDaQuery('2027-02-29'), null)
})

test('hrefCelebracao: santo > igreja > aparição > dia do calendário', async () => {
  const { hrefCelebracao } = await import('../lib/calendarioLink.js')
  const iso = '2026-12-08'
  assert.equal(hrefCelebracao({ santoSlug: 's', igrejaSlug: 'i', aparicaoSlug: 'a', iso }), '/santos/s')
  assert.equal(hrefCelebracao({ igrejaSlug: 'i', aparicaoSlug: 'a', iso }), '/igrejas/i')
  assert.equal(hrefCelebracao({ aparicaoSlug: 'a', iso }), '/aparicoes/a')
  assert.equal(hrefCelebracao({ aparicaoSlug: 'a', cristoSlug: 'c', iso }), '/aparicoes/a')
  assert.equal(hrefCelebracao({ cristoSlug: 'nascimento', iso }), '/vida-de-cristo?evento=nascimento')
  assert.equal(hrefCelebracao({ santoSlug: null, igrejaSlug: null, aparicaoSlug: null, iso }), '/calendario?dia=2026-12-08')
})

test('somarMeses atravessa a virada do ano nos dois sentidos', () => {
  assert.deepEqual(somarMeses({ ano: 2026, mes: 12 }, 1), { ano: 2027, mes: 1 })
  assert.deepEqual(somarMeses({ ano: 2027, mes: 1 }, -1), { ano: 2026, mes: 12 })
  assert.deepEqual(somarMeses({ ano: 2026, mes: 5 }, 1), { ano: 2026, mes: 6 })
})

test('linksDaCelebracao devolve todas as ligações, com o nome, e ignora slug sem página', () => {
  const nomes = { 'santo:a': 'São A', 'santo:b': 'São B', 'igreja:i': 'Basílica I', 'aparicao:p': 'Aparição P', 'cristo:n': 'Natividade' }
  const celebracao = { cristo: ['n'], aparicoes: ['p'], igrejas: ['i'], santos: ['a', 'inexistente', 'b'] }
  assert.deepEqual(linksDaCelebracao(celebracao, nomes), [
    { href: '/santos/a', rotulo: 'São A' },
    { href: '/santos/b', rotulo: 'São B' },
    { href: '/igrejas/i', rotulo: 'Basílica I' },
    { href: '/aparicoes/p', rotulo: 'Aparição P' },
    { href: '/vida-de-cristo?evento=n', rotulo: 'Natividade (Vida de Cristo)' },
  ])
  assert.deepEqual(linksDaCelebracao(null), [])
  assert.deepEqual(linksDaCelebracao({ nome: 'sem ligações' }, nomes), [])
})

test('dados reais: toda ligação do calendário vira um link com nome', () => {
  const ler = (nome) => JSON.parse(readFileSync(new URL(`../data/${nome}.json`, import.meta.url)))
  const nomes = {}
  for (const [tipo, arquivo] of [['santo', 'santos'], ['igreja', 'igrejas'], ['aparicao', 'aparicoes'], ['cristo', 'vida-cristo']]) {
    for (const e of ler(arquivo)) nomes[`${tipo}:${e.slug}`] = e.nome || e.title
  }
  for (const mes of Object.values(ler('calendario-liturgico'))) {
    for (const c of Object.values(mes)) {
      const esperados = ['santos', 'igrejas', 'aparicoes', 'cristo'].reduce((n, campo) => n + (c[campo]?.length || 0), 0)
      assert.equal(linksDaCelebracao(c, nomes).length, esperados, c.nome)
    }
  }
})
