import { Phone } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-white/95 backdrop-blur-sm sticky top-0 z-50 border-b border-gray-100 shadow-sm">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="font-bold text-xl tracking-tight text-blue-900">
            Home<span className="text-orange-600">Valuation</span>.ca
          </div>
        </div>

        {/* Contact */}
        <div className="flex items-center gap-4">
          <a
            href="tel:+18885862349"
            className="hidden md:flex items-center gap-2 text-gray-700 hover:text-blue-600 font-medium transition-colors"
          >
            <Phone className="w-4 h-4" />
            (888) 586-2349
          </a>
        </div>
      </div>
    </header>
  );
}
