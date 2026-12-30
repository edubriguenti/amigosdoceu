import test from 'node:test'
import assert from 'node:assert/strict'
import {
  NOVENAS_VAZIO, cancelar, concluir, definirIntencao, desmarcarDia, emAndamento, hrefNovena,
  iniciar, marcarDia, normalizarNovenas, novenaEmProgresso, situacao,
} from '../lib/novenasRegras.js'

const dados = { id: 1, slug: 'n', nome: 'Novena', imagem: null, duracao: 9 }
const em = (hoje) => ({ hoje, agora: `${hoje}T12:00:00.000Z` })
const comecada = iniciar(NOVENAS_VAZIO, dados, { agora: '2026-12-01T12:00:00.000Z', intencao: ' paz ' })
const rezar = (estado, dias) => dias.reduce((e, [dia, hoje]) => marcarDia(e, 'n', dia, em(hoje)), estado)
const ver = (estado, hoje) => situacao(novenaEmProgresso(estado, 'n'), hoje)

test('começar de novo não apaga o progresso', () => {
  const e = rezar(comecada, [[1, '2026-12-01']])
  assert.equal(iniciar(e, dados, { agora: 'x' }), e)
  assert.equal(novenaEmProgresso(e, 'n').intencao, 'paz')
})

test('o próximo dia é o primeiro não rezado, mesmo marcando fora de ordem', () => {
  const s = ver(rezar(comecada, [[1, '2026-12-01'], [3, '2026-12-02']]), '2026-12-02')
  assert.equal(s.proximoDia, 2)
  assert.equal(s.ultimoRezado, 3)
  assert.equal(s.rezouHoje, true)
})

test('desmarcar um dia não conta como ter rezado hoje', () => {
  const e = desmarcarDia(rezar(comecada, [[1, '2026-12-01'], [2, '2026-12-02']]), 'n', 1)
  const s = ver(e, '2026-12-05')
  assert.equal(s.rezouHoje, false)
  assert.equal(s.proximoDia, 1)
  assert.equal(s.diasParada, 3)
})

test('marcar de novo mantém a data original; dia fora da novena é ignorado', () => {
  const e = rezar(comecada, [[1, '2026-12-01'], [1, '2026-12-04'], [10, '2026-12-04']])
  assert.deepEqual(novenaEmProgresso(e, 'n').datas, { 1: '2026-12-01' })
})

test('sem nada rezado, não há dias parada', () => {
  const s = ver(comecada, '2026-12-20')
  assert.deepEqual([s.proximoDia, s.rezouHoje, s.diasParada, s.ultimoRezado], [1, false, null, null])
})

test('só conclui com todos os dias rezados', () => {
  assert.equal(concluir(comecada, 'n', { agora: 'x' }), comecada)
  const todos = rezar(comecada, Array.from({ length: 9 }, (_, i) => [i + 1, '2026-12-09']))
  assert.equal(ver(todos, '2026-12-09').pronta, true)
  assert.equal(ver(todos, '2026-12-09').proximoDia, null)
  const fim = concluir(todos, 'n', { agora: '2026-12-09T12:00:00.000Z' })
  assert.equal(fim.emProgresso.length, 0)
  assert.equal(fim.completadas[0].dataCompletada, '2026-12-09T12:00:00.000Z')
})

test('novena salva no formato antigo (sem datas) continua valendo', () => {
  const antiga = normalizarNovenas({
    emProgresso: [{ slug: 'n', nome: 'Novena', duracao: 9, diaAtual: 3, diasCompletados: [1, 2], ultimaAtualizacao: new Date(2026, 11, 2, 21).toISOString() }],
    completadas: [],
  })
  assert.equal(ver(antiga, '2026-12-02').rezouHoje, true)
  assert.equal(ver(antiga, '2026-12-03').proximoDia, 3)
  assert.equal(ver(rezar(antiga, [[3, '2026-12-03']]), '2026-12-03').ultimoRezado, 3)
})

test('dado corrompido não derruba', () => {
  for (const ruim of [null, 5, 'x', [], { emProgresso: {} }, { emProgresso: [null, {}, { slug: 1 }] }]) {
    assert.deepEqual(normalizarNovenas(ruim), { emProgresso: [], completadas: [] })
  }
  const { emProgresso: [n] } = normalizarNovenas({ emProgresso: [{ slug: 'n', nome: 'N', duracao: 'x', diasCompletados: ['a', 2, 2, 40] }] })
  assert.deepEqual([n.duracao, n.diasCompletados], [9, [2]])
})

test('em andamento: a rezada por último vem primeiro; intenção e cancelamento', () => {
  let e = iniciar(comecada, { ...dados, slug: 'm', nome: 'Outra' }, { agora: '2026-12-02T12:00:00.000Z' })
  assert.deepEqual(emAndamento(e, '2026-12-03').map((n) => n.slug), ['m', 'n'])
  e = rezar(e, [[1, '2026-12-03']])
  assert.deepEqual(emAndamento(e, '2026-12-03').map((n) => n.slug), ['n', 'm'])
  assert.equal(novenaEmProgresso(definirIntencao(e, 'n', 'saúde '), 'n').intencao, 'saúde')
  assert.deepEqual(cancelar(e, 'n').emProgresso.map((n) => n.slug), ['m'])
  assert.equal(hrefNovena('n', { rezar: true }), '/novenas/n?rezar=1')
})
