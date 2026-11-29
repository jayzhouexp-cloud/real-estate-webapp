'use client';

import { useState, useMemo } from 'react';
import { WizardStep } from '@/components/WizardStep';
import { Calculator, DollarSign, Percent, TrendingUp, RefreshCw } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CalculatorLeadCard } from '@/components/CalculatorLeadCard';
import { motion, AnimatePresence } from 'framer-motion';

export default function RentalCalculator() {
  const { language } = useLanguage();
  const [values, setValues] = useState({
    purchasePrice: 500000,
    downPaymentPercent: 20,
    interestRate: 5.5,
    loanTerm: 25,
    rentalIncome: 3500,
    propertyTax: 300,
    insurance: 100,
    maintenance: 150,
    vacancyRate: 5,
    managementFee: 0,
  });

  const results = useMemo(() => {
    const downPayment = values.purchasePrice * (values.downPaymentPercent / 100);
    const loanAmount = values.purchasePrice - downPayment;
    
    // Monthly Mortgage Payment (Amortization)
    const monthlyRate = values.interestRate / 100 / 12;
    const numberOfPayments = values.loanTerm * 12;
    const mortgagePayment = loanAmount * 
      (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / 
      (Math.pow(1 + monthlyRate, numberOfPayments) - 1);

    // Expenses
    const vacancyCost = values.rentalIncome * (values.vacancyRate / 100);
    const managementCost = values.rentalIncome * (values.managementFee / 100);
    const totalExpenses = mortgagePayment + values.propertyTax + values.insurance + values.maintenance + vacancyCost + managementCost;

    // Cash Flow
    const cashFlow = values.rentalIncome - totalExpenses;
    
    // ROI (Annual Cash Flow / Down Payment)
    const annualCashFlow = cashFlow * 12;
    const roi = downPayment > 0 ? (annualCashFlow / downPayment) * 100 : 0;
    const monthlyNOI = values.rentalIncome - (totalExpenses - mortgagePayment);
    const capRate = values.purchasePrice > 0 ? ((monthlyNOI * 12) / values.purchasePrice) * 100 : 0;

    return {
      downPayment,
      loanAmount,
      mortgagePayment,
      totalExpenses,
      cashFlow,
      roi,
      monthlyNOI,
      capRate,
      vacancyCost,
      managementCost
    };
  }, [values]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setValues(prev => ({
      ...prev,
      [name]: Number(value)
    }));
  };

  const formatter = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  });

  return (
    <div className="min-h-screen flex flex-col relative bg-gray-50">
      <Header />
      <div className="flex-grow flex flex-col relative">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0 bg-cover bg-center bg-fixed" style={{
         backgroundImage: "linear-gradient(rgba(249, 250, 251, 0.90), rgba(249, 250, 251, 0.90)), url('/hero-bg.jpg')"
      }} />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{language === 'zh' ? '租金回报计算器' : 'Rental Property Calculator'}</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          {language === 'zh'
            ? '快速测算潜在投资物业的月供、每月现金流与投资回报率，辅助理性决策。'
            : 'Analyze potential investment properties quickly. Calculate cash flow, ROI, and mortgage payments to make smarter decisions.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Column */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-200 h-fit">
          <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-blue-600" />
            {language === 'zh' ? '物业与贷款参数' : 'Property Details'}
          </h3>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{language === 'zh' ? '购买价格' : 'Purchase Price'}</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="number"
                  name="purchasePrice"
                  value={values.purchasePrice}
                  onChange={handleChange}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{language === 'zh' ? '首付比例 (%)' : 'Down Payment (%)'}</label>
                <div className="relative">
                  <Percent className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="number"
                    name="downPaymentPercent"
                    value={values.downPaymentPercent}
                    onChange={handleChange}
                    className="w-full pl-4 pr-9 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{language === 'zh' ? '贷款利率 (%)' : 'Interest Rate (%)'}</label>
                <div className="relative">
                  <Percent className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="number"
                    name="interestRate"
                    step="0.1"
                    value={values.interestRate}
                    onChange={handleChange}
                    className="w-full pl-4 pr-9 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 my-4 pt-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-4">{language === 'zh' ? '每月收入与支出' : 'Monthly Income & Expenses'}</h4>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{language === 'zh' ? '租金收入' : 'Rental Income'}</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="number"
                      name="rentalIncome"
                      value={values.rentalIncome}
                      onChange={handleChange}
                      className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{language === 'zh' ? '地税' : 'Property Tax'}</label>
                    <input
                      type="number"
                      name="propertyTax"
                      value={values.propertyTax}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{language === 'zh' ? '保险' : 'Insurance'}</label>
                    <input
                      type="number"
                      name="insurance"
                      value={values.insurance}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{language === 'zh' ? '维护费' : 'Maintenance'}</label>
                    <input
                      type="number"
                      name="maintenance"
                      value={values.maintenance}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{language === 'zh' ? '空置率 (%)' : 'Vacancy (%)'}</label>
                    <input
                      type="number"
                      name="vacancyRate"
                      value={values.vacancyRate}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`p-6 rounded-2xl shadow-sm border ${results.cashFlow > 0 ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}>
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className={`w-5 h-5 ${results.cashFlow > 0 ? 'text-green-600' : 'text-red-600'}`} />
                <h3 className={`text-sm font-bold uppercase tracking-wide ${results.cashFlow > 0 ? 'text-green-800' : 'text-red-800'}`}>{language === 'zh' ? '每月现金流' : 'Monthly Cash Flow'}</h3>
              </div>
              <p className={`text-3xl font-bold ${results.cashFlow > 0 ? 'text-green-900' : 'text-red-900'}`}>
                {formatter.format(results.cashFlow)}
              </p>
            </div>

            <div className="bg-blue-50 p-6 rounded-2xl shadow-sm border border-blue-100">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-bold uppercase tracking-wide text-blue-800">{language === 'zh' ? '现金投资回报率' : 'Cash on Cash ROI'}</h3>
              </div>
              <p className="text-3xl font-bold text-blue-900">
                {results.roi.toFixed(2)}%
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <div className="flex items-center gap-2 mb-2">
                <RefreshCw className="w-5 h-5 text-gray-600" />
                <h3 className="text-sm font-bold uppercase tracking-wide text-gray-800">{language === 'zh' ? '资本化率 (Cap Rate)' : 'Cap Rate'}</h3>
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {results.capRate.toFixed(2)}%
              </p>
            </div>
          </div>

          {/* Breakdown */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-6">{language === 'zh' ? '每月明细' : 'Monthly Breakdown'}</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-700">{language === 'zh' ? '收入' : 'Income'}</span>
                <span className="font-bold text-green-600">+{formatter.format(values.rentalIncome)}</span>
              </div>

              <div className="pl-4 space-y-2 border-l-2 border-gray-100">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">{language === 'zh' ? '抵押贷款还款' : 'Mortgage Payment'}</span>
                  <span className="text-red-500">-{formatter.format(results.mortgagePayment)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">{language === 'zh' ? '地税' : 'Property Tax'}</span>
                  <span className="text-red-500">-{formatter.format(values.propertyTax)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">{language === 'zh' ? '保险' : 'Insurance'}</span>
                  <span className="text-red-500">-{formatter.format(values.insurance)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">{language === 'zh' ? '维护费' : 'Maintenance'}</span>
                  <span className="text-red-500">-{formatter.format(values.maintenance)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">{language === 'zh' ? `空置备用金 (${values.vacancyRate}%)` : `Vacancy Allowance (${values.vacancyRate}%)`}</span>
                  <span className="text-red-500">-{formatter.format(results.vacancyCost)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center p-3 bg-gray-900 text-white rounded-lg mt-4">
                <span className="font-medium">{language === 'zh' ? '净营业收入 (每月)' : 'Net Operating Income (Monthly)'}</span>
                <span className="font-bold">{formatter.format(results.monthlyNOI)}</span>
              </div>
            </div>

            <p className="mt-4 pt-3 border-t border-gray-100 text-xs text-gray-500 leading-relaxed">
              {language === 'zh'
                ? '免责声明：以上收益与现金流测算仅供参考，不构成投资、贷款或税务建议。实际租金与持有成本请结合社区成交租赁记录与贷款机构核定。'
                : 'Disclaimer: Cash flow and ROI projections are estimates for informational purposes only and do not constitute financial, mortgage, or tax advice.'}
            </p>
          </div>

          <CalculatorLeadCard
            source="rental-calculator"
            summaryBadge={{
              zh: `当前测算：${formatter.format(values.purchasePrice)} · 月现金流 ${formatter.format(results.cashFlow)} · Cap Rate ${results.capRate.toFixed(2)}%`,
              en: `Current Model: ${formatter.format(values.purchasePrice)} · Cash Flow ${formatter.format(results.cashFlow)}/mo · Cap Rate ${results.capRate.toFixed(2)}%`,
            }}
            title={{
              zh: '有具体看中的投资盘？发我帮你核对真实租金与现金流',
              en: 'Have a specific GTA property in mind? Let me verify the real comps',
            }}
            subtitle={{
              zh: '把地址或 MLS 编号留给我，我晚上结合 MLS 近期真实出租成交与地税帮你复核这组账，绝不催单。',
              en: 'Share the address or MLS# and I will cross-check recent MLS lease comps and taxes against your numbers in the evening.',
            }}
            ctaLabel={{
              zh: '请帮我核对这套房',
              en: 'Verify These Numbers',
            }}
            notesPlaceholder={{
              zh: '贴上房源地址、MLS# 或意向区域（选填）',
              en: 'Paste property address, MLS#, or target GTA area (optional)',
            }}
            context={{
              purchasePrice: formatter.format(values.purchasePrice),
              downPaymentPercent: `${values.downPaymentPercent}%`,
              interestRate: `${values.interestRate}%`,
              loanTerm: `${values.loanTerm} yrs`,
              rentalIncome: formatter.format(values.rentalIncome),
              monthlyCashFlow: formatter.format(results.cashFlow),
              cashOnCashROI: `${results.roi.toFixed(2)}%`,
              capRate: `${results.capRate.toFixed(2)}%`,
              monthlyNOI: formatter.format(results.monthlyNOI),
            }}
          />
        </div>
      </div>
      </div>
      </div>
      <Footer />
    </div>
  );
}
