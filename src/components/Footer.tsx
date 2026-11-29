"use client";

import { ShieldCheck, BarChart3, Handshake } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { SITE_CONFIG } from '@/config/site';

export function Footer() {
  const { language } = useLanguage();

  return (
    <footer className="bg-gray-50 border-t border-gray-200 py-12">
      <div className="container mx-auto px-4 text-center text-gray-600 text-sm">
        {/* Compliant Value Pillars */}
        <div className="flex flex-wrap justify-center gap-8 mb-8">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-green-600" />
            <span>{language === 'zh' ? '安省 RECO 持牌注册经纪' : 'RECO Registered Salesperson'}</span>
          </div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <span>{language === 'zh' ? '大多伦多地区数据化购房分析' : 'GTA Data-Driven Analysis'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Handshake className="w-5 h-5 text-orange-600" />
            <span>{language === 'zh' ? '零推销压力 · 透明顾问服务' : 'No-Pressure Advisory'}</span>
          </div>
        </div>

        {/* RECO Mandatory Disclosure */}
        <div className="max-w-2xl mx-auto space-y-2 text-xs text-gray-500 leading-relaxed">
          <p className="font-semibold text-gray-700">
            {SITE_CONFIG.tradeName}, {SITE_CONFIG.designation[language]} | {SITE_CONFIG.brokerage}
          </p>
          <p>
            {SITE_CONFIG.serviceArea[language]} · {SITE_CONFIG.leadEmail} · {SITE_CONFIG.phoneDisplay}
          </p>
          <p>
            © {new Date().getFullYear()} JayZhou.ca.{' '}
            {language === 'zh'
              ? '版权所有。无意招揽已与其他经纪签署代理协议的买家或卖家。本站计算结果仅供参考，不构成税务或法律建议。'
              : 'All Rights Reserved. Not intended to solicit buyers or sellers currently under agency agreement. Calculators provide estimates only and do not constitute tax or legal advice.'}
          </p>
        </div>
      </div>
    </footer>
  );
}
