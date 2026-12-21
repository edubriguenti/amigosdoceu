/**
 * Atribuição exigida por licenças como CC BY-SA. Sem `credito` (domínio público) não renderiza nada.
 */
export default function CreditoImagem({ credito }) {
  if (!credito) return null
  return (
    <p className="mb-6 text-right text-xs text-neutral-400">
      Foto:{' '}
      <a href={credito.fonteUrl} target="_blank" rel="noopener noreferrer" className="underline">
        {credito.autor}
      </a>
      {' · '}
      <a href={credito.licencaUrl} target="_blank" rel="noopener noreferrer license" className="underline">
        {credito.licenca}
      </a>
      {' · Wikimedia Commons'}
    </p>
  )
}
