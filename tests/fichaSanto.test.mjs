import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { anoIso, montarFicha, relacoesDoSanto, santosParecidos, temasDoSanto, textoData } from '../lib/fichaSanto.js'
import { FILTROS_SANTOS, aplicarFiltros, lerFiltrosDaQuery, montarGrupos } from '../lib/filtrosGaleria.js'
import { filtrarPadroados, montarPadroados } from '../lib/padroeiros.js'

const santos = JSON.parse(readFileSync(new URL('../data/santos.json', import.meta.url), 'utf8'))
const santo = (slug) => santos.find((s) => s.slug === slug)

test('datas: aproximadas por extenso; JSON-LD só com ano certo', () => {
  assert.equal(textoData('~256'), 'por volta de 256')
  assert.equal(textoData('~1 a.C.'), 'por volta de 1 a.C.')
  assert.equal(textoData('1181'), '1181')
  assert.equal(textoData(undefined), '')
  assert.equal(anoIso('354'), '0354')
  assert.equal(anoIso('~256'), undefined)
  assert.equal(anoIso('século I'), undefined)
})

test('ficha mostra só o que está cadastrado', () => {
  const rotulos = (slug) => montarFicha(santo(slug), santos).map((l) => l.rotulo)
  assert.deepEqual(rotulos('sao-miguel-arcanjo'), ['Período', 'Padroados'])
  assert.ok(rotulos('sao-francisco-de-assis').includes('Ordem ou estado'))
  assert.deepEqual(montarFicha({ slug: 'x', nome: 'X' }, santos), [])
})

test('dados reais: todo link da ficha e dos temas leva a uma lista com o próprio santo', () => {
  const grupos = montarGrupos(santos, FILTROS_SANTOS)
  const padroados = montarPadroados(santos)
  for (const s of santos) {
    const links = [...montarFicha(s, santos).flatMap((l) => l.valores), ...temasDoSanto(s, santos)].filter((v) => v.href)
    for (const { href } of links) {
      const url = new URL(href, 'https://x')
      if (url.pathname === '/padroeiros') {
        const lista = filtrarPadroados(padroados, url.searchParams.get('q'))
        assert.ok(lista.some((t) => t.santos.some((x) => x.slug === s.slug)), `${s.slug}: ${href}`)
      } else {
        const filtros = lerFiltrosDaQuery(grupos, Object.fromEntries(url.searchParams))
        assert.equal(Object.keys(filtros).length, 1, href)
        const lista = aplicarFiltros(santos, grupos, filtros)
        assert.ok(lista.length > 1 && lista.includes(s), `${s.slug}: ${href}`)
      }
    }
  }
})

test('relações aparecem nos dois lados, com o rótulo de cada lado', () => {
  const rotulo = (de, para) => relacoesDoSanto(de, santos).find((r) => r.slug === para)?.rotulo
  assert.equal(rotulo('sao-padre-pio', 'sao-joao-paulo-ii'), 'Foi canonizado por')
  assert.equal(rotulo('sao-joao-paulo-ii', 'sao-padre-pio'), 'Canonizou')
  assert.equal(relacoesDoSanto('frei-galvao', santos).length, 2)
})

test('parecidos: característica rara vale mais, exclui os indicados e não usa só o período', () => {
  const base = [
    { slug: 'a', nome: 'A', pais: 'Itália', periodo: 'P', padroeiro: ['Músicos'] },
    { slug: 'b', nome: 'B', pais: 'Itália', periodo: 'P' },
    { slug: 'c', nome: 'C', pais: 'Peru', periodo: 'P', padroeiro: ['Musicos'] },
    { slug: 'd', nome: 'D', pais: 'Itália' },
    { slug: 'e', nome: 'E', pais: 'Chile', periodo: 'P' },
  ]
  const r = santosParecidos('a', base, { limite: 9 })
  assert.deepEqual(r.map((s) => s.slug), ['c', 'b', 'd'])
  assert.deepEqual(r.map((s) => s.motivos), [['Músicos', 'P'], ['Itália', 'P'], ['Itália']])
  assert.deepEqual(santosParecidos('a', base, { excluir: ['c'] }).map((s) => s.slug), ['b', 'd'])
  // país e padroado iguais não valem em dobro
  const dobro = [
    { slug: 'a', nome: 'A', pais: 'França', padroeiro: ['França'], tags: ['Poeta'] },
    { slug: 'b', nome: 'B', pais: 'França', padroeiro: ['França'] },
    { slug: 'c', nome: 'C', tags: ['Poeta'] },
    { slug: 'd', nome: 'D', pais: 'França' },
  ]
  assert.equal(santosParecidos('a', dobro)[0].slug, 'b')
  assert.deepEqual(santosParecidos('a', dobro)[0].motivos, ['França'])
  assert.deepEqual(santosParecidos('nao-existe', base), [])
})

test('dados reais: todo santo leva a pelo menos outro santo, com motivo e sem repetição', () => {
  for (const s of santos) {
    const relacoes = relacoesDoSanto(s.slug, santos).map((r) => r.slug)
    const parecidos = santosParecidos(s.slug, santos, { excluir: relacoes })
    assert.ok(relacoes.length + parecidos.length > 0, s.slug)
    assert.ok(parecidos.every((p) => p.motivos.length > 0 && p.slug !== s.slug && !relacoes.includes(p.slug)), s.slug)
  }
})
