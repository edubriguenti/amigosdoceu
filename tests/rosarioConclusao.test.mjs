import test from 'node:test'
import assert from 'node:assert/strict'
import { ESTATISTICAS_INICIAIS, contarRosario, lerEmAndamento, normalizarEstatisticas } from '../lib/rosarioConclusao.js'

test('contar um terço soma total, tempo e mistério sem mutar', () => {
  const e = contarRosario(ESTATISTICAS_INICIAIS, 'gozosos', 900, '2026-12-30T10:00:00.000Z')
  assert.deepEqual([e.rosariosCompletos, e.tempoTotal, e.porMisterio.gozosos], [1, 900, 1])
  assert.equal(ESTATISTICAS_INICIAIS.rosariosCompletos, 0)
})

test('estatísticas corrompidas viram zeros e preservam o que é válido', () => {
  assert.deepEqual(normalizarEstatisticas(null), ESTATISTICAS_INICIAIS)
  const e = normalizarEstatisticas({ rosariosCompletos: 4, tempoTotal: 'x', porMisterio: { gozosos: 4, outro: 9 } })
  assert.deepEqual([e.rosariosCompletos, e.tempoTotal, e.porMisterio], [4, 0, { gozosos: 4, dolorosos: 0, gloriosos: 0, luminosos: 0 }])
})

test('terço em andamento: só com mistério conhecido', () => {
  assert.deepEqual(lerEmAndamento({ emProgresso: true, misterioAtual: 'luminosos', passoAtual: 7, tempoDecorrido: 60 }), { misterio: 'luminosos', passo: 7, tempo: 60, intencoes: [] })
  assert.equal(lerEmAndamento({ emProgresso: true, misterioAtual: 'toString' }), null)
  assert.equal(lerEmAndamento({ emProgresso: true, misterioAtual: null }), null)
  assert.equal(lerEmAndamento({ emProgresso: false, misterioAtual: 'gozosos' }), null)
})
