/**
 * Product schema definition and validation for ClearLabel.
 * Validates product entries against the required structure.
 */

const VALID_CATEGORIES = [
  'biscuits', 'instant_noodles', 'beverages', 'dairy',
  'breakfast_cereals', 'cooking_oils', 'bread', 'sauces',
  'namkeen', 'health_drinks', 'baby_food', 'atta',
  'frozen_processed', 'rte', 'supplements'
];

const VALID_TAGS = [
  'veg', 'nonveg', 'vegan', 'jain',
  'contains_gluten', 'contains_dairy', 'contains_lactose',
  'contains_nuts', 'contains_soy', 'contains_egg',
  'high_sugar', 'high_sodium', 'high_fiber',
  'organic', 'sugar_free', 'gluten_free'
];

function validateProduct(product) {
  const errors = [];

  const requiredStrings = ['id', 'name', 'brand', 'category'];
  for (const field of requiredStrings) {
    if (typeof product[field] !== 'string' || !product[field].trim()) {
      errors.push(`Missing or invalid field: ${field}`);
    }
  }

  const requiredNumbers = [
    'serving_size_g', 'calories', 'protein_g', 'carbs_g',
    'sugar_g', 'total_fat_g', 'saturated_fat_g', 'trans_fat_g',
    'sodium_mg', 'fiber_g'
  ];
  for (const field of requiredNumbers) {
    if (typeof product[field] !== 'number' || product[field] < 0) {
      errors.push(`Missing or invalid numeric field: ${field}`);
    }
  }

  if (!VALID_CATEGORIES.includes(product.category)) {
    errors.push(`Invalid category: ${product.category}. Must be one of: ${VALID_CATEGORIES.join(', ')}`);
  }

  if (!Array.isArray(product.ingredients) || product.ingredients.length === 0) {
    errors.push('ingredients must be a non-empty array');
  }

  if (!Array.isArray(product.tags)) {
    errors.push('tags must be an array');
  }

  if (!Array.isArray(product.flagged_ingredients)) {
    errors.push('flagged_ingredients must be an array');
  }

  if (typeof product.is_organic !== 'boolean') {
    errors.push('is_organic must be a boolean');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

function validateDatabase(products) {
  const results = [];
  const ids = new Set();
  const barcodes = new Set();

  for (const product of products) {
    const validation = validateProduct(product);

    if (ids.has(product.id)) {
      validation.errors.push(`Duplicate id: ${product.id}`);
      validation.valid = false;
    }
    ids.add(product.id);

    if (product.barcode) {
      if (barcodes.has(product.barcode)) {
        validation.errors.push(`Duplicate barcode: ${product.barcode}`);
        validation.valid = false;
      }
      barcodes.add(product.barcode);
    }

    results.push({ id: product.id, name: product.name, ...validation });
  }

  return {
    totalProducts: products.length,
    validProducts: results.filter(r => r.valid).length,
    invalidProducts: results.filter(r => !r.valid),
    allValid: results.every(r => r.valid)
  };
}

export { validateProduct, validateDatabase, VALID_CATEGORIES, VALID_TAGS };
