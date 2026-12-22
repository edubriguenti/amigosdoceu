import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { antifonaDoO, diaDoTempo, oracaoDoTempo, ORACAO_DO_TEMPO } from '../lib/diaDoTempo.js'

const ler = (arquivo) => JSON.parse(readFileSync(new URL(`../data/${arquivo}`, import.meta.url), 'utf8'))
const oracoes = ler('oracoes.json')
const calendario = ler('calendario-liturgico.json')

test('antífonas do Ó: uma para cada dia de 17 a 23/12, em qualquer ano', () => {
  const titulos = new Set()
  for (let d = 17; d <= 23; d++) titulos.add(antifonaDoO(`2027-12-${d}`).titulo)
  assert.equal(titulos.size, 7)
  assert.equal(antifonaDoO('2026-12-22').latim, 'O Rex Gentium')
  for (const fora of ['2026-12-16', '2026-12-24', '2026-11-17', 'x']) assert.equal(antifonaDoO(fora), null)
})

test('diaDoTempo nomeia cada tempo litúrgico', () => {
  assert.equal(diaDoTempo('2026-12-01').titulo, 'Dia de espera')
  assert.equal(diaDoTempo('2026-12-22').titulo, 'A caminho do Natal')
  assert.equal(diaDoTempo('2026-12-29').titulo, 'Na Oitava do Natal')
  assert.equal(diaDoTempo('2027-02-16').titulo, 'Caminho para a Páscoa')
  assert.equal(diaDoTempo('2027-04-14').titulo, 'Alegria pascal')
  assert.equal(diaDoTempo('2027-07-07').titulo, 'Um dia do Tempo Comum')
  assert.equal(diaDoTempo('2027-07-18').titulo, 'Dia do Senhor')
  assert.equal(diaDoTempo('2027-02-30'), null)
})

test('oração do tempo existe em oracoes.json; o Tempo Comum segue a rotação', () => {
  for (const slug of Object.values(ORACAO_DO_TEMPO)) assert.ok(oracoes.some((o) => o.slug === slug), slug)
  assert.equal(oracaoDoTempo('2026-12-22'), 'angelus')
  assert.equal(oracaoDoTempo('2027-03-26'), 'oracao-diante-do-crucifixo')
  assert.equal(oracaoDoTempo('2027-04-14'), 'regina-caeli')
  assert.equal(oracaoDoTempo('2027-07-07'), null)
})

test('calendário não trata aniversário de nascimento ou morte como memória', () => {
  const dia = (mes, d) => calendario[mes][d]
  for (const [mes, d] of [['marco', '21'], ['maio', '10'], ['dezembro', '16'], ['dezembro', '23']]) {
    assert.equal(dia(mes, d), undefined, `${d} de ${mes}`)
  }
  assert.deepEqual(dia('outubro', '25').santos, ['frei-galvao'])
  assert.match(dia('setembro', '30').nome, /Jerônimo/)
  const nomes = Object.values(calendario).flatMap((m) => Object.values(m).map((c) => c.nome))
  assert.deepEqual(nomes.filter((n) => /\(nascimento\)/i.test(n)), [])
})
