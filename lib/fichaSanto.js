// Dados da página de um santo (/santos/[slug]): ficha, temas, relações e sugestões. Lógica
// pura: roda no getStaticProps, para a página não levar todos os santos ao navegador.
import { FILTROS_SANTOS, hrefDaGaleria, idsDoItem, montarGrupos } from './filtrosGaleria.js'
import { hrefPadroeiros, montarPadroados, normalizar } from './padroeiros.js'
import { getTodosRelacionamentos } from './relacionamentosUtils.js'

const grupo = (key) => FILTROS_SANTOS.find((g) => g.key === key)

/** "~256" → "por volta de 256"; datas exatas e textos livres passam direto. */
export function textoData(valor) {
  const v = String(valor || '').trim()
  return v.startsWith('~') ? `por volta de ${v.slice(1).trim()}` : v
}

/** Ano em ISO 8601 para o JSON-LD ("354" → "0354"); undefined se a data for incerta. */
export function anoIso(valor) {
  const v = String(valor || '').trim()
  return /^\d{1,4}$/.test(v) ? v.padStart(4, '0') : undefined
}

/** Valores de um campo com link para a galeria filtrada, se houver outro santo com o mesmo valor. */
function valoresComLink(santo, santos, key) {
  const def = grupo(key)
  const bruto = santo[def.campo]
  const vistos = new Set()
  const saida = []
  for (const valor of Array.isArray(bruto) ? bruto : [bruto]) {
    const [id] = idsDoItem(def, { [def.campo]: valor })
    if (!id || vistos.has(id)) continue
    vistos.add(id)
    const outros = santos.some((s) => s.slug !== santo.slug && idsDoItem(def, s).includes(id))
    saida.push({
      texto: def.rotulos?.[id] || String(valor),
      href: outros ? hrefDaGaleria('/santos', { grupos: [def], filtros: { [key]: [id] } }) : null,
    })
  }
  return saida
}

/** Linhas da ficha, só com o que está cadastrado: [{ rotulo, valores: [{ texto, href }] }]. */
export function montarFicha(santo, santos) {
  const texto = (t) => (t ? [{ texto: t, href: null }] : [])
  const canonizacao =
    santo.dataCanonizacao === 'Pré-Congregação' ? 'Anterior ao processo formal' : textoData(santo.dataCanonizacao)
  return [
    { rotulo: 'Nascimento', valores: texto(textoData(santo.dataNascimento)) },
    { rotulo: 'Morte', valores: texto(textoData(santo.dataFalecimento)) },
    { rotulo: 'Canonização', valores: texto(canonizacao) },
    { rotulo: 'País', valores: valoresComLink(santo, santos, 'paises') },
    { rotulo: 'Período', valores: valoresComLink(santo, santos, 'periodos') },
    { rotulo: 'Ordem ou estado', valores: valoresComLink(santo, santos, 'ordensReligiosas') },
    { rotulo: 'Padroados', valores: (santo.padroeiro || []).map((p) => ({ texto: p, href: hrefPadroeiros(p) })) },
  ].filter((l) => l.valores.length > 0)
}

export const temasDoSanto = (santo, santos) => valoresComLink(santo, santos, 'tags')

const resumo = (s) => ({ slug: s.slug, nome: s.nome, imagem: s.imagem || null })

/** Relações cadastradas, nos dois sentidos, com o rótulo lido a partir de `slug`. */
export function relacoesDoSanto(slug, santos) {
  return getTodosRelacionamentos(slug, santos).map(({ santo, tipoInfo, descricao }) => ({
    ...resumo(santo),
    icone: tipoInfo.icon,
    rotulo: tipoInfo.label,
    descricao: descricao || null,
  }))
}

// Dizem pouco sobre um santo: pesam na ordem, mas sozinhos não justificam uma sugestão.
const SO_DESEMPATE = new Set(['periodos'])

/**
 * Santos com algo em comum (padroado, ordem, tema, país), dos mais parecidos aos menos:
 * [{ slug, nome, imagem, motivos }]. Cada coincidência vale mais quanto mais rara ela for.
 */
export function santosParecidos(slug, santos, { excluir = [], limite = 3 } = {}) {
  const alvo = santos.find((s) => s.slug === slug)
  if (!alvo) return []
  const fora = new Set([slug, ...excluir])

  const caracteristicas = []
  for (const def of montarGrupos(santos, FILTROS_SANTOS)) {
    for (const id of idsDoItem(def, alvo)) {
      caracteristicas.push({
        rotulo: def.opcoes.find((o) => o.id === id).rotulo,
        desempate: SO_DESEMPATE.has(def.key),
        slugs: new Set(santos.filter((s) => idsDoItem(def, s).includes(id)).map((s) => s.slug)),
      })
    }
  }
  for (const t of montarPadroados(santos)) {
    const slugs = new Set(t.santos.map((s) => s.slug))
    if (slugs.has(slug)) caracteristicas.push({ rotulo: t.rotulo, desempate: false, slugs })
  }
  for (const c of caracteristicas) c.peso = Math.log(santos.length / c.slugs.size)
  caracteristicas.sort((a, b) => b.peso - a.peso)

  return santos
    .filter((s) => !fora.has(s.slug))
    .map((s) => {
      const motivos = []
      let periodo = null
      let pontos = 0
      for (const { rotulo, desempate, slugs, peso } of caracteristicas) {
        if (!slugs.has(s.slug)) continue
        // "Pescador" (tema) e "Pescadores" (padroado) contam uma vez só
        const n = normalizar(rotulo)
        if (motivos.some((m) => normalizar(m).startsWith(n) || n.startsWith(normalizar(m)))) continue
        pontos += peso
        if (desempate) periodo = rotulo
        else motivos.push(rotulo)
      }
      if (motivos.length === 1 && periodo) motivos.push(periodo)
      return { ...resumo(s), motivos: motivos.slice(0, 3), pontos }
    })
    .filter((s) => s.motivos.length > 0)
    .sort((a, b) => b.pontos - a.pontos || a.nome.localeCompare(b.nome, 'pt-BR'))
    .slice(0, limite)
    .map(({ pontos: _, ...s }) => s)
}
