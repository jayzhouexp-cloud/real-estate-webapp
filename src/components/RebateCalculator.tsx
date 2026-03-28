"use client";

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';

export default function RebateCalculator() {
  const { language } = useLanguage();
  
  const [agreedPrice, setAgreedPrice] = useState<number | ''>('');
  const [purchaseDate, setPurchaseDate] = useState<string>('');
  const [isPrimary, setIsPrimary] = useState<boolean>(true);
  const [isFTHB, setIsFTHB] = useState<boolean>(true);

  const [results, setResults] = useState<{
    netPrice: number;
    gstRefund: number;
    pstRefund: number;
    totalRebate: number;
    finalEffectivePrice: number;
  } | null>(null);

  const calculateRebate = () => {
    if (!agreedPrice || !purchaseDate) {
      alert(language === 'zh' ? "请输入有效的销售价格和日期。" : "Please enter a valid sale price and date.");
      return;
    }

    const price = Number(agreedPrice);
    const netPrice = (price + 24000) / 1.13;
    let gstRefund = 0;
    let pstRefund = 0;

    // GST Refund
    if (isFTHB && isPrimary && purchaseDate >= "2025-03-20") {
      if (netPrice <= 1000000) {
        gstRefund = netPrice * 0.05;
        if (gstRefund > 50000) gstRefund = 50000;
      } else if (netPrice < 1500000) {
        gstRefund = ((1500000 - netPrice) / 500000) * 50000;
      }
    }

    // PST Refund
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
      if (grossPst > pstCap) grossPst = pstCap;
      pstRefund = grossPst - 24000;
    } else {
      if (isPrimary) {
        pstRefund = 0;
      } else {
        pstRefund = -24000;
      }
    }

    const totalRebate = gstRefund + pstRefund;
    const finalEffectivePrice = price - totalRebate;

    setResults({
      netPrice,
      gstRefund,
      pstRefund,
      totalRebate,
      finalEffectivePrice
    });
  };

  const formatter = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });

  return (
    <div className="max-w-xl mx-auto p-6 md:p-8 bg-white rounded-xl shadow-lg border border-slate-200 text-slate-800">
      <h2 className="text-2xl md:text-3xl font-bold text-center text-slate-900 mb-6">
        {language === 'zh' ? 'HST退税计算器' : 'HST Rebate Calculator'}
      </h2>
      
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            {language === 'zh' ? '协议销售价格 ($)' : 'Agreed Sale Price ($)'}
          </label>
          <input 
            type="number" 
            value={agreedPrice} 
            onChange={e => setAgreedPrice(e.target.value ? Number(e.target.value) : '')} 
            placeholder={language === 'zh' ? "例如：800000" : "e.g., 800000"} 
            className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-slate-900" 
          />
          <p className="text-xs text-rose-600 mt-1">
            {language === 'zh' 
              ? '输入合同价格，通常包含13% HST并已扣除2.4万建筑商PST抵扣额。' 
              : 'Enter the contract price, which typically includes 13% HST minus the $24k builder PST deduction.'}
          </p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            {language === 'zh' ? '购房日期 (合同签署日)' : 'Date of Purchase'}
          </label>
          <input 
            type="date" 
            value={purchaseDate} 
            onChange={e => setPurchaseDate(e.target.value)} 
            className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-slate-900" 
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            {language === 'zh' ? '物业用途' : 'Property Usage'}
          </label>
          <select 
            value={isPrimary ? 'primary' : 'investment'} 
            onChange={e => setIsPrimary(e.target.value === 'primary')} 
            className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-slate-900"
          >
            <option value="primary">{language === 'zh' ? '自住首要居所' : 'Primary Residence'}</option>
            <option value="investment">{language === 'zh' ? '投资 (出租)' : 'Investment (Rental)'}</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            {language === 'zh' ? '买家类型' : 'Buyer Type'}
          </label>
          <select 
            value={isFTHB ? 'yes' : 'no'} 
            onChange={e => setIsFTHB(e.target.value === 'yes')} 
            className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-slate-900"
          >
            <option value="yes">{language === 'zh' ? '首次购房者' : 'First-Time Home Buyer'}</option>
            <option value="no">{language === 'zh' ? '改善型/投资者 (非首次)' : 'Upgrader / Investor (Not First-Time)'}</option>
          </select>
        </div>

        <button 
          onClick={calculateRebate} 
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm transition-colors mt-2"
        >
          {language === 'zh' ? '计算最终价格' : 'Calculate Final Price'}
        </button>
      </div>

      {results && (
        <div className="mt-8 p-5 bg-blue-50 border border-blue-100 rounded-lg">
          <h3 className="text-lg font-bold text-blue-900 mb-4">
            {language === 'zh' ? '计算结果' : 'Calculation Results'}
          </h3>
          
          <div className="space-y-3 text-sm md:text-base">
            <div className="flex justify-between text-slate-700">
              <span className="font-medium">{language === 'zh' ? '净价 (裸价):' : 'Net Price (Bare Price):'}</span> 
              <span>{formatter.format(results.netPrice)}</span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span className="font-medium">{language === 'zh' ? 'GST 退税 (联邦):' : 'GST Refund (Federal):'}</span> 
              <span>{formatter.format(results.gstRefund)}</span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span className="font-medium">{language === 'zh' ? 'PST 退税 (安省):' : 'PST Refund (Ontario):'}</span> 
              <span className={results.pstRefund < 0 ? 'text-rose-600 font-semibold' : 'text-slate-900'}>
                {results.pstRefund < 0 
                  ? `- ${formatter.format(Math.abs(results.pstRefund))} ${language === 'zh' ? '(交接时需补交)' : '(Owed)'}` 
                  : formatter.format(results.pstRefund)}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-slate-800 pt-2 border-t border-blue-200">
              <span>{language === 'zh' ? '现金退税总额:' : 'Total Cash Rebate:'}</span> 
              <span>{formatter.format(results.totalRebate)}</span>
            </div>
            <div className="flex justify-between text-lg md:text-xl font-bold text-emerald-700 pt-3 mt-1">
              <span>{language === 'zh' ? '实际最终价格:' : 'Effective Final Price:'}</span> 
              <span>{formatter.format(results.finalEffectivePrice)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
