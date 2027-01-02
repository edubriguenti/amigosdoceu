// Dados das páginas de lugar (/igrejas/[slug] e /aparicoes/[slug]): ficha, temas, lugares
// próximos, sugestões e datas no calendário. Lógica pura: roda no getStaticProps, para a
// página não levar todos os lugares ao navegador.
import { normalizar } from './categoriasLugares.js'
import { valoresComLink, parecidosPor } from './fichaSanto.js'
import { FILTROS_IGREJAS } from './filtrosGaleria.js'
import { distanciaKm } from './geo.js'

const grupoIgreja = (key) => FILTROS_IGREJAS.find((g) => g.key === key)
const TEMAS_APARICAO = { key: 'tags', param: 'tema', rotulo: 'Tema', campo: 'tags' }

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
// Chaves de data/calendario-liturgico.json ("marco", sem cedilha).
const CHAVES_MESES = MESES.map(normalizar)

// Duas coordenadas a menos disso são o mesmo lugar (ex.: a aparição e o seu santuário).
const MESMO_LUGAR_KM = 1

const texto = (t) => (t ? [{ texto: String(t), href: null }] : [])

/** Linhas da ficha, só com o que está cadastrado: [{ rotulo, valores: [{ texto, href }] }]. */
export function montarFichaIgreja(igreja, igrejas) {
  const comLink = (key) => valoresComLink(igreja, igrejas, grupoIgreja(key), '/igrejas')
  return [
    { rotulo: 'Cidade', valores: normalizar(igreja.cidade) === normalizar(igreja.pais) ? [] : texto(igreja.cidade) },
    { rotulo: 'País', valores: comLink('paises') },
    { rotulo: 'Tipo', valores: comLink('tipos') },
    { rotulo: 'Construção', valores: texto(igreja.ano) },
    { rotulo: 'Estilo', valores: comLink('estilos') },
    { rotulo: 'Capacidade', valores: texto(igreja.capacidade && `${igreja.capacidade.toLocaleString('pt-BR')} pessoas`) },
    { rotulo: 'Arquiteto', valores: texto(igreja.arquiteto), larga: true },
  ].filter((l) => l.valores.length > 0)
}

export function montarFichaAparicao(aparicao) {
  // O local já está sob o título e no mapa.
  return [{ rotulo: 'Quando', valores: texto(aparicao.data), larga: true }].filter((l) => l.valores.length > 0)
}

export const temasDaIgreja = (igreja, igrejas) => valoresComLink(igreja, igrejas, grupoIgreja('tags'), '/igrejas')

/** /aparicoes não tem painel de filtros: o tema leva à busca por ele. */
export function temasDaAparicao(aparicao, aparicoes) {
  return valoresComLink(aparicao, aparicoes, TEMAS_APARICAO, '/aparicoes').map(({ texto: t, href }) => ({
    texto: t,
    href: href && `/aparicoes?${new URLSearchParams({ q: t })}`,
  }))
}

const temCoordenada = (l) => Number.isFinite(l.latitude) && Number.isFinite(l.longitude)

/** Igrejas e aparições no formato do mapa: [{ tipo, slug, nome, local, quando, imagem, latitude, longitude }]. */
export function montarLocais({ igrejas, aparicoes }) {
  const local = (tipo, x, quando) => ({
    tipo,
    slug: x.slug,
    nome: x.nome,
    local: x.local || null,
    quando: quando || null,
    imagem: x.imagem || null,
    latitude: x.latitude,
    longitude: x.longitude,
  })
  return [
    ...igrejas.filter(temCoordenada).map((i) => local('igreja', i, i.ano && `Construção: ${i.ano}`)),
    ...aparicoes.filter(temCoordenada).map((a) => local('aparicao', a, a.data)),
  ]
}

/** 0,4 → "a menos de 1 km"; 7,6 → "a 8 km"; 1234 → "a 1.234 km" (em linha reta). */
export function textoDistancia(km) {
  return km < 1 ? 'a menos de 1 km' : `a ${Math.round(km).toLocaleString('pt-BR')} km`
}

/**
 * Lugares mais próximos, do mais perto ao mais longe, até `raioKm`. `excluir` recebe refs
 * `tipo:slug` já mostradas na página. Uma aparição e o seu santuário são o mesmo lugar: só um
 * deles entra na lista, e nenhum quando é o próprio lugar da página.
 */
export function lugaresProximos({ tipo, slug }, locais, { excluir = [], limite = 3, raioKm = 800 } = {}) {
  const alvo = locais.find((l) => l.tipo === tipo && l.slug === slug)
  if (!alvo) return []
  const fora = new Set(excluir)
  const km = (a, b) => distanciaKm(a.latitude, a.longitude, b.latitude, b.longitude)
  const saida = []
  const candidatos = locais
    .filter((l) => l !== alvo && !fora.has(`${l.tipo}:${l.slug}`))
    .map((l) => ({ ...l, km: km(alvo, l) }))
    .filter((l) => l.km <= raioKm && l.km >= MESMO_LUGAR_KM)
    .sort((a, b) => a.km - b.km)
  for (const l of candidatos) {
    if (saida.length === limite) break
    if (saida.some((s) => km(s, l) < MESMO_LUGAR_KM)) continue
    saida.push({ ...l, distancia: textoDistancia(l.km) })
  }
  return saida
}

/** Igrejas com algo em comum: [{ slug, nome, imagem, motivos }]. */
export const igrejasParecidas = (slug, igrejas, opcoes) => parecidosPor(slug, igrejas, { defs: FILTROS_IGREJAS, ...opcoes })

export const aparicoesParecidas = (slug, aparicoes, opcoes) => parecidosPor(slug, aparicoes, { defs: [TEMAS_APARICAO], ...opcoes })

/**
 * Celebrações de data fixa que citam o lugar: [{ mes, dia, data: "13 de maio", nome, tipo }].
 * `campo` é 'igrejas' ou 'aparicoes'.
 */
export function celebracoesDoLugar(campo, slug, calendario) {
  return CHAVES_MESES.flatMap((chave, i) =>
    Object.entries(calendario[chave] || {})
      .filter(([, c]) => c[campo]?.includes(slug))
      .map(([dia, c]) => ({ mes: i + 1, dia: Number(dia), data: `${dia} de ${MESES[i]}`, nome: c.nome, tipo: c.tipo }))
  )
}
