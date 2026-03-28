"use client";

import { Phone, Globe } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export function Header() {
  const { language, setLanguage } = useLanguage();

  return (
    <header className="bg-white/95 backdrop-blur-sm sticky top-0 z-50 border-b border-gray-100 shadow-sm">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        {/* Logo */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.href='/'}>
          <div className="font-bold text-xl tracking-tight text-blue-900">
            Jay<span className="text-orange-600">Zhou</span>.ca
          </div>
        </div>

        {/* Contact and Lang Switcher */}
        <div className="flex items-center gap-4">
          <a
            href="tel:+18885862349"
            className="hidden md:flex items-center gap-2 text-gray-700 hover:text-blue-600 font-medium transition-colors"
          >
            <Phone className="w-4 h-4" />
            (888) 586-2349
          </a>
          
          <button 
            onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
          >
            <Globe className="w-4 h-4" />
            <span>{language === 'zh' ? 'EN' : '中文'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
