/**
 * Capa temática para cards sem imagem (orações, novenas…): gradiente escuro + ícone da
 * categoria. Permite publicar conteúdo sem depender de imagem — preencha `imagem` depois.
 */
import { iconeDaCategoria } from '../lib/iconesCategoria'

export default function PlaceholderSagrado({ categoria, icone, compacto = false }) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#1e2a5a] via-cosmic-surface-2 to-[#2d2140]"
      aria-hidden="true"
    >
      <span className={`${compacto ? 'text-xl' : 'text-5xl'} opacity-80`}>{icone || iconeDaCategoria(categoria)}</span>
    </div>
  )
}
