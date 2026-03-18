/**
 * ClearLabel Flagged Ingredient Detection
 * Matches product ingredients against a curated list of concerning additives.
 */

import flaggedDB from '../data/flaggedIngredients.json';

/**
 * Scan a product's ingredient list for flagged/concerning ingredients.
 * @param {Object} product - Product with ingredients array
 * @returns {Object[]} Array of { id, matchedAlias, description, severity }
 */
export function checkFlaggedIngredients(product) {
  const ingredientStr = product.ingredients
    .map(i => i.toLowerCase())
    .join('|');

  const flags = [];

  for (const [id, entry] of Object.entries(flaggedDB)) {
    for (const alias of entry.aliases) {
      if (ingredientStr.includes(alias.toLowerCase())) {
        flags.push({
          id,
          matchedAlias: alias,
          description: entry.description,
          severity: entry.severity,
        });
        break; // one match per flagged ingredient is enough
      }
    }
  }

  // Sort: high severity first
  const severityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  return flags;
}
