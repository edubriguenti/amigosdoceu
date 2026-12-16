import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { novenaDaEpoca, NOVENAS_DA_EPOCA } from '../lib/novenasDaEpoca.js'

const novenas = JSON.parse(readFileSync(new URL('../data/novenas.json', import.meta.url), 'utf8'))

test('todo slug da época existe em novenas.json com 9 dias e duração coerente', () => {
  for (const n of NOVENAS_DA_EPOCA) {
    const dado = novenas.find((x) => x.slug === n.slug)
    assert.ok(dado, `novena ausente: ${n.slug}`)
    assert.equal(dado.dias.length, n.duracao)
    assert.equal(dado.duracao, n.duracao)
  }
})

test('Novena de Natal: de 16 a 24/12, dia a dia, e a festa é no dia seguinte', () => {
  assert.equal(novenaDaEpoca('2026-12-15'), null)
  const primeiro = novenaDaEpoca('2026-12-16')
  assert.equal(primeiro.slug, 'novena-de-natal')
  assert.equal(primeiro.dia, 1)
  assert.equal(primeiro.falta, 9)
  const ultimo = novenaDaEpoca('2026-12-24')
  assert.equal(ultimo.dia, 9)
  assert.equal(ultimo.falta, 1)
  assert.equal(novenaDaEpoca('2026-12-25'), null)
})

test('novenas de data fixa terminam na véspera da festa', () => {
  assert.equal(novenaDaEpoca('2027-03-18').slug, 'novena-sao-jose')
  assert.equal(novenaDaEpoca('2027-03-19'), null)
  assert.equal(novenaDaEpoca('2027-10-03').slug, 'novena-nossa-senhora-aparecida')
  assert.equal(novenaDaEpoca('2027-10-11').falta, 1)
  assert.equal(novenaDaEpoca('2027-10-12'), null)
  assert.equal(novenaDaEpoca('2027-06-04').slug, 'novena-santo-antonio')
  assert.equal(novenaDaEpoca('2027-06-13'), null)
})

test('novenas móveis: Espírito Santo termina na véspera de Pentecostes; Misericórdia começa na Sexta-feira Santa', () => {
  // 2027: Páscoa 28/03, Pentecostes 16/05, Divina Misericórdia 04/04
  assert.equal(novenaDaEpoca('2027-05-07').slug, 'novena-espirito-santo')
  assert.equal(novenaDaEpoca('2027-05-07').dia, 1)
  assert.equal(novenaDaEpoca('2027-05-15').falta, 1)
  assert.equal(novenaDaEpoca('2027-05-16'), null)
  assert.equal(novenaDaEpoca('2027-03-26').slug, 'novena-divina-misericordia')
  assert.equal(novenaDaEpoca('2027-04-03').dia, 9)
  assert.equal(novenaDaEpoca('2027-04-04'), null)
})

test('datas inválidas e dias comuns devolvem null', () => {
  assert.equal(novenaDaEpoca('2027-02-30'), null)
  assert.equal(novenaDaEpoca('lixo'), null)
  assert.equal(novenaDaEpoca(undefined), null)
  assert.equal(novenaDaEpoca('2027-01-20'), null)
})
