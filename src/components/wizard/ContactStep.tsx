import { useState } from 'react';
import { WizardStep } from '../WizardStep';
import { useLanguage } from '@/context/LanguageContext';
import type { AutomatedValuationReport } from '@/lib/valuationEngine';
import { User, Mail, Phone, MessageSquare, Clock, Sparkles, AlertCircle } from 'lucide-react';

interface ContactProps {
  intent: string;
  address: string;
  onSubmit: (
    data: {
      name: string;
      email: string;
      phone: string;
      wechat: string;
      preferredTime: string;
    },
    valuation: AutomatedValuationReport | null
  ) => void;
  onBack: () => void;
}

const PREFERRED_TIMES = [
  { value: 'wechat_email', zh: '微信或邮件发送报告即可（无需电话）', en: 'Send via WeChat or Email only (no call needed)' },
  { value: 'weekday_evening', zh: '工作日傍晚 18:30–21:00 视频/通话', en: 'Weekday evening (6:30–9:00 PM) video/call' },
  { value: 'weekend', zh: '周末视频/通话或看房沟通', en: 'Weekend video/call' },
] as const;

export function ContactStep({ intent, address, onSubmit, onBack }: ContactProps) {
  const { language } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [wechat, setWechat] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredTime, setPreferredTime] = useState<string>('wechat_email');
  const [website, setWebsite] = useState(''); // honeypot
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'home-valuation',
          language,
          name,
          email,
          wechat,
          phone,
          preferredTime,
          website,
          context: {
            intent,
            address,
          },
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(
          result.error ||
            (language === 'zh'
              ? '提交失败，请检查邮箱格式或稍后再试。'
              : 'Submission failed. Please check your email and try again.')
        );
        return;
      }

      onSubmit(
        { name, email, phone, wechat, preferredTime },
        (result.valuation as AutomatedValuationReport | undefined) || null
      );
    } catch {
      setError(
        language === 'zh'
          ? '网络异常，请稍后再试。'
          : 'Network error. Please try again in a moment.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <WizardStep
      title={language === 'zh' ? '报告发送到哪里？' : 'Where should we send your report?'}
      subtitle={
        language === 'zh'
          ? '填写邮箱后，系统将立刻为您生成并发送该物业所在的市场评估报告。'
          : 'Enter your email to immediately unlock and receive the automated GTA market report.'
      }
      onBack={onBack}
    >
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 mb-8 text-left">
        <div className="flex items-center gap-2 text-blue-700 font-semibold text-sm mb-2">
          <Sparkles className="w-5 h-5 shrink-0" />
          <span>
            {language === 'zh' ? '即将为您自动生成市场报告' : 'Ready to Generate Automated Report'}
          </span>
        </div>
        <p className="text-gray-900 font-bold text-base md:text-lg break-words">
          {address}
        </p>
        <p className="text-sm text-gray-600 mt-1">
          {language === 'zh'
            ? '提交后网页与邮箱将同时收到市场参考报告；如有实际买卖需要，随时加微信进一步精算。'
            : 'Your automated report will appear right here and be emailed to you immediately.'}
        </p>
      </div>

      {error && (
        <div className="max-w-md mx-auto mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-4">
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />

        <div className="relative group">
          <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-blue-600 transition-colors" />
          <input
            type="text"
            placeholder={language === 'zh' ? '您的称呼（选填）' : 'Your Name (Optional)'}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all placeholder-gray-400 text-gray-900 font-medium"
          />
        </div>

        <div className="relative group">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-blue-600 transition-colors" />
          <input
            required
            type="email"
            placeholder={language === 'zh' ? '电子邮箱（必填，接收完整报告）' : 'Email Address (Required for report)'}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all placeholder-gray-400 text-gray-900 font-medium"
          />
        </div>

        <div className="relative group">
          <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-emerald-600 transition-colors" />
          <input
            type="text"
            placeholder={language === 'zh' ? '微信号（推荐填写，方便进一步交流）' : 'WeChat ID (Recommended)'}
            value={wechat}
            onChange={(e) => setWechat(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-300 rounded-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none transition-all placeholder-gray-400 text-gray-900 font-medium"
          />
        </div>

        <div className="relative group">
          <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-blue-600 transition-colors" />
          <input
            type="tel"
            placeholder={language === 'zh' ? '电话号码（选填）' : 'Phone Number (Optional)'}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all placeholder-gray-400 text-gray-900 font-medium"
          />
        </div>

        <div className="relative group">
          <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
          <select
            value={preferredTime}
            onChange={(e) => setPreferredTime(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all text-gray-900 font-medium bg-white"
          >
            {PREFERRED_TIMES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {language === 'zh' ? opt.zh : opt.en}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-bold py-4 rounded-xl text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {language === 'zh' ? '正在生成报告...' : 'Generating Report...'}
            </>
          ) : (
            language === 'zh' ? '立即获取市场评估报告' : 'Get Instant Market Report'
          )}
        </button>

        <p className="text-xs text-gray-400 text-center mt-4 leading-relaxed">
          {language === 'zh'
            ? '提交即表示您同意我通过您预留的联系方式发送本次报告及必要答疑。绝不群发垃圾信息，无任何强制代理义务。'
            : 'By submitting, you consent to receive your requested report and follow-up via the contact details provided. No spam, no obligation.'}
        </p>
      </form>
    </WizardStep>
  );
}
