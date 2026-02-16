import { motion } from 'framer-motion';
import { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

interface WizardStepProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  showBack?: boolean;
}

export function WizardStep({ children, title, subtitle, onBack, showBack = true }: WizardStepProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-white rounded-2xl shadow-xl p-8 md:p-12 w-full max-w-2xl mx-auto relative overflow-visible"
    >
      {showBack && (
        <button
          onClick={onBack}
          className="absolute top-6 left-6 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
      )}

      <div className="text-center mb-8">
        {title && (
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3 tracking-tight">
            {title}
          </h2>
        )}
        {subtitle && (
          <p className="text-lg text-gray-600 max-w-lg mx-auto leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      <div className="mt-6">
        {children}
      </div>
    </motion.div>
  );
}
