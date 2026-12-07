"use client";

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircle, Calendar, ArrowLeft, MessageCircle, BarChart3, TrendingUp, FileDown } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { SITE_CONFIG } from '@/config/site';
import { WeChatModal } from '@/components/WeChatModal';
import { matchGtaMarketBenchmark, GTA_MARKET_BENCHMARKS_META } from '@/data/gtaMarketBenchmarks';
import type { AutomatedValuationReport } from '@/lib/valuationEngine';

interface SuccessStepProps {
  intent?: string;
  address?: string;
  email?: string;
  name?: string;
  valuation?: AutomatedValuationReport | null;
}

const cadFormatter = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  maximumFractionDigits: 0,
});

export function SuccessStep({ intent, address, email, name, valuation }: SuccessStepProps) {
  const { language } = useLanguage();
  const [wechatOpen, setWechatOpen] = useState(false);

  const reportMode = intent === 'sell' ? 'seller' : 'buyer';
  const pdfDownloadUrl = address
    ? `/api/report/download?${new URLSearchParams({
        address,
        mode: reportMode,
        lang: language,
        email: email || 'client@jayzhou.ca',
        ...(name ? { name } : {}),
      }).toString()}`
    : null;

  const fallbackMatch = matchGtaMarketBenchmark(address);
  const cityLabel = valuation?.city[language] || fallbackMatch.benchmark.city[language];
  const isExactCity = valuation ? valuation.isExactCityMatch : fallbackMatch.isExactCityMatch;
  const benchmark = valuation?.benchmark || fallbackMatch.benchmark;
  const hasMlsComps =
    valuation?.mode === 'mls-comps' &&
    valuation.comps.length > 0 &&
    Boolean(valuation.estimateLow) &&
    Boolean(valuation.estimateHigh);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 md:p-10 w-full max-w-2xl mx-auto text-center"
      >
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle className="w-9 h-9 text-green-600" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-3">
          {language === 'zh' ? '评估报告已生成！' : 'Your Market Report Is Ready!'}
        </h2>

        <p className="text-base text-gray-600 mb-6 leading-relaxed">
          {language === 'zh' ? (
            <>
              {address ? `目标物业：${address}。` : ''}
              系统已同步把完整报告发送至{' '}
              {email ? <strong className="text-gray-900">{email}</strong> : '您的邮箱'}。
            </>
          ) : (
            <>
              {address ? `Property: ${address}. ` : ''}
              A copy of this automated report has also been sent to{' '}
              {email ? <strong className="text-gray-900">{email}</strong> : 'your inbox'}.
            </>
          )}
        </p>

        {/* Live Automated MLS Comps Report (when Repliers/PropTx is active) */}
        {hasMlsComps && valuation && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 mb-6 text-left">
            <div className="flex items-center gap-2 text-blue-700 font-bold text-xs uppercase tracking-wide mb-1">
              <TrendingUp className="w-4 h-4" />
              <span>{language === 'zh' ? '自动估算市场价值区间' : 'Automated Comparable Estimate'}</span>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
              {cadFormatter.format(valuation.estimateLow!)} – {cadFormatter.format(valuation.estimateHigh!)}
            </div>
            <p className="text-xs sm:text-sm text-slate-700 mb-4">{valuation.summary[language]}</p>

            <div className="overflow-x-auto rounded-xl border border-blue-200 bg-white">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">{language === 'zh' ? '可比成交地址' : 'Address'}</th>
                    <th className="px-3 py-2.5 font-semibold">{language === 'zh' ? '成交日期' : 'Date'}</th>
                    <th className="px-3 py-2.5 font-semibold">{language === 'zh' ? '成交价' : 'Sold Price'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {valuation.comps.map((comp, idx) => (
                    <tr key={`${comp.address}-${idx}`}>
                      <td className="px-3 py-2.5 font-medium text-slate-900">
                        <div>{comp.address}</div>
                        {comp.notes && <div className="text-xs text-slate-500">{comp.notes}</div>}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">{comp.soldDate || '—'}</td>
                      <td className="px-3 py-2.5 font-bold text-blue-700 whitespace-nowrap">
                        {cadFormatter.format(comp.soldPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Automated GTA City Market Benchmark Card */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 mb-6 text-left">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm sm:text-base">
              <BarChart3 className="w-5 h-5 text-blue-600 shrink-0" />
              <span>
                {language === 'zh'
                  ? `区域市场参考：${cityLabel}`
                  : `Local Market Reference: ${cityLabel}`}
              </span>
            </div>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-semibold">
              {isExactCity
                ? language === 'zh'
                  ? '已匹配所在城市'
                  : 'City Matched'
                : GTA_MARKET_BENCHMARKS_META.period[language]}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 text-center">
            <div className="bg-white rounded-xl p-3 border border-slate-200">
              <div className="text-xs text-slate-500">{language === 'zh' ? '独立屋均价' : 'Detached Avg'}</div>
              <div className="text-sm sm:text-base font-bold text-slate-900 mt-1">
                {cadFormatter.format(benchmark.detachedAvg)}
              </div>
            </div>
            <div className="bg-white rounded-xl p-3 border border-slate-200">
              <div className="text-xs text-slate-500">{language === 'zh' ? '镇屋均价' : 'Townhouse Avg'}</div>
              <div className="text-sm sm:text-base font-bold text-slate-900 mt-1">
                {cadFormatter.format(benchmark.townhouseAvg)}
              </div>
            </div>
            <div className="bg-white rounded-xl p-3 border border-slate-200">
              <div className="text-xs text-slate-500">{language === 'zh' ? '公寓均价' : 'Condo Avg'}</div>
              <div className="text-sm sm:text-base font-bold text-slate-900 mt-1">
                {cadFormatter.format(benchmark.condoAvg)}
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              {language === 'zh'
                ? `平均挂牌天数：约 ${benchmark.avgDaysOnMarket} 天`
                : `Avg. Days on Market: ~${benchmark.avgDaysOnMarket} days`}
            </span>
            <span>
              {language === 'zh'
                ? `同比参考变化：${benchmark.yoyChangePct > 0 ? '+' : ''}${benchmark.yoyChangePct}%`
                : `YoY Reference: ${benchmark.yoyChangePct > 0 ? '+' : ''}${benchmark.yoyChangePct}%`}
            </span>
          </div>

          <p className="mt-2.5 pt-2.5 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
            {valuation?.summary[language] || benchmark.note[language]}
          </p>
        </div>

        <div className="bg-blue-50 p-5 rounded-xl border border-blue-100 text-left space-y-1.5 mb-7">
          <p className="text-blue-900 font-semibold text-sm sm:text-base">
            {language === 'zh' ? '需要针对您门牌号的挂牌/出价建议？' : 'Planning to buy or sell soon?'}
          </p>
          <p className="text-blue-800 text-sm leading-relaxed">
            {language === 'zh'
              ? '欢迎随时加我微信或预约傍晚/周末 15 分钟视频通话，我会结合您房屋的具体装修、占地与学区情况进一步聊。全程零推销压力。'
              : 'Add me on WeChat or book an evening/weekend 15-minute video call to discuss upgrades, lot specifics, and timing—with zero sales pressure.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3">
          {pdfDownloadUrl && (
            <a
              href={pdfDownloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold rounded-xl transition-colors shadow-md"
            >
              <FileDown className="w-4 h-4" />
              {language === 'zh' ? '下载 5 页实景 PDF 估价报告' : 'Download 5-Page Visual PDF Report'}
            </a>
          )}

          <button
            type="button"
            onClick={() => setWechatOpen(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            {language === 'zh' ? '扫码加微信交流' : 'Add on WeChat'}
          </button>

          {SITE_CONFIG.bookingUrl && (
            <a
              href={SITE_CONFIG.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors"
            >
              <Calendar className="w-4 h-4" />
              {language === 'zh' ? '预约 15 分钟视频通话' : 'Book a 15-Min Video Call'}
            </a>
          )}

          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {language === 'zh' ? '返回首页查看更多工具' : 'Back to Home & Tools'}
          </Link>
        </div>
      </motion.div>

      <WeChatModal open={wechatOpen} onClose={() => setWechatOpen(false)} />
    </>
  );
}
