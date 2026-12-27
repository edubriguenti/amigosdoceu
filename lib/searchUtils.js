// Busca e ordenação das galerias de santos e igrejas. Lógica pura (sem JSON).
// Os filtros do painel ficam em lib/filtrosGaleria.js.
import { normalizar } from './categoriasLugares.js'

// Todas as palavras precisam aparecer, em qualquer campo e em qualquer ordem:
// "francisco assis" acha "São Francisco de Assis".
function buscarNosCampos(itens, consulta, campos) {
  const termos = normalizar(consulta).split(/\s+/).filter(Boolean)
  if (termos.length === 0) return itens
  return itens.filter((item) => {
    const texto = campos(item).flat().map(normalizar).join('\n')
    return termos.every((t) => texto.includes(t))
  })
}

export function searchSaints(santos, consulta) {
  return buscarNosCampos(santos, consulta, (s) => [
    s.nome, s.descricao, s.tags, s.pais, s.ordemReligiosa, s.padroeiro, s.periodo,
  ])
}

export function searchChurches(igrejas, consulta) {
  return buscarNosCampos(igrejas, consulta, (i) => [
    i.nome, i.descricao, i.tags, i.pais, i.cidade, i.local, i.estiloArquitetonico, i.tipo, i.arquiteto,
  ])
}

/** Nome sem o tratamento, para ordenar "São Bento" em B e não em S. */
export function nomeParaOrdenar(nome) {
  return String(nome || '').replace(/^((são|santos?|santas?|beat[oa]|frei|padre)\s+)+/i, '')
}

const porNome = (a, b) => nomeParaOrdenar(a.nome).localeCompare(nomeParaOrdenar(b.nome), 'pt-BR')

// Ordena por número; quem não tem o valor vai para o fim nos dois sentidos.
function porNumero(valor, sentido) {
  return (a, b) => {
    const va = valor(a)
    const vb = valor(b)
    if (va === null || vb === null) return va === vb ? porNome(a, b) : va === null ? 1 : -1
    return sentido * (va - vb) || porNome(a, b)
  }
}

const numeroOuNull = (v) => (Number.isFinite(v) ? v : null)

// "1506-1626" → 1506
const primeiroAno = (texto) => {
  const achado = String(texto || '').match(/\d+/)
  return achado ? Number(achado[0]) : null
}

// "Pré-Congregação" é anterior a qualquer canonização com ano.
const anoCanonizacao = (s) =>
  normalizar(s.dataCanonizacao).startsWith('pre-congregacao') ? 0 : primeiroAno(s.dataCanonizacao)

const COMPARADORES = {
  nome: porNome,
  'nome-desc': (a, b) => porNome(b, a),
  popularidade: porNumero((s) => numeroOuNull(s.popularidade), -1),
  'popularidade-asc': porNumero((s) => numeroOuNull(s.popularidade), 1),
  canonizacao: porNumero(anoCanonizacao, -1),
  'canonizacao-asc': porNumero(anoCanonizacao, 1),
  capacidade: porNumero((i) => numeroOuNull(i.capacidade), -1),
  'capacidade-asc': porNumero((i) => numeroOuNull(i.capacidade), 1),
  ano: porNumero((i) => primeiroAno(i.ano), 1),
  'ano-desc': porNumero((i) => primeiroAno(i.ano), -1),
}

/** Cópia ordenada; ordem desconhecida mantém a sequência original. */
export function ordenar(itens, ordem) {
  const comparar = COMPARADORES[ordem]
  return comparar ? [...itens].sort(comparar) : [...itens]
}
