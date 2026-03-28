"use client";

import { ShieldCheck, UserCheck, Heart } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export function Footer() {
  const { language } = useLanguage();

  return (
    <footer className="bg-gray-50 border-t border-gray-200 py-12">
      <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
        
        {/* Trust Badges */}
        <div className="flex flex-wrap justify-center gap-8 mb-8 opacity-70">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-green-600" />
            <span>{language === 'zh' ? '安全可靠' : 'Secure & Trusted'}</span>
          </div>
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-blue-600" />
            <span>{language === 'zh' ? '用户认可' : 'Shopper Approved'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500" />
            <span>{language === 'zh' ? '140万+ 满意客户' : '1.4M+ Happy Clients'}</span>
          </div>
        </div>

        {/* Copyright */}
        <p className="max-w-xl mx-auto text-xs leading-relaxed">
          © {new Date().getFullYear()} JayZhou.ca. {language === 'zh' ? '版权所有。无意招揽已挂牌出售的房产。' : 'All Rights Reserved. Not intended to solicit properties already listed for sale.'}
        </p>
      </div>
    </footer>
  );
}
