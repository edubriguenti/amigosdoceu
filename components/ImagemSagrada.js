import { useState } from 'react'
import Image from 'next/image'
import PlaceholderSagrado from './PlaceholderSagrado'

/**
 * `next/image` (fill) que cai no placeholder temático quando não há `src` ou o carregamento
 * falha (imagens remotas do Wikimedia podem responder 429/500). O pai precisa ser `relative`.
 * A falha é guardada junto com o `src`, então trocar de imagem tenta de novo.
 *
 * `inteira`: mostra a obra sem cortes (`object-contain`) sobre uma cópia desfocada da própria
 * imagem, que preenche o espaço que sobra. Serve para retratos e pinturas de proporções
 * variadas dentro de uma caixa de proporção fixa. Passe `object-contain` no `className`.
 */
export default function ImagemSagrada({ src, icone, compacto, inteira, ...props }) {
  const [falhou, setFalhou] = useState(null)
  if (!src || falhou === src) return <PlaceholderSagrado icone={icone} compacto={compacto} />
  return (
    <>
      {inteira && (
        <Image
          src={src}
          alt=""
          aria-hidden="true"
          fill
          sizes={props.sizes}
          className="object-cover scale-110 blur-2xl opacity-40"
        />
      )}
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt vem em props */}
      <Image src={src} onError={() => setFalhou(src)} fill {...props} />
    </>
  )
}
