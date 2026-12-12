import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  CATEGORIAS,
  categoriaPorId,
  lerCategoriaDaQuery,
  categoriasDoSanto,
  filtrarPorCategoria,
  contarPorCategoria,
  opcoesDeTags
} from '../lib/santosCategorias.js'
import { filterSaints } from '../lib/searchUtils.js'

const santos = JSON.parse(readFileSync(new URL('../data/santos.json', import.meta.url), 'utf8'))

test('ids de categoria são únicos', () => {
  const ids = CATEGORIAS.map(c => c.id)
  assert.equal(new Set(ids).size, ids.length)
})

test('categorias derivam das tags sem depender de acento ou plural', () => {
  assert.ok(categoriasDoSanto({ tags: ['Mártir'] }).includes('martires'))
  assert.ok(categoriasDoSanto({ tags: ['Mártires'] }).includes('martires'))
  assert.ok(categoriasDoSanto({ tags: ['Mistico'] }).includes('misticos'))
  assert.ok(categoriasDoSanto({ tags: ['Mística'] }).includes('misticos'))
  assert.ok(categoriasDoSanto({ tags: ['Apóstolo'] }).includes('apostolos'))
  assert.ok(categoriasDoSanto({ doutorIgreja: true }).includes('doutores'))
  assert.ok(categoriasDoSanto({ pais: 'Brasil' }).includes('brasil'))
  assert.deepEqual(categoriasDoSanto({}), [])
})

test('clero diocesano não conta como ordem religiosa', () => {
  assert.ok(!categoriasDoSanto({ ordemReligiosa: 'Clero diocesano' }).includes('religiosos'))
  assert.ok(categoriasDoSanto({ ordemReligiosa: 'Carmelitas' }).includes('religiosos'))
})

test('lerCategoriaDaQuery aceita só ids reais', () => {
  assert.equal(lerCategoriaDaQuery('martires'), 'martires')
  assert.equal(lerCategoriaDaQuery(['papas', 'x']), 'papas')
  assert.equal(lerCategoriaDaQuery('inexistente'), null)
  assert.equal(lerCategoriaDaQuery(undefined), null)
  assert.equal(lerCategoriaDaQuery(''), null)
})

test('filtrarPorCategoria: id desconhecido devolve tudo', () => {
  const lista = [{ tags: ['Papa'] }, { tags: [] }]
  assert.equal(filtrarPorCategoria(lista, null).length, 2)
  assert.equal(filtrarPorCategoria(lista, 'papas').length, 1)
})

test('dados reais: toda categoria tem ao menos um santo e a contagem confere', () => {
  for (const c of contarPorCategoria(santos)) {
    assert.ok(c.total > 0, `categoria vazia: ${c.id}`)
    assert.equal(filtrarPorCategoria(santos, c.id).length, c.total)
  }
  assert.ok(categoriaPorId('doutores'))
  assert.equal(
    filtrarPorCategoria(santos, 'doutores').length,
    santos.filter(s => s.doutorIgreja).length
  )
})

test('opcoesDeTags junta grafias sem acento e mantém a acentuada', () => {
  const o = opcoesDeTags([{ tags: ['Mistica'] }, { tags: ['Mística'] }, { tags: ['Papa'] }])
  assert.deepEqual(o, ['Mística', 'Papa'])
})

test('dados reais: nenhuma tag duplicada por acento nas opções', () => {
  const o = opcoesDeTags(santos)
  const chaves = o.map(t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase())
  assert.equal(new Set(chaves).size, chaves.length)
})

test('filterSaints por tag ignora acento', () => {
  const lista = [{ nome: 'a', tags: ['Mistica'] }, { nome: 'b', tags: ['Mística'] }, { nome: 'c', tags: ['Papa'] }]
  assert.equal(filterSaints(lista, { tags: ['Mística'] }).length, 2)
})
