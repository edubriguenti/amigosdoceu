import { datasMoveis } from './tempoLiturgico.js'
import { dateDeIso, somarDias } from './datas.js'

/**
 * Novenas que a Igreja reza em época própria, para o bloco "Hoje" sugerir a certa na hora certa.
 * Lógica pura, sem JSON: os slugs devem existir em `data/novenas.json` (conferido em
 * `tests/novenasDaEpoca.test.mjs`). `inicio(ano)` devolve o 1º dia (ISO); a novena dura `duracao` dias
 * e a festa cai no dia seguinte ao último.
 */
const fixa = (mes, dia) => (ano) => `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
const movel = (id, deslocamento) => (ano) => {
  const iso = Object.entries(datasMoveis(ano)).find(([, i]) => i === id)?.[0]
  return iso ? somarDias(iso, deslocamento) : null
}

export const NOVENAS_DA_EPOCA = [
  { slug: 'novena-de-natal', nome: 'Novena de Natal', festa: 'o Natal', duracao: 9, inicio: fixa(12, 16) },
  { slug: 'novena-sao-jose', nome: 'Novena a São José', festa: 'a festa de São José', duracao: 9, inicio: fixa(3, 10) },
  { slug: 'novena-santo-antonio', nome: 'Novena a Santo Antônio', festa: 'a festa de Santo Antônio', duracao: 9, inicio: fixa(6, 4) },
  { slug: 'novena-nossa-senhora-aparecida', nome: 'Novena a Nossa Senhora Aparecida', festa: 'a festa de Nossa Senhora Aparecida', duracao: 9, inicio: fixa(10, 3) },
  { slug: 'novena-espirito-santo', nome: 'Novena ao Espírito Santo', festa: 'Pentecostes', duracao: 9, inicio: movel('pentecostes', -9) },
  { slug: 'novena-divina-misericordia', nome: 'Novena à Divina Misericórdia', festa: 'o Domingo da Divina Misericórdia', duracao: 9, inicio: movel('divina-misericordia', -9) },
]

/**
 * Novena em curso no dia `iso`: `{ slug, nome, festa, duracao, dia, falta }` (`dia` = 1..duracao;
 * `falta` = dias até a festa) ou `null`. Se duas coincidirem, vence a que começou por último.
 */
export function novenaDaEpoca(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso) || Number.isNaN(dateDeIso(iso).getTime())) return null
  const ano = Number(iso.slice(0, 4))
  let melhor = null
  for (const n of NOVENAS_DA_EPOCA) {
    const inicio = n.inicio(ano)
    if (!inicio) continue
    const dia = Math.round((dateDeIso(iso) - dateDeIso(inicio)) / 86400000) + 1
    if (dia < 1 || dia > n.duracao) continue
    if (!melhor || dia < melhor.dia) {
      melhor = { slug: n.slug, nome: n.nome, festa: n.festa, duracao: n.duracao, dia, falta: n.duracao - dia + 1 }
    }
  }
  return melhor
}
