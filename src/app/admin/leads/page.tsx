'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Lock,
  RefreshCw,
  Search,
  Database,
  HardDrive,
  Copy,
  Check,
  Mail,
  Phone,
  MessageCircle,
  Clock,
  Trash2,
  Save,
  LogOut,
  AlertCircle,
} from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import type { LeadRecord, LeadStatus } from '@/lib/leadStore';

const PASSCODE_STORAGE_KEY = 'jay-leads-admin-passcode';

const SOURCE_LABELS: Record<string, { label: string; color: string }> = {
  'home-valuation': { label: '房屋估价', color: 'bg-orange-100 text-orange-800 border-orange-200' },
  'hst-rebate': { label: 'HST 退税计算', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  'rental-calculator': { label: '租金回报计算', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  'affordability': { label: '购房预算', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  booking: { label: '视频预约', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  general: { label: '常规咨询', color: 'bg-slate-100 text-slate-700 border-slate-200' },
};

const STATUS_OPTIONS: Array<{ value: LeadStatus; label: string; badge: string }> = [
  { value: 'new', label: '新线索', badge: 'bg-blue-100 text-blue-800' },
  { value: 'contacted', label: '已联系', badge: 'bg-amber-100 text-amber-800' },
  { value: 'hot', label: '高意向', badge: 'bg-rose-100 text-rose-800' },
  { value: 'archived', label: '已归档', badge: 'bg-slate-100 text-slate-600' },
];

const PREFERRED_TIME_LABELS: Record<string, string> = {
  wechat_email: '微信/邮件即可',
  weekday_evening: '工作日傍晚 18:30–21:00',
  weekend: '周末沟通/看房',
};

const cadFormatter = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  maximumFractionDigits: 0,
});

function formatTimestamp(iso: string): string {
  try {
    return new Date(iso).toLocaleString('zh-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function AdminLeadsDashboardPage() {
  const [passcode, setPasscode] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [isLocalhost, setIsLocalhost] = useState(false);

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [storageMode, setStorageMode] = useState<'supabase' | 'local-file'>('local-file');
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetchLeads = useCallback(async (codeToUse: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const response = await fetch('/api/admin/leads', {
        method: 'GET',
        headers: {
          'x-admin-passcode': codeToUse,
        },
        cache: 'no-store',
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setUnlocked(false);
        setAuthError(data.error || '密码验证失败，请重试。');
        return;
      }
      const list = Array.isArray(data.leads) ? (data.leads as LeadRecord[]) : [];
      setLeads(list);
      setStorageMode(data.storageMode === 'supabase' ? 'supabase' : 'local-file');
      setUnlocked(true);

      const initialNotes: Record<string, string> = {};
      list.forEach((lead) => {
        initialNotes[lead.id] = lead.agentNotes || '';
      });
      setDraftNotes(initialNotes);

      try {
        window.sessionStorage.setItem(PASSCODE_STORAGE_KEY, codeToUse);
      } catch {
        // Ignore storage errors
      }
    } catch {
      setAuthError('网络异常，无法加载线索记录。');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      setIsLocalhost(
        window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      );
      const saved = window.sessionStorage.getItem(PASSCODE_STORAGE_KEY);
      if (saved) {
        setPasscode(saved);
        fetchLeads(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, [fetchLeads]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLeads(passcode);
  };

  const handleLock = () => {
    setUnlocked(false);
    setLeads([]);
    setPasscode('');
    try {
      window.sessionStorage.removeItem(PASSCODE_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleCopyWechat = async (leadId: string, wechat: string) => {
    try {
      await navigator.clipboard.writeText(wechat);
      setCopiedId(leadId);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleStatusChange = async (id: string, status: LeadStatus) => {
    setSavingId(id);
    try {
      const response = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passcode': passcode,
        },
        body: JSON.stringify({ id, status }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.lead) {
        setLeads((prev) => prev.map((item) => (item.id === id ? data.lead : item)));
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveNotes = async (id: string) => {
    setSavingId(id);
    try {
      const response = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passcode': passcode,
        },
        body: JSON.stringify({ id, agentNotes: draftNotes[id] ?? '' }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.lead) {
        setLeads((prev) => prev.map((item) => (item.id === id ? data.lead : item)));
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteLead = async (id: string) => {
    setSavingId(id);
    try {
      const response = await fetch('/api/admin/leads', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passcode': passcode,
        },
        body: JSON.stringify({ id }),
      });
      if (response.ok) {
        setLeads((prev) => prev.filter((item) => item.id !== id));
      }
    } finally {
      setSavingId(null);
    }
  };

  const stats = useMemo(() => {
    return {
      total: leads.length,
      newCount: leads.filter((l) => l.status === 'new').length,
      contactedCount: leads.filter((l) => l.status === 'contacted').length,
      hotCount: leads.filter((l) => l.status === 'hot').length,
    };
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (sourceFilter !== 'all' && lead.source !== sourceFilter) return false;
      if (statusFilter !== 'all' && lead.status !== statusFilter) return false;
      if (!q) return true;

      const haystack = [
        lead.name,
        lead.email,
        lead.wechat,
        lead.phone,
        lead.notes,
        lead.agentNotes,
        JSON.stringify(lead.context || {}),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [leads, sourceFilter, statusFilter, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      <Header />

      <main className="flex-grow max-w-6xl w-full mx-auto px-4 py-8">
        {!unlocked ? (
          <div className="max-w-md mx-auto mt-10 bg-white rounded-2xl border border-slate-200 shadow-lg p-6 sm:p-8">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-4">
              <Lock className="w-6 h-6 text-blue-700" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">意向客户记录看板</h1>
            <p className="text-sm text-slate-600 mt-1">
              输入管理密码查看来自估价页、HST 退税及租金计算器的全部客户线索。
            </p>

            {authError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleUnlock} className="mt-5 space-y-4">
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder={isLocalhost ? '本地默认密码：jaycma2026' : '输入管理密码'}
                className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />

              {isLocalhost && (
                <p className="text-xs text-slate-500">
                  本地测试提示：默认管理密码为{' '}
                  <code className="px-1.5 py-0.5 bg-slate-100 rounded">jaycma2026</code>
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-bold text-sm transition-colors"
              >
                {loading ? '验证中...' : '解锁查看客户线索'}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    意向客户记录看板
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                      storageMode === 'supabase'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {storageMode === 'supabase' ? (
                      <>
                        <Database className="w-3.5 h-3.5" />
                        <span>Supabase 永久存储</span>
                      </>
                    ) : (
                      <>
                        <HardDrive className="w-3.5 h-3.5" />
                        <span>本地文件 (.local-leads.json)</span>
                      </>
                    )}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-1">
                  自动汇总所有来源的客户联系方式、查询物业、计算参数及系统自动评估结果。
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fetchLeads(passcode)}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-sm font-semibold text-slate-700"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  <span>刷新</span>
                </button>
                <button
                  type="button"
                  onClick={handleLock}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-sm font-semibold text-slate-700"
                >
                  <LogOut className="w-4 h-4" />
                  <span>锁定</span>
                </button>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">总线索数</div>
                <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.total}</div>
              </div>
              <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 shadow-sm">
                <div className="text-xs font-semibold text-blue-700">新线索 (New)</div>
                <div className="text-2xl font-extrabold text-blue-900 mt-1">{stats.newCount}</div>
              </div>
              <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100 shadow-sm">
                <div className="text-xs font-semibold text-rose-700">高意向 (Hot)</div>
                <div className="text-2xl font-extrabold text-rose-900 mt-1">{stats.hotCount}</div>
              </div>
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 shadow-sm">
                <div className="text-xs font-semibold text-amber-700">已跟进 (Contacted)</div>
                <div className="text-2xl font-extrabold text-amber-900 mt-1">{stats.contactedCount}</div>
              </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索客户姓名、微信号、邮箱、地址或备注..."
                  className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-white"
              >
                <option value="all">全部来源</option>
                <option value="home-valuation">房屋估价</option>
                <option value="hst-rebate">HST 退税计算</option>
                <option value="rental-calculator">租金回报计算</option>
                <option value="affordability">购房预算</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-white"
              >
                <option value="all">全部状态</option>
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Lead List */}
            {filteredLeads.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
                {leads.length === 0
                  ? '暂无客户线索记录。你可以去估价页或计算器提交一条测试数据看看效果。'
                  : '没有符合当前筛选条件的线索。'}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredLeads.map((lead) => {
                  const sourceMeta = SOURCE_LABELS[lead.source] || SOURCE_LABELS.general;
                  const contextEntries = Object.entries(lead.context || {}).filter(
                    ([, v]) => v !== undefined && v !== ''
                  );
                  const notesChanged = (draftNotes[lead.id] ?? '') !== (lead.agentNotes || '');

                  return (
                    <div
                      key={lead.id}
                      className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4"
                    >
                      {/* Row Top: Source + Time + Status + Delete */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold border ${sourceMeta.color}`}
                          >
                            {sourceMeta.label}
                          </span>
                          <span className="text-xs text-slate-500">
                            {formatTimestamp(lead.createdAt)}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {lead.language === 'zh' ? '中文访客' : 'English'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={lead.status}
                            disabled={savingId === lead.id}
                            onChange={(e) =>
                              handleStatusChange(lead.id, e.target.value as LeadStatus)
                            }
                            className="px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => handleDeleteLead(lead.id)}
                            disabled={savingId === lead.id}
                            title="删除记录"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Contact Info Strip */}
                      <div className="flex flex-wrap items-center gap-3 text-sm">
                        <span className="font-bold text-slate-900 text-base">
                          {lead.name || '未留姓名'}
                        </span>

                        {lead.wechat && (
                          <button
                            type="button"
                            onClick={() => handleCopyWechat(lead.id, lead.wechat)}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>微信: {lead.wechat}</span>
                            {copiedId === lead.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}

                        {lead.email && (
                          <a
                            href={`mailto:${lead.email}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold hover:bg-blue-100 transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>{lead.email}</span>
                          </a>
                        )}

                        {lead.phone && (
                          <a
                            href={`tel:${lead.phone}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold hover:bg-slate-200 transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>{lead.phone}</span>
                          </a>
                        )}

                        {lead.preferredTime && (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {PREFERRED_TIME_LABELS[lead.preferredTime] || lead.preferredTime}
                          </span>
                        )}
                      </div>

                      {/* Client Notes */}
                      {lead.notes && (
                        <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm text-slate-800">
                          <span className="font-semibold text-amber-900">客户留言：</span>
                          {lead.notes}
                        </div>
                      )}

                      {/* Context Tags (Address, Budget, Calculator Inputs) */}
                      {contextEntries.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {contextEntries.map(([key, value]) => (
                            <span
                              key={key}
                              className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700"
                            >
                              <strong className="text-slate-900">{key}:</strong> {String(value)}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Auto-Valuation Snapshot */}
                      {lead.valuation && (
                        <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-slate-700 space-y-1">
                          <div className="font-semibold text-blue-900">
                            系统自动评估 ({lead.valuation.provider})：
                            {lead.valuation.estimateLow && lead.valuation.estimateHigh
                              ? ` ${cadFormatter.format(lead.valuation.estimateLow)} – ${cadFormatter.format(lead.valuation.estimateHigh)}`
                              : ` ${lead.valuation.city.zh}`}
                          </div>
                          <div>{lead.valuation.summary.zh}</div>
                        </div>
                      )}

                      {/* Agent Private Notes */}
                      <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={draftNotes[lead.id] ?? ''}
                          onChange={(e) =>
                            setDraftNotes((prev) => ({ ...prev, [lead.id]: e.target.value }))
                          }
                          placeholder="添加跟进备注（仅你自己可见，例如：已加微信，周末看 Markham 镇屋）..."
                          className="flex-1 px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveNotes(lead.id)}
                          disabled={!notesChanged || savingId === lead.id}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold transition-colors"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>保存备注</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
