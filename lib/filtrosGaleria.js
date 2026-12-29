// Filtros, ordenação e URL das galerias (/santos e /igrejas). Lógica pura e client-safe
// (sem JSON): os dados entram por parâmetro, como em lib/categoriasLugares.js.
//
// Um filtro escolhido é guardado pelo id (valor sem acento, em minúsculas), que também é o
// que vai para a URL: { paises: ['italia'], tags: ['martir'] }. Dentro do grupo vale "ou";
// entre grupos, "e".
import { normalizar } from './categoriasLugares.js'

// Grafias diferentes da mesma coisa nos dados → id único, com o rótulo a mostrar.
const APELIDOS_TAGS = {
  martires: 'martir',
  protomartir: 'martir',
  apostolos: 'apostolo',
  monges: 'monge',
  pescadores: 'pescador',
  mistica: 'mistico',
  misticos: 'mistico',
  religiosa: 'religioso',
  fundadora: 'fundador',
  'doutora da igreja': 'doutor da igreja',
}

/** Grupos do painel, na ordem em que aparecem. `ordem` fixa a sequência das opções. */
export const FILTROS_SANTOS = [
  { key: 'paises', param: 'pais', rotulo: 'País', campo: 'pais' },
  {
    key: 'periodos',
    param: 'periodo',
    rotulo: 'Período',
    campo: 'periodo',
    apelidos: { medieval: 'idade media' },
    ordem: ['antiguidade', 'antiguidade tardia', 'idade media', 'renascimento', 'idade moderna', 'contemporaneo'],
  },
  {
    key: 'ordensReligiosas',
    param: 'ordem',
    rotulo: 'Ordem religiosa ou estado de vida',
    campo: 'ordemReligiosa',
    apelidos: { monges: 'monge', leigas: 'leiga' },
  },
  { key: 'tags', param: 'tema', rotulo: 'Tema', campo: 'tags', apelidos: APELIDOS_TAGS, rotulos: { mistico: 'Místico' } },
]

export const FILTROS_IGREJAS = [
  { key: 'paises', param: 'pais', rotulo: 'País', campo: 'pais' },
  { key: 'tipos', param: 'tipo', rotulo: 'Tipo', campo: 'tipo' },
  { key: 'estilos', param: 'estilo', rotulo: 'Estilo arquitetônico', campo: 'estiloArquitetonico' },
  { key: 'tags', param: 'tema', rotulo: 'Tema', campo: 'tags' },
]

/** A primeira opção é a padrão e não vai para a URL. */
export const ORDENS_SANTOS = [
  { value: 'nome', label: 'Nome (A-Z)' },
  { value: 'nome-desc', label: 'Nome (Z-A)' },
  { value: 'popularidade', label: 'Mais populares' },
  { value: 'popularidade-asc', label: 'Menos populares' },
  { value: 'canonizacao', label: 'Canonização mais recente' },
  { value: 'canonizacao-asc', label: 'Canonização mais antiga' },
]

export const ORDENS_IGREJAS = [
  { value: 'nome', label: 'Nome (A-Z)' },
  { value: 'nome-desc', label: 'Nome (Z-A)' },
  { value: 'capacidade', label: 'Maior capacidade' },
  { value: 'capacidade-asc', label: 'Menor capacidade' },
  { value: 'ano', label: 'Mais antigas' },
  { value: 'ano-desc', label: 'Mais recentes' },
]

const idDe = (def, valor) => {
  const n = normalizar(valor)
  return def.apelidos?.[n] || n
}

/** Ids que o item tem num grupo (sem repetição). */
export function idsDoItem(def, item) {
  const bruto = item[def.campo]
  const valores = Array.isArray(bruto) ? bruto : [bruto]
  return [...new Set(valores.map((v) => idDe(def, v)).filter(Boolean))]
}

/** Itens que atendem a todos os grupos preenchidos. `exceto` ignora um grupo (contagens). */
export function aplicarFiltros(itens, defs, filtros = {}, exceto = null) {
  const ativos = defs.filter((d) => d.key !== exceto && filtros[d.key]?.length > 0)
  if (ativos.length === 0) return itens
  return itens.filter((item) => ativos.every((d) => idsDoItem(d, item).some((id) => filtros[d.key].includes(id))))
}

/**
 * Grupos com as opções existentes em `itens`: [{ ...def, opcoes: [{ id, rotulo }] }].
 * Mais frequentes primeiro (ou na sequência de `def.ordem`), depois em ordem alfabética.
 */
export function montarGrupos(itens, defs) {
  return defs.map((def) => {
    const mapa = new Map()
    for (const item of itens) {
      const bruto = item[def.campo]
      const vistos = new Set()
      for (const valor of Array.isArray(bruto) ? bruto : [bruto]) {
        const id = idDe(def, valor)
        if (!id) continue
        const canonico = normalizar(valor) === id
        const atual = mapa.get(id) || { id, rotulo: String(valor), n: 0, canonico }
        // o rótulo é o da grafia canônica e, entre iguais, o da acentuada
        const acentuado = String(valor).normalize('NFD').length > atual.rotulo.normalize('NFD').length
        if (canonico && (!atual.canonico || acentuado)) {
          atual.rotulo = String(valor)
          atual.canonico = true
        }
        if (!vistos.has(id)) atual.n += 1
        vistos.add(id)
        mapa.set(id, atual)
      }
    }
    const posicao = (id) => {
      const i = def.ordem ? def.ordem.indexOf(id) : -1
      return i === -1 ? Infinity : i
    }
    const opcoes = [...mapa.values()]
      .sort((a, b) => {
        const pa = posicao(a.id)
        const pb = posicao(b.id)
        if (pa !== pb) return pa - pb
        return b.n - a.n || a.rotulo.localeCompare(b.rotulo, 'pt-BR')
      })
      .map(({ id, rotulo }) => ({ id, rotulo: def.rotulos?.[id] || rotulo }))
    return { ...def, opcoes }
  })
}

/**
 * Quantos itens cada opção mostraria, dados os outros grupos: { [key]: { [id]: n } }.
 * `itens` já deve vir com busca e categoria aplicadas.
 */
export function contarOpcoes(itens, grupos, filtros = {}) {
  const saida = {}
  for (const g of grupos) {
    const total = {}
    for (const item of aplicarFiltros(itens, grupos, filtros, g.key)) {
      for (const id of idsDoItem(g, item)) total[id] = (total[id] || 0) + 1
    }
    saida[g.key] = total
  }
  return saida
}

/** Liga ou desliga uma opção; grupo vazio sai do objeto. */
export function alternarFiltro(filtros, key, id) {
  const atuais = filtros[key] || []
  const novos = atuais.includes(id) ? atuais.filter((v) => v !== id) : [...atuais, id]
  const { [key]: _, ...resto } = filtros
  return novos.length ? { ...resto, [key]: novos } : resto
}

/** Filtros ligados, para os chips de remoção: [{ key, id, rotulo }]. */
export function filtrosAtivos(grupos, filtros = {}) {
  return grupos.flatMap((g) =>
    (filtros[g.key] || []).map((id) => ({ key: g.key, id, rotulo: g.opcoes.find((o) => o.id === id)?.rotulo || id }))
  )
}

const lista = (v) => (Array.isArray(v) ? v : v === undefined ? [] : [v])

/** Lê os filtros de `router.query`; valores que não existem nas opções são ignorados. */
export function lerFiltrosDaQuery(grupos, query = {}) {
  const filtros = {}
  for (const g of grupos) {
    const ids = lista(query[g.param]).map((v) => idDe(g, v)).filter((id) => g.opcoes.some((o) => o.id === id))
    if (ids.length) filtros[g.key] = [...new Set(ids)]
  }
  return filtros
}

/** Lê `?ordenar=`; o que não for uma opção vira a padrão. */
export function lerOrdemDaQuery(ordens, valor) {
  const v = lista(valor)[0]
  return ordens.some((o) => o.value === v) ? v : ordens[0]?.value
}

/** Endereço de uma galeria, só com o que estiver preenchido e diferente do padrão. */
export function hrefDaGaleria(base, { q, categoria, grupos = [], filtros = {}, ordens = [], ordem } = {}) {
  const params = new URLSearchParams()
  if (q && q.trim()) params.set('q', q.trim())
  if (categoria) params.set('categoria', categoria)
  for (const g of grupos) for (const id of filtros[g.key] || []) params.append(g.param, id)
  if (ordem && ordens.length && ordem !== ordens[0].value) params.set('ordenar', ordem)
  const qs = params.toString()
  return qs ? `${base}?${qs}` : base
}
