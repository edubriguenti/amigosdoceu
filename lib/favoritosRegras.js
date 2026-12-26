// Regras puras dos favoritos e das listas pessoais (sem React nem localStorage).
// Guarda-se só a identidade do item ({ slug, nome, addedAt }): imagem e textos vêm do
// catálogo atual, na página. Itens antigos, gravados inteiros, continuam valendo.

export const TIPOS_FAVORITOS = [
  { id: 'santos', rotulo: 'Santos', icone: '✨', href: (slug) => `/santos/${encodeURIComponent(slug)}` },
  { id: 'igrejas', rotulo: 'Igrejas', icone: '⛪', href: (slug) => `/igrejas/${encodeURIComponent(slug)}` },
  { id: 'aparicoes', rotulo: 'Aparições', icone: '🌹', href: (slug) => `/aparicoes/${encodeURIComponent(slug)}` },
  { id: 'oracoes', rotulo: 'Orações', icone: '🙏', href: (slug) => `/oracoes/${encodeURIComponent(slug)}` },
  { id: 'conexoes', rotulo: 'Conexões da Bíblia', icone: '🔗', href: (slug) => `/conexoes?ref=${encodeURIComponent(slug)}` },
]

const IDS = TIPOS_FAVORITOS.map((t) => t.id)
export const tipoFavorito = (id) => TIPOS_FAVORITOS.find((t) => t.id === id) || null

const ehObjeto = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v)
const texto = (v) => (typeof v === 'string' ? v : '')
const chave = (item) => `${item.tipo}:${item.slug}`

function semRepetir(itens, chaveDe) {
  const vistos = new Set()
  return itens.filter((i) => {
    const k = chaveDe(i)
    if (vistos.has(k)) return false
    vistos.add(k)
    return true
  })
}

const itensValidos = (v) =>
  (Array.isArray(v) ? v : []).filter((i) => ehObjeto(i) && texto(i.slug)).map((i) => ({ ...i, nome: texto(i.nome) || i.slug }))

export function normalizarFavoritos(bruto) {
  const b = ehObjeto(bruto) ? bruto : {}
  const saida = {}
  for (const id of IDS) {
    // Orações já foram gravadas por engano na chave "undefined" (o botão não passava o tipo).
    const itens = id === 'oracoes' ? [...itensValidos(b.oracoes), ...itensValidos(b.undefined)] : itensValidos(b[id])
    saida[id] = semRepetir(itens, (i) => i.slug)
  }
  return saida
}

export function normalizarListas(bruto) {
  const listas = (Array.isArray(bruto) ? bruto : [])
    .filter((l) => ehObjeto(l) && l.id != null && texto(l.nome).trim())
    .map((l) => ({
      ...l,
      id: String(l.id),
      descricao: texto(l.descricao),
      items: semRepetir(itensValidos(l.items).filter((i) => IDS.includes(i.tipo)), chave),
    }))
  return semRepetir(listas, (l) => l.id)
}

export const normalizarEstado = (bruto) => ({
  favoritos: normalizarFavoritos(bruto?.favoritos),
  listas: normalizarListas(bruto?.listas),
})

export const ESTADO_VAZIO = Object.freeze(normalizarEstado(null))

const compactar = (item, em) => ({ slug: item.slug, nome: item.nome || item.slug, addedAt: em })

export const temFavorito = (estado, tipo, slug) => (estado.favoritos[tipo] || []).some((i) => i.slug === slug)

export function alternarFavorito(estado, tipo, item, em) {
  if (!IDS.includes(tipo) || !item?.slug) return estado
  const atuais = estado.favoritos[tipo]
  const novos = temFavorito(estado, tipo, item.slug)
    ? atuais.filter((i) => i.slug !== item.slug)
    : [...atuais, compactar(item, em)]
  return { ...estado, favoritos: { ...estado.favoritos, [tipo]: novos } }
}

export const contarFavoritos = (favoritos) => IDS.reduce((n, id) => n + (favoritos[id]?.length || 0), 0)

export function criarLista(estado, { id, nome, descricao = '' }, em) {
  const limpo = texto(nome).trim()
  if (!limpo) return estado
  return { ...estado, listas: [...estado.listas, { id, nome: limpo, descricao: texto(descricao).trim(), items: [], createdAt: em }] }
}

const mudarLista = (estado, id, fn) => ({ ...estado, listas: estado.listas.map((l) => (l.id === id ? fn(l) : l)) })

export function editarLista(estado, id, { nome, descricao }) {
  const limpo = texto(nome).trim()
  return limpo ? mudarLista(estado, id, (l) => ({ ...l, nome: limpo, descricao: texto(descricao).trim() })) : estado
}

export function alternarNaLista(estado, id, tipo, item, em) {
  if (!IDS.includes(tipo) || !item?.slug) return estado
  return mudarLista(estado, id, (l) => {
    const tem = l.items.some((i) => i.tipo === tipo && i.slug === item.slug)
    return {
      ...l,
      items: tem
        ? l.items.filter((i) => !(i.tipo === tipo && i.slug === item.slug))
        : [...l.items, { tipo, ...compactar(item, em) }],
    }
  })
}

/**
 * União de dois estados, sem perder nada de nenhum: a ordem e os nomes de `base` prevalecem.
 * Serve para restaurar uma cópia e para desfazer uma remoção.
 */
export function mesclar(base, extra) {
  const favoritos = {}
  for (const id of IDS) favoritos[id] = semRepetir([...base.favoritos[id], ...extra.favoritos[id]], (i) => i.slug)
  const listas = base.listas.map((l) => {
    const outra = extra.listas.find((o) => o.id === l.id)
    return outra ? { ...l, items: semRepetir([...l.items, ...outra.items], chave) } : l
  })
  return { favoritos, listas: [...listas, ...extra.listas.filter((o) => !base.listas.some((l) => l.id === o.id))] }
}

/** Lê uma cópia exportada. Devolve o estado, ou null se o arquivo não for uma cópia de favoritos. */
export function lerCopia(conteudo) {
  let bruto
  try {
    bruto = JSON.parse(conteudo)
  } catch {
    return null
  }
  if (!ehObjeto(bruto) || (!ehObjeto(bruto.favoritos) && !Array.isArray(bruto.listas))) return null
  const estado = normalizarEstado(bruto)
  return contarFavoritos(estado.favoritos) || estado.listas.length ? estado : null
}

export function comoTexto({ favoritos, listas }, detalheDe = () => '') {
  const linha = (tipo, item) => {
    const detalhe = detalheDe(tipo, item.slug)
    return `- ${item.nome}${detalhe ? ` (${detalhe})` : ''}`
  }
  const blocos = TIPOS_FAVORITOS.filter((t) => favoritos[t.id].length).map(
    (t) => `${t.icone} ${t.rotulo.toUpperCase()}\n${favoritos[t.id].map((i) => linha(t.id, i)).join('\n')}`
  )
  for (const l of listas) {
    blocos.push([`📋 ${l.nome.toUpperCase()}`, l.descricao, ...l.items.map((i) => linha(i.tipo, i))].filter(Boolean).join('\n'))
  }
  return `MEUS FAVORITOS - AMIGOS DO CÉU\n\n${blocos.join('\n\n')}\n`
}
