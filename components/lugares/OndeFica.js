import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import CartaoEntidade from '../CartaoEntidade'
import { hrefGoogleMaps, hrefLugar, hrefNoMapa } from '../../lib/lugarLinks'

const ALTURA = 'h-64 md:h-80'

const Espera = () => (
  <div className={`mapa-moldura ${ALTURA}`}>
    <div className="mapa-antigo flex items-center justify-center text-sm text-[#5c4b36]">Abrindo o mapa…</div>
  </div>
)

const MapaLugar = dynamic(() => import('../mapa/MapaLugar'), { ssr: false, loading: Espera })

const BOTAO =
  'inline-flex min-h-11 items-center rounded-full border border-cosmic-border bg-cosmic-surface-2 px-4 text-sm font-medium text-neutral-100 hover:border-cosmic-gold/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold'

/**
 * "Onde fica": mapa do lugar, links e lugares próximos. `lugar` e `proximos` vêm de
 * lib/fichaLugar.js. O mapa (Leaflet e tiles) só é baixado quando a seção chega perto da tela.
 */
export default function OndeFica({ lugar, linkGoogleMaps, proximos }) {
  const ref = useRef(null)
  const [perto, setPerto] = useState(false)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setPerto(true)
      return
    }
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setPerto(true)
        obs.disconnect()
      },
      { rootMargin: '300px' }
    )
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <section aria-labelledby="onde-fica" className="max-w-4xl mx-auto px-4 mt-12">
      <h2 id="onde-fica" className="text-2xl font-serif mb-4">Onde fica</h2>
      {/* isolate: os controles do Leaflet (z-index alto) não cobrem a barra do site */}
      <div ref={ref} className="isolate">
        {perto ? <MapaLugar key={`${lugar.tipo}:${lugar.slug}`} lugar={lugar} proximos={proximos} className={ALTURA} /> : <Espera />}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={hrefNoMapa(lugar)} className={BOTAO}>Ver no mapa geral</Link>
        <a href={hrefGoogleMaps({ ...lugar, linkGoogleMaps })} target="_blank" rel="noopener noreferrer" className={BOTAO}>
          Abrir no Google Maps<span className="sr-only"> (abre em nova aba)</span>
        </a>
      </div>
      {proximos.length > 0 && (
        <>
          <h3 className="mt-8 mb-1 text-xl font-serif">Lugares mais próximos</h3>
          <p className="mb-4 text-sm text-neutral-400">Distâncias em linha reta.</p>
          <ul className="grid gap-3 md:grid-cols-3">
            {proximos.map((l) => (
              <CartaoEntidade
                key={`${l.tipo}:${l.slug}`}
                href={hrefLugar(l)}
                nome={l.nome}
                imagem={l.imagem}
                icone={l.tipo === 'igreja' ? '⛪' : '🌹'}
                acima={l.distancia}
              >
                {l.local}
              </CartaoEntidade>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
