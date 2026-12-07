'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Calculator,
  DollarSign,
  TrendingUp,
  RefreshCw,
  Share2,
  Copy,
  Check,
  Building2,
  Clock,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CalculatorLeadCard } from '@/components/CalculatorLeadCard';

interface SliderFieldProps {
  label: string;
  displayValue: string;
  subLabel?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  minLabel: string;
  maxLabel: string;
  accentColor?: 'blue' | 'emerald' | 'orange';
  ticks?: number[];
  formatTick?: (tick: number) => string;
  onChange: (value: number) => void;
}

function SliderField({
  label,
  displayValue,
  subLabel,
  value,
  min,
  max,
  step,
  minLabel,
  maxLabel,
  accentColor = 'blue',
  ticks,
  formatTick,
  onChange,
}: SliderFieldProps) {
  const percent = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0;

  const barColors = {
    blue: 'bg-blue-600',
    emerald: 'bg-emerald-600',
    orange: 'bg-orange-500',
  };

  const badgeColors = {
    blue: 'text-blue-700 bg-blue-50 border-blue-200',
    emerald: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    orange: 'text-orange-700 bg-orange-50 border-orange-200',
  };

  const ringColors = {
    blue: 'border-blue-600',
    emerald: 'border-emerald-600',
    orange: 'border-orange-500',
  };

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <label className="text-sm font-semibold text-gray-800">{label}</label>
          {subLabel && <p className="text-xs text-gray-500 mt-0.5">{subLabel}</p>}
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-lg border text-sm font-bold shrink-0 tabular-nums ${badgeColors[accentColor]}`}
        >
          {displayValue}
        </span>
      </div>

      <div className="relative h-7 flex items-center select-none">
        <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-75 ${barColors[accentColor]}`}
            style={{ width: `${percent}%` }}
          />
        </div>
        <div
          className={`absolute w-5 h-5 rounded-full bg-white border-2 shadow-md pointer-events-none transition-all duration-75 ${ringColors[accentColor]}`}
          style={{ left: `calc(${percent}% - 10px)` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={label}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
      </div>

      {ticks && ticks.length > 0 ? (
        <div className="flex justify-between items-center text-[11px] text-gray-500 pt-0.5">
          {ticks.map((tick) => {
            const isSelected = Math.abs(value - tick) < 0.001;
            return (
              <button
                key={tick}
                type="button"
                onClick={() => onChange(tick)}
                className={`px-1 rounded transition-colors ${
                  isSelected ? 'font-bold text-blue-700 bg-blue-50' : 'hover:text-gray-800'
                }`}
              >
                {formatTick ? formatTick(tick) : tick}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex justify-between text-[11px] text-gray-400">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      )}
    </div>
  );
}

/**
 * Canadian statutory mortgage calculation (Interest Act):
 * Fixed-rate mortgages in Canada are compounded semi-annually, not monthly.
 */
function calcCanadianMonthlyMortgage(principal: number, annualRatePct: number, years: number): number {
  if (principal <= 0 || years <= 0) return 0;
  const months = years * 12;
  if (annualRatePct <= 0) return principal / months;
  const semiAnnualRate = annualRatePct / 100 / 2;
  const effectiveMonthlyRate = Math.pow(1 + semiAnnualRate, 1 / 6) - 1;
  return (
    (principal * (effectiveMonthlyRate * Math.pow(1 + effectiveMonthlyRate, months))) /
    (Math.pow(1 + effectiveMonthlyRate, months) - 1)
  );
}

function clampAndSnap(raw: string | null, min: number, max: number, step: number): number | null {
  if (!raw) return null;
  const num = Number(raw);
  if (!Number.isFinite(num)) return null;
  const clamped = Math.max(min, Math.min(max, num));
  return Math.round(clamped / step) * step;
}

const RATE_TICKS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function RentalCalculator() {
  const { language } = useLanguage();
  const isZh = language === 'zh';

  const [values, setValues] = useState({
    purchasePrice: 800000,
    downPaymentPercent: 20,
    interestRate: 4.5,
    loanTerm: 25 as 25 | 30,
    rentalIncome: 3200,
    condoFee: 0,
    propertyTax: 400,
    insurance: 120,
    maintenance: 150,
    vacancyRate: 5,
    managementFee: 0,
  });

  const [copiedType, setCopiedType] = useState<'link' | 'summary' | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const price = clampAndSnap(params.get('price'), 0, 5000000, 10000);
      const down = clampAndSnap(params.get('down'), 5, 100, 5);
      const rate = clampAndSnap(params.get('rate'), 1, 10, 0.5);
      const termRaw = params.get('term');
      const rent = clampAndSnap(params.get('rent'), 1000, 5000, 100);
      const condo = clampAndSnap(params.get('condo'), 0, 1500, 50);
      const tax = clampAndSnap(params.get('tax'), 100, 1200, 25);
      const ins = clampAndSnap(params.get('ins'), 30, 350, 10);
      const maint = clampAndSnap(params.get('maint'), 0, 800, 25);
      const vac = clampAndSnap(params.get('vac'), 0, 15, 1);
      const mgmt = clampAndSnap(params.get('mgmt'), 0, 12, 1);

      setValues((prev) => ({
        purchasePrice: price ?? prev.purchasePrice,
        downPaymentPercent: down ?? prev.downPaymentPercent,
        interestRate: rate ?? prev.interestRate,
        loanTerm: termRaw === '30' ? 30 : termRaw === '25' ? 25 : prev.loanTerm,
        rentalIncome: rent ?? prev.rentalIncome,
        condoFee: condo ?? prev.condoFee,
        propertyTax: tax ?? prev.propertyTax,
        insurance: ins ?? prev.insurance,
        maintenance: maint ?? prev.maintenance,
        vacancyRate: vac ?? prev.vacancyRate,
        managementFee: mgmt ?? prev.managementFee,
      }));
    } catch {
      // Ignore query parsing errors
    }
  }, []);

  const updateField = <K extends keyof typeof values>(key: K, nextValue: (typeof values)[K]) => {
    setValues((prev) => ({ ...prev, [key]: nextValue }));
  };

  const results = useMemo(() => {
    const downPayment = values.purchasePrice * (values.downPaymentPercent / 100);
    const loanAmount = Math.max(0, values.purchasePrice - downPayment);

    const payment25 = calcCanadianMonthlyMortgage(loanAmount, values.interestRate, 25);
    const payment30 = calcCanadianMonthlyMortgage(loanAmount, values.interestRate, 30);
    const mortgagePayment = values.loanTerm === 30 ? payment30 : payment25;

    const totalInterest25 = Math.max(0, payment25 * 25 * 12 - loanAmount);
    const totalInterest30 = Math.max(0, payment30 * 30 * 12 - loanAmount);

    const vacancyCost = values.rentalIncome * (values.vacancyRate / 100);
    const managementCost = values.rentalIncome * (values.managementFee / 100);
    const operatingExpenses =
      values.condoFee +
      values.propertyTax +
      values.insurance +
      values.maintenance +
      vacancyCost +
      managementCost;

    const totalExpenses = mortgagePayment + operatingExpenses;
    const cashFlow = values.rentalIncome - totalExpenses;
    const cashFlow25 = values.rentalIncome - (payment25 + operatingExpenses);
    const cashFlow30 = values.rentalIncome - (payment30 + operatingExpenses);

    const annualCashFlow = cashFlow * 12;
    const roi = downPayment > 0 ? (annualCashFlow / downPayment) * 100 : 0;
    const monthlyNOI = values.rentalIncome - operatingExpenses;
    const capRate = values.purchasePrice > 0 ? ((monthlyNOI * 12) / values.purchasePrice) * 100 : 0;

    return {
      downPayment,
      loanAmount,
      mortgagePayment,
      payment25,
      payment30,
      cashFlow25,
      cashFlow30,
      monthlyPaymentDiff: payment25 - payment30,
      totalInterestDiff: totalInterest30 - totalInterest25,
      operatingExpenses,
      totalExpenses,
      cashFlow,
      roi,
      monthlyNOI,
      capRate,
      vacancyCost,
      managementCost,
    };
  }, [values]);

  const formatter = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  });

  const handleCopyShareLink = async () => {
    try {
      const url = new URL(window.location.href);
      url.search = new URLSearchParams({
        price: String(values.purchasePrice),
        down: String(values.downPaymentPercent),
        rate: String(values.interestRate),
        term: String(values.loanTerm),
        rent: String(values.rentalIncome),
        condo: String(values.condoFee),
        tax: String(values.propertyTax),
        ins: String(values.insurance),
        maint: String(values.maintenance),
        vac: String(values.vacancyRate),
        mgmt: String(values.managementFee),
      }).toString();
      await navigator.clipboard.writeText(url.toString());
      setCopiedType('link');
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCopySummary = async () => {
    const text = isZh
      ? [
          `【安省投资房测算摘要 - JayZhou.ca】`,
          `• 购买价格：${formatter.format(values.purchasePrice)}（首付 ${values.downPaymentPercent}% = ${formatter.format(results.downPayment)}）`,
          `• 贷款方案：${values.interestRate}% 利率（加拿大半年复利） · ${values.loanTerm} 年期`,
          `• 月供参考：${formatter.format(results.mortgagePayment)}/月（30年比25年每月少还 ${formatter.format(results.monthlyPaymentDiff)}）`,
          `• 预期月租：${formatter.format(values.rentalIncome)} | Condo费：${formatter.format(values.condoFee)} | 地税：${formatter.format(values.propertyTax)}`,
          `• 每月净现金流：${formatter.format(results.cashFlow)} | Cap Rate：${results.capRate.toFixed(2)}% | 现金ROI：${results.roi.toFixed(2)}%`,
          `测算链接：https://www.jayzhou.ca/tools/rental-calculator`,
        ].join('\n')
      : [
          `[Ontario Rental Property Snapshot - JayZhou.ca]`,
          `• Price: ${formatter.format(values.purchasePrice)} (${values.downPaymentPercent}% down = ${formatter.format(results.downPayment)})`,
          `• Mortgage: ${values.interestRate}% (Canadian semi-annual) · ${values.loanTerm}-yr amortization`,
          `• Monthly Payment: ${formatter.format(results.mortgagePayment)} (30yr saves ${formatter.format(results.monthlyPaymentDiff)}/mo vs 25yr)`,
          `• Rent: ${formatter.format(values.rentalIncome)}/mo | Condo Fee: ${formatter.format(values.condoFee)} | Tax: ${formatter.format(values.propertyTax)}`,
          `• Net Cash Flow: ${formatter.format(results.cashFlow)}/mo | Cap Rate: ${results.capRate.toFixed(2)}% | CoC ROI: ${results.roi.toFixed(2)}%`,
          `Tool: https://www.jayzhou.ca/tools/rental-calculator`,
        ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedType('summary');
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-gray-50">
      <Header />

      <div className="flex-grow flex flex-col relative">
        <div
          className="absolute inset-0 z-0 bg-cover bg-center bg-fixed"
          style={{
            backgroundImage:
              "linear-gradient(rgba(249, 250, 251, 0.92), rgba(249, 250, 251, 0.92)), url('/hero-bg.jpg')",
          }}
        />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 py-8 sm:py-10">
          {/* Header & Share Actions */}
          <div className="text-center mb-8 sm:mb-10">
            <span className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold mb-3">
              {isZh ? '加拿大法定半年复利算法 · 25年 vs 30年实时对比' : 'Canadian Semi-Annual Compounding · 25yr vs 30yr'}
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3">
              {isZh ? '安省租金回报与现金流计算器' : 'Ontario Rental Property Calculator'}
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto text-sm sm:text-base">
              {isZh
                ? '拖动滑块即可快速试算房贷月供、Condo 物业费、每月现金流与真实回报率，零输入负担。'
                : 'Drag the sliders to model Canadian mortgage payments, condo fees, monthly cash flow, and ROI without tedious typing.'}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-gray-300 hover:bg-gray-50 text-xs sm:text-sm font-semibold text-gray-700 shadow-sm transition-colors"
              >
                {copiedType === 'link' ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Share2 className="w-4 h-4 text-blue-600" />
                )}
                <span>
                  {copiedType === 'link'
                    ? isZh
                      ? '已复制带参数链接'
                      : 'Share Link Copied'
                    : isZh
                      ? '复制带参数分享链接'
                      : 'Copy Shareable Link'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-gray-300 hover:bg-gray-50 text-xs sm:text-sm font-semibold text-gray-700 shadow-sm transition-colors"
              >
                {copiedType === 'summary' ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4 text-emerald-600" />
                )}
                <span>
                  {copiedType === 'summary'
                    ? isZh
                      ? '已复制文字摘要'
                      : 'Summary Copied'
                    : isZh
                      ? '一键复制微信/小红书摘要'
                      : 'Copy Text Summary'}
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: ALL-SLIDER INPUTS */}
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl shadow-sm border border-gray-200 space-y-6">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Calculator className="w-5 h-5 text-blue-600" />
                {isZh ? '物业与贷款参数（拖动调节）' : 'Property & Financing Sliders'}
              </h2>

              {/* Purchase Price */}
              <SliderField
                label={isZh ? '购买价格' : 'Purchase Price'}
                displayValue={formatter.format(values.purchasePrice)}
                subLabel={isZh ? '每 $10,000 一档' : '$10,000 steps'}
                value={values.purchasePrice}
                min={0}
                max={5000000}
                step={10000}
                minLabel="$0"
                maxLabel="$5,000,000"
                accentColor="blue"
                onChange={(v) => updateField('purchasePrice', v)}
              />

              {/* Down Payment */}
              <SliderField
                label={isZh ? '首付比例' : 'Down Payment'}
                displayValue={`${values.downPaymentPercent}% (${formatter.format(results.downPayment)})`}
                subLabel={
                  isZh
                    ? `贷款本金：${formatter.format(results.loanAmount)}`
                    : `Mortgage principal: ${formatter.format(results.loanAmount)}`
                }
                value={values.downPaymentPercent}
                min={5}
                max={100}
                step={5}
                minLabel="5%"
                maxLabel="100%"
                accentColor="blue"
                onChange={(v) => updateField('downPaymentPercent', v)}
              />

              {/* Interest Rate with 0.5% snap nodes & 1%-10% ticks */}
              <SliderField
                label={isZh ? '贷款利率（加拿大半年复利）' : 'Mortgage Rate (Semi-Annual)'}
                displayValue={`${values.interestRate.toFixed(1)}%`}
                subLabel={isZh ? '1% – 10%，每 0.5% 一个卡点' : '1% – 10% in 0.5% increments'}
                value={values.interestRate}
                min={1}
                max={10}
                step={0.5}
                minLabel="1%"
                maxLabel="10%"
                ticks={RATE_TICKS}
                formatTick={(t) => `${t}%`}
                accentColor="orange"
                onChange={(v) => updateField('interestRate', v)}
              />

              {/* Amortization Toggle: 25 vs 30 Years */}
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-800">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span>{isZh ? '贷款摊还年限 (Amortization)' : 'Amortization Period'}</span>
                </label>
                <div className="grid grid-cols-2 gap-3 p-1 bg-gray-100 rounded-xl border border-gray-200">
                  {([25, 30] as const).map((term) => {
                    const active = values.loanTerm === term;
                    return (
                      <button
                        key={term}
                        type="button"
                        onClick={() => updateField('loanTerm', term)}
                        className={`py-2.5 px-3 rounded-lg text-sm font-bold transition-all ${
                          active
                            ? 'bg-white text-blue-700 shadow-sm ring-1 ring-gray-200'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {isZh ? `${term} 年期` : `${term} Years`}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-gray-100 pt-5 space-y-5">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span>{isZh ? '每月租金与持有成本' : 'Monthly Income & Operating Costs'}</span>
                </h3>

                {/* Rental Income: 1000 - 5000, step 100 */}
                <SliderField
                  label={isZh ? '每月租金收入' : 'Monthly Rental Income'}
                  displayValue={`${formatter.format(values.rentalIncome)}/mo`}
                  subLabel={isZh ? '$1,000 – $5,000，每 $100 一档' : '$1,000 – $5,000 ($100 steps)'}
                  value={values.rentalIncome}
                  min={1000}
                  max={5000}
                  step={100}
                  minLabel="$1,000"
                  maxLabel="$5,000"
                  accentColor="emerald"
                  onChange={(v) => updateField('rentalIncome', v)}
                />

                {/* Condo Fee: 0 - 1500, step 50 */}
                <SliderField
                  label={isZh ? 'Condo 物业管理费' : 'Monthly Condo Fee'}
                  displayValue={`${formatter.format(values.condoFee)}/mo`}
                  subLabel={isZh ? '独立屋/无管理费镇屋可保持 $0' : 'Keep at $0 for freehold homes'}
                  value={values.condoFee}
                  min={0}
                  max={1500}
                  step={50}
                  minLabel="$0"
                  maxLabel="$1,500"
                  accentColor="blue"
                  onChange={(v) => updateField('condoFee', v)}
                />

                {/* Property Tax: 100 - 1200, step 25 */}
                <SliderField
                  label={isZh ? '每月地税 (Property Tax)' : 'Monthly Property Tax'}
                  displayValue={`${formatter.format(values.propertyTax)}/mo`}
                  subLabel={isZh ? `约 ${formatter.format(values.propertyTax * 12)}/年` : `~${formatter.format(values.propertyTax * 12)}/yr`}
                  value={values.propertyTax}
                  min={100}
                  max={1200}
                  step={25}
                  minLabel="$100"
                  maxLabel="$1,200"
                  accentColor="blue"
                  onChange={(v) => updateField('propertyTax', v)}
                />

                {/* Insurance: 30 - 350, step 10 */}
                <SliderField
                  label={isZh ? '每月房屋保险' : 'Monthly Insurance'}
                  displayValue={`${formatter.format(values.insurance)}/mo`}
                  value={values.insurance}
                  min={30}
                  max={350}
                  step={10}
                  minLabel="$30"
                  maxLabel="$350"
                  accentColor="blue"
                  onChange={(v) => updateField('insurance', v)}
                />

                {/* Maintenance: 0 - 800, step 25 */}
                <SliderField
                  label={isZh ? '每月维护备用金' : 'Monthly Maintenance Reserve'}
                  displayValue={`${formatter.format(values.maintenance)}/mo`}
                  value={values.maintenance}
                  min={0}
                  max={800}
                  step={25}
                  minLabel="$0"
                  maxLabel="$800"
                  accentColor="blue"
                  onChange={(v) => updateField('maintenance', v)}
                />

                {/* Vacancy Rate: 0% - 15%, step 1% */}
                <SliderField
                  label={isZh ? '空置率预估' : 'Vacancy Allowance'}
                  displayValue={`${values.vacancyRate}% (${formatter.format(results.vacancyCost)})`}
                  value={values.vacancyRate}
                  min={0}
                  max={15}
                  step={1}
                  minLabel="0%"
                  maxLabel="15%"
                  accentColor="orange"
                  onChange={(v) => updateField('vacancyRate', v)}
                />

                {/* Management Fee: 0% - 12%, step 1% */}
                <SliderField
                  label={isZh ? '租赁代管费比例' : 'Property Management Fee'}
                  displayValue={`${values.managementFee}% (${formatter.format(results.managementCost)})`}
                  subLabel={isZh ? '自己管理可设为 0%' : 'Set 0% if self-managing'}
                  value={values.managementFee}
                  min={0}
                  max={12}
                  step={1}
                  minLabel="0%"
                  maxLabel="12%"
                  accentColor="orange"
                  onChange={(v) => updateField('managementFee', v)}
                />
              </div>
            </div>

            {/* RIGHT COLUMN: RESULTS, 25vs30 COMPARISON & LEAD CARD */}
            <div className="lg:col-span-7 space-y-6">
              {/* Main KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div
                  className={`p-6 rounded-2xl shadow-sm border ${
                    results.cashFlow >= 0
                      ? 'bg-green-50 border-green-100'
                      : 'bg-red-50 border-red-100'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign
                      className={`w-5 h-5 ${
                        results.cashFlow >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    />
                    <h3
                      className={`text-xs font-bold uppercase tracking-wide ${
                        results.cashFlow >= 0 ? 'text-green-800' : 'text-red-800'
                      }`}
                    >
                      {isZh ? '每月净现金流' : 'Monthly Cash Flow'}
                    </h3>
                  </div>
                  <p
                    className={`text-3xl font-bold tabular-nums ${
                      results.cashFlow >= 0 ? 'text-green-900' : 'text-red-900'
                    }`}
                  >
                    {formatter.format(results.cashFlow)}
                  </p>
                </div>

                <div className="bg-blue-50 p-6 rounded-2xl shadow-sm border border-blue-100">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    <h3 className="text-xs font-bold uppercase tracking-wide text-blue-800">
                      {isZh ? '现金投资回报率' : 'Cash on Cash ROI'}
                    </h3>
                  </div>
                  <p className="text-3xl font-bold text-blue-900 tabular-nums">
                    {results.roi.toFixed(2)}%
                  </p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <RefreshCw className="w-5 h-5 text-gray-600" />
                    <h3 className="text-xs font-bold uppercase tracking-wide text-gray-800">
                      {isZh ? '资本化率 (Cap Rate)' : 'Cap Rate'}
                    </h3>
                  </div>
                  <p className="text-3xl font-bold text-gray-900 tabular-nums">
                    {results.capRate.toFixed(2)}%
                  </p>
                </div>
              </div>

              {/* 25-Year vs 30-Year Comparison Card */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-200 bg-gradient-to-br from-white to-blue-50/50">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <span>
                      {isZh
                        ? '25 年 vs 30 年摊还对比（加拿大半年复利）'
                        : '25-Year vs 30-Year Amortization Comparison'}
                    </span>
                  </h3>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-800">
                    {isZh ? `当前选择：${values.loanTerm} 年` : `Selected: ${values.loanTerm} yrs`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => updateField('loanTerm', 25)}
                    className={`text-left p-4 rounded-xl border transition-all ${
                      values.loanTerm === 25
                        ? 'border-blue-500 bg-white ring-2 ring-blue-100 shadow-sm'
                        : 'border-gray-200 bg-white/70 hover:bg-white'
                    }`}
                  >
                    <div className="text-xs font-bold text-gray-500">
                      {isZh ? '25 年期方案' : '25-Year Option'}
                    </div>
                    <div className="text-xl font-extrabold text-gray-900 mt-1 tabular-nums">
                      {formatter.format(results.payment25)}
                      <span className="text-xs font-normal text-gray-500">/mo</span>
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {isZh ? '月现金流：' : 'Cash flow: '}
                      <strong
                        className={
                          results.cashFlow25 >= 0 ? 'text-emerald-700' : 'text-rose-600'
                        }
                      >
                        {formatter.format(results.cashFlow25)}/mo
                      </strong>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => updateField('loanTerm', 30)}
                    className={`text-left p-4 rounded-xl border transition-all ${
                      values.loanTerm === 30
                        ? 'border-blue-500 bg-white ring-2 ring-blue-100 shadow-sm'
                        : 'border-gray-200 bg-white/70 hover:bg-white'
                    }`}
                  >
                    <div className="text-xs font-bold text-gray-500">
                      {isZh ? '30 年期方案（通常需 20%+ 首付）' : '30-Year Option (20%+ down)'}
                    </div>
                    <div className="text-xl font-extrabold text-gray-900 mt-1 tabular-nums">
                      {formatter.format(results.payment30)}
                      <span className="text-xs font-normal text-gray-500">/mo</span>
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {isZh ? '月现金流：' : 'Cash flow: '}
                      <strong
                        className={
                          results.cashFlow30 >= 0 ? 'text-emerald-700' : 'text-rose-600'
                        }
                      >
                        {formatter.format(results.cashFlow30)}/mo
                      </strong>
                    </div>
                  </button>
                </div>

                <p className="mt-3 text-xs text-gray-600 leading-relaxed">
                  {isZh
                    ? `选 30 年期每月可多留出 ${formatter.format(results.monthlyPaymentDiff)} 现金流；但若全程按此利率还满期限，总利息会多出约 ${formatter.format(results.totalInterestDiff)}（通常适合首期提高安全垫，后续再用提前还款缩短年限）。`
                    : `Choosing 30 years boosts monthly cash flow by ${formatter.format(results.monthlyPaymentDiff)}/mo, while adding ~${formatter.format(results.totalInterestDiff)} in total interest if held full-term at this rate.`}
                </p>
              </div>

              {/* Monthly Breakdown */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                <h3 className="text-lg font-bold text-gray-900 mb-5">
                  {isZh ? '每月收支明细' : 'Monthly Breakdown'}
                </h3>

                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium text-gray-700">
                      {isZh ? '每月租金收入' : 'Rental Income'}
                    </span>
                    <span className="font-bold text-green-600">
                      +{formatter.format(values.rentalIncome)}
                    </span>
                  </div>

                  <div className="pl-4 space-y-2 border-l-2 border-gray-100">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">
                        {isZh
                          ? `房贷月供 (${values.loanTerm}年期 · 半年复利)`
                          : `Mortgage Payment (${values.loanTerm}yr · Semi-Annual)`}
                      </span>
                      <span className="text-red-500">
                        -{formatter.format(results.mortgagePayment)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">
                        {isZh ? 'Condo 物业管理费' : 'Condo Fee'}
                      </span>
                      <span className="text-red-500">-{formatter.format(values.condoFee)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">{isZh ? '地税' : 'Property Tax'}</span>
                      <span className="text-red-500">-{formatter.format(values.propertyTax)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">{isZh ? '房屋保险' : 'Insurance'}</span>
                      <span className="text-red-500">-{formatter.format(values.insurance)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">{isZh ? '维护备用金' : 'Maintenance'}</span>
                      <span className="text-red-500">-{formatter.format(values.maintenance)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">
                        {isZh
                          ? `空置备用金 (${values.vacancyRate}%)`
                          : `Vacancy Allowance (${values.vacancyRate}%)`}
                      </span>
                      <span className="text-red-500">
                        -{formatter.format(results.vacancyCost)}
                      </span>
                    </div>
                    {values.managementFee > 0 && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">
                          {isZh
                            ? `租赁代管费 (${values.managementFee}%)`
                            : `Property Management (${values.managementFee}%)`}
                        </span>
                        <span className="text-red-500">
                          -{formatter.format(results.managementCost)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-center p-3 bg-gray-900 text-white rounded-lg mt-4">
                    <span className="font-medium">
                      {isZh ? '净营业收入 NOI (未扣贷款)' : 'Net Operating Income (Monthly NOI)'}
                    </span>
                    <span className="font-bold">{formatter.format(results.monthlyNOI)}</span>
                  </div>
                </div>

                <p className="mt-4 pt-3 border-t border-gray-100 text-xs text-gray-500 leading-relaxed">
                  {isZh
                    ? '免责声明：房贷按加拿大法定半年复利公式测算，收益与现金流仅供参考，不构成投资、贷款或税务建议。注：若首付低于 20% 购买自住物业，实际需计入 CMHC 按揭违约保险（投资物业通常要求至少 20% 首付）。'
                    : 'Disclaimer: Mortgage payments use Canadian statutory semi-annual compounding. Projections are estimates only and do not constitute financial, mortgage, or tax advice. Note: Canadian investment properties generally require at least 20% down.'}
                </p>
              </div>

              <CalculatorLeadCard
                source="rental-calculator"
                summaryBadge={{
                  zh: `当前测算：${formatter.format(values.purchasePrice)} · ${values.loanTerm}年 · 月现金流 ${formatter.format(results.cashFlow)}`,
                  en: `Model: ${formatter.format(values.purchasePrice)} · ${values.loanTerm}yr · ${formatter.format(results.cashFlow)}/mo`,
                }}
                title={{
                  zh: '有具体看中的投资盘？发我帮你核对真实租金与现金流',
                  en: 'Have a specific GTA property in mind? Let me verify the real comps',
                }}
                subtitle={{
                  zh: '把地址或房源链接留给我，我结合周边近期出租成交、地税与物业费帮你复核这组账；如进入实地看房阶段，也可为你匹配对应区域的合作全职经纪。',
                  en: 'Share the address or listing link and I will verify recent lease comps, taxes, and fees against your numbers—and connect you with a vetted local REALTOR® when you are ready to tour.',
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
                  interestRate: `${values.interestRate}% (Semi-Annual)`,
                  loanTerm: `${values.loanTerm} yrs`,
                  rentalIncome: formatter.format(values.rentalIncome),
                  condoFee: formatter.format(values.condoFee),
                  propertyTax: formatter.format(values.propertyTax),
                  monthlyMortgage: formatter.format(results.mortgagePayment),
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
