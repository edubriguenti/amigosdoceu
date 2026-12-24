/**
 * Link direto para um dia do Calendário Litúrgico: `/calendario?dia=YYYY-MM-DD`.
 *
 * Lógica pura, sem JSON nem React: pode ir para o bundle do cliente e é testada
 * em `tests/calendarioLink.test.mjs`. Monte o link sempre com `hrefDiaCalendario()`.
 */

const FORMATO = /^(\d{4})-(\d{2})-(\d{2})$/
const ANO_MIN = 1900
const ANO_MAX = 2200

/** `YYYY-MM-DD` → `/calendario?dia=YYYY-MM-DD`. */
export function hrefDiaCalendario(iso) {
  return `/calendario?dia=${iso}`
}

/**
 * Destino do "Conhecer" de uma celebração: santo, depois igreja, depois aparição,
 * depois evento da Vida de Cristo (slugs já validados) e, sem nenhum deles, o dia no calendário.
 */
export function hrefCelebracao({ santoSlug, igrejaSlug, aparicaoSlug, cristoSlug, iso } = {}) {
  if (santoSlug) return `/santos/${santoSlug}`
  if (igrejaSlug) return `/igrejas/${igrejaSlug}`
  if (aparicaoSlug) return `/aparicoes/${aparicaoSlug}`
  if (cristoSlug) return `/vida-de-cristo?evento=${cristoSlug}`
  return hrefDiaCalendario(iso)
}

/**
 * Lê o parâmetro `dia` da URL (string, array ou ausente) e devolve
 * `{ iso, ano, mes, dia }`, ou `null` se não for uma data civil real.
 */
export function lerDiaDaQuery(valor) {
  const texto = Array.isArray(valor) ? valor[0] : valor
  if (typeof texto !== 'string') return null
  const partes = FORMATO.exec(texto.trim())
  if (!partes) return null
  const [ano, mes, dia] = partes.slice(1).map(Number)
  if (ano < ANO_MIN || ano > ANO_MAX || mes < 1 || mes > 12 || dia < 1) return null
  // Dia 0 do mês seguinte = último dia deste mês (trata fevereiro e anos bissextos).
  if (dia > new Date(ano, mes, 0).getDate()) return null
  return { iso: partes[0], ano, mes, dia }
}

/**
 * Próxima ocorrência (a partir de `hojeIso`, inclusive) de uma data fixa do calendário,
 * `mes` 1–12 e `dia` 1–31. 29/02 cai no próximo ano bissexto.
 */
export function proximaOcorrencia(mes, dia, hojeIso) {
  const hoje = lerDiaDaQuery(hojeIso)
  if (!hoje) return null
  const pad = (n) => String(n).padStart(2, '0')
  const passou = mes < hoje.mes || (mes === hoje.mes && dia < hoje.dia)
  for (let ano = hoje.ano + (passou ? 1 : 0); ano <= hoje.ano + 8; ano++) {
    const iso = `${ano}-${pad(mes)}-${pad(dia)}`
    if (lerDiaDaQuery(iso)) return iso
  }
  return null
}

/** Mês vizinho: `somarMeses({ ano: 2026, mes: 12 }, 1)` → `{ ano: 2027, mes: 1 }` (`mes` 1–12). */
export function somarMeses({ ano, mes }, passo) {
  const total = ano * 12 + (mes - 1) + passo
  return { ano: Math.floor(total / 12), mes: (((total % 12) + 12) % 12) + 1 }
}

/**
 * Todas as páginas ligadas a uma celebração, na mesma ordem de `hrefCelebracao()`:
 * santos, igrejas, aparições e eventos da Vida de Cristo → `[{ href, rotulo }]`.
 * `nomes` é `{ 'tipo:slug': nome }`; slug sem nome (sem página) é ignorado.
 */
export function linksDaCelebracao(celebracao, nomes = {}) {
  const grupos = [
    ['santo', celebracao?.santos],
    ['igreja', celebracao?.igrejas],
    ['aparicao', celebracao?.aparicoes],
    ['cristo', celebracao?.cristo],
  ]
  return grupos.flatMap(([tipo, slugs]) =>
    (slugs || [])
      .filter((slug) => nomes[`${tipo}:${slug}`])
      .map((slug) => {
        const nome = nomes[`${tipo}:${slug}`]
        return {
          href: hrefCelebracao({ [`${tipo}Slug`]: slug }),
          rotulo: tipo === 'cristo' ? `${nome} (Vida de Cristo)` : nome,
        }
      })
  )
}
