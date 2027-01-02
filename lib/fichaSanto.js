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

/** Valores do campo `def` com link para a galeria `base` filtrada, se outro item tiver o mesmo valor. */
export function valoresComLink(item, itens, def, base) {
  const bruto = item[def.campo]
  const vistos = new Set()
  const saida = []
  for (const valor of Array.isArray(bruto) ? bruto : [bruto]) {
    const [id] = idsDoItem(def, { [def.campo]: valor })
    if (!id || vistos.has(id)) continue
    vistos.add(id)
    const outros = itens.some((s) => s.slug !== item.slug && idsDoItem(def, s).includes(id))
    saida.push({
      texto: def.rotulos?.[id] || String(valor),
      href: outros ? hrefDaGaleria(base, { grupos: [def], filtros: { [def.key]: [id] } }) : null,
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
    { rotulo: 'País', valores: valoresComLink(santo, santos, grupo('paises'), '/santos') },
    { rotulo: 'Período', valores: valoresComLink(santo, santos, grupo('periodos'), '/santos') },
    { rotulo: 'Ordem ou estado', valores: valoresComLink(santo, santos, grupo('ordensReligiosas'), '/santos') },
    { rotulo: 'Padroados', valores: (santo.padroeiro || []).map((p) => ({ texto: p, href: hrefPadroeiros(p) })), larga: true },
  ].filter((l) => l.valores.length > 0)
}

export const temasDoSanto = (santo, santos) => valoresComLink(santo, santos, grupo('tags'), '/santos')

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
 * Itens com algo em comum com `slug`, dos mais parecidos aos menos:
 * [{ slug, nome, imagem, motivos }]. Cada coincidência vale mais quanto mais rara ela for.
 * `defs` são grupos de filtro (lib/filtrosGaleria.js); `extras`, outras características
 * já montadas: [{ rotulo, slugs: Set }].
 */
export function parecidosPor(slug, itens, { defs, extras = [], excluir = [], limite = 3 }) {
  const alvo = itens.find((s) => s.slug === slug)
  if (!alvo) return []
  const fora = new Set([slug, ...excluir])

  const caracteristicas = []
  for (const def of montarGrupos(itens, defs)) {
    for (const id of idsDoItem(def, alvo)) {
      caracteristicas.push({
        rotulo: def.opcoes.find((o) => o.id === id).rotulo,
        desempate: SO_DESEMPATE.has(def.key),
        slugs: new Set(itens.filter((s) => idsDoItem(def, s).includes(id)).map((s) => s.slug)),
      })
    }
  }
  for (const { rotulo, slugs } of extras) {
    if (slugs.has(slug)) caracteristicas.push({ rotulo, desempate: false, slugs })
  }
  for (const c of caracteristicas) c.peso = Math.log(itens.length / c.slugs.size)
  caracteristicas.sort((a, b) => b.peso - a.peso)

  return itens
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

/** Santos com algo em comum: padroado, ordem, tema, país. */
export function santosParecidos(slug, santos, opcoes) {
  const extras = montarPadroados(santos).map((t) => ({ rotulo: t.rotulo, slugs: new Set(t.santos.map((s) => s.slug)) }))
  return parecidosPor(slug, santos, { defs: FILTROS_SANTOS, extras, ...opcoes })
}
