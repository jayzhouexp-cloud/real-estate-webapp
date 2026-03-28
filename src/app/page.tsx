'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Calculator, Home, TrendingUp, CheckCircle, ArrowRight, Percent } from 'lucide-react';

export default function IntroPage() {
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
                  Real Estate Professional
                </span>
                <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight">
                  Jay Zhou <span className="text-blue-500">.</span>
                </h1>
                <p className="text-xl md:text-2xl text-gray-300 font-light mt-4">
                  Data-driven real estate strategies for investors and homeowners in Ontario.
                </p>
              </motion.div>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link 
                  href="/tools/home-valuation" 
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 group"
                >
                  Get Home Valuation
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link 
                  href="/tools/hst-rebate" 
                  className="px-8 py-4 bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-sm text-white rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2"
                >
                  HST Rebate Calculator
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
                {/* Replace with actual image */}
                <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center text-gray-500">
                  <span className="text-lg">Jay Zhou Profile</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Tools Section */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Smart Tools for Smart Decisions</h2>
              <p className="text-gray-600">
                Whether you're buying your first rental property or selling your family home, use my proprietary tools to get the numbers right.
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
                  <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">Rental Property Calculator</h3>
                  <p className="text-gray-600 mb-6">
                    Calculate cash flow, cap rate, and ROI instantly. Factor in vacancy, maintenance, and property management fees to see the real profit potential.
                  </p>
                  <span className="inline-flex items-center text-blue-600 font-semibold group-hover:translate-x-2 transition-transform">
                    Start Calculating <ArrowRight className="w-4 h-4 ml-2" />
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
                  <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">Instant Home Valuation</h3>
                  <p className="text-gray-600 mb-6">
                    Get a real-time estimate of your property's value based on recent sales in your neighborhood. Perfect for sellers and refinancing.
                  </p>
                  <span className="inline-flex items-center text-orange-600 font-semibold group-hover:translate-x-2 transition-transform">
                    Get Free Estimate <ArrowRight className="w-4 h-4 ml-2" />
                  </span>
                </div>
              </Link>

              {/* Tool 3: HST Rebate Calculator */}
              <Link href="/tools/hst-rebate" className="group relative bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all border border-gray-100 overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Percent className="w-32 h-32 text-emerald-600" />
                </div>
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <Percent className="w-6 h-6 text-emerald-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-emerald-600 transition-colors">HST Rebate Calculator</h3>
                  <p className="text-gray-600 mb-6">
                    Buying a new build in Ontario? Instantly calculate your precise GST/PST rebates based on the new 2025/2026 rules and see your true net cost.
                  </p>
                  <span className="inline-flex items-center text-emerald-600 font-semibold group-hover:translate-x-2 transition-transform">
                    Calculate Rebate <ArrowRight className="w-4 h-4 ml-2" />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* Bio / Trust Section */}
        <section className="py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Why Work With Jay Zhou?</h2>
            <div className="grid md:grid-cols-3 gap-8 text-left">
              <div className="space-y-3">
                <h3 className="font-bold text-xl text-gray-900">Data-Driven</h3>
                <p className="text-gray-600">I don't guess. I use market data, rental analytics, and neighborhood trends to guide your decisions.</p>
              </div>
              <div className="space-y-3">
                <h3 className="font-bold text-xl text-gray-900">Investor Focused</h3>
                <p className="text-gray-600">Specializing in multi-family and investment properties. I understand cap rates, cash flow, and appreciation.</p>
              </div>
              <div className="space-y-3">
                <h3 className="font-bold text-xl text-gray-900">Full Service</h3>
                <p className="text-gray-600">From staging to closing, my team handles every detail to ensure a smooth transaction.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
