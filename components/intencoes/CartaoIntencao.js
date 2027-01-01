import { dateDeIso } from '../../lib/datas'

const FOCO = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold'
const ACAO = `inline-flex min-h-11 items-center rounded-lg px-3 text-sm text-neutral-300 hover:text-cosmic-gold transition-colors ${FOCO}`

function quando(iso, hoje) {
  const dias = Math.round((dateDeIso(hoje) - dateDeIso(iso)) / 86400000)
  if (dias <= 0) return 'hoje'
  if (dias === 1) return 'ontem'
  return dias < 30 ? `há ${dias} dias` : `em ${dateDeIso(iso).toLocaleDateString('pt-BR')}`
}

/** Uma intenção do caderno. `hoje` = dia civil da pessoa (a página só renderiza após o mount). */
export default function CartaoIntencao({ intencao, hoje, onRezei, onEditar, onGraca, onRemover }) {
  const { texto, categoria, data, vezes, ultimaVez, atendida } = intencao
  const rezouHoje = ultimaVez === hoje
  return (
    <li className={`rounded-2xl border bg-cosmic-surface/60 p-4 sm:p-5 ${atendida ? 'border-cosmic-gold/40' : 'border-cosmic-border'}`}>
      <p className="whitespace-pre-line break-words text-lg leading-relaxed text-neutral-100">{texto}</p>
      <p className="mt-1 text-sm text-neutral-400">
        {categoria}
        {data && ` · desde ${new Date(data).toLocaleDateString('pt-BR')}`}
        {vezes > 0 && ` · ${vezes} ${vezes === 1 ? 'dia' : 'dias'} de oração`}
        {ultimaVez && !rezouHoje && ` · última vez ${quando(ultimaVez, hoje)}`}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-2">
        {!atendida && (
          <button
            type="button"
            onClick={onRezei}
            aria-pressed={rezouHoje}
            className={`mr-2 inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold transition-colors ${FOCO} ${
              rezouHoje ? 'bg-cosmic-gold text-[#1b1406]' : 'border border-cosmic-gold/60 text-cosmic-gold hover:bg-cosmic-gold/10'
            }`}
          >
            {rezouHoje ? '✓ Rezei hoje' : '🙏 Rezei por isto'}
          </button>
        )}
        <button type="button" onClick={onGraca} className={ACAO}>{atendida ? 'Voltar a rezar' : 'Graça alcançada'}</button>
        <button type="button" onClick={onEditar} className={ACAO} aria-label={`Editar: ${texto}`}>Editar</button>
        <button type="button" onClick={onRemover} className={ACAO} aria-label={`Remover: ${texto}`}>Remover</button>
      </div>
    </li>
  )
}
