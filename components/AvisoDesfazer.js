import { useEffect } from 'react'

const FOCO = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold'

/** Resultado da última ação, com "Desfazer" quando algo foi removido. Fica acima da barra inferior. */
export default function AvisoDesfazer({ aviso, onFechar, onDesfazer }) {
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(onFechar, 10000)
    return () => clearTimeout(t)
  }, [aviso, onFechar])

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-40 flex justify-center md:bottom-6">
      {aviso && (
        <div className="pointer-events-auto flex max-w-lg items-center gap-2 rounded-xl border border-cosmic-gold/50 bg-cosmic-surface-2 py-1 pl-4 pr-1 text-sm text-neutral-100 shadow-2xl">
          <span className="min-w-0 py-2">{aviso.texto}</span>
          {aviso.anterior && (
            <button type="button" onClick={onDesfazer} className={`min-h-11 shrink-0 rounded-lg px-3 font-semibold text-cosmic-gold hover:underline ${FOCO}`}>
              Desfazer
            </button>
          )}
          <button type="button" onClick={onFechar} aria-label="Fechar aviso" className={`h-11 w-11 shrink-0 rounded-lg text-xl text-neutral-300 hover:text-white ${FOCO}`}>
            <span aria-hidden="true">×</span>
          </button>
        </div>
      )}
    </div>
  )
}
