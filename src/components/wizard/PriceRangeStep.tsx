import { WizardStep } from '../WizardStep';

interface PriceRangeProps {
  onSelect: (range: string) => void;
  onBack: () => void;
}

const ranges = [
  'Under $100k',
  '$100k - $200k',
  '$200k - $300k',
  '$300k - $400k',
  '$400k - $500k',
  '$500k - $700k',
  '$700k - $1M',
  'Over $1M',
];

export function PriceRangeStep({ onSelect, onBack }: PriceRangeProps) {
  return (
    <WizardStep
      title="What is your budget?"
      subtitle="Select your estimated price range."
      onBack={onBack}
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {ranges.map((range) => (
          <button
            key={range}
            onClick={() => onSelect(range)}
            className="flex items-center justify-center p-6 bg-white border border-gray-200 rounded-xl hover:border-green-500 hover:ring-2 hover:ring-green-100 hover:bg-green-50 transition-all shadow-sm text-lg font-medium text-gray-700 hover:text-green-800"
          >
            {range}
          </button>
        ))}
      </div>
    </WizardStep>
  );
}
