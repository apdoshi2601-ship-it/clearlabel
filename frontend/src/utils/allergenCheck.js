/**
 * ClearLabel Allergen Detection
 * Scans ingredient lists for allergen matches based on user's avoid list.
 */

const ALLERGEN_KEYWORDS = {
  gluten: [
    'wheat', 'maida', 'barley', 'rye', 'oats', 'semolina', 'suji',
    'wheat flour', 'refined wheat flour', 'whole wheat', 'wheat bran',
    'wheat gluten', 'oat flakes', 'malt extract', 'malted barley',
    'soy flour', // often processed in wheat facilities
  ],
  lactose: [
    'milk', 'milk solids', 'whey', 'casein', 'lactose', 'paneer',
    'curd', 'cheese', 'cream', 'butter', 'ghee', 'yogurt', 'dahi',
    'skimmed milk', 'toned milk', 'pasteurised cream',
  ],
  nuts: [
    'almond', 'cashew', 'peanut', 'walnut', 'pistachio', 'hazelnut',
    'groundnut', 'macadamia', 'pecan', 'brazil nut', 'pine nut',
    'tree nut', 'mixed nuts', 'pumpkin seeds', 'sunflower seeds',
  ],
};

/**
 * Check a product's ingredients against user's allergen avoid list.
 * @param {Object} product - Product object with ingredients array
 * @param {string[]} avoidList - e.g. ['gluten', 'lactose']
 * @returns {Object[]} Array of { allergen, matchedIngredients }
 */
export function checkAllergens(product, avoidList) {
  if (!avoidList || avoidList.length === 0) return [];

  const ingredientStr = product.ingredients
    .map(i => i.toLowerCase())
    .join('|');

  const alerts = [];

  for (const allergen of avoidList) {
    const keywords = ALLERGEN_KEYWORDS[allergen];
    if (!keywords) continue;

    const matched = keywords.filter(keyword =>
      ingredientStr.includes(keyword.toLowerCase())
    );

    if (matched.length > 0) {
      alerts.push({
        allergen,
        matchedIngredients: [...new Set(matched)],
      });
    }
  }

  return alerts;
}

/**
 * Format allergen alerts for display.
 * @returns {string|null} e.g. "Contains gluten (wheat flour, maida)"
 */
export function formatAllergenAlert(alerts) {
  if (!alerts || alerts.length === 0) return null;

  return alerts
    .map(a => `Contains ${a.allergen} (${a.matchedIngredients.join(', ')})`)
    .join('. ');
}
