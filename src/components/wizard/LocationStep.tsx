import { useState, useEffect, useRef } from 'react';
import { WizardStep } from '../WizardStep';
import { useLanguage } from '@/context/LanguageContext';
import { MapPin, Loader2 } from 'lucide-react';

interface LocationProps {
  initialAddress?: string;
  onNext: (address: string) => void;
  onBack: () => void;
}

interface Suggestion {
  display_name: string;
  place_id: number;
}

export function LocationStep({
  initialAddress = '',
  onNext,
  onBack,
}: LocationProps) {
  const { language } = useLanguage();
  const [address, setAddress] = useState(initialAddress);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = address.trim();
    if (trimmed.length < 3) {
      setSuggestions([]);
      return;
    }

    const fetchSuggestions = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(trimmed)}&addressdetails=1&limit=5&countrycodes=ca&viewbox=-95.156,56.863,-74.343,41.676`
        );
        if (response.ok) {
          const data = await response.json();
          setSuggestions(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error('Error fetching address:', error);
      } finally {
        setIsLoading(false);
      }
    };

    const timeoutId = setTimeout(fetchSuggestions, 450);
    return () => clearTimeout(timeoutId);
  }, [address]);

  const handleSelect = (selectedAddress: string) => {
    setAddress(selectedAddress);
    setShowSuggestions(false);
  };

  const isValid = address.trim().length >= 5;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid) {
      onNext(address.trim());
    }
  };

  return (
    <WizardStep
      title={language === 'zh' ? '物业地址是什么？' : 'What is the property address?'}
      subtitle={
        language === 'zh'
          ? '输入 GTA 物业街道地址，我将结合公开记录与 MLS 近期同社区成交为您整理估价报告。'
          : 'Enter the GTA street address and I will prepare a CMA report using public records and recent MLS sold comps.'
      }
      onBack={onBack}
    >
      <form onSubmit={handleSubmit} className="max-w-lg mx-auto relative space-y-6" ref={wrapperRef}>
        <div className="relative group">
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-6 h-6 z-10" />

          <input
            type="text"
            placeholder={language === 'zh' ? '输入街道地址，例如 123 Yonge St, Markham' : 'Enter street address, e.g. 123 Yonge St, Markham'}
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              setShowSuggestions(true);
            }}
            className="w-full pl-12 pr-10 py-4 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none text-lg font-medium transition-all relative z-0 placeholder-gray-400 text-gray-900"
            autoFocus
            autoComplete="off"
          />

          {isLoading && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          )}

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 divide-y divide-gray-100 max-h-60 overflow-y-auto">
              {suggestions.map((item) => (
                <button
                  key={item.place_id}
                  type="button"
                  onClick={() => handleSelect(item.display_name)}
                  className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors text-gray-700 text-sm md:text-base flex items-start gap-3"
                >
                  <MapPin className="w-4 h-4 text-gray-400 mt-1 shrink-0" />
                  <span className="line-clamp-2">{item.display_name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={!isValid}
          className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all"
        >
          {language === 'zh' ? '下一步' : 'Next Step'}
        </button>
      </form>
    </WizardStep>
  );
}
