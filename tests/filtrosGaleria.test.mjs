import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  FILTROS_SANTOS,
  FILTROS_IGREJAS,
  ORDENS_SANTOS,
  ORDENS_IGREJAS,
  alternarFiltro,
  aplicarFiltros,
  contarOpcoes,
  filtrosAtivos,
  hrefDaGaleria,
  lerFiltrosDaQuery,
  lerOrdemDaQuery,
  montarGrupos
} from '../lib/filtrosGaleria.js'
import { nomeParaOrdenar, ordenar, searchChurches, searchSaints } from '../lib/searchUtils.js'

const ler = f => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'))
const santos = ler('santos.json')
const igrejas = ler('igrejas.json')
const gruposSantos = montarGrupos(santos, FILTROS_SANTOS)
const gruposIgrejas = montarGrupos(igrejas, FILTROS_IGREJAS)

test('busca: todas as palavras, em qualquer ordem e sem acento', () => {
  const nomes = q => searchSaints(santos, q).map(s => s.slug)
  assert.ok(nomes('francisco assis').includes('sao-francisco-de-assis'))
  assert.deepEqual(nomes('ASSIS  francisco'), nomes('francisco assis'))
  assert.equal(searchSaints(santos, '  ').length, santos.length)
  assert.equal(nomes('francisco zzzz').length, 0)
  assert.ok(searchChurches(igrejas, 'gotico franca').length > 0)
})

test('ordem por nome ignora o tratamento', () => {
  assert.equal(nomeParaOrdenar('São Padre Pio de Pietrelcina'), 'Pio de Pietrelcina')
  assert.equal(nomeParaOrdenar('Santos Cirilo e Metódio'), 'Cirilo e Metódio')
  assert.equal(nomeParaOrdenar('Santuário de Fátima'), 'Santuário de Fátima')
  const nomes = ordenar([{ nome: 'São Bento' }, { nome: 'Santa Rita' }, { nome: 'Santo Agostinho' }], 'nome').map(s => s.nome)
  assert.deepEqual(nomes, ['Santo Agostinho', 'São Bento', 'Santa Rita'])
})

test('ordem por canonização: sem data vai para o fim nos dois sentidos', () => {
  const lista = [
    { nome: 'x' },
    { nome: 'b', dataCanonizacao: '2002' },
    { nome: 'c', dataCanonizacao: 'Pré-Congregação' },
    { nome: 'd', dataCanonizacao: '1228' }
  ]
  assert.deepEqual(ordenar(lista, 'canonizacao-asc').map(s => s.nome), ['c', 'd', 'b', 'x'])
  assert.deepEqual(ordenar(lista, 'canonizacao').map(s => s.nome), ['b', 'd', 'c', 'x'])
})

test('toda ordem oferecida funciona e não muda a lista original', () => {
  for (const [itens, ordens] of [[santos, ORDENS_SANTOS], [igrejas, ORDENS_IGREJAS]]) {
    const antes = itens.map(i => i.slug)
    for (const { value } of ordens) assert.equal(ordenar(itens, value).length, itens.length)
    assert.deepEqual(itens.map(i => i.slug), antes)
    // cada ordem tem um comparador próprio: a inversa começa por outro item
    for (let i = 0; i < ordens.length; i += 2) {
      assert.notEqual(ordenar(itens, ordens[i].value)[0], ordenar(itens, ordens[i + 1].value)[0], ordens[i].value)
    }
  }
})

test('grupos juntam grafias da mesma coisa', () => {
  const [tags] = montarGrupos([{ tags: ['Mistica'] }, { tags: ['Mártires'] }, { tags: ['Mártir'] }], [FILTROS_SANTOS[3]])
  assert.deepEqual(tags.opcoes, [{ id: 'martir', rotulo: 'Mártir' }, { id: 'mistico', rotulo: 'Místico' }])
  assert.equal(aplicarFiltros([{ tags: ['Mártires'] }, { tags: ['Papa'] }], FILTROS_SANTOS, { tags: ['martir'] }).length, 1)
})

test('períodos em ordem cronológica, com "Medieval" dentro de Idade Média', () => {
  const periodos = gruposSantos.find(g => g.key === 'periodos').opcoes.map(o => o.rotulo)
  assert.deepEqual(periodos.slice(0, 6), [
    'Antiguidade', 'Antiguidade Tardia', 'Idade Média', 'Renascimento', 'Idade Moderna', 'Contemporâneo'
  ])
  assert.ok(!periodos.includes('Medieval'))
})

test('dados reais: ids únicos, e a contagem de cada opção é o que ela mostra', () => {
  for (const [itens, grupos] of [[santos, gruposSantos], [igrejas, gruposIgrejas]]) {
    const contagens = contarOpcoes(itens, grupos)
    for (const g of grupos) {
      assert.equal(new Set(g.opcoes.map(o => o.id)).size, g.opcoes.length, g.key)
      for (const o of g.opcoes) {
        const n = aplicarFiltros(itens, grupos, { [g.key]: [o.id] }).length
        assert.ok(n > 0, `${g.key}: ${o.id}`)
        assert.equal(contagens[g.key][o.id], n)
      }
    }
  }
})

test('contagem considera os outros grupos, mas não o próprio', () => {
  const itens = [
    { pais: 'Itália', periodo: 'Medieval' },
    { pais: 'Brasil', periodo: 'Contemporâneo' }
  ]
  const c = contarOpcoes(itens, FILTROS_SANTOS, { paises: ['italia'] })
  assert.deepEqual(c.paises, { italia: 1, brasil: 1 })
  assert.deepEqual(c.periodos, { 'idade media': 1 })
})

test('alternarFiltro liga, desliga e remove o grupo vazio', () => {
  const um = alternarFiltro({}, 'paises', 'italia')
  assert.deepEqual(um, { paises: ['italia'] })
  assert.deepEqual(alternarFiltro(um, 'paises', 'brasil'), { paises: ['italia', 'brasil'] })
  assert.deepEqual(alternarFiltro(um, 'paises', 'italia'), {})
  assert.deepEqual(filtrosAtivos(gruposSantos, um), [{ key: 'paises', id: 'italia', rotulo: 'Itália' }])
})

test('ida e volta pela URL', () => {
  const filtros = { paises: ['italia', 'brasil'], tags: ['martir'] }
  const href = hrefDaGaleria('/santos', { grupos: gruposSantos, filtros, ordens: ORDENS_SANTOS, ordem: 'popularidade' })
  assert.equal(href, '/santos?pais=italia&pais=brasil&tema=martir&ordenar=popularidade')
  assert.deepEqual(lerFiltrosDaQuery(gruposSantos, { pais: ['italia', 'brasil'], tema: 'martir' }), filtros)
  assert.deepEqual(lerFiltrosDaQuery(gruposSantos, { pais: ['Itália', 'atlantida'], tema: 'Mártires' }), {
    paises: ['italia'],
    tags: ['martir']
  })
  assert.deepEqual(lerFiltrosDaQuery(gruposSantos, {}), {})
  assert.equal(lerOrdemDaQuery(ORDENS_SANTOS, 'x'), 'nome')
  assert.equal(lerOrdemDaQuery(ORDENS_SANTOS, 'canonizacao'), 'canonizacao')
  assert.equal(hrefDaGaleria('/santos', { ordens: ORDENS_SANTOS, ordem: 'nome' }), '/santos')
})

test('parâmetros da URL não colidem entre si', () => {
  for (const defs of [FILTROS_SANTOS, FILTROS_IGREJAS]) {
    const params = ['q', 'categoria', 'ordenar', ...defs.map(d => d.param)]
    assert.equal(new Set(params).size, params.length)
  }
})
