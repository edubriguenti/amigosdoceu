// Ícone de cada categoria de oração/novena (placeholders e chips de filtro). Puro, sem JSX.
const ICONES = [
  [/marian/i, '🌹'],
  [/anjo/i, '👼'],
  [/esp[ií]rito|penit/i, '🕊️'],
  [/prote/i, '🛡️'],
  [/di[aá]ri/i, '☀️'],
  [/devo/i, '🕯️'],
  [/santo/i, '✨'],
]

export function iconeDaCategoria(categoria = '') {
  return ICONES.find(([re]) => re.test(categoria))?.[1] || '✝️'
}
