import { useState } from 'react';

const HEALTH_GOALS = [
  { id: 'weight_loss', label: 'Weight loss', icon: '⚖' },
  { id: 'diabetes', label: 'Diabetes care', icon: '💉' },
  { id: 'heart_health', label: 'Heart health', icon: '♥' },
  { id: 'kid_safe', label: 'Kid-safe food', icon: '👶' },
  { id: 'general', label: 'General wellness', icon: '✦' },
];

const DIETS = [
  { id: 'veg', label: 'Vegetarian' },
  { id: 'nonveg', label: 'Non-vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'jain', label: 'Jain' },
];

const ALLERGENS = [
  { id: 'gluten', label: 'Gluten' },
  { id: 'lactose', label: 'Lactose' },
  { id: 'nuts', label: 'Nuts' },
];

export default function ProfileSetup({ onComplete }) {
  const [step, setStep] = useState(0);
  const [healthGoal, setHealthGoal] = useState(null);
  const [diet, setDiet] = useState(null);
  const [avoid, setAvoid] = useState([]);

  function toggleAvoid(id) {
    setAvoid(prev =>
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  }

  function handleFinish() {
    onComplete({
      health_goal: healthGoal,
      diet,
      avoid,
      scan_history: [],
    });
  }

  const steps = [
    // Step 0: Health goal
    {
      title: "What's your health goal?",
      subtitle: 'This helps us show what matters most to you.',
      content: (
        <div className="grid grid-cols-2 gap-3">
          {HEALTH_GOALS.map(g => (
            <button
              key={g.id}
              onClick={() => { setHealthGoal(g.id); setStep(1); }}
              className={`p-4 rounded-xl border-2 text-left transition-all ${
                healthGoal === g.id
                  ? 'border-green-600 bg-green-50'
                  : 'border-gray-200 bg-white active:border-gray-300'
              }`}
            >
              <span className="text-xl">{g.icon}</span>
              <p className="mt-1 text-sm font-medium text-gray-900">{g.label}</p>
            </button>
          ))}
        </div>
      ),
    },
    // Step 1: Diet
    {
      title: 'Diet preference?',
      subtitle: 'We\'ll filter products accordingly.',
      content: (
        <div className="grid grid-cols-2 gap-3">
          {DIETS.map(d => (
            <button
              key={d.id}
              onClick={() => { setDiet(d.id); setStep(2); }}
              className={`p-4 rounded-xl border-2 text-left transition-all ${
                diet === d.id
                  ? 'border-green-600 bg-green-50'
                  : 'border-gray-200 bg-white active:border-gray-300'
              }`}
            >
              <p className="text-sm font-medium text-gray-900">{d.label}</p>
            </button>
          ))}
        </div>
      ),
    },
    // Step 2: Allergens
    {
      title: 'Anything to avoid?',
      subtitle: 'We\'ll flag these in every product you search.',
      content: (
        <div className="space-y-3">
          {ALLERGENS.map(a => (
            <button
              key={a.id}
              onClick={() => toggleAvoid(a.id)}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all flex items-center justify-between ${
                avoid.includes(a.id)
                  ? 'border-green-600 bg-green-50'
                  : 'border-gray-200 bg-white active:border-gray-300'
              }`}
            >
              <span className="text-sm font-medium text-gray-900">{a.label}</span>
              {avoid.includes(a.id) && (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </button>
          ))}
          <button
            onClick={() => { setAvoid([]); handleFinish(); }}
            className="w-full p-4 rounded-xl border-2 border-gray-200 bg-white text-left text-sm font-medium text-gray-500 active:border-gray-300"
          >
            None of these
          </button>
          {avoid.length > 0 && (
            <button
              onClick={handleFinish}
              className="w-full bg-green-600 text-white font-semibold py-3.5 rounded-xl text-base active:bg-green-700 transition-colors mt-4"
            >
              Done
            </button>
          )}
        </div>
      ),
    },
  ];

  const current = steps[step];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Progress */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-lg mx-auto">
          <div className="flex gap-2">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i <= step ? 'bg-green-600' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-2">Step {step + 1} of 3</p>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-lg mx-auto px-4 py-8 w-full flex-1">
        <h2 className="text-xl font-bold text-gray-900">{current.title}</h2>
        <p className="text-sm text-gray-500 mt-1 mb-6">{current.subtitle}</p>
        {current.content}
      </main>

      {/* Back button */}
      {step > 0 && (
        <div className="max-w-lg mx-auto px-4 pb-6 w-full">
          <button
            onClick={() => setStep(step - 1)}
            className="text-sm text-gray-500 active:text-gray-700"
          >
            ← Back
          </button>
        </div>
      )}
    </div>
  );
}
