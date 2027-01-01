/**
 * Figurinha de Cristo ligada a cada mistério do Rosário (id do Álbum: `cristo:<slug>`).
 * Escolhida pelo primeiro mistério da série; todas existem em data/vida-cristo.json
 * (conferido pelo `validate:album` via catálogo).
 */
export const CRISTO_POR_MISTERIO = Object.freeze({
  gozosos: 'nascimento',
  luminosos: 'batismo-jordao',
  dolorosos: 'agonia-horto',
  gloriosos: 'ressurreicao',
})

export function slugCristoDoMisterio(tipo) {
  return CRISTO_POR_MISTERIO[tipo] || null
}

/** Ref do terço na lista de orações rezadas (lib/oracoesRezadas.js): `rosario:<misterio>`. */
export function refOracaoRosario(tipo) {
  return CRISTO_POR_MISTERIO[tipo] ? `rosario:${tipo}` : null
}

export const ESTATISTICAS_INICIAIS = Object.freeze({
  rosariosCompletos: 0,
  tempoTotal: 0, // em segundos
  ultimoRosario: null,
  porMisterio: Object.freeze({ gozosos: 0, dolorosos: 0, gloriosos: 0, luminosos: 0 }),
})

const contagem = (v) => (Number.isFinite(v) && v > 0 ? v : 0)

/** Completa estatísticas salvas parciais ou corrompidas com os valores padrão. */
export function normalizarEstatisticas(bruto) {
  const b = bruto && typeof bruto === 'object' ? bruto : {}
  const porMisterio = {}
  Object.keys(ESTATISTICAS_INICIAIS.porMisterio).forEach((tipo) => {
    porMisterio[tipo] = contagem(b.porMisterio?.[tipo])
  })
  return {
    rosariosCompletos: contagem(b.rosariosCompletos),
    tempoTotal: contagem(b.tempoTotal),
    ultimoRosario: typeof b.ultimoRosario === 'string' ? b.ultimoRosario : null,
    porMisterio,
  }
}

/** Soma um terço rezado até o fim. Não muta. */
export function contarRosario(estatisticas, tipo, segundos, agora) {
  return {
    rosariosCompletos: estatisticas.rosariosCompletos + 1,
    tempoTotal: estatisticas.tempoTotal + contagem(segundos),
    ultimoRosario: agora,
    porMisterio: { ...estatisticas.porMisterio, [tipo]: (estatisticas.porMisterio[tipo] || 0) + 1 },
  }
}

/** Terço em andamento salvo: { misterio, passo, tempo, intencoes: [id] }, ou null se não há ou está corrompido. */
export function lerEmAndamento(bruto) {
  if (!bruto || bruto.emProgresso !== true || !Object.hasOwn(CRISTO_POR_MISTERIO, bruto.misterioAtual)) return null
  return {
    misterio: bruto.misterioAtual,
    passo: Math.floor(contagem(bruto.passoAtual)),
    tempo: contagem(bruto.tempoDecorrido),
    intencoes: Array.isArray(bruto.intencoes) ? bruto.intencoes.filter((id) => typeof id === 'string') : [],
  }
}
