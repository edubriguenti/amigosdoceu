import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  montarPadroados,
  filtrarPadroados,
  lerConsultaDaQuery,
  hrefPadroeiros,
  normalizar
} from '../lib/padroeiros.js'

const santos = JSON.parse(readFileSync(new URL('../data/santos.json', import.meta.url), 'utf8'))

const mini = [
  { slug: 'a', nome: 'São Zé', padroeiro: ['Músicos', 'Famílias'] },
  { slug: 'b', nome: 'Santa Ana', padroeiro: ['musicos', 'Famílias', 'Famílias'] },
  { slug: 'c', nome: 'Sem Padroado', padroeiro: [] },
  { slug: 'd', nome: 'Sem Campo' }
]

test('grafias com acento/caixa diferentes viram um tópico só, sem santo repetido', () => {
  const lista = montarPadroados(mini)
  assert.equal(lista.length, 2)
  const familias = lista.find(t => t.id === 'familias')
  assert.deepEqual(familias.santos.map(s => s.slug), ['b', 'a']) // Santa Ana antes de São Zé
  const musicos = lista.find(t => t.id === 'musicos')
  assert.equal(musicos.rotulo, 'Músicos', 'fica o rótulo acentuado')
  assert.equal(musicos.santos.length, 2)
})

test('tópicos saem em ordem alfabética pt-BR e santos sem padroado ficam de fora', () => {
  const lista = montarPadroados(mini)
  assert.deepEqual(lista.map(t => t.rotulo), ['Famílias', 'Músicos'])
  assert.deepEqual(montarPadroados(null), [])
})

test('filtro: pelo tópico, pelo nome do santo, sem acento e com várias palavras', () => {
  const lista = montarPadroados(mini)
  assert.equal(filtrarPadroados(lista, '').length, 2)
  assert.deepEqual(filtrarPadroados(lista, 'FAMILIAS').map(t => t.id), ['familias'])
  const porSanto = filtrarPadroados(lista, 'ze')
  assert.equal(porSanto.length, 2)
  assert.ok(porSanto.every(t => t.santos.length === 1 && t.santos[0].slug === 'a'))
  assert.equal(filtrarPadroados(lista, 'santa ana').length, 2)
  assert.equal(filtrarPadroados(lista, 'xyz').length, 0)
})

test('lerConsultaDaQuery e hrefPadroeiros', () => {
  assert.equal(lerConsultaDaQuery(['  cegos ', 'x']), 'cegos')
  assert.equal(lerConsultaDaQuery(undefined), '')
  assert.equal(lerConsultaDaQuery('a'.repeat(200)).length, 80)
  assert.equal(hrefPadroeiros(''), '/padroeiros')
  assert.equal(hrefPadroeiros('causas impossíveis'), '/padroeiros?q=causas%20imposs%C3%ADveis')
})

test('dados reais: todo santo com padroado aparece e tópicos têm slugs existentes', () => {
  const lista = montarPadroados(santos)
  assert.ok(lista.length > 40)
  const slugs = new Set(santos.map(s => s.slug))
  for (const t of lista) {
    assert.ok(t.santos.length > 0)
    for (const s of t.santos) assert.ok(slugs.has(s.slug), `${t.id}: ${s.slug}`)
  }
  const cobertos = new Set(lista.flatMap(t => t.santos.map(s => s.slug)))
  for (const s of santos.filter(x => (x.padroeiro || []).length)) assert.ok(cobertos.has(s.slug), s.slug)
  const causas = lista.find(t => t.id === normalizar('Causas Impossíveis'))
  assert.deepEqual(causas.santos.map(s => s.slug).sort(), ['santa-rita-de-cassia', 'sao-judas-tadeu'])
})
