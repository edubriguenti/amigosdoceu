import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import {
  alternarFavorito, alternarNaLista, comoTexto, contarFavoritos, criarLista, editarLista,
  ESTADO_VAZIO, lerCopia, mesclar, normalizarEstado, temFavorito, TIPOS_FAVORITOS,
} from '../lib/favoritosRegras.js'

const EM = '2026-12-26T10:00:00.000Z'
const item = (slug) => ({ slug, nome: slug.toUpperCase(), descricao: 'texto longo', imagem: 'x.jpg' })
const fav = (estado, tipo, ...slugs) => slugs.reduce((e, s) => alternarFavorito(e, tipo, item(s), EM), estado)

test('favoritar vários em sequência guarda todos; de novo, remove só aquele', () => {
  const e = fav(ESTADO_VAZIO, 'santos', 'a', 'b', 'c')
  assert.deepEqual(e.favoritos.santos.map((i) => i.slug), ['a', 'b', 'c'])
  assert.deepEqual(fav(e, 'santos', 'b').favoritos.santos.map((i) => i.slug), ['a', 'c'])
  assert.deepEqual(ESTADO_VAZIO.favoritos.santos, [])
})

test('guarda só a identidade e aceita todos os tipos; tipo desconhecido não muda nada', () => {
  let e = ESTADO_VAZIO
  for (const t of TIPOS_FAVORITOS) e = fav(e, t.id, 'x')
  assert.equal(contarFavoritos(e.favoritos), TIPOS_FAVORITOS.length)
  assert.deepEqual(e.favoritos.oracoes[0], { slug: 'x', nome: 'X', addedAt: EM })
  assert.equal(alternarFavorito(e, undefined, item('y'), EM), e)
})

test('normalizar tolera dados corrompidos e recupera orações da chave "undefined"', () => {
  assert.deepEqual(normalizarEstado('lixo'), ESTADO_VAZIO)
  const e = normalizarEstado({
    favoritos: { santos: [item('a'), item('a'), null, { nome: 'sem slug' }], igrejas: 'x', undefined: [item('pai-nosso')] },
    listas: [{ id: 1, nome: 'L', items: [{ tipo: 'santos', ...item('a') }, { tipo: 'zzz', slug: 'q' }] }, { nome: 'sem id' }, null],
  })
  assert.equal(e.favoritos.santos.length, 1)
  assert.equal(e.favoritos.santos[0].imagem, 'x.jpg')
  assert.ok(temFavorito(e, 'oracoes', 'pai-nosso'))
  assert.deepEqual(e.listas.map((l) => [l.id, l.items.length]), [['1', 1]])
})

test('listas: criar, editar, pôr e tirar', () => {
  let e = criarLista(ESTADO_VAZIO, { id: '1', nome: '  Família ' }, EM)
  assert.equal(e.listas[0].nome, 'Família')
  assert.equal(criarLista(e, { id: '2', nome: '  ' }, EM), e)
  e = alternarNaLista(e, '1', 'santos', item('a'), EM)
  e = editarLista(e, '1', { nome: 'Casa', descricao: 'd' })
  assert.deepEqual([e.listas[0].nome, e.listas[0].items.length], ['Casa', 1])
  assert.equal(alternarNaLista(e, '1', 'santos', item('a'), EM).listas[0].items.length, 0)
})

test('mesclar desfaz uma remoção na mesma posição, sem perder o que veio depois', () => {
  const antes = criarLista(fav(ESTADO_VAZIO, 'santos', 'a', 'b', 'c'), { id: '1', nome: 'L' }, EM)
  const depois = { ...fav(antes, 'santos', 'b', 'd'), listas: [] }
  const e = mesclar(antes, depois)
  assert.deepEqual(e.favoritos.santos.map((i) => i.slug), ['a', 'b', 'c', 'd'])
  assert.equal(e.listas.length, 1)
})

test('cópia: ida e volta, e recusa o que não é cópia', () => {
  const e = alternarNaLista(criarLista(fav(ESTADO_VAZIO, 'oracoes', 'a'), { id: '1', nome: 'L' }, EM), '1', 'oracoes', item('a'), EM)
  assert.deepEqual(lerCopia(JSON.stringify(e)), e)
  for (const ruim of ['', '{', '[]', 'null', '{"a":1}', JSON.stringify(ESTADO_VAZIO)]) assert.equal(lerCopia(ruim), null)
  assert.match(comoTexto(e, () => 'Diárias'), /ORAÇÕES\n- A \(Diárias\)/)
})

test('todo <FavoritoButton> passa um tipo que existe', () => {
  const ids = TIPOS_FAVORITOS.map((t) => t.id)
  let usos = 0
  for (const dir of ['components', 'pages']) {
    for (const f of readdirSync(new URL(`../${dir}`, import.meta.url), { recursive: true })) {
      if (!f.endsWith('.js')) continue
      const codigo = readFileSync(new URL(`../${dir}/${f}`, import.meta.url), 'utf8')
      for (const uso of codigo.split('<FavoritoButton').slice(1)) {
        usos++
        assert.ok(ids.includes(uso.split('/>')[0].match(/\btipo="(\w+)"/)?.[1]), `${dir}/${f}`)
      }
    }
  }
  assert.ok(usos >= 8)
})
