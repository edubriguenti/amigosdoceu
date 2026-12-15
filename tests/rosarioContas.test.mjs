import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { montarPassos } from '../lib/rosarioPassos.js'
import { contasDoPasso, rotuloDoPasso } from '../lib/rosarioContas.js'

const dados = JSON.parse(readFileSync(new URL('../data/rosario.json', import.meta.url)))
const passos = montarPassos(dados, 'gozosos')
const ave = (p) => /^ave[\s-]?maria$/i.test(p.oracao?.nome || '')
const idx = (fn) => passos.findIndex(fn)

test('as 3 Ave-Marias iniciais formam um grupo de 3 contas', () => {
  const i = idx((p) => ave(p) && p.decada === undefined)
  assert.equal(rotuloDoPasso(passos, i), 'Ave-Maria 1/3')
  assert.equal(rotuloDoPasso(passos, i + 2), 'Ave-Maria 3/3')
  assert.deepEqual(contasDoPasso(passos, i + 1).map((c) => c.estado), ['feita', 'atual', 'pendente'])
})

test('cada década tem 10 Ave-Marias numeradas e contas coerentes', () => {
  for (let d = 0; d < 5; d++) {
    const ave = passos.map((p, i) => ({ p, i })).filter(({ p }) => p.decada === d && p.aveMaria)
    assert.equal(ave.length, 10)
    ave.forEach(({ i }, n) => {
      assert.equal(rotuloDoPasso(passos, i), `Ave-Maria ${n + 1}/10`)
      const contas = contasDoPasso(passos, i)
      assert.equal(contas.length, 10)
      assert.equal(contas.filter((c) => c.estado === 'feita').length, n)
      assert.equal(contas[n].estado, 'atual')
    })
  }
})

test('Pai-Nosso da década: contas pendentes; Glória depois: contas feitas', () => {
  const misterio = idx((p) => p.tipo === 'misterio' && p.decada === 2)
  assert.equal(rotuloDoPasso(passos, misterio), '3ª Década')
  const paiNosso = misterio + 1
  assert.equal(rotuloDoPasso(passos, paiNosso), passos[paiNosso].oracao.nome)
  assert.ok(contasDoPasso(passos, paiNosso).every((c) => c.estado === 'pendente'))
  const gloria = idx((p) => p.decada === 2 && p.oracao?.nome === passos[paiNosso + 11].oracao.nome)
  assert.ok(contasDoPasso(passos, gloria).every((c) => c.estado === 'feita'))
})

test('orações finais não têm contas; passo inexistente é seguro', () => {
  assert.deepEqual(contasDoPasso(passos, passos.length - 1), [])
  assert.equal(rotuloDoPasso(passos, 999), '')
  assert.deepEqual(contasDoPasso(passos, 999), [])
})
