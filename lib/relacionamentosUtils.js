/**
 * Utilities for handling saint relationships
 */

/**
 * Relationship types and their display information
 */
export const TIPOS_RELACIONAMENTO = {
  mentor: {
    label: 'Foi mentor de',
    labelInverso: 'Foi discípulo de',
    icon: '👨‍🏫'
  },
  discipulo: {
    label: 'Foi discípulo de',
    labelInverso: 'Foi mentor de',
    icon: '🎓'
  },
  contemporaneo: {
    label: 'Viveu na mesma época que',
    labelInverso: 'Viveu na mesma época que',
    icon: '🕰️'
  },
  mesmaOrdem: {
    label: 'Mesma ordem religiosa que',
    labelInverso: 'Mesma ordem religiosa que',
    icon: '⛪'
  },
  canonizadoPor: {
    label: 'Foi canonizado por',
    labelInverso: 'Canonizou',
    icon: '🙏'
  },
  proclamadoPor: {
    label: 'Foi proclamado por',
    labelInverso: 'Proclamou',
    icon: '📜'
  },
  fundador: {
    label: 'Fundou a ordem de',
    labelInverso: 'Ordem fundada por',
    icon: '⭐'
  },
  influenciadoPor: {
    label: 'Foi influenciado por',
    labelInverso: 'Influenciou',
    icon: '💡'
  }
};

/**
 * Get saint relationships from the santos data
 * @param {string} santoSlug - Slug of the saint
 * @param {Array} santosData - Array of all saints
 * @returns {Array} Array of relationships with full saint data
 */
export function getRelacionamentosSanto(santoSlug, santosData) {
  const santo = santosData.find(s => s.slug === santoSlug);
  if (!santo || !santo.relacionamentos) {
    return [];
  }

  return santo.relacionamentos.map(rel => {
    const santoRelacionado = santosData.find(s => s.slug === rel.santoSlug);
    const tipoInfo = TIPOS_RELACIONAMENTO[rel.tipo] || {
      label: rel.tipo,
      icon: '🔗'
    };

    return {
      ...rel,
      santo: santoRelacionado,
      tipoInfo
    };
  }).filter(rel => rel.santo); // Filter out any relationships where saint wasn't found
}

/**
 * Get inverse relationships (saints that have this saint as a relationship)
 * @param {string} santoSlug - Slug of the saint
 * @param {Array} santosData - Array of all saints
 * @returns {Array} Array of inverse relationships
 */
export function getRelacionamentosInversos(santoSlug, santosData) {
  const relacionamentosInversos = [];

  santosData.forEach(santo => {
    if (santo.relacionamentos) {
      santo.relacionamentos.forEach(rel => {
        if (rel.santoSlug === santoSlug) {
          const tipoInfo = TIPOS_RELACIONAMENTO[rel.tipo] || {
            label: rel.tipo,
            icon: '🔗'
          };

          relacionamentosInversos.push({
            tipo: rel.tipo,
            santo: santo,
            descricao: rel.descricao,
            tipoInfo: {
              ...tipoInfo,
              label: tipoInfo.labelInverso || tipoInfo.label
            }
          });
        }
      });
    }
  });

  return relacionamentosInversos;
}

/**
 * Get all relationships (both direct and inverse)
 * @param {string} santoSlug - Slug of the saint
 * @param {Array} santosData - Array of all saints
 * @returns {Array} Combined array of all relationships
 */
export function getTodosRelacionamentos(santoSlug, santosData) {
  const diretos = getRelacionamentosSanto(santoSlug, santosData);
  const inversos = getRelacionamentosInversos(santoSlug, santosData);

  return [...diretos, ...inversos];
}
