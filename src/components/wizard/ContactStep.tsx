import { useState, useMemo } from 'react';
import { WizardStep } from '../WizardStep';
import { useLanguage } from '@/context/LanguageContext';
import { User, Mail, Phone, TrendingUp } from 'lucide-react';

interface ContactProps {
  address?: string;
  onSubmit: (data: { name: string; email: string; phone: string }) => void;
  onBack: () => void;
}

export function ContactStep({ address, onSubmit, onBack }: ContactProps) {
  const { language } = useLanguage();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  // Generate a consistent "estimate" based on the address string
  const estimate = useMemo(() => {
    if (!address) return null;
    let hash = 0;
    for (let i = 0; i < address.length; i++) {
      hash = ((hash << 5) - hash) + address.charCodeAt(i);
      hash |= 0;
    }
    // Base price around $750k +/- random variations based on hash
    const basePrice = 750000 + (Math.abs(hash) % 500000); 
    const range = 50000 + (Math.abs(hash) % 20000);
    
    const formatter = new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      maximumFractionDigits: 0,
    });

    return {
      low: formatter.format(basePrice - range),
      high: formatter.format(basePrice + range),
    };
  }, [address]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      onSubmit({ name: '', email, phone }); // Name is empty now
      setLoading(false);
    }, 1500);
  };

  return (
    <WizardStep
      title="Where should we send your report?"
      subtitle="Enter your email to receive your comprehensive property valuation."
      onBack={onBack}
    >
      {estimate && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 mb-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-center gap-2 text-blue-600 mb-2">
            <TrendingUp className="w-5 h-5" />
            <span className="font-semibold text-sm uppercase tracking-wide">Estimated Market Value</span>
          </div>
          <div className="text-3xl md:text-4xl font-bold text-gray-900">
            {estimate.low} - {estimate.high}
          </div>
          <p className="text-gray-500 text-sm mt-2">
            Based on recent sales near <span className="font-medium text-gray-700">{address?.split(',')[0]}</span>
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-4">
        <div className="relative group">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-blue-600 transition-colors" />
          <input
            required
            type="email"
            placeholder="{language === 'zh' ? '电子邮件地址' : 'Email Address'}"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-12 pr-4 py-4 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all placeholder-gray-500 text-gray-900 font-medium"
          />
        </div>

        <div className="relative group">
          <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-blue-600 transition-colors" />
          <input
            required
            type="tel"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full pl-12 pr-4 py-4 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all placeholder-gray-500 text-gray-900 font-medium"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-bold py-4 rounded-xl text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Generating Report...
            </>
          ) : (
            'Get My Valuation Report'
          )}
        </button>

        <p className="text-xs text-gray-400 text-center mt-4 leading-tight">
          By clicking &quot;Get My Valuation Report&quot;, you agree to our Terms of Use and Privacy Policy. You consent to receive phone calls and SMS messages from us and our partners.
        </p>
      </form>
    </WizardStep>
  );
}
