"use client";

import { useState } from 'react';
import { MessageCircle, Calendar, Send, CheckCircle2, AlertCircle, Mail } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { SITE_CONFIG } from '@/config/site';
import { WeChatModal } from '@/components/WeChatModal';

interface CalculatorLeadCardProps {
  source: 'hst-rebate' | 'rental-calculator' | 'affordability';
  title: { zh: string; en: string };
  subtitle: { zh: string; en: string };
  ctaLabel: { zh: string; en: string };
  notesPlaceholder: { zh: string; en: string };
  summaryBadge: { zh: string; en: string };
  context: Record<string, string | number | boolean | undefined>;
}

export function CalculatorLeadCard({
  source,
  title,
  subtitle,
  ctaLabel,
  notesPlaceholder,
  summaryBadge,
  context,
}: CalculatorLeadCardProps) {
  const { language } = useLanguage();
  const [wechat, setWechat] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [wechatOpen, setWechatOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!wechat.trim() && !email.trim()) {
      setError(
        language === 'zh'
          ? '请至少填写微信号或电子邮箱中的一项。'
          : 'Please enter at least your WeChat ID or email address.'
      );
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source,
          language,
          wechat: wechat.trim(),
          email: email.trim(),
          notes: notes.trim(),
          website,
          context,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(
          result.error ||
            (language === 'zh'
              ? '提交失败，请稍后重试或直接扫码加微信。'
              : 'Submission failed. Please try again or scan the WeChat QR code.')
        );
        return;
      }

      setSubmitted(true);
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
    <>
      <div className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 text-slate-800">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold mb-3">
          <span>{summaryBadge[language]}</span>
        </div>

        <h4 className="text-lg sm:text-xl font-bold text-slate-900">{title[language]}</h4>
        <p className="text-sm text-slate-600 mt-1 leading-relaxed">{subtitle[language]}</p>

        {submitted ? (
          <div className="mt-5 p-4 sm:p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-sm leading-relaxed">
                <p className="font-bold">
                  {source === 'affordability' ? (language === 'zh' ? '已收到你的咨询。' : 'Your inquiry was received.') : language === 'zh'
                    ? '已收到你的测算数据与联系方式！'
                    : 'Received your calculation & contact info!'}
                </p>
                <p className="mt-1 text-emerald-800">
                  {source === 'affordability' ? (language === 'zh' ? 'Jay 会按你留下的联系方式回复。你也可以加微信或预约视频咨询。' : 'Jay will use your preferred contact details to reply. You can also use WeChat or book a call.') : language === 'zh'
                    ? '我会在今晚/24 小时内结合你刚才算好的这组参数整理回复你。也可以直接扫码加微信或预约晚间视频沟通：'
                    : 'I will review your exact numbers and reply within 24 hours. You can also add me on WeChat or book an evening video call:'}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setWechatOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                {language === 'zh' ? '扫码加微信' : 'Scan WeChat QR'}
              </button>
              {SITE_CONFIG.bookingUrl && (
                <a
                  href={SITE_CONFIG.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
                >
                  <Calendar className="w-4 h-4" />
                  {language === 'zh' ? '预约 15 分钟视频聊这组数据' : 'Book 15-Min Video Call'}
                </a>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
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

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="relative">
                <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
                <input
                  type="text"
                  value={wechat}
                  onChange={(e) => setWechat(e.target.value)}
                  placeholder={language === 'zh' ? '微信号（推荐，方便发资料）' : 'WeChat ID (Recommended)'}
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 placeholder-slate-400"
                />
              </div>

              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-600" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={language === 'zh' ? '电子邮箱（接收清单/分析）' : 'Email Address'}
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 placeholder-slate-400"
                />
              </div>
            </div>

            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={notesPlaceholder[language]}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 placeholder-slate-400"
            />

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-sm font-bold transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>
                  {loading
                    ? language === 'zh'
                      ? '正在提交...'
                      : 'Sending...'
                    : ctaLabel[language]}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setWechatOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{language === 'zh' ? '直接扫码加微信' : 'Scan WeChat QR'}</span>
              </button>

              {SITE_CONFIG.bookingUrl && (
                <a
                  href={SITE_CONFIG.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-semibold transition-colors"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{language === 'zh' ? '预约 15 分钟视频聊这组数据' : 'Book 15-Min Video Call'}</span>
                </a>
              )}
            </div>
          </form>
        )}
      </div>

      <WeChatModal open={wechatOpen} onClose={() => setWechatOpen(false)} />
    </>
  );
}
