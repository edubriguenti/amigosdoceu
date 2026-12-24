/** Antífona do Ó (17 a 23/12). */
export default function AntifonaDoDia({ antifona, className = '' }) {
  if (!antifona) return null
  return (
    <figure className={`border-l-2 pl-3 text-left border-cosmic-gold/60 ${className}`}>
      <figcaption className="text-xs font-semibold uppercase tracking-widest text-cosmic-gold">
        Antífona do dia · {antifona.titulo} <span className="normal-case tracking-normal italic">({antifona.latim})</span>
      </figcaption>
      <blockquote className="mt-1 font-serif italic text-sm leading-relaxed text-neutral-200">
        {antifona.texto}
      </blockquote>
      <p className="mt-1 text-xs text-neutral-400">{antifona.referencia}</p>
    </figure>
  )
}
