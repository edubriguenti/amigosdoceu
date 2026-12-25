import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { agruparPorFase, hrefEvento, lerEventoDaQuery, lerEventoDoHash, vizinhos } from '../lib/vidaCristo.js'

const ler = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'))
const eventos = ler('vida-cristo.json')
const { paginas } = ler('album/album.json')

test('as fases cobrem todos os eventos, uma vez cada e na ordem', () => {
  const fases = agruparPorFase(eventos, paginas)
  assert.equal(fases.length, 4)
  assert.deepEqual(fases.flatMap((f) => f.slugs), eventos.map((e) => e.slug))
})

test('evento fora do álbum entra na fase do anterior; fase vazia some', () => {
  const pag = [
    { slug: 'a', titulo: 'A', figurinhas: ['cristo:x'] },
    { slug: 'b', titulo: 'B', figurinhas: ['cristo:y'] },
    { slug: 'vazia', titulo: 'V', figurinhas: ['cristo:nao-existe'] },
    { slug: 'santos', titulo: 'S', figurinhas: ['santo:z'] },
    { slug: 'auto', titulo: 'Auto', auto: { tipo: 'santo' } },
  ]
  const fases = agruparPorFase([{ slug: 'x' }, { slug: 'novo' }, { slug: 'y' }], pag)
  assert.deepEqual(fases.map((f) => [f.id, f.slugs]), [['a', ['x', 'novo']], ['b', ['y']]])
})

test('links e leitura da URL, inclusive o formato antigo com #', () => {
  assert.equal(hrefEvento('nascimento'), '/vida-de-cristo?evento=nascimento')
  assert.equal(hrefEvento('nascimento', { apresentacao: true }), '/vida-de-cristo?evento=nascimento&apresentacao=1')
  assert.equal(hrefEvento(null), '/vida-de-cristo')
  assert.equal(lerEventoDaQuery(eventos, 'nascimento'), 'nascimento')
  assert.equal(lerEventoDaQuery(eventos, 'inexistente'), null)
  assert.equal(lerEventoDaQuery(eventos, ['nascimento', 'batismo-jordao']), null)
  assert.equal(lerEventoDoHash(eventos, '#nascimento'), 'nascimento')
  assert.equal(lerEventoDoHash(eventos, '#fase-paixao'), null)
  assert.equal(lerEventoDoHash(eventos, ''), null)
})

test('vizinhos nas pontas e no meio', () => {
  assert.deepEqual(vizinhos(eventos, 'anunciacao'), { indice: 0, anterior: null, proximo: 'sonho-sao-jose' })
  assert.equal(vizinhos(eventos, 'pentecostes').proximo, null)
  assert.equal(vizinhos(eventos, 'x').indice, -1)
})

test('cada evento tem a própria imagem (nenhuma pintura repetida em outra cena)', () => {
  const vistas = new Map()
  for (const e of eventos) {
    assert.ok(!vistas.has(e.imageUrl), `${e.slug} repete a imagem de ${vistas.get(e.imageUrl)}`)
    vistas.set(e.imageUrl, e.slug)
  }
})
