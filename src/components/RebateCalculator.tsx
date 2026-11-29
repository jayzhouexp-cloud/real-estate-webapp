"use client";

import React, { useState, useMemo } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { Home, Briefcase, UserCheck, RefreshCw } from 'lucide-react';
import { CalculatorLeadCard } from '@/components/CalculatorLeadCard';

export default function RebateCalculator() {
  const { language } = useLanguage();
  
  // Set default values so it's instantly reactive
  const today = new Date().toISOString().split('T')[0];
  const [agreedPrice, setAgreedPrice] = useState<number>(800000);
  const [purchaseDate, setPurchaseDate] = useState<string>(today);
  const [isPrimary, setIsPrimary] = useState<boolean>(true);
  const [isFTHB, setIsFTHB] = useState<boolean>(true);

  // useMemo replaces the old button. Calculates dynamically on every change.
  const results = useMemo(() => {
    if (!agreedPrice || !purchaseDate) return null;

    const netPrice = (Number(agreedPrice) + 24000) / 1.13;
    let gstRefund = 0;
    let pstRefund = 0;

    // 2. Calculate GST Refund (Federal First-Time Home Buyer Rebate)
    if (isFTHB && isPrimary && purchaseDate >= "2025-03-20") {
      if (netPrice <= 1000000) {
        gstRefund = netPrice * 0.05;
        if (gstRefund > 50000) gstRefund = 50000;
      } else if (netPrice < 1500000) {
        gstRefund = ((1500000 - netPrice) / 500000) * 50000;
      } else {
        gstRefund = 0;
      }
    }

    // 3. Calculate PST Refund (Ontario Expanded Rebate)
    let expandedPstEligible = false;
    if (purchaseDate >= "2026-04-01") {
      expandedPstEligible = true;
    } else if (purchaseDate >= "2025-03-20" && isFTHB && isPrimary) {
      expandedPstEligible = true;
    }

    if (expandedPstEligible) {
      let grossPst = netPrice * 0.08;
      let pstCap = 130000;
      if (netPrice > 1500000 && netPrice <= 1850000) {
        pstCap = 130000 - ((netPrice - 1500000) * (130000 - 24000) / (1850000 - 1500000));
      } else if (netPrice > 1850000) {
        pstCap = 24000;
      }
      grossPst = Math.min(grossPst, pstCap);
      pstRefund = grossPst - 24000;
    } else {
      if (isPrimary) {
        pstRefund = 0;
      } else {
        pstRefund = -24000;
      }
    }

    const totalRebate = gstRefund + pstRefund;
    const finalEffectivePrice = Number(agreedPrice) - totalRebate;

    return {
      netPrice,
      gstRefund,
      pstRefund,
      totalRebate,
      finalEffectivePrice
    };
  }, [agreedPrice, purchaseDate, isPrimary, isFTHB]);

  const formatter = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 });

  // Slider bounds
  const minPrice = 0;
  const maxPrice = 2500000;
  const sliderPercent = Math.max(0, Math.min(100, ((agreedPrice - minPrice) / (maxPrice - minPrice)) * 100));

  return (
    <div className="max-w-xl mx-auto p-6 md:p-8 bg-white rounded-xl shadow-lg border border-slate-200 text-slate-800">
      <h2 className="text-2xl md:text-3xl font-bold text-center text-slate-900 mb-6">
        {language === 'zh' ? 'HST退税计算器' : 'HST Rebate Calculator'}
      </h2>
      
      <div className="space-y-6">
        
        {/* Dynamic Slider Input */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
          <div className="flex justify-between items-end mb-4">
            <label className="block text-sm font-semibold text-slate-700">
              {language === 'zh' ? '合同销售价格 ($)' : 'Agreed Sale Price ($)'}
            </label>
            <div className="text-3xl font-bold text-blue-600 tracking-tight">
              {formatter.format(agreedPrice)}
            </div>
          </div>
          
          {/* Custom Slider with House Icon */}
          <div className="relative w-full h-12 flex items-center mb-2 group">
            {/* The visual track */}
            <div className="absolute w-full h-3 bg-slate-200 rounded-full overflow-hidden shadow-inner">
              <div className="h-full bg-blue-500 transition-all duration-75" style={{ width: `${sliderPercent}%` }}></div>
            </div>
            {/* The house icon acting as thumb */}
            <div 
              className="absolute text-4xl transition-all duration-75 pointer-events-none drop-shadow-md z-10 -mt-2"
              style={{ left: `calc(${sliderPercent}% - 20px)` }}
            >
              🏠
            </div>
            {/* The actual hidden range input */}
            <input 
              type="range" 
              min={minPrice} 
              max={maxPrice} 
              step={10000}
              value={agreedPrice} 
              onChange={e => setAgreedPrice(Number(e.target.value))} 
              className="absolute w-full h-full opacity-0 cursor-pointer z-20"
            />
          </div>

          {/* Number Input Fallback for exact amounts */}
          <div className="mt-4 flex items-center gap-3">
            <span className="text-sm text-slate-500 whitespace-nowrap">{language === 'zh' ? '手动输入:' : 'Manual input:'}</span>
            <input 
              type="number" 
              value={agreedPrice || ''} 
              onChange={e => setAgreedPrice(e.target.value ? Number(e.target.value) : 0)} 
              placeholder={language === 'zh' ? "或者输入精确金额..." : "Or enter exact amount..."} 
              className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-slate-700 text-sm shadow-sm" 
            />
          </div>
          <p className="text-xs text-rose-600 mt-3 font-medium">
            {language === 'zh' 
              ? '输入合同价格，通常包含13% HST并已扣除2.4万建筑商PST抵扣额。' 
              : 'Enter the contract price, which typically includes 13% HST minus the $24k builder PST deduction.'}
          </p>
          <div className="mt-4 pt-3 border-t border-slate-200 flex justify-between items-center text-sm">
            <span className="font-medium text-slate-600">{language === 'zh' ? '基础价格:' : 'Base Price:'}</span>
            <span className="font-bold text-slate-800 tracking-tight">{formatter.format(results?.netPrice || (Number(agreedPrice) + 24000) / 1.13)}</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            {language === 'zh' ? '购房日期 (合同签署日)' : 'Date of Purchase'}
          </label>
          <input 
            type="date" 
            value={purchaseDate} 
            onChange={e => setPurchaseDate(e.target.value)} 
            className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-slate-900 shadow-sm" 
          />
        </div>

        {/* Toggles Instead of Dropdowns */}
        <div className="space-y-5">
          {/* Property Usage Toggle */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              {language === 'zh' ? '物业用途' : 'Property Usage'}
            </label>
            <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button 
                onClick={() => setIsPrimary(true)}
                className={`flex flex-col items-center justify-center p-3 rounded-lg transition-all ${
                  isPrimary 
                    ? 'bg-white shadow-sm ring-1 ring-slate-200 text-blue-600' 
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Home className="w-5 h-5 mb-1" />
                <span className="font-semibold text-sm">{language === 'zh' ? '自住居所' : 'Primary Residence'}</span>
              </button>
              <button 
                onClick={() => setIsPrimary(false)}
                className={`flex flex-col items-center justify-center p-3 rounded-lg transition-all ${
                  !isPrimary 
                    ? 'bg-white shadow-sm ring-1 ring-slate-200 text-orange-600' 
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Briefcase className="w-5 h-5 mb-1" />
                <span className="font-semibold text-sm">{language === 'zh' ? '投资 (出租)' : 'Investment (Rental)'}</span>
              </button>
            </div>
          </div>

          {/* Buyer Type Toggle */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              {language === 'zh' ? '买家类型' : 'Buyer Type'}
            </label>
            <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button 
                onClick={() => setIsFTHB(true)}
                className={`flex flex-col items-center justify-center p-3 rounded-lg transition-all ${
                  isFTHB 
                    ? 'bg-white shadow-sm ring-1 ring-slate-200 text-emerald-600' 
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                <UserCheck className="w-5 h-5 mb-1" />
                <span className="font-semibold text-sm text-center">{language === 'zh' ? '首次购房者' : 'First-Time Buyer'}</span>
              </button>
              <button 
                onClick={() => setIsFTHB(false)}
                className={`flex flex-col items-center justify-center p-3 rounded-lg transition-all ${
                  !isFTHB 
                    ? 'bg-white shadow-sm ring-1 ring-slate-200 text-purple-600' 
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                <RefreshCw className="w-5 h-5 mb-1" />
                <span className="font-semibold text-sm text-center">{language === 'zh' ? '改善型/投资者' : 'Upgrader / Investor'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {results && (
        <div className="mt-8 p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl shadow-inner transition-all duration-300">
          <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
            📊 {language === 'zh' ? '计算结果' : 'Calculation Results'}
          </h3>
          
          <div className="space-y-3 text-sm md:text-base">
            
            <div className="flex justify-between items-center p-2 rounded-lg bg-green-50 border border-green-100 shadow-sm text-green-800">
              <span className="font-semibold">{language === 'zh' ? 'GST 退税 (联邦):' : 'GST Refund (Federal):'}</span> 
              <span className="text-xl font-bold">+{formatter.format(results.gstRefund)}</span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-lg bg-green-50 border border-green-100 shadow-sm text-green-800">
              <span className="font-semibold">{language === 'zh' ? 'PST 退税 (安省):' : 'PST Refund (Ontario):'}</span> 
              <span className={results.pstRefund < 0 ? 'text-rose-600 text-xl font-bold' : 'text-xl font-bold'}>
                {results.pstRefund < 0 
                  ? `- ${formatter.format(Math.abs(results.pstRefund))} ${language === 'zh' ? '(交接时需补交)' : '(Owed)'}` 
                  : `+${formatter.format(results.pstRefund)}`}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-slate-800 pt-3 mt-2 border-t border-blue-200">
              <span>{language === 'zh' ? '现金退税总额:' : 'Total Cash Rebate:'}</span> 
              <span className="text-blue-700 text-lg">{formatter.format(results.totalRebate)}</span>
            </div>
            <div className="flex justify-between items-center text-lg md:text-2xl font-bold text-emerald-700 pt-4 mt-2">
              <span>{language === 'zh' ? '实际最终价格:' : 'Effective Final Price:'}</span> 
              <span className="bg-emerald-100 px-3 py-1 rounded-lg drop-shadow-sm">{formatter.format(results.finalEffectivePrice)}</span>
            </div>
          </div>

          <p className="mt-4 pt-3 border-t border-blue-200/70 text-xs text-slate-600 leading-relaxed">
            {language === 'zh'
              ? '免责声明：以上退税测算仅供购房参考，不构成税务或法律意见。实际退税资格与金额请以加拿大税务局 (CRA)、安省财政厅最新政策及您的房产律师/会计师核定为准。'
              : 'Disclaimer: These calculations are estimates for informational purposes only and do not constitute tax or legal advice. Eligibility and final rebate amounts are subject to CRA, Ontario Ministry of Finance rules, and verification by your real estate lawyer or accountant.'}
          </p>
        </div>
      )}

      {results && (
        <CalculatorLeadCard
          source="hst-rebate"
          summaryBadge={{
            zh: `当前测算：${formatter.format(agreedPrice)} 新房 · 预计退税 ${formatter.format(results.totalRebate)}`,
            en: `Current Estimate: ${formatter.format(agreedPrice)} New Build · Est. Rebate ${formatter.format(results.totalRebate)}`,
          }}
          title={{
            zh: `想看 ${formatter.format(agreedPrice)} 左右、可享退税的 GTA 新房清单？`,
            en: `Want GTA new-build options around ${formatter.format(agreedPrice)}?`,
          }}
          subtitle={{
            zh: '留下微信或邮箱，我晚上根据你的预算和自住/投资用途，发你几套精选 GTA 新盘或楼花对比，绝不刷屏推销。',
            en: 'Leave your WeChat or email—I will send curated GTA new-build / pre-construction comparisons matching your budget in the evening, with zero pressure.',
          }}
          ctaLabel={{
            zh: '发送给我 · 获取匹配新盘',
            en: 'Send Matching New Builds',
          }}
          notesPlaceholder={{
            zh: '意向 GTA 区域或房型（选填，例如 Markham / Vaughan 镇屋）',
            en: 'Preferred GTA area or home type (optional, e.g. Markham townhome)',
          }}
          context={{
            agreedPrice: formatter.format(agreedPrice),
            basePrice: formatter.format(results.netPrice),
            purchaseDate,
            propertyUsage: isPrimary ? 'Primary Residence' : 'Investment (Rental)',
            buyerType: isFTHB ? 'First-Time Buyer' : 'Upgrader / Investor',
            gstRefund: formatter.format(results.gstRefund),
            pstRefund: formatter.format(results.pstRefund),
            totalRebate: formatter.format(results.totalRebate),
            effectiveFinalPrice: formatter.format(results.finalEffectivePrice),
          }}
        />
      )}
    </div>
  );
}
