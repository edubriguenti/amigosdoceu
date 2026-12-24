/**
 * Selo do tempo litúrgico: "● 3º Domingo do Advento · Gaudete — faltam 12 dias para o Natal".
 * Recebe o resumo pronto (lib/hoje.js → resumoTempo, ou lib/tempoLiturgico.js → tempoLiturgico)
 * e não importa JSON.
 */
const HEX = { branco: '#FFFFFF', vermelho: '#DC2626', verde: '#16A34A', roxo: '#9333EA', rosa: '#EC4899' }

export function textoFalta(falta) {
  if (!falta || falta.dias <= 0) return null
  const artigo = falta.nome === 'Páscoa' ? 'a' : 'o'
  return falta.dias === 1 ? `amanhã é ${falta.nome}` : `faltam ${falta.dias} dias para ${artigo} ${falta.nome}`
}

// Palavra que, presente no rótulo do dia, já diz o tempo ("3º Domingo do Advento").
const CHAVE = { advento: 'Advento', natal: 'Natal', comum: 'Tempo Comum', quaresma: 'Quaresma', pascoa: 'Páscoa' }

export default function SeloTempo({ tempo, mostrarFalta = true, className = '' }) {
  if (!tempo) return null
  const falta = mostrarFalta ? textoFalta(tempo.falta) : null
  const cor = tempo.corHex || HEX[tempo.cor] || HEX.branco
  const apelido = tempo.apelido && !tempo.rotulo.includes(tempo.apelido) ? tempo.apelido : null
  const nomeDoTempo = CHAVE[tempo.id] && tempo.rotulo.includes(CHAVE[tempo.id]) ? null : tempo.nome
  return (
    <p
      className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-neutral-300 ${className}`}
      title={tempo.descricao}
    >
      <span
        className="inline-block w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-white/30"
        style={{ backgroundColor: cor }}
        aria-hidden="true"
      />
      <span>
        <span className="font-medium">{tempo.rotulo}</span>
        {apelido && <span className="italic"> · {apelido}</span>}
        {nomeDoTempo && nomeDoTempo !== tempo.rotulo && (
          <span className="text-neutral-400"> · {nomeDoTempo}</span>
        )}
      </span>
      {falta && <span className="text-neutral-400">— {falta}</span>}
    </p>
  )
}
