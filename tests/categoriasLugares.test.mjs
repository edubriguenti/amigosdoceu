import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  CATEGORIAS_IGREJAS,
  CATEGORIAS_APARICOES,
  lerCategoriaDaQuery,
  filtrarPorCategoria,
  contarPorCategoria,
  buscarAparicoes
} from '../lib/categoriasLugares.js'
import { hrefDaGaleria } from '../lib/filtrosGaleria.js'

const ler = f => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'))
const igrejas = ler('igrejas.json')
const aparicoes = ler('aparicoes.json')

test('ids são únicos em cada lista', () => {
  for (const lista of [CATEGORIAS_IGREJAS, CATEGORIAS_APARICOES]) {
    const ids = lista.map(c => c.id)
    assert.equal(new Set(ids).size, ids.length)
  }
})

test('toda categoria tem ao menos um item nos dados reais', () => {
  for (const c of contarPorCategoria(CATEGORIAS_IGREJAS, igrejas)) assert.ok(c.total > 0, `igrejas: ${c.id}`)
  for (const c of contarPorCategoria(CATEGORIAS_APARICOES, aparicoes)) assert.ok(c.total > 0, `aparições: ${c.id}`)
})

test('toda aparição cai em exatamente uma de Américas/Europa', () => {
  for (const a of aparicoes) {
    const n = ['americas', 'europa'].filter(id => CATEGORIAS_APARICOES.find(c => c.id === id).testa(a)).length
    assert.equal(n, 1, a.slug)
  }
})

test('toda aparição pertence a uma categoria de século', () => {
  const seculos = CATEGORIAS_APARICOES.filter(c => c.id.startsWith('seculo') || c.id === 'antes-de-1800')
  for (const a of aparicoes) assert.ok(seculos.some(c => c.testa(a)), a.slug)
})

test('tipo da igreja ignora acento', () => {
  const basilicas = filtrarPorCategoria(CATEGORIAS_IGREJAS, igrejas, 'basilicas')
  assert.ok(basilicas.length > 0 && basilicas.every(i => i.tipo === 'Basílica'))
})

test('lerCategoriaDaQuery aceita só ids da lista', () => {
  assert.equal(lerCategoriaDaQuery(CATEGORIAS_IGREJAS, 'unesco'), 'unesco')
  assert.equal(lerCategoriaDaQuery(CATEGORIAS_IGREJAS, ['marianas', 'x']), 'marianas')
  assert.equal(lerCategoriaDaQuery(CATEGORIAS_IGREJAS, 'seculo-xx'), null)
  assert.equal(lerCategoriaDaQuery(CATEGORIAS_APARICOES, undefined), null)
  assert.equal(filtrarPorCategoria(CATEGORIAS_IGREJAS, igrejas, 'nada'), igrejas)
})

test('buscarAparicoes ignora acento e caixa, e busca em local e tags', () => {
  assert.equal(buscarAparicoes(aparicoes, '').length, aparicoes.length)
  assert.ok(buscarAparicoes(aparicoes, 'FATIMA').some(a => a.slug === 'nossa-senhora-de-fatima'))
  assert.ok(buscarAparicoes(aparicoes, 'irlanda').some(a => a.slug === 'nossa-senhora-de-knock'))
  assert.ok(buscarAparicoes(aparicoes, 'seculo xix').length >= 2)
  assert.equal(buscarAparicoes(aparicoes, 'zzzz').length, 0)
})

test('hrefDaGaleria só inclui parâmetros preenchidos', () => {
  assert.equal(hrefDaGaleria('/igrejas'), '/igrejas')
  assert.equal(hrefDaGaleria('/igrejas', { q: '  ', categoria: null }), '/igrejas')
  assert.equal(hrefDaGaleria('/igrejas', { q: ' roma ', categoria: 'unesco' }), '/igrejas?q=roma&categoria=unesco')
})
