import { WizardStep } from '../WizardStep';
import { Calendar } from 'lucide-react';

interface TimelineProps {
  onSelect: (time: string) => void;
  onBack: () => void;
}

const timelines = [
  'ASAP',
  '1-3 Months',
  '3-6 Months',
  '6+ Months',
  'Just Browsing',
];

export function TimelineStep({ onSelect, onBack }: TimelineProps) {
  return (
    <WizardStep
      title="When do you plan to move?"
      subtitle="Help us match you with an agent who fits your timeline."
      onBack={onBack}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 justify-center">
        {timelines.map((time) => (
          <button
            key={time}
            onClick={() => onSelect(time)}
            className="group flex flex-col items-center justify-center p-6 bg-white border border-gray-200 rounded-xl hover:border-blue-500 hover:ring-2 hover:ring-blue-100 hover:bg-blue-50 transition-all text-center shadow-sm"
          >
            <Calendar className="w-8 h-8 text-gray-400 mb-3 group-hover:text-blue-600 transition-colors" />
            <span className="font-medium text-gray-700 group-hover:text-blue-900">{time}</span>
          </button>
        ))}
      </div>
    </WizardStep>
  );
}
