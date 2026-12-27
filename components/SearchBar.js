import { useEffect, useRef, useState } from 'react';

/** Campo de busca das galerias: avisa a página 300ms depois da última tecla. */
export default function SearchBar({ query, onQueryChange, placeholder = 'Buscar...' }) {
  const [texto, setTexto] = useState(query);
  const espera = useRef(null);
  const campo = useRef(null);

  // O valor veio de fora (URL, "Limpar tudo"): descarta a digitação ainda não enviada.
  useEffect(() => {
    clearTimeout(espera.current);
    setTexto(query);
  }, [query]);

  useEffect(() => () => clearTimeout(espera.current), []);

  const digitar = (e) => {
    const valor = e.target.value;
    setTexto(valor);
    clearTimeout(espera.current);
    espera.current = setTimeout(() => onQueryChange(valor), 300);
  };

  const limpar = () => {
    clearTimeout(espera.current);
    setTexto('');
    onQueryChange('');
    campo.current?.focus();
  };

  return (
    <div className="relative w-full">
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        ref={campo}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        aria-label={placeholder}
        value={texto}
        onChange={digitar}
        placeholder={placeholder}
        className="min-h-[48px] w-full rounded-xl border border-white/20 bg-cosmic-surface pl-12 pr-12 text-base text-neutral-100 placeholder-neutral-400 transition-colors focus:border-cosmic-gold focus:outline-none focus:ring-1 focus:ring-cosmic-gold"
      />
      {texto && (
        <button
          type="button"
          onClick={limpar}
          aria-label="Limpar busca"
          className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-400 hover:text-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-gold"
        >
          <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
