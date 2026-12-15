// Contas do terço e rótulos dos passos para o modo contemplativo do Rosário.
// Puro (sem React/localStorage); trabalha sobre os passos de lib/rosarioPassos.js.

const ehAveMaria = (p) =>
  p?.tipo === 'oracao' && /^ave[\s-]?maria$/i.test(p.oracao?.nome || '')

/** Chave do grupo de contas a que o passo pertence: década (0-4), 'inicio' ou null (final). */
function grupoDoPasso(passos, i) {
  const p = passos[i]
  if (!p) return null
  if (p.decada !== undefined) return p.decada
  const primeiroMisterio = passos.findIndex((x) => x.tipo === 'misterio')
  return primeiroMisterio < 0 || i < primeiroMisterio ? 'inicio' : null
}

/**
 * Contas do grupo do passo `i`: [{ estado: 'feita' | 'atual' | 'pendente' }].
 * Vazio quando o passo não tem contas visíveis (oração final). Os passos de uma década
 * que não são Ave-Marias mostram as dez contas todas pendentes (antes) ou feitas (depois).
 */
export function contasDoPasso(passos, i) {
  const grupo = grupoDoPasso(passos, i)
  if (grupo === null) return []
  const indices = []
  passos.forEach((p, idx) => {
    if (ehAveMaria(p) && grupoDoPasso(passos, idx) === grupo) indices.push(idx)
  })
  return indices.map((idx) => ({
    estado: idx < i ? 'feita' : idx === i ? 'atual' : 'pendente',
  }))
}

/** Rótulo curto do passo: "Ave-Maria 3/10", "2ª Década", "Pai-Nosso"… */
export function rotuloDoPasso(passos, i) {
  const p = passos[i]
  if (!p) return ''
  if (p.tipo === 'misterio') return `${p.decada + 1}ª Década`
  const nome = p.oracao?.nome || ''
  if (!ehAveMaria(p)) return nome
  const grupo = grupoDoPasso(passos, i)
  const doGrupo = []
  passos.forEach((x, idx) => {
    if (ehAveMaria(x) && grupoDoPasso(passos, idx) === grupo) doGrupo.push(idx)
  })
  return `Ave-Maria ${doGrupo.indexOf(i) + 1}/${doGrupo.length}`
}
