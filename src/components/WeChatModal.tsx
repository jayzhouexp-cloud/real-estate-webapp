"use client";

import { useEffect, useState } from 'react';
import { X, Calendar, Copy, Check, Mail } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { SITE_CONFIG } from '@/config/site';

interface WeChatModalProps {
  open: boolean;
  onClose: () => void;
}

export function WeChatModal({ open, onClose }: WeChatModalProps) {
  const { language } = useLanguage();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyId = async () => {
    if (!SITE_CONFIG.wechatId) return;
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.wechatId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={language === 'zh' ? '微信扫码联系 Jay Zhou' : 'Add Jay Zhou on WeChat'}
    >
      <div
        className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 sm:p-8 text-center text-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={language === 'zh' ? '关闭弹窗' : 'Close dialog'}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
          {language === 'zh' ? '扫码加 Jay 微信' : 'Scan to Add Jay on WeChat'}
        </h3>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
          {language === 'zh'
            ? '平时随时留言，工作日午休/傍晚及周末第一时间回复，绝无推销骚扰。'
            : 'Message anytime—I reply during breaks, weekday evenings, and weekends with zero sales pressure.'}
        </p>

        <div className="my-5 inline-flex items-center justify-center p-3 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <img
            src={SITE_CONFIG.wechatQrPath}
            alt={language === 'zh' ? 'Jay Zhou 微信二维码' : 'Jay Zhou WeChat QR Code'}
            className="w-56 h-56 sm:w-64 sm:h-64 object-contain rounded-lg"
          />
        </div>

        {SITE_CONFIG.wechatId && (
          <div className="mb-4 flex items-center justify-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm">
            <span className="text-slate-600">
              {language === 'zh' ? '微信号：' : 'WeChat ID: '}
              <strong className="text-slate-900">{SITE_CONFIG.wechatId}</strong>
            </span>
            <button
              type="button"
              onClick={handleCopyId}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? (language === 'zh' ? '已复制' : 'Copied') : language === 'zh' ? '复制' : 'Copy'}</span>
            </button>
          </div>
        )}

        <div className="space-y-3">
          {SITE_CONFIG.bookingUrl && (
            <a
              href={SITE_CONFIG.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors"
            >
              <Calendar className="w-4 h-4" />
              {language === 'zh'
                ? '或直接预约 15 分钟 Google Meet 视频通话'
                : 'Or Book a 15-Min Google Meet Call'}
            </a>
          )}

          <a
            href={`mailto:${SITE_CONFIG.leadEmail}`}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-sm transition-colors"
          >
            <Mail className="w-4 h-4 text-slate-500" />
            {SITE_CONFIG.leadEmail}
          </a>
        </div>

        <p className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-500">
          {SITE_CONFIG.tradeName}, {SITE_CONFIG.designation[language]} | {SITE_CONFIG.brokerage}
        </p>
      </div>
    </div>
  );
}
