import { useFavoritos } from '../hooks/useFavoritos';
import { useState } from 'react';

/**
 * Botão de favorito com animação
 * @param {string} tipo - Tipo do item: id de TIPOS_FAVORITOS (lib/favoritosRegras.js): 'santos', 'igrejas', 'aparicoes', 'oracoes', 'conexoes'
 * @param {object} item - Objeto com dados do item (deve ter slug, nome, imagem, etc)
 * @param {string} variant - Variante visual: 'icon' (apenas ícone) ou 'button' (botão com texto)
 * @param {string} size - Tamanho: 'sm', 'md', 'lg'
 */
export default function FavoritoButton({ tipo, item, variant = 'icon', size = 'md' }) {
  const { toggleFavorito, isFavorito, loaded } = useFavoritos();
  const [isAnimating, setIsAnimating] = useState(false);

  const isFav = loaded && isFavorito(tipo, item.slug);

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();

    toggleFavorito(tipo, item);

    // Animação de feedback
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 600);
  };

  const sizeClasses = {
    sm: 'w-8 h-8 text-base',
    md: 'w-10 h-10 text-lg',
    lg: 'w-12 h-12 text-xl'
  };

  const iconSizeClasses = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl'
  };

  if (variant === 'button') {
    return (
      <button
        onClick={handleClick}
        className={`
          flex min-h-11 items-center gap-2 px-4 py-2 rounded-lg
          transition-all duration-300
          ${isFav
            ? 'bg-accent-600 text-white hover:bg-accent-700'
            : 'border border-white/20 bg-cosmic-bg/80 text-neutral-100 hover:bg-cosmic-surface-2'
          }
          ${isAnimating ? 'scale-95' : 'scale-100'}
          focus:outline-none focus:ring-2 focus:ring-accent-500 focus:ring-offset-2
        `}
        aria-label={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        aria-pressed={isFav}
        title={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      >
        <span
          className={`
            ${iconSizeClasses[size]}
            transition-transform duration-300
            ${isAnimating ? 'scale-125' : 'scale-100'}
          `}
        >
          {isFav ? '❤️' : '🤍'}
        </span>
        <span className="text-sm font-medium">
          {isFav ? 'Favoritado' : 'Favoritar'}
        </span>
      </button>
    );
  }

  // Variante 'icon' (padrão): o botão tem sempre ao menos 44px (alvo de toque);
  // o círculo visível é o span interno, no tamanho pedido.
  return (
    <button
      onClick={handleClick}
      className="group/fav flex h-11 w-11 items-center justify-center rounded-full focus:outline-none"
      aria-label={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      aria-pressed={isFav}
      title={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
    >
      <span
        className={`
          ${sizeClasses[size]}
          flex items-center justify-center
          rounded-full
          transition-all duration-300
          ${isFav
            ? 'bg-accent-600 text-white shadow-md group-hover/fav:bg-accent-700'
            : 'bg-white/90 backdrop-blur-sm text-neutral-600 group-hover/fav:bg-white group-hover/fav:text-accent-500 shadow-sm'
          }
          ${isAnimating ? 'scale-110' : 'scale-100'}
          group-focus-visible/fav:ring-2 group-focus-visible/fav:ring-accent-500 group-focus-visible/fav:ring-offset-2
        `}
      >
        <span
          className={`
            ${iconSizeClasses[size]}
            transition-transform duration-300
            ${isAnimating ? 'scale-125 rotate-12' : 'scale-100'}
          `}
        >
          {isFav ? '❤️' : '🤍'}
        </span>
      </span>
    </button>
  );
}
