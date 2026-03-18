/**
 * ClearLabel Alternatives Engine
 * Finds healthier alternatives in the same category, ranked by personalized score.
 */

import { getProductsByCategory } from '../utils/searchIndex';
import { scoreProduct } from './scoringEngine';

const OVERALL_RANK = { green: 0, amber: 1, red: 2 };

/**
 * Find up to `limit` healthier alternatives in the same category.
 * @param {Object} product - The current product
 * @param {Object} userProfile - User's health profile
 * @param {number} limit - Max alternatives to return (default 3)
 * @returns {Object[]} Array of { product, score, verdict }
 */
export function findAlternatives(product, userProfile, limit = 3) {
  const categoryProducts = getProductsByCategory(product.category);

  const scored = categoryProducts
    .filter(p => p.id !== product.id)
    .map(p => ({
      product: p,
      score: scoreProduct(p, userProfile),
    }));

  // Sort: green > amber > red, then by fewer red metrics
  scored.sort((a, b) => {
    const rankDiff = OVERALL_RANK[a.score.overall] - OVERALL_RANK[b.score.overall];
    if (rankDiff !== 0) return rankDiff;

    const aReds = a.score.metrics.filter(m => m.rating === 'red').length;
    const bReds = b.score.metrics.filter(m => m.rating === 'red').length;
    return aReds - bReds;
  });

  // Only return alternatives that are at least as good as current product
  const currentScore = scoreProduct(product, userProfile);
  const currentRank = OVERALL_RANK[currentScore.overall];

  return scored
    .filter(s => OVERALL_RANK[s.score.overall] <= currentRank)
    .slice(0, limit);
}
