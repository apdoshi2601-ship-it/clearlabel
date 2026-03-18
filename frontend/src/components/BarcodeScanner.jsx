import { useEffect, useRef, useState } from 'react';
import { getProductByBarcode } from '../utils/searchIndex';

export default function BarcodeScanner({ onProductFound, onNotFound, onClose }) {
  const [error, setError] = useState(null);
  const [manualCode, setManualCode] = useState('');
  const [showManual, setShowManual] = useState(false);
  const scannerRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    let scanner = null;

    async function startScanner() {
      try {
        const { Html5Qrcode } = await import('html5-qrcode');
        scanner = new Html5Qrcode('barcode-reader');
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 150 },
            aspectRatio: 1.0,
          },
          (decodedText) => {
            handleBarcode(decodedText);
            scanner.stop().catch(() => {});
          },
          () => {} // ignore scan failures
        );
      } catch (err) {
        setError('Camera access denied or not available.');
        setShowManual(true);
      }
    }

    startScanner();

    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  function handleBarcode(code) {
    const product = getProductByBarcode(code);
    if (product) {
      onProductFound(product);
    } else {
      onNotFound(code);
    }
  }

  function handleManualSubmit(e) {
    e.preventDefault();
    if (manualCode.trim()) {
      handleBarcode(manualCode.trim());
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* Header */}
      <header className="px-4 py-3 flex items-center justify-between">
        <button onClick={onClose} className="text-white p-1">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <h1 className="text-white font-semibold text-base">Scan Barcode</h1>
        <div className="w-6" />
      </header>

      {/* Scanner */}
      <div className="flex-1 flex flex-col items-center justify-center px-4">
        {!showManual && (
          <>
            <div
              id="barcode-reader"
              ref={containerRef}
              className="w-full max-w-sm rounded-2xl overflow-hidden"
            />
            <p className="text-gray-400 text-sm mt-4 text-center">
              Point your camera at the barcode on the product
            </p>
          </>
        )}

        {error && (
          <p className="text-amber-400 text-sm mt-4 text-center">{error}</p>
        )}

        {/* Manual entry toggle */}
        {!showManual && (
          <button
            onClick={() => setShowManual(true)}
            className="mt-6 text-sm text-gray-400 underline"
          >
            Enter barcode manually
          </button>
        )}

        {/* Manual entry form */}
        {showManual && (
          <form onSubmit={handleManualSubmit} className="w-full max-w-sm mt-4">
            <p className="text-white text-sm mb-3 text-center">Enter the barcode number</p>
            <input
              type="text"
              inputMode="numeric"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="e.g. 8901058851885"
              className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white text-base placeholder-gray-500 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              autoFocus
            />
            <button
              type="submit"
              className="w-full mt-3 bg-green-600 text-white font-semibold py-3 rounded-xl active:bg-green-700 transition-colors"
            >
              Look up
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
