import { useEffect, useRef } from 'react'

const TEMPO_DE_LEITURA = 3000

/**
 * Avisa quando o fim de um texto fica visível por três segundos. Passar rolando
 * depressa não conta como leitura. Ponha a `ref` devolvida no fim do texto.
 *
 * @param {string|null} id o que está sendo lido (`null` desliga)
 * @param {(id: string) => void} aoLer
 */
export default function useLeitura(id, aoLer) {
  const ref = useRef(null)
  const aoLerRef = useRef(aoLer)
  useEffect(() => {
    aoLerRef.current = aoLer
  })

  useEffect(() => {
    const el = ref.current
    if (!id || !el || typeof IntersectionObserver === 'undefined') return
    let timer = null
    const observador = new IntersectionObserver((entradas) => {
      clearTimeout(timer)
      if (entradas[entradas.length - 1].isIntersecting) {
        timer = setTimeout(() => {
          observador.disconnect()
          aoLerRef.current(id)
        }, TEMPO_DE_LEITURA)
      }
    })
    observador.observe(el)
    return () => {
      clearTimeout(timer)
      observador.disconnect()
    }
  }, [id])

  return ref
}
