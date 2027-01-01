/**
 * Regras do caderno de intenções: lógica pura (sem React, sem localStorage), usada por
 * hooks/useIntencoes.js e pelas telas.
 *
 * Estado: lista de { id, texto, categoria, data (ISO), vezes, ultimaVez, anterior, atendida },
 * da mais nova para a mais antiga. `ultimaVez` é o dia civil em que se rezou por último;
 * `anterior`, o dia antes desse (para "desfazer" não apagar a história).
 */

export const CATEGORIAS_INTENCAO = [
  { id: 'Saúde', icone: '💚' },
  { id: 'Família', icone: '🏠' },
  { id: 'Trabalho', icone: '🛠️' },
  { id: 'Estudos', icone: '📚' },
  { id: 'Relacionamentos', icone: '🤝' },
  { id: 'Conversão', icone: '🕊️' },
  { id: 'Agradecimento', icone: '🌻' },
  { id: 'Outras', icone: '🙏' },
]
const IDS = CATEGORIAS_INTENCAO.map((c) => c.id)

export const INTENCOES_VAZIO = Object.freeze([])

const DIA_ISO = /^\d{4}-\d{2}-\d{2}$/
const dia = (v) => (typeof v === 'string' && DIA_ISO.test(v) && !Number.isNaN(Date.parse(v)) ? v : null)
const instante = (v) => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : null)
const categoriaValida = (v) => (IDS.includes(v) ? v : 'Outras')

/**
 * Garante o formato e descarta só o que não tem texto. Aceita a versão antiga
 * ("comunitária"): `oracoes` vira `vezes`; nome e anônimo são ignorados.
 */
export function normalizarIntencoes(bruto) {
  const vistos = new Set()
  return (Array.isArray(bruto) ? bruto : [])
    .filter((i) => i && typeof i.texto === 'string' && i.texto.trim())
    .map((i, n) => {
      let id = i.id == null ? `sem-id-${n}` : String(i.id)
      while (vistos.has(id)) id += '-2'
      vistos.add(id)
      const vezes = Number.isFinite(i.vezes) ? i.vezes : Number(i.oracoes) || 0
      return {
        id,
        texto: i.texto.trim(),
        categoria: categoriaValida(i.categoria),
        data: instante(i.data),
        vezes: Math.max(0, Math.floor(vezes)),
        ultimaVez: dia(i.ultimaVez),
        anterior: dia(i.anterior),
        atendida: i.atendida === true,
      }
    })
}

export function adicionar(lista, { id, texto, categoria }, agora) {
  const limpo = texto.trim()
  if (!limpo) return lista
  const nova = { id, texto: limpo, categoria: categoriaValida(categoria), data: agora, vezes: 0, ultimaVez: null, anterior: null, atendida: false }
  return [nova, ...lista]
}

const mudar = (lista, id, fn) => lista.map((i) => (i.id === id ? fn(i) : i))

export function editar(lista, id, { texto, categoria }) {
  const limpo = texto.trim()
  return limpo ? mudar(lista, id, (i) => ({ ...i, texto: limpo, categoria: categoriaValida(categoria) })) : lista
}

const rezar = (i, hoje) => (i.ultimaVez === hoje ? i : { ...i, vezes: i.vezes + 1, anterior: i.ultimaVez, ultimaVez: hoje })

/** "Rezei" conta uma vez por dia; tocar de novo no mesmo dia desfaz e devolve a data anterior. */
export function alternarRezada(lista, id, hoje) {
  return mudar(lista, id, (i) =>
    i.ultimaVez === hoje ? { ...i, vezes: Math.max(0, i.vezes - 1), ultimaVez: i.anterior, anterior: null } : rezar(i, hoje)
  )
}

/** Registra a oração de hoje pelas intenções `ids` (terço, novena, "Rezei por todas"). Idempotente no dia. */
export function marcarRezadas(lista, ids, hoje) {
  const alvo = (i) => ids.includes(i.id) && i.ultimaVez !== hoje
  return lista.some(alvo) ? lista.map((i) => (alvo(i) ? rezar(i, hoje) : i)) : lista
}

export const alternarAtendida = (lista, id) => mudar(lista, id, (i) => ({ ...i, atendida: !i.atendida }))
export const remover = (lista, id) => lista.filter((i) => i.id !== id)
export const abertas = (lista) => lista.filter((i) => !i.atendida)

const maisRecente = (a, b) => ((a || '') >= (b || '') ? a : b)

/**
 * União das duas listas, sem perder nada: serve para restaurar uma cópia e desfazer uma
 * remoção. Na mesma intenção, vale o texto de `base` e o maior registro de oração.
 */
export function mesclar(base, extra) {
  const juntas = base.map((i) => {
    const outra = extra.find((o) => o.id === i.id)
    if (!outra) return i
    const frente = (outra.ultimaVez || '') > (i.ultimaVez || '') ? outra : i
    return {
      ...i,
      vezes: Math.max(i.vezes, outra.vezes),
      ultimaVez: maisRecente(i.ultimaVez, outra.ultimaVez),
      anterior: frente.anterior,
      atendida: i.atendida || outra.atendida,
    }
  })
  const novas = extra.filter((o) => !base.some((i) => i.id === o.id))
  return [...juntas, ...novas].sort((a, b) => (Date.parse(b.data) || 0) - (Date.parse(a.data) || 0))
}

/** Lê uma cópia exportada. Devolve a lista, ou null se o arquivo não for uma cópia das intenções. */
export function lerCopia(conteudo) {
  try {
    const lista = normalizarIntencoes(JSON.parse(conteudo)?.intencoes)
    return lista.length ? lista : null
  } catch {
    return null
  }
}

/** Categorias em uso, com a contagem, para os chips de filtro. */
export const categoriasEmUso = (lista) =>
  CATEGORIAS_INTENCAO.map((c) => ({ ...c, rotulo: c.id, total: lista.filter((i) => i.categoria === c.id).length })).filter((c) => c.total)
