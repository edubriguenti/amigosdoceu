import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { categoriasDe, filtrarPrecesPor, idDaCategoria } from '../lib/filtroOracoes.js'
import { lerCategoriaDaQuery } from '../lib/categoriasLugares.js'

const ler = nome => JSON.parse(readFileSync(new URL(`../data/${nome}.json`, import.meta.url)))
const oracoes = ler('oracoes')
const novenas = ler('novenas')

test('busca ignora acentos e maiúsculas', () => {
  const com = filtrarPrecesPor(oracoes, { consulta: 'Coração' }).map(o => o.slug)
  const sem = filtrarPrecesPor(oracoes, { consulta: 'CORACAO' }).map(o => o.slug)
  assert.ok(com.length > 0)
  assert.deepEqual(sem, com)
})

test('busca encontra palavras do texto da oração, em qualquer ordem', () => {
  const slugs = filtrarPrecesPor(oracoes, { consulta: 'nosso pão' }).map(o => o.slug)
  assert.ok(slugs.includes('pai-nosso'))
  assert.deepEqual(filtrarPrecesPor(oracoes, { consulta: 'xyzzy' }), [])
})

test('categorias: ids únicos, seguros para URL e com total correto', () => {
  for (const itens of [oracoes, novenas]) {
    const categorias = categoriasDe(itens)
    assert.equal(new Set(categorias.map(c => c.id)).size, categorias.length)
    assert.equal(categorias.reduce((s, c) => s + c.total, 0), itens.length)
    for (const c of categorias) {
      assert.match(c.id, /^[a-z0-9-]+$/)
      assert.equal(lerCategoriaDaQuery(categorias, c.id), c.id)
      assert.equal(filtrarPrecesPor(itens, { categoria: c.id }).length, c.total)
    }
  }
  assert.equal(idDaCategoria('Orações aos Anjos'), 'oracoes-aos-anjos')
})

test('categoria e consulta se combinam', () => {
  const marianas = filtrarPrecesPor(oracoes, { categoria: idDaCategoria('Orações Marianas'), consulta: 'maria' })
  assert.ok(marianas.length > 0)
  assert.ok(marianas.every(o => o.categoria === 'Orações Marianas'))
})
