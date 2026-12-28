import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { motion, AnimatePresence } from 'framer-motion'
import { diaLocal } from '../lib/datas'
import { avisarCelebracaoDeHoje, gravarLocal, lerLocal } from '../lib/notificacoes'

// Data (dia local) da primeira visita. O convite só aparece a partir de outro dia:
// recarregar várias vezes no mesmo dia não conta como visita nova.
const PRIMEIRA_VISITA_KEY = 'amigos-do-ceu-primeira-visita'
const JA_VIU_KEY = 'amigos-do-ceu-notificacoes-prompt'

const FOCO = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold'

/**
 * Em todas as páginas (via _app): avisa da celebração do dia a quem ativou os avisos e, a partir do
 * segundo dia de visita, convida uma vez a conhecer os lembretes (`/calendario#lembretes`).
 */
export default function NotificacoesLiturgicas() {
  const router = useRouter()
  const [convite, setConvite] = useState(false)

  useEffect(() => {
    const avisar = () => { avisarCelebracaoDeHoje().catch(() => {}) }
    avisar()
    // Aba que ficou aberta de um dia para o outro: confere de novo quando a pessoa volta a ela.
    const aoVoltar = () => { if (document.visibilityState === 'visible') avisar() }
    document.addEventListener('visibilitychange', aoVoltar)

    const hoje = diaLocal()
    const primeiraVisita = lerLocal(PRIMEIRA_VISITA_KEY)
    if (!primeiraVisita) gravarLocal(PRIMEIRA_VISITA_KEY, hoje)
    const elegivel = primeiraVisita && primeiraVisita !== hoje && !lerLocal(JA_VIU_KEY)
    const timer = elegivel ? setTimeout(() => setConvite(true), 3000) : null

    return () => {
      document.removeEventListener('visibilitychange', aoVoltar)
      clearTimeout(timer)
    }
  }, [])

  const fechar = () => {
    setConvite(false)
    gravarLocal(JA_VIU_KEY, 'true')
  }

  // Nunca na home (o painel "Hoje" não pode ficar encoberto) nem no calendário, onde os lembretes já estão.
  const mostrar = convite && !['/', '/calendario'].includes(router.pathname)

  return (
    <AnimatePresence>
      {mostrar && (
        <motion.aside
          aria-label="Lembretes das festas"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-20 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-40 sm:max-w-md rounded-2xl border border-cosmic-gold/50 bg-cosmic-surface p-5 shadow-2xl"
        >
          <p className="font-serif text-xl text-neutral-100 mb-1">🔔 Lembrar das festas?</p>
          <p className="text-sm text-neutral-300 mb-4">
            Coloque as solenidades, as festas dos santos e o começo das novenas na agenda do seu celular.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/calendario#lembretes"
              onClick={fechar}
              className={`inline-flex items-center min-h-11 px-4 rounded-lg bg-cosmic-gold text-[#1b1406] text-sm font-semibold hover:bg-amber-300 transition-colors ${FOCO}`}
            >
              Ver como
            </Link>
            <button
              type="button"
              onClick={fechar}
              className={`min-h-11 px-4 rounded-lg border border-cosmic-border bg-cosmic-surface-2 text-sm text-neutral-200 hover:border-cosmic-gold/60 transition-colors ${FOCO}`}
            >
              Agora não
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
