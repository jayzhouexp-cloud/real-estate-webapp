import { ShieldCheck, UserCheck, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 py-12">
      <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
        
        {/* Trust Badges */}
        <div className="flex flex-wrap justify-center gap-8 mb-8 opacity-70">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-green-600" />
            <span>Secure & Trusted</span>
          </div>
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-blue-600" />
            <span>Shopper Approved</span>
          </div>
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500" />
            <span>1.4M+ Happy Clients</span>
          </div>
        </div>

        {/* Copyright */}
        <p className="max-w-xl mx-auto text-xs leading-relaxed">
          © {new Date().getFullYear()} HomeValuation.ca. All Rights Reserved. Not intended to solicit properties already listed for sale.
        </p>
      </div>
    </footer>
  );
}
