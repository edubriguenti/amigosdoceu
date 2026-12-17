import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { hrefDaGaleria, lerCategoriaDaQuery } from '../lib/categoriasLugares'

/**
 * Mantém `?q=` e `?categoria=` de uma galeria em sincronia com a URL (link compartilhável).
 * Lê a URL uma vez, quando o roteador está pronto, e depois só escreve (replace shallow,
 * sem criar histórico a cada tecla). Devolve { categoria, setCategoria }.
 */
export function useGaleriaNaUrl({ base, categorias, query, setQuery }) {
  const router = useRouter()
  const [categoria, setCategoria] = useState(null)
  const [pronto, setPronto] = useState(false)

  useEffect(() => {
    if (!router.isReady || pronto) return
    const q = router.query.q
    if (typeof q === 'string' && q.trim()) setQuery(q)
    setCategoria(lerCategoriaDaQuery(categorias, router.query.categoria))
    setPronto(true)
  }, [router.isReady, router.query, pronto, categorias, setQuery])

  useEffect(() => {
    if (!pronto) return
    router.replace(hrefDaGaleria(base, { q: query, categoria }), undefined, { shallow: true, scroll: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, categoria, pronto])

  return { categoria, setCategoria }
}
