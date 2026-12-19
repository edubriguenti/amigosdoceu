// Índice de padroados ("Qual santo protege quem?"). Lógica pura e client-safe: os dados
// entram por parâmetro. Deriva de `santo.padroeiro[]`, então santos novos entram sozinhos.

export function normalizar(texto) {
  if (!texto) return ''
  return String(texto)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * santos → [{ id, rotulo, santos: [{ slug, nome, imagem }] }], ordenado por rótulo (pt-BR).
 * Grafias que só diferem por acento/caixa viram um tópico só (fica o rótulo acentuado);
 * um santo nunca aparece duas vezes no mesmo tópico; santos sem padroado ficam de fora.
 */
export function montarPadroados(santos) {
  const mapa = new Map()
  for (const s of santos || []) {
    for (const bruto of s.padroeiro || []) {
      const rotulo = String(bruto || '').trim()
      const id = normalizar(rotulo)
      if (!id) continue
      let topico = mapa.get(id)
      if (!topico) {
        topico = { id, rotulo, santos: [] }
        mapa.set(id, topico)
      } else if (rotulo.normalize('NFD').length > topico.rotulo.normalize('NFD').length) {
        topico.rotulo = rotulo
      }
      if (!topico.santos.some(x => x.slug === s.slug)) {
        topico.santos.push({ slug: s.slug, nome: s.nome, imagem: s.imagem || null })
      }
    }
  }
  const lista = [...mapa.values()]
  for (const t of lista) t.santos.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  return lista.sort((a, b) => a.rotulo.localeCompare(b.rotulo, 'pt-BR'))
}

/**
 * Filtra por rótulo do tópico ou nome do santo, sem acento. Todas as palavras da consulta
 * precisam aparecer. Consulta vazia devolve tudo. Se bate pelo nome do santo, o tópico
 * volta só com esse santo, para o resultado responder "qual padroado tem São Pedro?".
 */
export function filtrarPadroados(lista, consulta) {
  const palavras = normalizar(consulta).split(' ').filter(Boolean)
  if (!palavras.length) return lista
  const saida = []
  for (const t of lista) {
    if (palavras.every(p => t.id.includes(p))) {
      saida.push(t)
      continue
    }
    const santos = t.santos.filter(s => {
      const nome = normalizar(s.nome)
      return palavras.every(p => nome.includes(p))
    })
    if (santos.length) saida.push({ ...t, santos })
  }
  return saida
}

/** Lê `?q=` da URL (primeiro valor, sem espaços nas pontas). */
export function lerConsultaDaQuery(valor) {
  const v = Array.isArray(valor) ? valor[0] : valor
  return typeof v === 'string' ? v.trim().slice(0, 80) : ''
}

export function hrefPadroeiros(consulta) {
  const q = lerConsultaDaQuery(consulta)
  return q ? `/padroeiros?q=${encodeURIComponent(q)}` : '/padroeiros'
}
