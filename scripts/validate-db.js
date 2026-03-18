import { readFileSync } from 'fs';

const products = JSON.parse(
  readFileSync(new URL('../frontend/src/data/products.json', import.meta.url), 'utf-8')
);

const VALID_CATEGORIES = [
  'biscuits', 'instant_noodles', 'beverages', 'dairy',
  'breakfast_cereals', 'cooking_oils', 'bread', 'sauces',
  'namkeen', 'health_drinks', 'baby_food', 'atta',
  'frozen_processed', 'rte', 'supplements'
];

let errors = 0;
const ids = new Set();

for (const p of products) {
  const prefix = `[${p.id}] ${p.name}`;

  if (ids.has(p.id)) { console.error(`${prefix}: duplicate id`); errors++; }
  ids.add(p.id);

  if (!VALID_CATEGORIES.includes(p.category)) {
    console.error(`${prefix}: invalid category "${p.category}"`);
    errors++;
  }

  for (const field of ['serving_size_g','calories','protein_g','carbs_g','sugar_g','total_fat_g','saturated_fat_g','trans_fat_g','sodium_mg','fiber_g']) {
    if (typeof p[field] !== 'number' || p[field] < 0) {
      console.error(`${prefix}: bad ${field} = ${p[field]}`);
      errors++;
    }
  }

  if (!Array.isArray(p.ingredients) || p.ingredients.length === 0) {
    console.error(`${prefix}: missing ingredients`);
    errors++;
  }
}

console.log(`\nValidated ${products.length} products. ${errors === 0 ? 'All valid!' : `${errors} error(s) found.`}`);
process.exit(errors > 0 ? 1 : 0);
