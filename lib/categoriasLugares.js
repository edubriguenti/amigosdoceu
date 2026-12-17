// Categorias rápidas de /igrejas e /aparicoes. Lógica pura e client-safe (sem JSON):
// os dados entram por parâmetro, como em lib/santosCategorias.js. As categorias derivam
// dos campos que cada item já tem (tipo, país, tags), então cadastrar um item novo o
// coloca nelas sozinho.

export function normalizar(texto) {
  if (!texto) return ''
  return String(texto)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

const temTag = (item, ...chaves) =>
  (item.tags || []).some(t => chaves.includes(normalizar(t)))

export const CATEGORIAS_IGREJAS = [
  { id: 'basilicas', rotulo: 'Basílicas', icone: '⛪', testa: i => normalizar(i.tipo) === 'basilica' },
  { id: 'catedrais', rotulo: 'Catedrais', icone: '🏛️', testa: i => normalizar(i.tipo) === 'catedral' },
  { id: 'santuarios', rotulo: 'Santuários', icone: '🕯️', testa: i => normalizar(i.tipo) === 'santuario' },
  { id: 'marianas', rotulo: 'Marianas', icone: '🌹', testa: i => temTag(i, 'mariana', 'aparicoes') },
  { id: 'peregrinacao', rotulo: 'Peregrinação', icone: '🐚', testa: i => temTag(i, 'peregrinacao') },
  { id: 'unesco', rotulo: 'Patrimônio UNESCO', icone: '🌍', testa: i => temTag(i, 'unesco') },
  {
    id: 'brasil',
    rotulo: 'Brasil',
    icone: '🇧🇷',
    testa: i => normalizar(i.pais) === 'brasil' || temTag(i, 'brasil')
  }
]

const AMERICAS = ['brasil', 'mexico']

export const CATEGORIAS_APARICOES = [
  { id: 'seculo-xx', rotulo: 'Século XX', icone: '🕊️', testa: a => temTag(a, 'seculo xx') },
  { id: 'seculo-xix', rotulo: 'Século XIX', icone: '🌅', testa: a => temTag(a, 'seculo xix') },
  {
    id: 'antes-de-1800',
    rotulo: 'Antes de 1800',
    icone: '📜',
    testa: a => temTag(a, 'seculo xvi', 'seculo xvii', 'seculo xviii', 'seculo xv')
  },
  {
    id: 'americas',
    rotulo: 'Américas',
    icone: '🌎',
    testa: a => temTag(a, ...AMERICAS)
  },
  {
    id: 'europa',
    rotulo: 'Europa',
    icone: '🌍',
    testa: a => !temTag(a, ...AMERICAS) && (a.tags || []).length > 0
  }
]

export function categoriaPorId(categorias, id) {
  return categorias.find(c => c.id === id) || null
}

/** Lê `?categoria=` da URL: devolve o id se existir na lista, senão null. */
export function lerCategoriaDaQuery(categorias, valor) {
  const v = Array.isArray(valor) ? valor[0] : valor
  return typeof v === 'string' && categorias.some(c => c.id === v) ? v : null
}

/** Itens da categoria; id nulo/desconhecido devolve a lista inteira. */
export function filtrarPorCategoria(categorias, itens, id) {
  const cat = categoriaPorId(categorias, id)
  return cat ? itens.filter(cat.testa) : itens
}

/** [{ id, rotulo, icone, total }] na ordem de `categorias`. */
export function contarPorCategoria(categorias, itens) {
  return categorias.map(({ id, rotulo, icone, testa }) => ({
    id,
    rotulo,
    icone,
    total: itens.filter(testa).length
  }))
}

/** Busca sem acento em nome, local, história e tags das aparições. */
export function buscarAparicoes(aparicoes, consulta) {
  const q = normalizar(consulta)
  if (!q) return aparicoes
  return aparicoes.filter(a =>
    [a.nome, a.local, a.data, a.historia, ...(a.tags || [])].some(campo => normalizar(campo).includes(q))
  )
}

/** Monta o href de uma galeria com `?q=` e `?categoria=` (só o que estiver preenchido). */
export function hrefDaGaleria(base, { q, categoria } = {}) {
  const params = new URLSearchParams()
  if (q && q.trim()) params.set('q', q.trim())
  if (categoria) params.set('categoria', categoria)
  const qs = params.toString()
  return qs ? `${base}?${qs}` : base
}
