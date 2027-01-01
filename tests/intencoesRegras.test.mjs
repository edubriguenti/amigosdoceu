import test from 'node:test'
import assert from 'node:assert/strict'
import {
  abertas, adicionar, alternarAtendida, alternarRezada, categoriasEmUso, editar, lerCopia,
  marcarRezadas, mesclar, normalizarIntencoes, remover,
} from '../lib/intencoesRegras.js'
import { definirIntencao, iniciar, normalizarNovenas, NOVENAS_VAZIO } from '../lib/novenasRegras.js'
import { lerEmAndamento } from '../lib/rosarioConclusao.js'

const mae = { id: 'a', texto: ' Pela mãe ', categoria: 'Saúde' }
const base = adicionar(adicionar([], mae, '2026-12-01T10:00:00.000Z'), { id: 'b', texto: 'Emprego', categoria: 'Trabalho' }, '2026-12-02T10:00:00.000Z')
const achar = (lista, id) => lista.find((i) => i.id === id)

test('normaliza o formato antigo e mantém os outros itens quando um está corrompido', () => {
  const lista = normalizarIntencoes([
    { id: 1, texto: 'antiga', oracoes: '4', nome: 'X', data: '2026-01-01T00:00:00Z' },
    null, { id: 2 }, { id: 3, texto: '  ' }, 'lixo',
    { id: 1, texto: 'id repetido', categoria: 'Inventada', vezes: -3, ultimaVez: 'ontem', data: 'x' },
  ])
  assert.deepEqual(lista.map((i) => i.texto), ['antiga', 'id repetido'])
  assert.deepEqual([lista[0].id, lista[0].vezes], ['1', 4])
  assert.equal(new Set(lista.map((i) => i.id)).size, 2)
  assert.deepEqual([lista[1].categoria, lista[1].vezes, lista[1].ultimaVez, lista[1].data], ['Outras', 0, null, null])
  for (const v of [null, {}, 'x', 3]) assert.deepEqual(normalizarIntencoes(v), [])
  assert.deepEqual(normalizarIntencoes(lista), lista)
})

test('adiciona no topo, sem espaços sobrando; texto vazio não muda nada', () => {
  assert.deepEqual(base.map((i) => i.texto), ['Emprego', 'Pela mãe'])
  assert.equal(adicionar(base, { id: 'c', texto: '  ' }, 'x'), base)
  assert.equal(editar(base, 'a', { texto: ' ' }), base)
})

test('editar mantém o histórico de oração', () => {
  const e = editar(alternarRezada(base, 'a', '2026-12-03'), 'a', { texto: 'Pela minha mãe', categoria: 'Família' })
  const i = achar(e, 'a')
  assert.deepEqual([i.texto, i.categoria, i.vezes, i.ultimaVez], ['Pela minha mãe', 'Família', 1, '2026-12-03'])
})

test('desfazer o "Rezei" de hoje devolve a data anterior', () => {
  const dois = alternarRezada(alternarRezada(base, 'a', '2026-12-03'), 'a', '2026-12-05')
  assert.equal(achar(dois, 'a').vezes, 2)
  const desfeito = achar(alternarRezada(dois, 'a', '2026-12-05'), 'a')
  assert.deepEqual([desfeito.vezes, desfeito.ultimaVez], [1, '2026-12-03'])
})

test('marcarRezadas conta uma vez por dia e ignora ids que não existem', () => {
  const um = marcarRezadas(base, ['a', 'sumiu'], '2026-12-03')
  assert.deepEqual([achar(um, 'a').vezes, achar(um, 'b').vezes], [1, 0])
  assert.equal(marcarRezadas(um, ['a'], '2026-12-03'), um)
  assert.equal(marcarRezadas(um, [], '2026-12-03'), um)
})

test('remover e mesclar de volta restaura a intenção no mesmo lugar', () => {
  const tres = adicionar(base, { id: 'c', texto: 'Paz', categoria: 'Outras' }, '2026-12-03T10:00:00.000Z')
  assert.deepEqual(mesclar(remover(tres, 'b'), [achar(tres, 'b')]), tres)
})

test('restaurar uma cópia não perde o texto nem as orações de nenhum dos lados', () => {
  const aqui = editar(base, 'a', { texto: 'Texto novo', categoria: 'Saúde' })
  const copia = alternarAtendida(alternarRezada(base, 'a', '2026-12-09'), 'a')
  const i = achar(mesclar(aqui, copia), 'a')
  assert.deepEqual([i.texto, i.vezes, i.ultimaVez, i.atendida], ['Texto novo', 1, '2026-12-09', true])
  assert.deepEqual(abertas(mesclar(aqui, copia)).map((x) => x.id), ['b'])
})

test('lerCopia aceita só uma cópia das intenções', () => {
  assert.deepEqual(lerCopia(JSON.stringify({ intencoes: base })), base)
  for (const ruim of ['', '{', 'null', '[]', '{"favoritos":{}}', '{"intencoes":[]}']) assert.equal(lerCopia(ruim), null)
})

test('categoriasEmUso lista só categorias com intenções', () => {
  assert.deepEqual(categoriasEmUso(base).map((c) => [c.id, c.total]), [['Saúde', 1], ['Trabalho', 1]])
})

test('novena e terço guardam a ligação com o caderno; dados antigos ficam sem ligação', () => {
  const dados = { slug: 'n', nome: 'N', duracao: 9 }
  const e = iniciar(NOVENAS_VAZIO, dados, { agora: 'x', intencao: 'Pela mãe', intencaoId: 'a' })
  assert.equal(normalizarNovenas(e).emProgresso[0].intencaoId, 'a')
  assert.equal(definirIntencao(e, 'n', 'outra').emProgresso[0].intencaoId, null)
  assert.equal(normalizarNovenas({ emProgresso: [dados] }).emProgresso[0].intencaoId, null)
  const terco = { emProgresso: true, misterioAtual: 'gozosos', passoAtual: 3, tempoDecorrido: 9 }
  assert.deepEqual(lerEmAndamento(terco).intencoes, [])
  assert.deepEqual(lerEmAndamento({ ...terco, intencoes: ['a', 7] }).intencoes, ['a'])
})
