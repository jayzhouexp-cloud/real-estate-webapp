import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';

export function SuccessStep() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-2xl shadow-xl p-8 md:p-12 w-full max-w-2xl mx-auto text-center"
    >
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
        <CheckCircle className="w-10 h-10 text-green-600" />
      </div>
      <h2 className="text-3xl font-extrabold text-gray-900 mb-4">
        You're All Set!
      </h2>
      <p className="text-lg text-gray-600 mb-8">
        We've received your request! A comprehensive valuation report is being generated based on the address provided.
      </p>
      
      <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
        <p className="text-blue-900 font-medium">Check your inbox shortly</p>
        <p className="text-blue-700 text-sm mt-2">
          We will email the full report to you within minutes.
        </p>
      </div>
    </motion.div>
  );
}
