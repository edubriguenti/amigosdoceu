/**
 * Metadados de SEO de `/igrejas/[slug]` e `/aparicoes/[slug]`: props prontas para `<SEO>`.
 * Lógica pura, sem JSON nem React; testada em `tests/fichaLugar.test.mjs`.
 */
import { SITE_URL, juntar, resumir, trilha } from './seoOracoes.js'

const absoluta = (imagem) => (imagem ? (imagem.startsWith('http') ? imagem : `${SITE_URL}${imagem}`) : undefined)

const coordenadas = ({ latitude, longitude }) =>
  Number.isFinite(latitude) && Number.isFinite(longitude) ? { geo: { '@type': 'GeoCoordinates', latitude, longitude } } : {}

export function seoIgreja(igreja) {
  const url = `${SITE_URL}/igrejas/${igreja.slug}`
  const description = resumir(igreja.descricao || `Conheça ${igreja.nome}.`)
  return {
    title: igreja.nome,
    description,
    url,
    type: 'article',
    image: igreja.imagem || '/images/site/og-image.jpg',
    keywords: juntar([igreja.nome, igreja.cidade, igreja.pais, igreja.estiloArquitetonico, igreja.tipo, 'igreja católica']),
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': ['CatholicChurch', 'LandmarksOrHistoricalBuildings'],
        name: igreja.nome,
        description: igreja.descricao,
        url,
        image: absoluta(igreja.imagem),
        address: { '@type': 'PostalAddress', addressLocality: igreja.cidade, addressCountry: igreja.pais },
        ...coordenadas(igreja),
        ...(igreja.capacidade ? { maximumAttendeeCapacity: igreja.capacidade } : {}),
        additionalProperty: [
          ['Construção', igreja.ano],
          ['Arquiteto', igreja.arquiteto],
          ['Estilo arquitetônico', igreja.estiloArquitetonico],
        ]
          .filter(([, value]) => value)
          .map(([name, value]) => ({ '@type': 'PropertyValue', name, value: String(value) })),
      },
      trilha('Igrejas', '/igrejas', igreja.nome, url),
    ],
  }
}

/** Artigo sobre o lugar. Não é `Event`: esse tipo é para eventos com data marcada, aos quais se pode ir. */
export function seoAparicao(aparicao) {
  const url = `${SITE_URL}/aparicoes/${aparicao.slug}`
  const description = resumir(aparicao.historia || `Aparição mariana em ${aparicao.local}.`)
  return {
    title: aparicao.nome,
    description,
    url,
    type: 'article',
    image: aparicao.imagem || '/images/site/og-image.jpg',
    keywords: juntar([aparicao.nome, aparicao.local, 'aparição mariana', 'nossa senhora', ...(aparicao.tags || [])]),
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: aparicao.nome,
        description,
        articleBody: aparicao.historia,
        articleSection: 'Aparições marianas',
        url,
        image: absoluta(aparicao.imagem),
        inLanguage: 'pt-BR',
        isAccessibleForFree: true,
        temporalCoverage: aparicao.data,
        contentLocation: { '@type': 'Place', name: aparicao.local, ...coordenadas(aparicao) },
        publisher: { '@type': 'Organization', name: 'Amigos do Céu', url: SITE_URL },
      },
      trilha('Aparições', '/aparicoes', aparicao.nome, url),
    ],
  }
}
