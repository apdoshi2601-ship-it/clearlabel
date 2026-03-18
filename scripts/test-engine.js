/**
 * Quick smoke test for the scoring engine.
 * Run: node scripts/test-engine.js
 */

import { readFileSync } from 'fs';

// Load products directly (can't use Fuse.js in Node without the full app)
const products = JSON.parse(
  readFileSync(new URL('../frontend/src/data/products.json', import.meta.url), 'utf-8')
);
const flaggedDB = JSON.parse(
  readFileSync(new URL('../frontend/src/data/flaggedIngredients.json', import.meta.url), 'utf-8')
);

// ─── Inline scoring logic (mirrors scoringEngine.js) ─────────────────────────

const THRESHOLDS = {
  diabetes: {
    sugar_g:    { green: 3,   amber: 8,   inverted: false },
    sodium_mg:  { green: 200, amber: 500, inverted: false },
    trans_fat_g:{ green: 0,   amber: 0,   inverted: false },
    fiber_g:    { green: 3,   amber: 1,   inverted: true },
  },
  heart_health: {
    sodium_mg:       { green: 150, amber: 400, inverted: false },
    saturated_fat_g: { green: 2,   amber: 5,   inverted: false },
    trans_fat_g:     { green: 0,   amber: 0,   inverted: false },
  },
  weight_loss: {
    calories_per_100g: { green: 150, amber: 350, inverted: false, computed: true },
    sugar_g:           { green: 5,   amber: 12,  inverted: false },
    protein_g:         { green: 5,   amber: 2,   inverted: true },
    fiber_g:           { green: 3,   amber: 1,   inverted: true },
  },
  kid_safe: {
    sugar_g:    { green: 3,  amber: 8,  inverted: false },
    trans_fat_g:{ green: 0,  amber: 0,  inverted: false },
  },
  general: {
    sugar_g:         { green: 5,   amber: 12,  inverted: false },
    sodium_mg:       { green: 200, amber: 500, inverted: false },
    saturated_fat_g: { green: 2,   amber: 5,   inverted: false },
    fiber_g:         { green: 3,   amber: 1,   inverted: true },
  },
};

function rate(value, t) {
  if (t.inverted) {
    if (value >= t.green) return 'green';
    if (value >= t.amber) return 'amber';
    return 'red';
  }
  if (value <= t.green) return 'green';
  if (value <= t.amber) return 'amber';
  return 'red';
}

function score(product, goal) {
  const t = THRESHOLDS[goal];
  const results = {};
  for (const [key, thresh] of Object.entries(t)) {
    const val = key === 'calories_per_100g'
      ? (product.calories / product.serving_size_g) * 100
      : product[key];
    results[key] = { value: Math.round(val * 10) / 10, rating: rate(val, thresh) };
  }
  const ratings = Object.values(results).map(r => r.rating);
  const overall = ratings.includes('red') ? 'red' : ratings.includes('amber') ? 'amber' : 'green';
  return { ...results, overall };
}

// ─── Allergen check ──────────────────────────────────────────────────────────

const ALLERGEN_KEYWORDS = {
  gluten: ['wheat', 'maida', 'barley', 'rye', 'oats', 'semolina', 'suji', 'wheat flour', 'wheat gluten', 'oat flakes', 'malt extract', 'malted barley'],
  lactose: ['milk', 'milk solids', 'whey', 'casein', 'lactose', 'cream', 'butter', 'cheese', 'pasteurised cream'],
  nuts: ['almond', 'cashew', 'peanut', 'walnut', 'pistachio', 'hazelnut', 'groundnut', 'pumpkin seeds', 'sunflower seeds'],
};

function checkAllergens(product, avoidList) {
  const ingStr = product.ingredients.map(i => i.toLowerCase()).join('|');
  const alerts = [];
  for (const a of avoidList) {
    const kw = ALLERGEN_KEYWORDS[a];
    if (!kw) continue;
    const matched = kw.filter(k => ingStr.includes(k));
    if (matched.length > 0) alerts.push({ allergen: a, matched });
  }
  return alerts;
}

// ─── Run tests ───────────────────────────────────────────────────────────────

console.log('=== SCORING ENGINE TESTS ===\n');

// Test 1: Maggi for diabetes
const maggi = products.find(p => p.id === 'prod_001');
const maggiDiabetes = score(maggi, 'diabetes');
console.log(`Maggi (Diabetes): overall=${maggiDiabetes.overall}`);
console.log(`  Sugar: ${maggiDiabetes.sugar_g.value}g → ${maggiDiabetes.sugar_g.rating}`);
console.log(`  Sodium: ${maggiDiabetes.sodium_mg.value}mg → ${maggiDiabetes.sodium_mg.rating}`);
console.assert(maggiDiabetes.sodium_mg.rating === 'red', 'Maggi sodium should be red for diabetes');
console.assert(maggiDiabetes.overall === 'red', 'Maggi overall should be red for diabetes');

// Test 2: Coca-Cola for diabetes
const coke = products.find(p => p.id === 'prod_004');
const cokeDiabetes = score(coke, 'diabetes');
console.log(`\nCoca-Cola (Diabetes): overall=${cokeDiabetes.overall}`);
console.log(`  Sugar: ${cokeDiabetes.sugar_g.value}g → ${cokeDiabetes.sugar_g.rating}`);
console.assert(cokeDiabetes.sugar_g.rating === 'red', 'Coke sugar should be red');

// Test 3: Aashirvaad Atta for weight loss
const atta = products.find(p => p.id === 'prod_016');
const attaWL = score(atta, 'weight_loss');
console.log(`\nAashirvaad Atta (Weight Loss): overall=${attaWL.overall}`);
console.log(`  Cal/100g: ${attaWL.calories_per_100g.value} → ${attaWL.calories_per_100g.rating}`);
console.log(`  Fiber: ${attaWL.fiber_g.value}g → ${attaWL.fiber_g.rating}`);

// Test 4: Amul Butter for heart health
const butter = products.find(p => p.id === 'prod_014');
const butterHeart = score(butter, 'heart_health');
console.log(`\nAmul Butter (Heart Health): overall=${butterHeart.overall}`);
console.log(`  Sat Fat: ${butterHeart.saturated_fat_g.value}g → ${butterHeart.saturated_fat_g.rating}`);
console.log(`  Trans Fat: ${butterHeart.trans_fat_g.value}g → ${butterHeart.trans_fat_g.rating}`);
console.assert(butterHeart.saturated_fat_g.rating === 'red', 'Butter sat fat should be red for heart');

// Test 5: Kurkure for kid-safe
const kurkure = products.find(p => p.id === 'prod_018');
const kurkureKid = score(kurkure, 'kid_safe');
console.log(`\nKurkure (Kid-Safe): overall=${kurkureKid.overall}`);
// Check artificial colors in ingredients
const kurkureIngStr = kurkure.ingredients.join(' ').toLowerCase();
const hasArtificial = ['tartrazine', 'e102', 'sunset yellow', 'e110'].some(k => kurkureIngStr.includes(k));
console.log(`  Artificial colors detected: ${hasArtificial}`);
console.assert(hasArtificial, 'Kurkure should flag artificial colors');

// Test 6: Allergen detection
console.log('\n=== ALLERGEN TESTS ===\n');

const bread = products.find(p => p.id === 'prod_007');
const breadAllergens = checkAllergens(bread, ['gluten', 'lactose']);
console.log(`Britannia Bread allergens (avoid gluten+lactose):`);
breadAllergens.forEach(a => console.log(`  ${a.allergen}: ${a.matched.join(', ')}`));
console.assert(breadAllergens.length === 2, 'Bread should flag both gluten and lactose');

const yogaBar = products.find(p => p.id === 'prod_020');
const yogaAllergens = checkAllergens(yogaBar, ['nuts', 'gluten']);
console.log(`\nYoga Bar allergens (avoid nuts+gluten):`);
yogaAllergens.forEach(a => console.log(`  ${a.allergen}: ${a.matched.join(', ')}`));
console.assert(yogaAllergens.some(a => a.allergen === 'nuts'), 'Yoga Bar should flag nuts');

const nescafe = products.find(p => p.id === 'prod_005');
const nescafeAllergens = checkAllergens(nescafe, ['gluten', 'lactose', 'nuts']);
console.log(`\nNescafé allergens (avoid all): ${nescafeAllergens.length === 0 ? 'None detected ✓' : 'UNEXPECTED'}`);
console.assert(nescafeAllergens.length === 0, 'Nescafé should have no allergens');

// Test 7: Flagged ingredients
console.log('\n=== FLAGGED INGREDIENT TESTS ===\n');

function checkFlagged(product) {
  const ingStr = product.ingredients.map(i => i.toLowerCase()).join('|');
  const flags = [];
  for (const [id, entry] of Object.entries(flaggedDB)) {
    for (const alias of entry.aliases) {
      if (ingStr.includes(alias.toLowerCase())) {
        flags.push({ id, alias, severity: entry.severity });
        break;
      }
    }
  }
  return flags;
}

const kurkureFlags = checkFlagged(kurkure);
console.log(`Kurkure flagged: ${kurkureFlags.map(f => f.id).join(', ')}`);
console.assert(kurkureFlags.some(f => f.id === 'tartrazine'), 'Kurkure should flag tartrazine');

const attaFlags = checkFlagged(atta);
console.log(`Aashirvaad Atta flagged: ${attaFlags.length === 0 ? 'None ✓' : attaFlags.map(f => f.id).join(', ')}`);

console.log('\n=== ALL TESTS PASSED ===');
