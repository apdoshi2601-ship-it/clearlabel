import { useMemo, useState } from 'react';
import { scoreProduct, generateVerdict } from '../engine/scoringEngine';
import { checkAllergens, formatAllergenAlert } from '../utils/allergenCheck';
import { checkFlaggedIngredients } from '../engine/flaggedIngredientCheck';
import { findAlternatives } from '../engine/alternatives';
import { shareOrDownload } from '../utils/shareCard';
import NutrientBar from './NutrientBar';

const OVERALL_STYLES = {
  green: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', badge: 'bg-green-600' },
  amber: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', badge: 'bg-amber-500' },
  red:   { bg: 'bg-red-50',   border: 'border-red-200',   text: 'text-red-800',   badge: 'bg-red-600' },
};

const SEVERITY_STYLES = {
  high:   'bg-red-100 text-red-800',
  medium: 'bg-amber-100 text-amber-800',
  low:    'bg-gray-100 text-gray-700',
};

const RATING_DOT = {
  green: 'bg-green-500',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
};

export default function ResultCard({ product, profile, onBack, onSelectProduct, onCompare }) {
  const [sharing, setSharing] = useState(false);
  const score = useMemo(() => scoreProduct(product, profile), [product, profile]);
  const verdict = useMemo(() => generateVerdict(product, score), [product, score]);
  const allergenAlerts = useMemo(() => checkAllergens(product, profile.avoid), [product, profile.avoid]);
  const flaggedIngredients = useMemo(() => checkFlaggedIngredients(product), [product]);
  const alternatives = useMemo(() => findAlternatives(product, profile), [product, profile]);

  const allergenText = formatAllergenAlert(allergenAlerts);
  const style = OVERALL_STYLES[score.overall];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <button onClick={onBack} className="p-1 -ml-1 text-gray-500 active:text-gray-700">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-bold text-gray-900 truncate">{product.name}</h1>
            <p className="text-xs text-gray-500">{product.brand} · {product.category.replace(/_/g, ' ')}</p>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-4 w-full flex-1 space-y-4">
        {/* Allergen alert */}
        {allergenText && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2">
            <span className="text-red-500 shrink-0 mt-0.5">⚠</span>
            <p className="text-sm font-medium text-red-800">{allergenText}</p>
          </div>
        )}

        {/* Verdict */}
        <div className={`${style.bg} ${style.border} border rounded-xl p-4`} id="verdict-card">
          <div className="flex items-center gap-2 mb-2">
            <span className={`inline-block w-2.5 h-2.5 rounded-full ${style.badge}`} />
            <span className={`text-xs font-semibold uppercase tracking-wide ${style.text}`}>
              {score.overall === 'green' ? 'Good choice' : score.overall === 'amber' ? 'Moderate' : 'Caution'}
            </span>
          </div>
          <p className={`text-sm font-semibold ${style.text}`}>{verdict.summary}</p>
          <p className="text-sm text-gray-600 mt-1">{verdict.detail}</p>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={async () => {
              setSharing(true);
              try { await shareOrDownload(product, verdict, score.overall); }
              catch {}
              setSharing(false);
            }}
            disabled={sharing}
            className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white font-semibold py-3 rounded-xl active:bg-green-700 transition-colors disabled:opacity-60"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
            {sharing ? 'Generating...' : 'Share'}
          </button>
          <button
            onClick={onCompare}
            className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-300 text-gray-700 font-semibold py-3 rounded-xl active:bg-gray-50 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
            Compare
          </button>
        </div>

        {/* Nutrient bars */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">Nutrition per serving ({product.serving_size_g}g)</h3>
          {score.metrics
            .filter(m => m.key !== 'artificial')
            .map(m => (
              <NutrientBar
                key={m.key}
                label={m.label}
                value={m.value}
                unit={m.unit}
                rating={m.rating}
                pctOfDaily={m.pctOfDaily}
              />
            ))
          }
        </div>

        {/* Flagged ingredients */}
        {flaggedIngredients.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Ingredient flags</h3>
            <div className="space-y-2">
              {flaggedIngredients.map(f => (
                <div key={f.id} className="flex items-start gap-2">
                  <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-medium shrink-0 ${SEVERITY_STYLES[f.severity]}`}>
                    {f.matchedAlias}
                  </span>
                  <p className="text-xs text-gray-500">{f.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Full ingredients */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">Ingredients</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            {product.ingredients.join(', ')}
          </p>
        </div>

        {/* Alternatives */}
        {alternatives.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Healthier alternatives</h3>
            <div className="space-y-2">
              {alternatives.map(alt => (
                <button
                  key={alt.product.id}
                  onClick={() => onSelectProduct(alt.product)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg bg-gray-50 text-left active:bg-gray-100 transition-colors"
                >
                  <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${RATING_DOT[alt.score.overall]}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{alt.product.name}</p>
                    <p className="text-xs text-gray-500">{alt.product.brand}</p>
                  </div>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-[10px] text-gray-400 text-center px-4 pb-2">
          ClearLabel provides nutritional information for educational purposes only. This is not medical advice. Consult your doctor or dietitian for personalized health guidance.
        </p>
      </main>
    </div>
  );
}
