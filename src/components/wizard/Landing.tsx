import { motion } from 'framer-motion';
import { Home, DollarSign } from 'lucide-react';
import { WizardStep } from '../WizardStep';
import { useLanguage } from '@/context/LanguageContext';

interface LandingProps {
  onSelect: (intent: 'buy' | 'sell' | 'both') => void;
}

export function Landing({ onSelect }: LandingProps) {
  const { language } = useLanguage();
  return (
    <WizardStep showBack={false}>
      <div className="mb-8">
        <div className="flex justify-between text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
          <span>{language === 'zh' ? '第 1 步，共 3 步' : 'Step 1 of 3'}</span>
          <span>{language === 'zh' ? '开始' : 'Start'}</span>
        </div>
        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '33%' }}
            className="h-full bg-orange-500 rounded-full"
          />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mt-6 text-center">
          {language === 'zh' ? 'GTA 房产市场评估报告' : 'GTA Automated Property Report'}
        </h2>
        <p className="text-gray-600 text-center mt-2 max-w-lg mx-auto">
          {language === 'zh' ? (
            <>
              只需<span className="font-bold text-orange-600">输入物业地址</span>，系统将自动匹配所在 GTA 城市市场基准与成交参考并即时生成报告。
            </>
          ) : (
            <>
              Simply <span className="font-bold text-orange-600">enter your property address</span> to unlock an instant GTA market benchmark & valuation report.
            </>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button
          type="button"
          onClick={() => onSelect('buy')}
          className="group flex flex-col items-center justify-center p-8 bg-white border-2 border-orange-500 rounded-2xl hover:bg-orange-50 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg"
        >
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-orange-200 transition-colors">
            <Home className="w-8 h-8 text-orange-600" />
          </div>
          <span className="text-xl font-bold text-gray-800 group-hover:text-orange-700">
            {language === 'zh' ? '买房参考估价' : 'Estimate a Purchase'}
          </span>
          <span className="text-sm text-gray-500 mt-2">
            {language === 'zh' ? '下 Offer 前核对区域市场行情' : 'Check local market pricing before offering'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelect('sell')}
          className="group flex flex-col items-center justify-center p-8 bg-white border-2 border-orange-500 rounded-2xl hover:bg-orange-50 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg"
        >
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-orange-200 transition-colors">
            <DollarSign className="w-8 h-8 text-orange-600" />
          </div>
          <span className="text-xl font-bold text-gray-800 group-hover:text-orange-700">
            {language === 'zh' ? '我的房屋估价' : 'Value My Home'}
          </span>
          <span className="text-sm text-gray-500 mt-2">
            {language === 'zh' ? '考虑卖房、换房或再融资' : 'Thinking of selling, upgrading, or refinancing'}
          </span>
        </button>
      </div>

      <div className="mt-8 flex flex-col items-center gap-2.5 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500" />
          <span>{language === 'zh' ? '全自动即时出报告 · 网页与邮箱同步送达' : 'Instant automated report · Delivered on-screen & by email'}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500" />
          <span>{language === 'zh' ? '零义务、无推销压力 · 需要精聊随时加微信' : 'Zero obligation or sales pressure'}</span>
        </div>
      </div>
    </WizardStep>
  );
}
