import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import { lerCategoriaDaQuery } from '../lib/categoriasLugares'
import { hrefDaGaleria, lerFiltrosDaQuery, lerOrdemDaQuery } from '../lib/filtrosGaleria'

const NADA = []

// Mesma grafia para comparar o endereço do roteador com o que montamos.
function canonico(asPath) {
  const [caminho, resto = ''] = asPath.split('#')[0].split('?')
  const qs = new URLSearchParams(resto).toString()
  return qs ? `${caminho}?${qs}` : caminho
}

/**
 * Estado de uma galeria (busca, categoria, filtros e ordem) guardado na URL: dá para
 * compartilhar, recarregar e voltar de uma página de detalhe sem perder nada.
 * Escreve com replace shallow (não cria histórico a cada tecla) e relê quando o endereço
 * muda por fora, como ao tocar em "Santos" no menu.
 *
 * `categorias`, `grupos` (montarGrupos) e `ordens` precisam ser constantes de módulo.
 */
export function useGaleriaNaUrl({ base, categorias, grupos = NADA, ordens = NADA }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [categoria, setCategoria] = useState(null)
  const [filtros, setFiltros] = useState({})
  const [ordem, setOrdem] = useState(ordens[0]?.value)
  const [pronto, setPronto] = useState(false)
  const ultimo = useRef(null) // endereço que corresponde ao estado atual
  const enviados = useRef(new Set()) // escritos por nós e ainda não confirmados pelo roteador

  const href = hrefDaGaleria(base, { q: query, categoria, grupos, filtros, ordens, ordem })

  useEffect(() => {
    if (!router.isReady) return
    const atual = canonico(router.asPath)
    if (atual === ultimo.current) {
      enviados.current.clear()
      return
    }
    // Um replace nosso que chegou depois de outro mais novo: não é navegação de fora.
    if (enviados.current.has(atual)) return
    ultimo.current = atual
    const { q } = router.query
    setQuery(typeof q === 'string' ? q : '')
    setCategoria(lerCategoriaDaQuery(categorias, router.query.categoria))
    setFiltros(lerFiltrosDaQuery(grupos, router.query))
    setOrdem(lerOrdemDaQuery(ordens, router.query.ordenar))
    setPronto(true)
  }, [router.isReady, router.asPath, router.query, categorias, grupos, ordens])

  useEffect(() => {
    if (!pronto || href === ultimo.current) return
    ultimo.current = href
    enviados.current.add(href)
    router.replace(href, undefined, { shallow: true, scroll: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [href, pronto])

  const limpar = () => {
    setQuery('')
    setCategoria(null)
    setFiltros({})
  }

  const algumFiltro = query.trim() !== '' || Boolean(categoria) || Object.keys(filtros).length > 0

  return { query, setQuery, categoria, setCategoria, filtros, setFiltros, ordem, setOrdem, limpar, algumFiltro }
}
