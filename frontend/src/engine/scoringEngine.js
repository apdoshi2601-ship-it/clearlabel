/**
 * ClearLabel Personalization Engine
 * Rule-based scoring system — scores products relative to user's health goal.
 * No ML required. Each metric is rated green/amber/red per goal-specific thresholds.
 */

// ─── Thresholds per health goal ───────────────────────────────────────────────

const THRESHOLDS = {
  diabetes: {
    sugar_g:    { green: 3,   amber: 8,   unit: 'g',  label: 'Sugar' },
    sodium_mg:  { green: 200, amber: 500, unit: 'mg', label: 'Sodium' },
    trans_fat_g:{ green: 0,   amber: 0,   unit: 'g',  label: 'Trans Fat' },
    fiber_g:    { green: 3,   amber: 1,   unit: 'g',  label: 'Fiber', inverted: true },
  },
  heart_health: {
    sodium_mg:       { green: 150, amber: 400, unit: 'mg', label: 'Sodium' },
    saturated_fat_g: { green: 2,   amber: 5,   unit: 'g',  label: 'Saturated Fat' },
    trans_fat_g:     { green: 0,   amber: 0,   unit: 'g',  label: 'Trans Fat' },
  },
  weight_loss: {
    calories_per_100g: { green: 150, amber: 350, unit: 'kcal/100g', label: 'Calories', computed: true },
    sugar_g:           { green: 5,   amber: 12,  unit: 'g',  label: 'Sugar' },
    protein_g:         { green: 5,   amber: 2,   unit: 'g',  label: 'Protein', inverted: true },
    fiber_g:           { green: 3,   amber: 1,   unit: 'g',  label: 'Fiber', inverted: true },
  },
  kid_safe: {
    sugar_g:    { green: 3,  amber: 8,  unit: 'g', label: 'Added Sugar' },
    trans_fat_g:{ green: 0,  amber: 0,  unit: 'g', label: 'Trans Fat' },
  },
  general: {
    sugar_g:         { green: 5,   amber: 12,  unit: 'g',  label: 'Sugar' },
    sodium_mg:       { green: 200, amber: 500, unit: 'mg', label: 'Sodium' },
    saturated_fat_g: { green: 2,   amber: 5,   unit: 'g',  label: 'Saturated Fat' },
    fiber_g:         { green: 3,   amber: 1,   unit: 'g',  label: 'Fiber', inverted: true },
  },
};

// Kid-safe also flags artificial colors and sweeteners
const KID_UNSAFE_INGREDIENTS = [
  'tartrazine', 'E102', 'sunset yellow', 'E110', 'allura red', 'E129',
  'brilliant blue', 'E133', 'carmoisine', 'E122', 'ponceau 4R', 'E124',
  'erythrosine', 'E127', 'aspartame', 'E951', 'acesulfame', 'E950',
  'sucralose', 'E955', 'saccharin', 'E954',
];

// ─── Daily limits for % calculation ──────────────────────────────────────────

const DAILY_LIMITS = {
  diabetes:     { sugar_g: 25, sodium_mg: 2000, saturated_fat_g: 16, fiber_g: 30, calories: 1800 },
  heart_health: { sugar_g: 25, sodium_mg: 1500, saturated_fat_g: 13, fiber_g: 30, calories: 2000 },
  weight_loss:  { sugar_g: 25, sodium_mg: 2300, saturated_fat_g: 16, fiber_g: 30, calories: 1500 },
  kid_safe:     { sugar_g: 19, sodium_mg: 1500, saturated_fat_g: 16, fiber_g: 20, calories: 1500 },
  general:      { sugar_g: 30, sodium_mg: 2300, saturated_fat_g: 20, fiber_g: 30, calories: 2000 },
};

// ─── Scoring helpers ─────────────────────────────────────────────────────────

function rateMetric(value, threshold) {
  if (threshold.inverted) {
    // Higher is better (fiber, protein)
    if (value >= threshold.green) return 'green';
    if (value >= threshold.amber) return 'amber';
    return 'red';
  }
  // Lower is better (sugar, sodium, fat)
  if (value <= threshold.green) return 'green';
  if (value <= threshold.amber) return 'amber';
  return 'red';
}

function getMetricValue(product, metricKey) {
  if (metricKey === 'calories_per_100g') {
    return (product.calories / product.serving_size_g) * 100;
  }
  return product[metricKey];
}

// ─── Main scoring function ───────────────────────────────────────────────────

export function scoreProduct(product, userProfile) {
  const goal = userProfile.health_goal || 'general';
  const thresholds = THRESHOLDS[goal];
  const dailyLimits = DAILY_LIMITS[goal];

  // Rate each metric
  const metrics = [];
  for (const [key, threshold] of Object.entries(thresholds)) {
    const value = getMetricValue(product, key);
    const rating = rateMetric(value, threshold);

    // Calculate % of daily limit
    const baseKey = key === 'calories_per_100g' ? 'calories' : key;
    const dailyLimit = dailyLimits[baseKey];
    const displayValue = key === 'calories_per_100g'
      ? product.calories
      : value;
    const pctOfDaily = dailyLimit
      ? Math.round((displayValue / dailyLimit) * 100)
      : null;

    metrics.push({
      key,
      label: threshold.label,
      value: Math.round(value * 10) / 10,
      unit: threshold.unit,
      rating,
      pctOfDaily,
      inverted: !!threshold.inverted,
    });
  }

  // Kid-safe: check for artificial colors/sweeteners
  let hasArtificialForKids = false;
  if (goal === 'kid_safe') {
    const ingredientStr = product.ingredients.join(' ').toLowerCase();
    hasArtificialForKids = KID_UNSAFE_INGREDIENTS.some(i =>
      ingredientStr.includes(i.toLowerCase())
    );
    if (hasArtificialForKids) {
      metrics.push({
        key: 'artificial',
        label: 'Artificial Colors/Sweeteners',
        value: 'Present',
        unit: '',
        rating: 'red',
        pctOfDaily: null,
        inverted: false,
      });
    }
  }

  // Overall rating: worst metric wins
  const ratings = metrics.map(m => m.rating);
  let overall;
  if (ratings.includes('red')) overall = 'red';
  else if (ratings.includes('amber')) overall = 'amber';
  else overall = 'green';

  return { goal, metrics, overall };
}

// ─── Verdict generator ───────────────────────────────────────────────────────

const GOAL_LABELS = {
  diabetes: 'diabetes goal',
  heart_health: 'heart health goal',
  weight_loss: 'weight loss goal',
  kid_safe: 'kid-safe check',
  general: 'general wellness',
};

export function generateVerdict(product, scoreResult) {
  const { goal, metrics, overall } = scoreResult;
  const goalLabel = GOAL_LABELS[goal];
  const serving = product.serving_size_g;

  // Find the worst metric(s) to highlight
  const redMetrics = metrics.filter(m => m.rating === 'red');
  const amberMetrics = metrics.filter(m => m.rating === 'amber');
  const worstMetrics = redMetrics.length > 0 ? redMetrics : amberMetrics;

  if (overall === 'green') {
    return {
      summary: `Good choice for your ${goalLabel}.`,
      detail: `One serving (${serving}g) has reasonable levels across all key nutrients for your goals.`,
    };
  }

  // Build detail from worst metrics
  const parts = worstMetrics.slice(0, 2).map(m => {
    if (m.key === 'artificial') {
      return 'Contains artificial colors or sweeteners not recommended for children.';
    }
    if (m.pctOfDaily) {
      return `${m.value}${m.unit} ${m.label.toLowerCase()} per serving (${m.pctOfDaily}% of daily limit)`;
    }
    return `${m.value}${m.unit} ${m.label.toLowerCase()} per serving`;
  });

  const severity = overall === 'red' ? 'Caution' : 'Moderate';
  const advice = overall === 'red'
    ? 'Consider a healthier alternative.'
    : 'Okay in moderation.';

  return {
    summary: `${severity} for your ${goalLabel}. ${advice}`,
    detail: `One serving (${serving}g): ${parts.join('. ')}.`,
  };
}
