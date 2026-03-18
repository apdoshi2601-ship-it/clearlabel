import { getProductById } from '../utils/searchIndex';
import { scoreProduct } from '../engine/scoringEngine';

const RATING_DOT = {
  green: 'bg-green-500',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
};

export default function History({ profile, onBack, onSelectProduct }) {
  const history = (profile.scan_history || [])
    .map(h => {
      const product = getProductById(h.product_id);
      if (!product) return null;
      return { ...h, product };
    })
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <button onClick={onBack} className="p-1 -ml-1 text-gray-500 active:text-gray-700">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-base font-bold text-gray-900">Search History</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-4 w-full flex-1">
        {history.length === 0 ? (
          <div className="mt-12 text-center">
            <p className="text-gray-400 text-sm">No search history yet.</p>
            <p className="text-xs text-gray-300 mt-1">Products you view will appear here.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {history.map((h, i) => {
              const score = scoreProduct(h.product, profile);
              return (
                <li key={`${h.product_id}-${i}`}>
                  <button
                    onClick={() => onSelectProduct(h.product)}
                    className="w-full bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3 text-left active:bg-gray-50 transition-colors"
                  >
                    <div className={`w-3 h-3 rounded-full shrink-0 ${RATING_DOT[score.overall]}`} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm truncate">{h.product.name}</p>
                      <p className="text-xs text-gray-500">{h.product.brand}</p>
                    </div>
                    <p className="text-xs text-gray-400 shrink-0">
                      {new Date(h.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
