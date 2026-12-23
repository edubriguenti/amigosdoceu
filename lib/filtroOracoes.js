// Lógica pura e client-safe de /oracoes e /novenas: categorias com contagem e busca sem acento.
// Os dados entram por parâmetro; a categoria vai para a URL como um id sem acento/espaço.
import { normalizar } from './categoriasLugares.js'
import { iconeDaCategoria } from './iconesCategoria.js'

export function idDaCategoria(nome) {
  return normalizar(nome).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

/** [{ id, rotulo, icone, total }] na ordem em que as categorias aparecem nos itens. */
export function categoriasDe(itens) {
  const porNome = new Map()
  for (const { categoria } of itens) porNome.set(categoria, (porNome.get(categoria) || 0) + 1)
  return [...porNome].map(([nome, total]) => ({
    id: idDaCategoria(nome),
    rotulo: nome,
    icone: iconeDaCategoria(nome),
    total
  }))
}

/**
 * Filtra por categoria (id) e por termos. Todos os termos precisam aparecer, em qualquer ordem,
 * no nome, descrição, texto da prece ou tags, ignorando acentos e maiúsculas.
 */
export function filtrarPrecesPor(itens, { consulta = '', categoria = null } = {}) {
  const termos = normalizar(consulta).split(/\s+/).filter(Boolean)
  return itens.filter(item => {
    if (categoria && idDaCategoria(item.categoria) !== categoria) return false
    const campos = normalizar([item.nome, item.descricao, item.texto, ...(item.tags || [])].join(' '))
    return termos.every(t => campos.includes(t))
  })
}
