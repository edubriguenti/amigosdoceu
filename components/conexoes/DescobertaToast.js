import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/** @param {{ descoberta: { conexao, trilha, xpGanho } | null, onFechar: () => void }} props `onFechar` com referência estável */
export default function DescobertaToast({ descoberta, onFechar }) {

  useEffect(() => {
    if (!descoberta) return
    const t = setTimeout(onFechar, descoberta.trilha ? 6000 : 3500)
    return () => clearTimeout(t)
  }, [descoberta, onFechar])

  return (
    <div className="fixed inset-x-4 bottom-20 md:bottom-6 z-50 flex justify-center pointer-events-none">
      <AnimatePresence>
        {descoberta && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="pointer-events-auto bg-cosmic-surface/95 backdrop-blur-md border border-cosmic-gold/40 rounded-xl px-5 py-3.5 shadow-[0_20px_60px_-20px_rgba(251,191,36,0.4)] flex items-center gap-4"
            role="status"
            aria-live="polite"
          >
            <span className="text-2xl" aria-hidden="true">{descoberta.trilha ? '🌿' : '✨'}</span>
            <div>
              <p className="text-sm font-semibold text-white">{descoberta.trilha ? 'Trilha concluída!' : 'Conexão descoberta!'}</p>
              <p className="text-xs text-neutral-300">{descoberta.trilha ? descoberta.trilha.nome : descoberta.conexao.tema}</p>
            </div>
            <span className="ml-2 whitespace-nowrap px-2.5 py-1 rounded-md bg-cosmic-gold/20 text-cosmic-gold text-sm font-bold">
              +{descoberta.xpGanho} XP
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
