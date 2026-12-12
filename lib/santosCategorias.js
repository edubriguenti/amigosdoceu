// Categorias rápidas da galeria de santos (/santos). Lógica pura e client-safe:
// nada de JSON aqui, os dados entram por parâmetro (mesmo padrão de lib/busca.js).
// As categorias são derivadas dos campos que o santo já tem (tags, doutorIgreja,
// país, ordem); cadastrar um santo novo o coloca nas categorias sozinho.

export function normalizar(texto) {
  if (!texto) return ''
  return String(texto)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

const temTag = (santo, ...chaves) =>
  (santo.tags || []).some(t => chaves.includes(normalizar(t)))

export const CATEGORIAS = [
  { id: 'apostolos', rotulo: 'Apóstolos', icone: '🕊️', testa: s => temTag(s, 'apostolo', 'apostolos') },
  { id: 'martires', rotulo: 'Mártires', icone: '🔥', testa: s => temTag(s, 'martir', 'martires', 'protomartir') },
  { id: 'doutores', rotulo: 'Doutores da Igreja', icone: '📖', testa: s => s.doutorIgreja === true },
  { id: 'papas', rotulo: 'Papas', icone: '🗝️', testa: s => temTag(s, 'papa') },
  {
    id: 'misticos',
    rotulo: 'Místicos',
    icone: '✨',
    testa: s => (s.tags || []).some(t => normalizar(t).startsWith('mistic'))
  },
  {
    id: 'religiosos',
    rotulo: 'Ordens religiosas',
    icone: '🕯️',
    testa: s => Boolean(s.ordemReligiosa) && normalizar(s.ordemReligiosa) !== 'clero diocesano'
  },
  {
    id: 'brasil',
    rotulo: 'Brasil',
    icone: '🇧🇷',
    testa: s => normalizar(s.pais) === 'brasil' || temTag(s, 'brasil')
  }
]

const POR_ID = new Map(CATEGORIAS.map(c => [c.id, c]))

export function categoriaPorId(id) {
  return POR_ID.get(id) || null
}

/** Lê `?categoria=` da URL: devolve o id se existir, senão null. */
export function lerCategoriaDaQuery(valor) {
  const v = Array.isArray(valor) ? valor[0] : valor
  return typeof v === 'string' && POR_ID.has(v) ? v : null
}

export function categoriasDoSanto(santo) {
  return CATEGORIAS.filter(c => c.testa(santo)).map(c => c.id)
}

/** Santos da categoria; id nulo/desconhecido devolve a lista inteira. */
export function filtrarPorCategoria(santos, id) {
  const cat = categoriaPorId(id)
  return cat ? santos.filter(cat.testa) : santos
}

/** [{ id, rotulo, icone, total }] na ordem de CATEGORIAS. */
export function contarPorCategoria(santos) {
  return CATEGORIAS.map(({ id, rotulo, icone, testa }) => ({
    id,
    rotulo,
    icone,
    total: santos.filter(testa).length
  }))
}

/**
 * Opções de tag para o filtro, sem duplicatas por grafia ("Mistica"/"Mística" viram
 * uma só, com o rótulo acentuado). "Mártir" e "Mártires" seguem distintas: são
 * palavras diferentes. `filterSaints` compara sem acento, então o rótulo basta.
 */
export function opcoesDeTags(santos) {
  const mapa = new Map()
  for (const s of santos) {
    for (const tag of s.tags || []) {
      const chave = normalizar(tag)
      if (!chave) continue
      const atual = mapa.get(chave)
      // com acento, a forma NFD é mais longa: fica com a grafia acentuada
      if (!atual || tag.normalize('NFD').length > atual.normalize('NFD').length) {
        mapa.set(chave, tag)
      }
    }
  }
  return [...mapa.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}
