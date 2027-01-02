// Links dos lugares sagrados (igrejas e aparições). Lógica pura e sem imports: vai ao navegador
// com a página do lugar e com o mapa. As regras que só rodam no build ficam em lib/fichaLugar.js.

export const hrefLugar = ({ tipo, slug }) => (tipo === 'igreja' ? `/igrejas/${slug}` : `/aparicoes/${slug}`)

/** Mapa geral aberto num lugar: `/mapa?lugar=igreja:<slug>`. */
export const hrefNoMapa = ({ tipo, slug }) => `/mapa?lugar=${tipo}:${slug}`

/** Lê `?lugar=` da URL: o local correspondente, ou null. */
export function lerLugarDaQuery(valor, locais) {
  const v = Array.isArray(valor) ? valor[0] : valor
  return (typeof v === 'string' && locais.find((l) => `${l.tipo}:${l.slug}` === v)) || null
}

/** Busca no Google Maps pelo nome do lugar: acha a entrada certa melhor que a coordenada. */
export function hrefGoogleMaps({ nome, local, linkGoogleMaps }) {
  if (linkGoogleMaps) return linkGoogleMaps
  return `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: [nome, local].filter(Boolean).join(', ') })}`
}
