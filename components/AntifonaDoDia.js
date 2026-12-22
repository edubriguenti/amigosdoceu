/** Antífona do Ó (17 a 23/12). `claro` = versão para fundos claros (calendário). */
export default function AntifonaDoDia({ antifona, claro = false, className = '' }) {
  if (!antifona) return null
  return (
    <figure className={`border-l-2 pl-3 text-left ${claro ? 'border-purple-700' : 'border-cosmic-gold/60'} ${className}`}>
      <figcaption className={`text-xs font-semibold uppercase tracking-widest ${claro ? 'text-purple-800' : 'text-cosmic-gold'}`}>
        Antífona do dia · {antifona.titulo} <span className="normal-case tracking-normal italic">({antifona.latim})</span>
      </figcaption>
      <blockquote className={`mt-1 font-serif italic text-sm leading-relaxed ${claro ? 'text-gray-800' : 'text-neutral-200'}`}>
        {antifona.texto}
      </blockquote>
      <p className={`mt-1 text-xs ${claro ? 'text-gray-600' : 'text-neutral-400'}`}>{antifona.referencia}</p>
    </figure>
  )
}
