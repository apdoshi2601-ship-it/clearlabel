import { useState, useRef, useEffect } from 'react';
import { searchProducts, getProductCount } from '../utils/searchIndex';
import { scoreProduct } from '../engine/scoringEngine';

const RATING_COLORS = {
  green: 'bg-green-500',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
};

export default function SearchScreen({ profile, onSelectProduct, onOpenHistory, onOpenScanner }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleSearch(e) {
    const value = e.target.value;
    setQuery(value);
    setResults(searchProducts(value));
  }

  function getQuickRating(product) {
    const score = scoreProduct(product, profile);
    return score.overall;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">ClearLabel</h1>
            <p className="text-xs text-gray-400 capitalize">
              {profile.health_goal?.replace(/_/g, ' ')} · {profile.diet}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={onOpenScanner}
              className="p-2 text-gray-400 active:text-gray-600"
              aria-label="Scan barcode"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
            </button>
            <button
              onClick={onOpenHistory}
              className="p-2 text-gray-400 active:text-gray-600"
              aria-label="History"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Search */}
      <main className="max-w-lg mx-auto px-4 py-4 w-full flex-1">
        <div className="relative">
          <svg xmlns="http://www.w3.org/2000/svg" className="absolute left-3.5 top-3.5 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleSearch}
            placeholder="Search a product or brand..."
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-300 bg-white text-gray-900 text-base placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
          {query && (
            <button
              onClick={() => { setQuery(''); setResults([]); inputRef.current?.focus(); }}
              className="absolute right-3 top-3 p-0.5 text-gray-400 active:text-gray-600"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </button>
          )}
        </div>

        {/* Results */}
        {results.length > 0 && (
          <ul className="mt-4 space-y-2">
            {results.map((product) => {
              const rating = getQuickRating(product);
              return (
                <li key={product.id}>
                  <button
                    onClick={() => onSelectProduct(product)}
                    className="w-full bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3 text-left active:bg-gray-50 transition-colors"
                  >
                    <div className={`w-3 h-3 rounded-full shrink-0 ${RATING_COLORS[rating]}`} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm truncate">{product.name}</p>
                      <p className="text-xs text-gray-500">{product.brand} · {product.category.replace(/_/g, ' ')}</p>
                    </div>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {query.length >= 2 && results.length === 0 && (
          <div className="mt-8 text-center">
            <p className="text-gray-400 text-sm">No products found for "{query}"</p>
            <p className="text-xs text-gray-400 mt-1">We're adding more products soon.</p>
          </div>
        )}

        {!query && (
          <div className="mt-8 text-center">
            <p className="text-gray-400 text-sm">
              {getProductCount()} products in database
            </p>
            <p className="text-xs text-gray-300 mt-1">Search by product name or brand</p>
          </div>
        )}
      </main>
    </div>
  );
}
