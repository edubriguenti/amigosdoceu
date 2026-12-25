/**
 * Regras puras da página Vida de Cristo (sem React nem JSON): fases, progresso e links.
 *
 * As fases são as páginas do Álbum Sagrado que listam figurinhas `cristo:` (data/album/album.json),
 * para que a página e o álbum contem a mesma história com a mesma divisão.
 */
export const BASE_VIDA_CRISTO = '/vida-de-cristo'

const PREFIXO = 'cristo:'

/** Link de um evento. `apresentacao` liga o modo apresentação a partir dele. */
export function hrefEvento(slug, { apresentacao = false } = {}) {
  if (!slug) return BASE_VIDA_CRISTO
  return `${BASE_VIDA_CRISTO}?evento=${encodeURIComponent(slug)}${apresentacao ? '&apresentacao=1' : ''}`
}

/** Slug de evento válido em `?evento=`, ou null. */
export function lerEventoDaQuery(eventos, valor) {
  return typeof valor === 'string' && eventos.some((e) => e.slug === valor) ? valor : null
}

/** Links antigos usavam `#<slug>`: devolve o slug quando o hash é de um evento. */
export function lerEventoDoHash(eventos, hash) {
  if (typeof hash !== 'string' || !hash.startsWith('#')) return null
  return lerEventoDaQuery(eventos, hash.slice(1))
}

/**
 * Agrupa os eventos em fases, na ordem dos eventos. Um evento que o álbum ainda não lista
 * entra na fase do evento anterior, para nunca sumir da página.
 * @returns {{ id, titulo, icone, descricao, slugs: string[] }[]}
 */
export function agruparPorFase(eventos, paginasDoAlbum) {
  const paginas = paginasDoAlbum.filter((p) => p.figurinhas?.some((ref) => ref.startsWith(PREFIXO)))
  const faseDe = new Map()
  paginas.forEach((p) => p.figurinhas.forEach((ref) => {
    if (ref.startsWith(PREFIXO)) faseDe.set(ref.slice(PREFIXO.length), p.slug)
  }))
  const grupos = new Map(
    paginas.map((p) => [p.slug, { id: p.slug, titulo: p.titulo, icone: p.icone, descricao: p.descricao, slugs: [] }])
  )
  let atual = paginas[0]?.slug
  eventos.forEach((e) => {
    atual = faseDe.get(e.slug) ?? atual
    grupos.get(atual)?.slugs.push(e.slug)
  })
  return [...grupos.values()].filter((g) => g.slugs.length)
}

/** Slugs vizinhos na ordem dos eventos (null nas pontas). */
export function vizinhos(eventos, slug) {
  const i = eventos.findIndex((e) => e.slug === slug)
  if (i < 0) return { indice: -1, anterior: null, proximo: null }
  return { indice: i, anterior: eventos[i - 1]?.slug ?? null, proximo: eventos[i + 1]?.slug ?? null }
}
