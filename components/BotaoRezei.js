import Link from 'next/link'
import { useOracoes, registrarOracaoHoje } from '../hooks/useOracoes'

/**
 * "🙏 Rezei": registra esta oração na jornada do usuário (dias rezados, sequência).
 * Não gera figurinha — a única recompensa do álbum ligada a oração é a oração do dia
 * (OracaoDoDiaModal). `ref` no formato "oracao:<slug>" ou "santo:<slug>".
 */

function diasDeOracao(n) {
  return n === 1 ? '1 dia de oração' : `${n} dias de oração`
}

export default function BotaoRezei({ oracaoRef, className = '' }) {
  const { loaded, rezouHoje, resumo } = useOracoes()
  const rezada = loaded && rezouHoje(oracaoRef)

  return (
    <div className={`flex flex-col items-center gap-1.5 text-center ${className}`} aria-live="polite">
      {rezada ? (
        <>
          <p className="font-medium text-emerald-300">
            ✓ Rezada hoje · {diasDeOracao(resumo.diasRezados)}
          </p>
          <Link href="/minha-jornada" className="text-sm hover:underline text-cosmic-blue-light">
            Continuar minha jornada →
          </Link>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => registrarOracaoHoje(oracaoRef)}
            className={`inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-cosmic-gold bg-cosmic-gold text-[#1b1406] hover:bg-amber-300`}
          >
            🙏 Rezei
          </button>
          <p className="text-sm text-neutral-300">Registra esta oração na sua jornada.</p>
        </>
      )}
    </div>
  )
}
