import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  aparicoesParecidas,
  celebracoesDoLugar,
  igrejasParecidas,
  lugaresProximos,
  montarFichaAparicao,
  montarFichaIgreja,
  montarLocais,
  temasDaAparicao,
  temasDaIgreja,
  textoDistancia,
} from '../lib/fichaLugar.js'
import { hrefGoogleMaps, hrefNoMapa, lerLugarDaQuery } from '../lib/lugarLinks.js'
import { buscarAparicoes } from '../lib/categoriasLugares.js'
import { FILTROS_IGREJAS, aplicarFiltros, lerFiltrosDaQuery, montarGrupos } from '../lib/filtrosGaleria.js'
import { distanciaKm } from '../lib/geo.js'
import { seoAparicao, seoIgreja } from '../lib/seoLugares.js'
import { proximaCelebrada } from '../lib/tempoLiturgico.js'

const json = (nome) => JSON.parse(readFileSync(new URL(`../data/${nome}.json`, import.meta.url), 'utf8'))
const igrejas = json('igrejas')
const aparicoes = json('aparicoes')
const calendario = json('calendario-liturgico')
const relacoes = json('relacoes').relacoes
const locais = montarLocais({ igrejas, aparicoes })
const igreja = (slug) => igrejas.find((i) => i.slug === slug)

test('ficha da igreja mostra só o que está cadastrado', () => {
  const linhas = montarFichaIgreja(igreja('basilica-aparecida'), igrejas)
  const valor = (rotulo) => linhas.find((l) => l.rotulo === rotulo)?.valores[0].texto
  assert.equal(valor('Capacidade'), '45.000 pessoas')
  assert.equal(valor('Cidade'), 'Aparecida')
  assert.deepEqual(montarFichaIgreja({ slug: 'x', nome: 'X' }, igrejas), [])
  assert.deepEqual(montarFichaAparicao({ slug: 'x', nome: 'X' }), [])
  // "Vaticano" não aparece como cidade e como país
  assert.ok(!montarFichaIgreja(igreja('basilica-sao-pedro'), igrejas).some((l) => l.rotulo === 'Cidade'))
})

test('dados reais: todo link da ficha e dos temas leva a uma lista com o próprio lugar e outro', () => {
  const grupos = montarGrupos(igrejas, FILTROS_IGREJAS)
  for (const i of igrejas) {
    const links = [...montarFichaIgreja(i, igrejas).flatMap((l) => l.valores), ...temasDaIgreja(i, igrejas)].filter((v) => v.href)
    for (const { href } of links) {
      const url = new URL(href, 'https://x')
      assert.equal(url.pathname, '/igrejas')
      const filtros = lerFiltrosDaQuery(grupos, Object.fromEntries(url.searchParams))
      assert.equal(Object.keys(filtros).length, 1, href)
      const lista = aplicarFiltros(igrejas, grupos, filtros)
      assert.ok(lista.length > 1 && lista.includes(i), `${i.slug}: ${href}`)
    }
  }
  for (const a of aparicoes) {
    for (const { href } of temasDaAparicao(a, aparicoes).filter((v) => v.href)) {
      const lista = buscarAparicoes(aparicoes, new URL(href, 'https://x').searchParams.get('q'))
      assert.ok(lista.length > 1 && lista.includes(a), `${a.slug}: ${href}`)
    }
  }
})

test('lugares próximos: em ordem, dentro do raio, sem repetir lugar nem o que foi excluído', () => {
  const l = (tipo, slug, latitude) => ({ tipo, slug, nome: slug, latitude, longitude: 0 })
  const base = [l('igreja', 'a', 0), l('aparicao', 'a2', 0), l('igreja', 'b', 2), l('aparicao', 'b2', 2), l('igreja', 'c', 1), l('igreja', 'longe', 50)]
  const a = { tipo: 'igreja', slug: 'a' }
  assert.deepEqual(lugaresProximos(a, base).map((x) => x.slug), ['c', 'b'])
  assert.equal(lugaresProximos(a, base)[0].distancia, 'a 111 km')
  assert.deepEqual(lugaresProximos(a, base, { excluir: ['igreja:c'] }).map((x) => x.slug), ['b'])
  assert.deepEqual(lugaresProximos(a, base, { limite: 1 }).map((x) => x.slug), ['c'])
  assert.deepEqual(lugaresProximos({ tipo: 'igreja', slug: 'nada' }, base), [])
  assert.equal(textoDistancia(0.4), 'a menos de 1 km')
  assert.equal(textoDistancia(1234), 'a 1.234 km')
})

test('dados reais: lugares no mesmo ponto estão ligados em relacoes.json (não somem da página)', () => {
  const pares = new Set(relacoes.flatMap(({ a, b }) => [`${a}|${b}`, `${b}|${a}`]))
  for (const a of locais) {
    for (const b of locais) {
      if (a === b || distanciaKm(a.latitude, a.longitude, b.latitude, b.longitude) >= 1) continue
      assert.ok(pares.has(`${a.tipo}:${a.slug}|${b.tipo}:${b.slug}`), `${a.slug} e ${b.slug}`)
    }
  }
})

test('dados reais: toda igreja tem sugestões com motivo; sem repetir as excluídas', () => {
  for (const i of igrejas) {
    const r = igrejasParecidas(i.slug, igrejas)
    assert.ok(r.length > 0 && r.every((p) => p.slug !== i.slug && p.motivos.length > 0), i.slug)
  }
  assert.ok(!igrejasParecidas('notre-dame-paris', igrejas, { excluir: ['catedral-colonia'] }).some((p) => p.slug === 'catedral-colonia'))
  assert.ok(aparicoesParecidas('nossa-senhora-de-knock', aparicoes).every((p) => p.motivos.includes('Século XIX')))
})

test('link para o mapa geral: ida e volta; valores inválidos são ignorados', () => {
  for (const l of locais) {
    assert.equal(lerLugarDaQuery(new URL(hrefNoMapa(l), 'https://x').searchParams.get('lugar'), locais), l)
  }
  for (const v of [undefined, '', 'igreja:nada', 'basilica-sao-pedro', ['x']]) assert.equal(lerLugarDaQuery(v, locais), null)
})

test('calendário: festas dos lugares, com a próxima data', () => {
  assert.deepEqual(celebracoesDoLugar('aparicoes', 'nossa-senhora-de-fatima', calendario), [
    { mes: 5, dia: 13, data: '13 de maio', nome: 'Nossa Senhora de Fátima', tipo: 'Memória' },
  ])
  assert.deepEqual(celebracoesDoLugar('aparicoes', 'nossa-senhora-de-lourdes', calendario).map((c) => c.data), ['11 de fevereiro', '8 de dezembro'])
  assert.deepEqual(celebracoesDoLugar('igrejas', 'catedral-milao', calendario), [])
  assert.equal(proximaCelebrada(5, 13, '2027-05-13'), '2027-05-13')
  assert.equal(proximaCelebrada(5, 13, '2027-05-14'), '2028-05-13')
  // No Brasil, São Pedro e São Paulo passa para o domingo
  assert.equal(proximaCelebrada(6, 29, '2027-01-02'), '2027-07-04')
})

test('calendário: igrejas e aparições citadas existem', () => {
  for (const [campo, itens] of [['igrejas', igrejas], ['aparicoes', aparicoes]]) {
    const slugs = new Set(itens.map((i) => i.slug))
    for (const c of Object.values(calendario).flatMap((m) => Object.values(m))) {
      for (const s of c[campo] || []) assert.ok(slugs.has(s), `${c.nome}: ${s}`)
    }
  }
})

test('Google Maps: usa o link cadastrado ou busca pelo nome', () => {
  assert.equal(hrefGoogleMaps({ nome: 'X', linkGoogleMaps: 'https://m/x' }), 'https://m/x')
  assert.equal(new URL(hrefGoogleMaps({ nome: 'Catedral', local: 'Milão' })).searchParams.get('query'), 'Catedral, Milão')
})

test('SEO: descrição curta, tipos válidos e nada de Event para aparições', () => {
  for (const s of [...igrejas.map(seoIgreja), ...aparicoes.map(seoAparicao)]) {
    assert.ok(s.description.length > 0 && s.description.length <= 160, s.title)
    assert.match(s.structuredData[0].image, /^https:\/\//)
    assert.equal(s.structuredData[1]['@type'], 'BreadcrumbList')
  }
  assert.ok(aparicoes.map(seoAparicao).every((s) => s.structuredData[0]['@type'] === 'Article'))
  assert.equal(seoIgreja(igreja('basilica-aparecida')).structuredData[0].maximumAttendeeCapacity, 45000)
})
