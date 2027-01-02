/**
 * Props das páginas de lugar (server-only: use em getStaticProps). Junta os JSONs às regras
 * puras de lib/fichaLugar.js.
 */
import igrejas from '../data/igrejas.json'
import aparicoes from '../data/aparicoes.json'
import calendario from '../data/calendario-liturgico.json'
import { resumoFigurinha } from './albumData'
import { getRelacionadas } from './relacoes'
import {
  aparicoesParecidas,
  celebracoesDoLugar,
  igrejasParecidas,
  lugaresProximos,
  montarFichaAparicao,
  montarFichaIgreja,
  montarLocais,
  temasDaAparicao,
  temasDaIgreja,
} from './fichaLugar'

const LOCAIS = montarLocais({ igrejas, aparicoes })

export const getLocais = () => LOCAIS

/** `tipo`: 'igreja' | 'aparicao'. Devolve { item, dados } ou null. */
export function getPaginaLugar(tipo, slug) {
  const ehIgreja = tipo === 'igreja'
  const itens = ehIgreja ? igrejas : aparicoes
  const item = itens.find((i) => i.slug === slug)
  if (!item) return null

  const relacionadas = getRelacionadas(tipo, slug)
  // Cada lugar aparece uma vez só na página: conexões, depois vizinhos, depois sugestões.
  const ligados = relacionadas.flatMap((g) => g.itens.map((i) => `${i.tipo}:${i.slug}`))
  const proximos = lugaresProximos({ tipo, slug }, LOCAIS, { excluir: ligados })
  const excluir = [...ligados, ...proximos.map((l) => `${l.tipo}:${l.slug}`)]
    .filter((ref) => ref.startsWith(`${tipo}:`))
    .map((ref) => ref.slice(tipo.length + 1))

  return {
    item,
    dados: {
      lugar: LOCAIS.find((l) => l.tipo === tipo && l.slug === slug) || null,
      ficha: ehIgreja ? montarFichaIgreja(item, igrejas) : montarFichaAparicao(item),
      temas: ehIgreja ? temasDaIgreja(item, igrejas) : temasDaAparicao(item, aparicoes),
      celebracoes: celebracoesDoLugar(ehIgreja ? 'igrejas' : 'aparicoes', slug, calendario),
      figurinha: resumoFigurinha(tipo, slug),
      relacionadas,
      proximos,
      parecidos: (ehIgreja ? igrejasParecidas : aparicoesParecidas)(slug, itens, { excluir }),
    },
  }
}
