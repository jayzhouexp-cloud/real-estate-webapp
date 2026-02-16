import { motion } from 'framer-motion';
import { Home, DollarSign, Repeat } from 'lucide-react';
import { WizardStep } from '../WizardStep';

interface LandingProps {
  onSelect: (intent: 'buy' | 'sell' | 'both') => void;
}

export function Landing({ onSelect }: LandingProps) {
  return (
    <WizardStep showBack={false}>
      {/* Progress Bar Replacement */}
      <div className="mb-8">
        <div className="flex justify-between text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
          <span>Step 1 of 3</span>
          <span>Start</span>
        </div>
        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: "33%" }}
            className="h-full bg-orange-500 rounded-full"
          />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mt-6 text-center">
          Free Home Valuation Tool
        </h2>
        <p className="text-gray-600 text-center mt-2 max-w-lg mx-auto">
          Get an instant property valuation report by just <span className="font-bold text-orange-600">enter your address</span>. See what your home is worth or check fair market prices before you buy.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button
          onClick={() => onSelect('buy')}
          className="group flex flex-col items-center justify-center p-8 bg-white border-2 border-orange-500 rounded-2xl hover:bg-orange-50 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg"
        >
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-orange-200 transition-colors">
            <Home className="w-8 h-8 text-orange-600" />
          </div>
          <span className="text-xl font-bold text-gray-800 group-hover:text-orange-700">Estimate a Purchase</span>
          <span className="text-sm text-gray-500 mt-2">Checking fair market value</span>
        </button>

        <button
          onClick={() => onSelect('sell')}
          className="group flex flex-col items-center justify-center p-8 bg-white border-2 border-orange-500 rounded-2xl hover:bg-orange-50 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg"
        >
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-orange-200 transition-colors">
            <DollarSign className="w-8 h-8 text-orange-600" />
          </div>
          <span className="text-xl font-bold text-gray-800 group-hover:text-orange-700">Value My Home</span>
          <span className="text-sm text-gray-500 mt-2">Thinking of selling or refinancing</span>
        </button>
      </div>

      <div className="mt-8 flex flex-col items-center gap-3 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span>Real-time market data analysis</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span>Trusted by over 1.4M homeowners</span>
        </div>
      </div>
    </WizardStep>
  );
}
