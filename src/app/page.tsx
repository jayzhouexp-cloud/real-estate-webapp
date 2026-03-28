'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Calculator, Home, TrendingUp, CheckCircle, ArrowRight, Percent } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function IntroPage() {
  const { language } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-white font-sans">
      <Header />

      <main className="flex-grow">
        {/* Hero Section */}
        <div className="relative bg-slate-900 text-white overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-800 to-transparent z-10" />
          <div className="absolute inset-0 z-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center" />
          
          <div className="relative z-20 max-w-7xl mx-auto px-4 py-24 md:py-32 flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <span className="inline-block py-1 px-3 rounded-full bg-blue-500/20 text-blue-300 text-sm font-semibold mb-4 border border-blue-500/30">
                  {language === 'zh' ? '房地产专家' : 'Real Estate Professional'}
                </span>
                <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight">
                  {language === 'zh' ? 'Jay Zhou' : 'Jay Zhou'} <span className="text-blue-500">.</span>
                </h1>
                <p className="text-xl md:text-2xl text-gray-300 font-light mt-4">
                  {language === 'zh' ? '为安大略省的投资者和房主提供基于数据的房地产策略。' : 'Data-driven real estate strategies for investors and homeowners in Ontario.'}
                </p>
              </motion.div>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link 
                  href="/tools/home-valuation" 
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 group"
                >
                  {language === 'zh' ? '获取房屋估价' : 'Get Home Valuation'}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link 
                  href="/tools/hst-rebate" 
                  className="relative px-8 py-4 bg-emerald-600 hover:bg-emerald-700 shadow-[0_0_20px_rgba(16,185,129,0.4)] border border-emerald-500 text-white rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2"
                >
                  <div className="absolute -top-4 -right-2 bg-rose-500 text-white text-xs font-bold px-3 py-1 rounded-full animate-bounce shadow-lg border-2 border-slate-900 whitespace-nowrap">
                    {language === 'zh' ? '🔥 2026新房政策' : '🔥 2026 New Build Policy'}
                  </div>
                  {language === 'zh' ? 'HST退税计算器' : 'HST Rebate Calculator'}
                </Link>
              </div>
            </div>

            {/* Profile Image Placeholder */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="flex-1 flex justify-center md:justify-end"
            >
              <div className="relative w-72 h-72 md:w-96 md:h-96 rounded-full border-4 border-white/10 overflow-hidden shadow-2xl bg-gray-800">
                <img src="/profile.jpg" alt="Jay Zhou Profile" className="w-full h-full object-cover" />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Tools Section */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{language === 'zh' ? '智能工具助您明智决策' : 'Smart Tools for Smart Decisions'}</h2>
              <p className="text-gray-600">
                {language === 'zh' ? '无论您是购买第一套投资物业还是出售您的家庭住宅，使用我的独家工具来获取精确的数据。' : "Whether you're buying your first rental property or selling your family home, use my proprietary tools to get the numbers right."}
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Tool 1: Rental Calculator */}
              <Link href="/tools/rental-calculator" className="group relative bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all border border-gray-100 overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Calculator className="w-32 h-32 text-blue-600" />
                </div>
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <TrendingUp className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {language === 'zh' ? '租金回报计算器' : 'Rental Property Calculator'}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {language === 'zh' ? '即时计算现金流、资本化率和投资回报率。将空置率、维护和物业管理费考虑在内，看清真实的利润潜力。' : 'Calculate cash flow, cap rate, and ROI instantly. Factor in vacancy, maintenance, and property management fees to see the real profit potential.'}
                  </p>
                  <span className="inline-flex items-center text-blue-600 font-semibold group-hover:translate-x-2 transition-transform">
                    {language === 'zh' ? '开始计算' : 'Start Calculating'} <ArrowRight className="w-4 h-4 ml-2" />
                  </span>
                </div>
              </Link>

              {/* Tool 2: Home Valuation */}
              <Link href="/tools/home-valuation" className="group relative bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all border border-gray-100 overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Home className="w-32 h-32 text-orange-600" />
                </div>
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <CheckCircle className="w-6 h-6 text-orange-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">
                    {language === 'zh' ? '即时房屋估价' : 'Instant Home Valuation'}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {language === 'zh' ? '根据您所在社区的近期销售情况，获取您的房产价值的实时估算。完美适用于卖家和再融资。' : "Get a real-time estimate of your property's value based on recent sales in your neighborhood. Perfect for sellers and refinancing."}
                  </p>
                  <span className="inline-flex items-center text-orange-600 font-semibold group-hover:translate-x-2 transition-transform">
                    {language === 'zh' ? '获取免费估价' : 'Get Free Estimate'} <ArrowRight className="w-4 h-4 ml-2" />
                  </span>
                </div>
              </Link>

              {/* Tool 3: HST Rebate Calculator */}
              <Link href="/tools/hst-rebate" className="group relative bg-emerald-50/50 rounded-2xl p-8 shadow-md hover:shadow-2xl transition-all border-2 border-emerald-400 overflow-hidden transform hover:-translate-y-1">
                <div className="absolute top-0 right-0 bg-rose-500 text-white text-xs font-bold px-4 py-1.5 rounded-bl-xl z-20 shadow-sm">
                  {language === 'zh' ? '🔥 2026新房政策' : '🔥 2026 New Build Policy'}
                </div>
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Percent className="w-32 h-32 text-emerald-600" />
                </div>
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <Percent className="w-6 h-6 text-emerald-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-emerald-600 transition-colors">
                    {language === 'zh' ? 'HST退税计算器' : 'HST Rebate Calculator'}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {language === 'zh' ? '在安大略省购买新房？根据2025/2026年新规即时计算您的精确GST/PST退税，并查看您的真实净成本。' : 'Buying a new build in Ontario? Instantly calculate your precise GST/PST rebates based on the new 2025/2026 rules and see your true net cost.'}
                  </p>
                  <span className="inline-flex items-center text-emerald-600 font-semibold group-hover:translate-x-2 transition-transform">
                    {language === 'zh' ? '计算退税' : 'Calculate Rebate'} <ArrowRight className="w-4 h-4 ml-2" />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* Bio / Trust Section */}
        <section className="py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">{language === 'zh' ? '为何选择与Jay Zhou合作？' : 'Why Work With Jay Zhou?'}</h2>
            <div className="grid md:grid-cols-3 gap-8 text-left">
              <div className="space-y-3">
                <h3 className="font-bold text-xl text-gray-900">{language === 'zh' ? '数据驱动' : 'Data-Driven'}</h3>
                <p className="text-gray-600">{language === 'zh' ? '我不靠猜测。我利用市场数据、租金分析和社区趋势来指导您的决策。' : "I don't guess. I use market data, rental analytics, and neighborhood trends to guide your decisions."}</p>
              </div>
              <div className="space-y-3">
                <h3 className="font-bold text-xl text-gray-900">{language === 'zh' ? '聚焦投资' : 'Investor Focused'}</h3>
                <p className="text-gray-600">{language === 'zh' ? '专注于多户住宅和投资物业。我深谙资本化率、现金流和增值。' : 'Specializing in multi-family and investment properties. I understand cap rates, cash flow, and appreciation.'}</p>
              </div>
              <div className="space-y-3">
                <h3 className="font-bold text-xl text-gray-900">{language === 'zh' ? '全方位服务' : 'Full Service'}</h3>
                <p className="text-gray-600">{language === 'zh' ? '从房屋布置到交接，我的团队会处理每一个细节，确保交易顺利进行。' : 'From staging to closing, my team handles every detail to ensure a smooth transaction.'}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
