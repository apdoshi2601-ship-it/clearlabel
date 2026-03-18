import { useState, useRef } from 'react';

export default function ProductNotFound({ barcode, onClose }) {
  const [photo, setPhoto] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const fileRef = useRef(null);

  function handleCapture(e) {
    const file = e.target.files?.[0];
    if (file) {
      setPhoto(URL.createObjectURL(file));
    }
  }

  function handleSubmit() {
    // In MVP, we just show a success message.
    // In production, this would upload the photo to a backend.
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <button onClick={onClose} className="p-1 -ml-1 text-gray-500 active:text-gray-700">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-base font-bold text-gray-900">Product Not Found</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-8 w-full flex-1 flex flex-col items-center">
        {!submitted ? (
          <>
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>

            <h2 className="text-lg font-bold text-gray-900 text-center">
              We don't have this product yet
            </h2>
            {barcode && (
              <p className="text-sm text-gray-500 mt-1">Barcode: {barcode}</p>
            )}
            <p className="text-sm text-gray-500 mt-3 text-center">
              Help us add it! Take a photo of the nutrition label and we'll add it within 24 hours.
            </p>

            {/* Photo capture */}
            <div className="w-full mt-6">
              {!photo ? (
                <button
                  onClick={() => fileRef.current?.click()}
                  className="w-full border-2 border-dashed border-gray-300 rounded-xl py-8 flex flex-col items-center gap-2 active:border-gray-400 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-sm text-gray-500">Tap to take a photo of the label</span>
                </button>
              ) : (
                <div className="relative">
                  <img src={photo} alt="Label" className="w-full rounded-xl" />
                  <button
                    onClick={() => setPhoto(null)}
                    className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleCapture}
                className="hidden"
              />
            </div>

            {photo && (
              <button
                onClick={handleSubmit}
                className="w-full mt-4 bg-green-600 text-white font-semibold py-3.5 rounded-xl active:bg-green-700 transition-colors"
              >
                Submit label photo
              </button>
            )}

            <button
              onClick={onClose}
              className="mt-4 text-sm text-gray-500 active:text-gray-700"
            >
              Go back to search
            </button>
          </>
        ) : (
          /* Success state */
          <>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-gray-900 text-center">Thank you!</h2>
            <p className="text-sm text-gray-500 mt-2 text-center">
              We'll review the label and add this product within 24 hours. We'll let you know when it's ready.
            </p>
            <button
              onClick={onClose}
              className="mt-6 bg-green-600 text-white font-semibold py-3 px-8 rounded-xl active:bg-green-700 transition-colors"
            >
              Back to search
            </button>
          </>
        )}
      </main>
    </div>
  );
}
