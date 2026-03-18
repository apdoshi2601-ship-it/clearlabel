const RATING_STYLES = {
  green: { bar: 'bg-green-500', text: 'text-green-700', bg: 'bg-green-50' },
  amber: { bar: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50' },
  red: { bar: 'bg-red-500', text: 'text-red-700', bg: 'bg-red-50' },
};

export default function NutrientBar({ label, value, unit, rating, pctOfDaily }) {
  const style = RATING_STYLES[rating];
  const barWidth = Math.min(pctOfDaily || 0, 100);

  return (
    <div className="py-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className={`text-sm font-semibold ${style.text}`}>
          {typeof value === 'number' ? value : value}{unit ? ` ${unit}` : ''}
        </span>
      </div>
      {pctOfDaily != null && (
        <>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
              style={{ width: `${barWidth}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-0.5">{pctOfDaily}% of daily limit</p>
        </>
      )}
    </div>
  );
}
