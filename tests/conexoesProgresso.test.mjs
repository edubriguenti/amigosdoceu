import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import {
  PROGRESSO_VAZIO, XP_CONEXAO, XP_DESAFIO, XP_TRILHA, concluirTrilhas, escolherDesafio, lerConexao,
  nivelDe, normalizarProgresso, proximaALer, responderDesafio, sequenciaAtual, trilhaParaContinuar,
} from '../lib/conexoesProgresso.js'

const ler = (arq) => JSON.parse(readFileSync(new URL(`../data/conexoes/${arq}`, import.meta.url), 'utf8'))
const trilhas = [
  { id: 't1', nome: 'Um', conexoes: ['a', 'b'] },
  { id: 't2', nome: 'Dois', conexoes: ['c', 'd', 'e'] },
]
const lerEm = (estado, id, hoje) => lerConexao(estado, id, { hoje, trilhas })

test('cada conexão conta uma vez; a última da trilha a conclui com bônus', () => {
  const um = lerEm(PROGRESSO_VAZIO, 'a', '2027-01-05')
  assert.deepEqual([um.nova, um.trilha, um.xpGanho], [true, null, XP_CONEXAO])
  const dois = lerEm(um.estado, 'b', '2027-01-05')
  assert.deepEqual([dois.trilha.id, dois.xpGanho], ['t1', XP_CONEXAO + XP_TRILHA])
  assert.deepEqual(dois.estado.trilhasConcluidas, ['t1'])
  const denovo = lerEm(dois.estado, 'b', '2027-01-05')
  assert.equal(denovo.nova, false)
  assert.equal(denovo.estado, dois.estado)
})

test('quem já tinha lido a trilha inteira recebe a conclusão, uma vez só', () => {
  const antigo = normalizarProgresso({ xp: 20, conexoesDescobertas: ['a', 'b'] })
  const { estado } = concluirTrilhas(antigo, trilhas)
  assert.equal(estado.xp, 20 + XP_TRILHA)
  assert.equal(concluirTrilhas(estado, trilhas).estado, estado)
})

test('sequência: dias seguidos somam, um dia vazio zera', () => {
  let e = lerEm(PROGRESSO_VAZIO, 'a', '2026-12-31').estado
  e = lerEm(e, 'b', '2027-01-01').estado
  assert.equal(e.streak, 2)
  assert.equal(sequenciaAtual(e, '2027-01-01'), 2)
  assert.equal(sequenciaAtual(e, '2027-01-02'), 2)
  assert.equal(sequenciaAtual(e, '2027-01-03'), 0)
  assert.equal(lerEm(e, 'c', '2027-01-03').estado.streak, 1)
})

test('data gravada em UTC (amanhã) vale como hoje e não quebra a sequência', () => {
  const e = normalizarProgresso({ streak: 4, ultimaAtividade: '2027-01-06' })
  assert.equal(sequenciaAtual(e, '2027-01-05'), 4)
  assert.equal(lerEm(e, 'a', '2027-01-05').estado.streak, 4)
  assert.equal(lerEm(e, 'a', '2027-01-07').estado.streak, 5)
  assert.equal(lerEm({ ...e, ultimaAtividade: '2030-01-01' }, 'a', '2027-01-05').estado.streak, 1)
})

test('desafio: a primeira resposta do dia vale e guarda a alternativa', () => {
  const r = { dia: '2027-01-05', hoje: '2027-01-05', id: 'd', escolha: 'a', acertou: false }
  const errou = responderDesafio(PROGRESSO_VAZIO, r)
  assert.equal(errou.xp, 0)
  assert.equal(errou.desafiosRespondidos['2027-01-05'].escolha, 'a')
  assert.equal(responderDesafio(errou, { ...r, escolha: 'b', acertou: true }), errou)
  assert.equal(responderDesafio(errou, { ...r, dia: '2027-01-06', acertou: true }).xp, XP_DESAFIO)
})

test('dados corrompidos viram estado válido', () => {
  for (const lixo of [null, [], 'x', 3]) assert.deepEqual(normalizarProgresso(lixo), PROGRESSO_VAZIO)
  const e = normalizarProgresso({ xp: 'abc', conexoesDescobertas: ['a', 'a', null], desafiosRespondidos: [] })
  assert.deepEqual([e.xp, e.conexoesDescobertas, e.desafiosRespondidos], [0, ['a'], {}])
})

test('nível, próxima conexão e trilha para continuar', () => {
  assert.deepEqual(nivelDe(0), { nivel: 1, xpAtualNoNivel: 0, titulo: 'Peregrino' })
  assert.deepEqual(nivelDe(610), { nivel: 4, xpAtualNoNivel: 10, titulo: 'Buscador da Verdade' })
  const lista = [{ id: 'a' }, { id: 'b' }]
  assert.equal(proximaALer(lista, ['a']).id, 'b')
  assert.equal(proximaALer(lista, ['a', 'b']).id, 'a')
  assert.equal(trilhaParaContinuar(trilhas, []).id, 't1')
  assert.equal(trilhaParaContinuar(trilhas, ['c']).id, 't2')
  assert.equal(trilhaParaContinuar(trilhas, ['a', 'b', 'c', 'd', 'e']), null)
})

test('dados reais: total de cada trilha confere, e cada desafio tem uma resposta certa', () => {
  const conexoes = readdirSync(new URL('../data/conexoes/conexoes/', import.meta.url)).flatMap((f) => ler(`conexoes/${f}`))
  for (const t of ler('trilhas.json')) {
    assert.equal(conexoes.filter((c) => c.trilhaId === t.id).length, t.totalConexoes, t.id)
  }
  const desafios = ler('desafios.json')
  for (const d of desafios) assert.equal(d.alternativas.filter((a) => a.correta).length, 1, d.id)
  assert.deepEqual(escolherDesafio(desafios, '2027-01-05'), escolherDesafio(desafios, '2027-01-05'))
})
