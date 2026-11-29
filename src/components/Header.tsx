"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Phone, Globe, Calendar, MessageCircle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { SITE_CONFIG } from '@/config/site';
import { WeChatModal } from '@/components/WeChatModal';

export function Header() {
  const { language, setLanguage } = useLanguage();
  const [wechatOpen, setWechatOpen] = useState(false);

  return (
    <>
      <header className="bg-white/95 backdrop-blur-sm sticky top-0 z-50 border-b border-gray-100 shadow-sm">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center gap-3">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="font-bold text-xl tracking-tight text-blue-900">
              Jay<span className="text-orange-600">Zhou</span>.ca
            </div>
          </Link>

          {/* Contact, WeChat, Booking, and Lang Switcher */}
          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={SITE_CONFIG.phoneHref}
              className="hidden lg:flex items-center gap-1.5 text-sm text-gray-700 hover:text-blue-600 font-medium transition-colors mr-1"
            >
              <Phone className="w-4 h-4" />
              {SITE_CONFIG.phoneDisplay}
            </a>

            {SITE_CONFIG.bookingUrl && (
              <a
                href={SITE_CONFIG.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-semibold transition-colors"
              >
                <Calendar className="w-4 h-4" />
                <span>{language === 'zh' ? '预约视频' : 'Book Call'}</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => setWechatOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{language === 'zh' ? '加微信' : 'WeChat'}</span>
            </button>

            <button
              type="button"
              onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
            >
              <Globe className="w-4 h-4" />
              <span>{language === 'zh' ? 'EN' : '中文'}</span>
            </button>
          </div>
        </div>
      </header>

      <WeChatModal open={wechatOpen} onClose={() => setWechatOpen(false)} />
    </>
  );
}
