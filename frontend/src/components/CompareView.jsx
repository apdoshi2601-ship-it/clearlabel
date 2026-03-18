import { useMemo } from 'react';
import { getProductsByCategory } from '../utils/searchIndex';
import { scoreProduct, generateVerdict } from '../engine/scoringEngine';

const RATING_STYLES = {
  green: { bg: 'bg-green-50', border: 'border-green-200', dot: 'bg-green-500', text: 'text-green-700' },
  amber: { bg: 'bg-amber-50', border: 'border-amber-200', dot: 'bg-amber-500', text: 'text-amber-700' },
  red:   { bg: 'bg-red-50',   border: 'border-red-200',   dot: 'bg-red-500',   text: 'text-red-700' },
};

export default function CompareView({ product, profile, onBack, onSelectProduct }) {
  const comparisons = useMemo(() => {
    const categoryProducts = getProductsByCategory(product.category)
      .filter(p => p.id !== product.id);

    return categoryProducts.map(p => {
      const score = scoreProduct(p, profile);
      const verdict = generateVerdict(p, score);
      return { product: p, score, verdict };
    }).sort((a, b) => {
      const order = { green: 0, amber: 1, red: 2 };
      return order[a.score.overall] - order[b.score.overall];
    });
  }, [product, profile]);

  const currentScore = useMemo(() => scoreProduct(product, profile), [product, profile]);
  const currentVerdict = useMemo(() => generateVerdict(product, currentScore), [product, currentScore]);
  const currentStyle = RATING_STYLES[currentScore.overall];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <button onClick={onBack} className="p-1 -ml-1 text-gray-500 active:text-gray-700">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-base font-bold text-gray-900">Compare</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-4 w-full flex-1 space-y-3">
        {/* Current product */}
        <div className={`${currentStyle.bg} ${currentStyle.border} border rounded-xl p-4`}>
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-2.5 h-2.5 rounded-full ${currentStyle.dot}`} />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Your search</span>
          </div>
          <p className="font-semibold text-gray-900 text-sm">{product.name}</p>
          <p className="text-xs text-gray-500">{product.brand}</p>
          <p className={`text-xs mt-2 ${currentStyle.text}`}>{currentVerdict.summary}</p>

          {/* Key metrics row */}
          <div className="flex gap-3 mt-3">
            {currentScore.metrics.filter(m => m.key !== 'artificial').slice(0, 3).map(m => (
              <div key={m.key} className="flex-1 text-center">
                <p className="text-xs text-gray-500">{m.label}</p>
                <p className={`text-sm font-bold ${RATING_STYLES[m.rating].text}`}>
                  {m.value}{m.unit === 'kcal/100g' ? '' : m.unit}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Alternatives */}
        {comparisons.length > 0 ? (
          <>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold pt-2">
              Alternatives in {product.category.replace(/_/g, ' ')}
            </p>
            {comparisons.map(alt => {
              const style = RATING_STYLES[alt.score.overall];
              return (
                <button
                  key={alt.product.id}
                  onClick={() => onSelectProduct(alt.product)}
                  className={`w-full ${style.bg} ${style.border} border rounded-xl p-4 text-left active:opacity-80 transition-opacity`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-2.5 h-2.5 rounded-full ${style.dot}`} />
                    <p className="font-semibold text-gray-900 text-sm truncate">{alt.product.name}</p>
                  </div>
                  <p className="text-xs text-gray-500">{alt.product.brand}</p>
                  <p className={`text-xs mt-1.5 ${style.text}`}>{alt.verdict.summary}</p>

                  {/* Key metrics comparison */}
                  <div className="flex gap-3 mt-3">
                    {alt.score.metrics.filter(m => m.key !== 'artificial').slice(0, 3).map(m => {
                      // Find matching metric in current product
                      const currentMetric = currentScore.metrics.find(cm => cm.key === m.key);
                      const isBetter = currentMetric && (
                        m.inverted
                          ? m.value > currentMetric.value
                          : m.value < currentMetric.value
                      );
                      return (
                        <div key={m.key} className="flex-1 text-center">
                          <p className="text-xs text-gray-500">{m.label}</p>
                          <p className={`text-sm font-bold ${RATING_STYLES[m.rating].text}`}>
                            {m.value}{m.unit === 'kcal/100g' ? '' : m.unit}
                            {isBetter && <span className="text-green-600 ml-0.5">↓</span>}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </button>
              );
            })}
          </>
        ) : (
          <div className="text-center pt-8">
            <p className="text-gray-400 text-sm">No other products in this category yet.</p>
          </div>
        )}
      </main>
    </div>
  );
}
