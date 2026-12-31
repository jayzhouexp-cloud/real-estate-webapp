'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { WeChatModal } from '@/components/WeChatModal';
import { Calculator, Home, TrendingUp, CheckCircle, ArrowRight, Percent, MessageCircle, Calendar } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { SITE_CONFIG } from '@/config/site';

export default function IntroPage() {
  const { language } = useLanguage();
  const [wechatOpen, setWechatOpen] = useState(false);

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
                  {language === 'zh'
                    ? `${SITE_CONFIG.tradeName} · ${SITE_CONFIG.designation.zh} | ${SITE_CONFIG.brokerage}`
                    : `${SITE_CONFIG.tradeName} · ${SITE_CONFIG.designation.en} | ${SITE_CONFIG.brokerage}`}
                </span>
                <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight">
                  {SITE_CONFIG.tradeName} <span className="text-blue-500">.</span>
                </h1>
                <p className="text-xl md:text-2xl text-gray-300 font-light mt-4">
                  {language === 'zh'
                    ? '用数据看清大多伦多地区 (GTA) 的买房、卖房和投资选择。'
                    : 'Use data to make informed buying, selling, and investing decisions in the GTA.'}
                </p>
              </motion.div>
              
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 pt-4">
                <Link href="/tools/affordability" className="px-5 py-4 bg-white text-blue-900 rounded-xl font-bold text-lg hover:bg-blue-50 flex items-center justify-center gap-2">
                  <Calculator className="w-5 h-5" />
                  {language === 'zh' ? '算购房预算' : 'Check My Budget'}
                </Link>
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

              {/* Async Contact Strip (WeChat + Google Meet Booking) */}
              <div className="pt-2 space-y-2.5">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setWechatOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400" />
                    <span>{language === 'zh' ? '扫码加微信咨询' : 'Chat on WeChat'}</span>
                  </button>

                  {SITE_CONFIG.bookingUrl && (
                    <a
                      href={SITE_CONFIG.bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-semibold transition-colors"
                    >
                      <Calendar className="w-4 h-4 text-blue-300" />
                      <span>
                        {language === 'zh'
                          ? '预约 15 分钟视频通话 (Google Meet)'
                          : 'Book 15-Min Video Call (Google Meet)'}
                      </span>
                    </a>
                  )}
                </div>
                <p className="text-xs text-slate-300">
                  {SITE_CONFIG.availabilityNote[language]}
                </p>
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
                <img
                  src="/profile.jpg?v=2"
                  alt="Jay Zhou Profile"
                  className="w-full h-full object-cover object-[center_18%] origin-[50%_22%] scale-[1.16] -translate-x-[6%]"
                />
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

            <div className="grid md:grid-cols-2 gap-8">
              <Link href="/tools/affordability" className="group relative bg-slate-900 text-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all overflow-hidden">
                <div className="w-12 h-12 bg-blue-900 rounded-xl flex items-center justify-center mb-6">
                  <Calculator className="w-6 h-6 text-blue-100" />
                </div>
                <h3 className="text-2xl font-bold mb-2">
                  {language === 'zh' ? '购房预算计算器' : 'Home Affordability Calculator'}
                </h3>
                <p className="text-slate-200 mb-6">
                  {language === 'zh' ? '填入年薪、首付和车贷，估算能买多少钱的房子、月供和压力测试结果。无需注册。' : 'Estimate your price ceiling, mortgage payments and debt ratios using your income, down payment and debts. No signup required.'}
                </p>
                <span className="inline-flex items-center text-blue-200 font-semibold group-hover:translate-x-2 transition-transform">
                  {language === 'zh' ? '算算我能买多少' : 'Estimate My Budget'} <ArrowRight className="w-4 h-4 ml-2" />
                </span>
              </Link>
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
                    {language === 'zh' ? '即时 GTA 房屋估价报告' : 'Instant GTA Home Valuation'}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {language === 'zh'
                      ? '输入物业地址即可自动生成所属 GTA 城市市场基准与成交参考报告，同步发送至您的邮箱。'
                      : 'Enter your address to immediately generate an automated GTA market benchmark & valuation report sent straight to your inbox.'}
                  </p>
                  <span className="inline-flex items-center text-orange-600 font-semibold group-hover:translate-x-2 transition-transform">
                    {language === 'zh' ? '立即生成报告' : 'Get Instant Report'} <ArrowRight className="w-4 h-4 ml-2" />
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
                <h3 className="font-bold text-xl text-gray-900">{language === 'zh' ? '数据驱动 · 深耕 GTA' : 'Data-Driven · GTA Focus'}</h3>
                <p className="text-gray-600">{language === 'zh' ? '我不靠猜测。结合大多伦多地区 MLS 真实成交、租金现金流与退税政策，帮您算清每一笔账。' : "I don't guess. I combine GTA MLS comparable data, rental cash-flow math, and rebate rules to guide every decision."}</p>
              </div>
              <div className="space-y-3">
                <h3 className="font-bold text-xl text-gray-900">{language === 'zh' ? '零推销压力' : 'No-Pressure Advisory'}</h3>
                <p className="text-gray-600">{language === 'zh' ? '先算清账、看清风险，绝不催促下单。适合喜欢独立思考、希望把数字看明白的买家与房主。' : 'Run the numbers first and see the risks clearly—zero pressure to buy or sell before you are ready.'}</p>
              </div>
              <div className="space-y-3">
                <h3 className="font-bold text-xl text-gray-900">{language === 'zh' ? '亲自跟进 · 晚间与周末灵活沟通' : 'Personal Guidance · Evenings & Weekends'}</h3>
                <p className="text-gray-600">{language === 'zh' ? '每份估价与看房需求均由我本人亲自处理。微信与邮件随时留言，工作日傍晚及周末均可视频或看房。' : 'Every valuation and inquiry is handled personally by me, with flexible weekday evening and weekend availability.'}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Async Conversion Section */}
        <section className="py-16 bg-slate-900 text-white">
          <div className="max-w-4xl mx-auto px-4 text-center space-y-5">
            <h2 className="text-2xl md:text-3xl font-bold">
              {language === 'zh'
                ? '不确定从哪里开始？先聊聊你的需求'
                : "Not sure where to start? Let's run the numbers together"}
            </h2>
            <p className="text-slate-300 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
              {language === 'zh'
                ? '无论是 GTA 首套自住、换房卖房，还是投资房现金流测算，都欢迎随时加微信留言或预约晚间/周末 15 分钟视频交流。'
                : 'Whether you are buying your first GTA home, selling, or analyzing an investment property, message me on WeChat anytime or book a 15-minute evening/weekend video call.'}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setWechatOpen(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{language === 'zh' ? '扫码加微信' : 'Scan WeChat QR'}</span>
              </button>

              {SITE_CONFIG.bookingUrl && (
                <a
                  href={SITE_CONFIG.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{language === 'zh' ? '预约 Google Meet 视频通话' : 'Book Google Meet Video Call'}</span>
                </a>
              )}

              <Link
                href="/tools/home-valuation"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-slate-600 hover:bg-slate-800 text-slate-100 font-semibold transition-colors"
              >
                <span>{language === 'zh' ? '获取即时房屋市场报告' : 'Get Instant Property Report'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <WeChatModal open={wechatOpen} onClose={() => setWechatOpen(false)} />
    </div>
  );
}
