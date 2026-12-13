import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  CELEBRACOES_MOVEIS, celebracaoMovel, datasMoveis, domingoDePascoa, grauDoTipo, prevalece,
  primeiroDomingoDoAdvento, proximaDataMovel, tempoLiturgico,
} from '../lib/tempoLiturgico.js'

test('domingoDePascoa confere com as tabelas', () => {
  const tabela = {
    2000: '2000-04-23', 2008: '2008-03-23', 2019: '2019-04-21', 2024: '2024-03-31', 2025: '2025-04-20',
    2026: '2026-04-05', 2027: '2027-03-28', 2028: '2028-04-16', 2030: '2030-04-21', 2038: '2038-04-25', 2285: '2285-03-22',
  }
  for (const [ano, iso] of Object.entries(tabela)) assert.equal(domingoDePascoa(Number(ano)), iso, ano)
})

test('primeiroDomingoDoAdvento cai entre 27/11 e 03/12, num domingo', () => {
  assert.equal(primeiroDomingoDoAdvento(2026), '2026-11-29')
  assert.equal(primeiroDomingoDoAdvento(2027), '2027-11-28')
  assert.equal(primeiroDomingoDoAdvento(2028), '2028-12-03')
  assert.equal(primeiroDomingoDoAdvento(2033), '2033-11-27')
  for (let ano = 2000; ano <= 2100; ano++) {
    const iso = primeiroDomingoDoAdvento(ano)
    assert.equal(new Date(`${iso}T12:00:00Z`).getUTCDay(), 0, iso)
    assert.ok(iso >= `${ano}-11-27` && iso <= `${ano}-12-03`, iso)
  }
})

test('13/12/2026 é o 3º Domingo do Advento (Gaudete, rosa), a 12 dias do Natal', () => {
  const t = tempoLiturgico('2026-12-13')
  assert.equal(t.id, 'advento')
  assert.equal(t.rotulo, '3º Domingo do Advento')
  assert.equal(t.apelido, 'Gaudete')
  assert.equal(t.cor, 'rosa')
  assert.deepEqual(t.falta, { nome: 'Natal', dias: 12 })
  assert.equal(tempoLiturgico('2026-12-14').rotulo, 'Segunda-feira da 3ª semana do Advento')
  assert.equal(tempoLiturgico('2026-12-14').cor, 'roxo')
  assert.equal(tempoLiturgico('2026-11-28').id, 'comum')
  assert.equal(tempoLiturgico('2026-11-29').rotulo, '1º Domingo do Advento')
})

test('Tempo do Natal vai do Natal ao Batismo do Senhor', () => {
  assert.equal(tempoLiturgico('2026-12-25').rotulo, 'Natal do Senhor')
  assert.equal(tempoLiturgico('2026-12-28').rotulo, 'Oitava do Natal')
  assert.equal(tempoLiturgico('2027-01-03').id, 'natal')
  assert.equal(tempoLiturgico('2027-01-10').rotulo, 'Batismo do Senhor')
  assert.equal(tempoLiturgico('2027-01-11').rotulo, 'Segunda-feira da 1ª semana do Tempo Comum')
  assert.equal(tempoLiturgico('2027-01-17').rotulo, '2º Domingo do Tempo Comum')
  assert.equal(tempoLiturgico('2026-01-18').rotulo, '2º Domingo do Tempo Comum')
})

test('Quaresma, Semana Santa e Tríduo de 2027', () => {
  assert.equal(tempoLiturgico('2027-02-09').id, 'comum')
  assert.equal(tempoLiturgico('2027-02-10').rotulo, 'Quarta-feira de Cinzas')
  assert.equal(tempoLiturgico('2027-02-12').rotulo, 'Sexta-feira depois das Cinzas')
  assert.equal(tempoLiturgico('2027-02-14').rotulo, '1º Domingo da Quaresma')
  const laetare = tempoLiturgico('2027-03-07')
  assert.equal(laetare.rotulo, '4º Domingo da Quaresma')
  assert.equal(laetare.apelido, 'Laetare')
  assert.equal(laetare.cor, 'rosa')
  assert.equal(tempoLiturgico('2027-03-21').rotulo, 'Domingo de Ramos e da Paixão do Senhor')
  assert.equal(tempoLiturgico('2027-03-23').rotulo, 'Terça-feira da Semana Santa')
  assert.deepEqual(tempoLiturgico('2027-03-23').falta, { nome: 'Páscoa', dias: 5 })
  assert.equal(tempoLiturgico('2027-03-25').id, 'triduo')
  assert.equal(tempoLiturgico('2027-03-26').rotulo, 'Sexta-feira da Paixão')
  assert.equal(tempoLiturgico('2027-03-26').cor, 'vermelho')
})

test('Tempo Pascal e retomada do Tempo Comum', () => {
  assert.equal(tempoLiturgico('2027-03-28').rotulo, 'Domingo da Ressurreição')
  assert.equal(tempoLiturgico('2027-03-30').rotulo, 'Terça-feira da Oitava da Páscoa')
  assert.equal(tempoLiturgico('2027-04-04').apelido, 'Divina Misericórdia')
  assert.equal(tempoLiturgico('2027-04-04').rotulo, '2º Domingo da Páscoa')
  assert.equal(tempoLiturgico('2027-05-16').rotulo, 'Domingo de Pentecostes')
  assert.equal(tempoLiturgico('2027-05-16').cor, 'vermelho')
  // 2026: Pentecostes em 24/05; o Tempo Comum retoma na 8ª semana; Cristo Rei = 34º domingo.
  assert.equal(tempoLiturgico('2026-05-25').rotulo, 'Segunda-feira da 8ª semana do Tempo Comum')
  assert.equal(tempoLiturgico('2026-11-22').rotulo, '34º Domingo do Tempo Comum')
  assert.equal(tempoLiturgico('2026-11-28').semana, 34)
})

test('todo dia de 2000 a 2060 tem tempo, com semana coerente', () => {
  for (let d = new Date(Date.UTC(2000, 0, 1)); d.getUTCFullYear() <= 2060; d.setUTCDate(d.getUTCDate() + 1)) {
    const iso = d.toISOString().slice(0, 10)
    const t = tempoLiturgico(iso)
    assert.ok(t && t.rotulo && t.cor, iso)
    if (t.id === 'comum') assert.ok(t.semana >= 1 && t.semana <= 34, `${iso}: semana ${t.semana}`)
    if (t.id === 'advento') assert.ok(t.semana >= 1 && t.semana <= 4, iso)
  }
})

test('tempoLiturgico rejeita datas inválidas', () => {
  assert.equal(tempoLiturgico('2026-02-30'), null)
  assert.equal(tempoLiturgico('ontem'), null)
  assert.equal(tempoLiturgico(undefined), null)
  assert.equal(celebracaoMovel('2026-13-01'), null)
})

test('celebrações móveis de 2026 caem nas datas certas', () => {
  const esperado = {
    'batismo-do-senhor': '2026-01-11', cinzas: '2026-02-18', ramos: '2026-03-29', 'sexta-feira-santa': '2026-04-03',
    pascoa: '2026-04-05', ascensao: '2026-05-17', pentecostes: '2026-05-24', 'santissima-trindade': '2026-05-31',
    'corpus-christi': '2026-06-04', 'sagrado-coracao': '2026-06-12', 'cristo-rei': '2026-11-22', 'sagrada-familia': '2026-12-27',
  }
  for (const [id, iso] of Object.entries(esperado)) assert.equal(celebracaoMovel(iso)?.id, id, `${id} em ${iso}`)
  assert.equal(Object.keys(datasMoveis(2026)).length, CELEBRACOES_MOVEIS.length, 'nenhuma móvel colide com outra')
})

test('Sagrada Família vai para 30/12 quando o Natal cai num domingo', () => {
  assert.equal(celebracaoMovel('2022-12-30')?.id, 'sagrada-familia')
  assert.equal(celebracaoMovel('2027-12-26')?.id, 'sagrada-familia')
})

test('proximaDataMovel aponta para a próxima ocorrência (inclusive hoje)', () => {
  assert.equal(proximaDataMovel('pascoa', '2026-12-13'), '2027-03-28')
  assert.equal(proximaDataMovel('pascoa', '2027-03-28'), '2027-03-28')
  assert.equal(proximaDataMovel('cristo-rei', '2026-12-13'), '2027-11-21')
  assert.equal(proximaDataMovel('nao-existe', '2026-12-13'), null)
})

test('prevalece: móvel de grau maior vence a fixa; em empate a fixa fica', () => {
  const memoria = { nome: 'Santo X', tipo: 'Memória' }
  const festa = { nome: 'São João', tipo: 'Festa' }
  const solenidade = { nome: 'Anunciação', tipo: 'Solenidade' }
  const pentecostes = celebracaoMovel('2027-05-16')
  const sagradaFamilia = celebracaoMovel('2026-12-27')
  const imaculado = celebracaoMovel('2026-06-13')
  assert.equal(prevalece(memoria, pentecostes), pentecostes)
  assert.equal(prevalece(festa, sagradaFamilia), sagradaFamilia)
  assert.equal(prevalece(solenidade, pentecostes), solenidade)
  assert.equal(prevalece(memoria, imaculado), memoria)
  assert.equal(prevalece(null, imaculado), imaculado)
  assert.equal(prevalece(memoria, null), memoria)
  assert.equal(grauDoTipo('Comemoração'), 2)
})

test('todo `cristo` das celebrações móveis existe em data/vida-cristo.json', () => {
  const slugs = new Set(JSON.parse(readFileSync(new URL('../data/vida-cristo.json', import.meta.url))).map((v) => v.slug))
  for (const c of CELEBRACOES_MOVEIS) {
    for (const s of c.cristo || []) assert.ok(slugs.has(s), `${c.id} → ${s}`)
  }
})
