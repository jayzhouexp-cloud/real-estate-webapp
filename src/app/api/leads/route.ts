import { NextResponse } from 'next/server';
import { SITE_CONFIG } from '@/config/site';
import { escapeHtml } from '@/lib/adminAuth';
import { createLead, getStorageMode } from '@/lib/leadStore';
import { buildDynamicOpinionReport } from '@/lib/pdf/buildDynamicReport';
import { renderOpinionPdfBuffer } from '@/lib/pdf/renderOpinionPdf';
import {
  AutomatedValuationReport,
  generateAutomatedValuation,
} from '@/lib/valuationEngine';

export const runtime = 'nodejs';
export const maxDuration = 60;

type LeadSource = 'home-valuation' | 'hst-rebate' | 'rental-calculator' | 'affordability' | 'booking' | 'general';

type LeadPayload = {
  source: LeadSource;
  language?: 'zh' | 'en';
  name?: string;
  email?: string;
  phone?: string;
  wechat?: string;
  preferredTime?: string;
  notes?: string;
  website?: string; // honeypot
  context?: Record<string, string | number | boolean | undefined>;
};

const VALID_SOURCES = new Set<LeadSource>([
  'home-valuation',
  'hst-rebate',
  'rental-calculator',
  'affordability',
  'booking',
  'general',
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const cadFormatter = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  maximumFractionDigits: 0,
});

function cleanText(value: unknown, maxLength = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

async function sendResendEmail(
  apiKey: string,
  payload: {
    from: string;
    to: string[];
    subject: string;
    html: string;
    reply_to?: string;
    attachments?: Array<{ filename: string; content: string }>;
  }
) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(`Resend API error (${response.status}): ${errorText}`);
  }
}

function buildLeadsDashboardUrl(): string {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://jayzhou.ca').replace(/\/$/, '');
  return `${base}/admin/leads`;
}

function buildAgentNotificationHtml(data: {
  leadId: string;
  storageMode: string;
  source: LeadSource;
  language: 'zh' | 'en';
  name: string;
  email: string;
  phone: string;
  wechat: string;
  preferredTime: string;
  notes: string;
  context: Record<string, string | number | boolean | undefined>;
  valuation: AutomatedValuationReport | null;
}): string {
  const rows: Array<[string, unknown]> = [
    ['Lead ID', data.leadId],
    ['Storage', data.storageMode],
    ['Source', data.source],
    ['Language', data.language],
    ['Name', data.name || '—'],
    ['Email', data.email || '—'],
    ['WeChat', data.wechat || '—'],
    ['Phone', data.phone || '—'],
    ['Preferred Contact Time', data.preferredTime || '—'],
    ['Notes', data.notes || '—'],
    ...Object.entries(data.context).filter(([, v]) => v !== undefined && v !== ''),
  ];

  if (data.valuation) {
    rows.push(['Auto Valuation Mode', data.valuation.provider]);
    if (data.valuation.estimateLow && data.valuation.estimateHigh) {
      rows.push([
        'Auto Estimate Range',
        `${cadFormatter.format(data.valuation.estimateLow)} - ${cadFormatter.format(data.valuation.estimateHigh)}`,
      ]);
    }
    rows.push(['Auto Summary', data.valuation.summary[data.language]]);
  }

  const tableRows = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:8px 12px;border:1px solid #e2e8f0;background:#f8fafc;font-weight:600;color:#334155;width:180px;">${escapeHtml(label)}</td>
          <td style="padding:8px 12px;border:1px solid #e2e8f0;color:#0f172a;">${escapeHtml(value)}</td>
        </tr>`
    )
    .join('');

  return `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#0f172a;">
      <h2 style="margin-bottom:12px;color:#1e3a8a;">New Lead from JayZhou.ca</h2>
      <p style="margin-top:0;color:#475569;font-size:14px;">Submitted at ${escapeHtml(new Date().toISOString())}</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        ${tableRows}
      </table>
      <div style="margin-top:20px;">
        <a href="${escapeHtml(buildLeadsDashboardUrl())}" style="display:inline-block;padding:12px 20px;background:#1e3a8a;color:#ffffff;text-decoration:none;font-weight:700;border-radius:8px;font-size:14px;">
          View in Leads Dashboard (/admin/leads)
        </a>
      </div>
    </div>
  `;
}

function buildValuationEmailBlock(
  valuation: AutomatedValuationReport | null,
  language: 'zh' | 'en'
): string {
  if (!valuation) return '';
  const isZh = language === 'zh';

  if (valuation.mode === 'mls-comps' && valuation.comps.length > 0 && valuation.estimateLow && valuation.estimateHigh) {
    const compRows = valuation.comps
      .map(
        (c) => `
          <tr>
            <td style="padding:8px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-weight:600;">${escapeHtml(c.address)}</td>
            <td style="padding:8px;border-bottom:1px solid #e2e8f0;color:#475569;white-space:nowrap;">${escapeHtml(c.soldDate || '—')}</td>
            <td style="padding:8px;border-bottom:1px solid #e2e8f0;color:#1d4ed8;font-weight:700;white-space:nowrap;">${escapeHtml(cadFormatter.format(c.soldPrice))}</td>
            <td style="padding:8px;border-bottom:1px solid #e2e8f0;color:#475569;">${escapeHtml(c.notes || '—')}</td>
          </tr>`
      )
      .join('');

    return `
      <div style="margin:18px 0;padding:16px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;">
        <p style="margin:0 0 4px 0;font-size:12px;font-weight:700;color:#1d4ed8;">
          ${isZh ? '自动估算市场价值区间' : 'Automated Comparable Estimate Range'}
        </p>
        <p style="margin:0 0 10px 0;font-size:22px;font-weight:800;color:#0f172a;">
          ${escapeHtml(cadFormatter.format(valuation.estimateLow))} – ${escapeHtml(cadFormatter.format(valuation.estimateHigh))}
        </p>
        <p style="margin:0 0 12px 0;font-size:13px;color:#334155;">${escapeHtml(valuation.summary[language])}</p>
        <table style="width:100%;border-collapse:collapse;font-size:12px;background:#ffffff;border:1px solid #e2e8f0;">
          <thead>
            <tr style="background:#f8fafc;text-align:left;">
              <th style="padding:8px;border-bottom:1px solid #e2e8f0;">${isZh ? '可比地址' : 'Comparable'}</th>
              <th style="padding:8px;border-bottom:1px solid #e2e8f0;">${isZh ? '成交日' : 'Sold Date'}</th>
              <th style="padding:8px;border-bottom:1px solid #e2e8f0;">${isZh ? '成交价' : 'Sold Price'}</th>
              <th style="padding:8px;border-bottom:1px solid #e2e8f0;">${isZh ? '特征' : 'Specs'}</th>
            </tr>
          </thead>
          <tbody>${compRows}</tbody>
        </table>
      </div>
    `;
  }

  return `
    <div style="margin:18px 0;padding:14px 16px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;">
      <p style="margin:0 0 8px 0;font-weight:700;color:#0f172a;">
        📊 ${isZh ? `自动区域市场快报：${escapeHtml(valuation.city.zh)}` : `Automated Market Snapshot: ${escapeHtml(valuation.city.en)}`}
      </p>
      <table style="width:100%;border-collapse:collapse;font-size:13px;background:#ffffff;">
        <tr>
          <td style="padding:8px;border:1px solid #e2e8f0;text-align:center;">${isZh ? '独立屋均价' : 'Detached Avg'}<br/><strong>${escapeHtml(cadFormatter.format(valuation.benchmark.detachedAvg))}</strong></td>
          <td style="padding:8px;border:1px solid #e2e8f0;text-align:center;">${isZh ? '镇屋均价' : 'Townhouse Avg'}<br/><strong>${escapeHtml(cadFormatter.format(valuation.benchmark.townhouseAvg))}</strong></td>
          <td style="padding:8px;border:1px solid #e2e8f0;text-align:center;">${isZh ? '公寓均价' : 'Condo Avg'}<br/><strong>${escapeHtml(cadFormatter.format(valuation.benchmark.condoAvg))}</strong></td>
        </tr>
      </table>
      <p style="margin:8px 0 0 0;font-size:12px;color:#475569;">
        ${escapeHtml(valuation.summary[language])}<br/>
        ${escapeHtml(valuation.benchmark.note[language])}
      </p>
    </div>
  `;
}

function buildAutoReplyEmail(data: {
  language: 'zh' | 'en';
  name: string;
  source: LeadSource;
  context: Record<string, string | number | boolean | undefined>;
  valuation: AutomatedValuationReport | null;
}): { subject: string; html: string } {
  const isZh = data.language === 'zh';
  const greetingName = data.name
    ? isZh
      ? `${escapeHtml(data.name)} 您好`
      : `Hi ${escapeHtml(data.name)}`
    : isZh
      ? '您好'
      : 'Hello';
  const address = data.context.address ? String(data.context.address) : '';
  const valuationBlock = buildValuationEmailBlock(data.valuation, data.language);

  const bookingBlock = SITE_CONFIG.bookingUrl
    ? isZh
      ? `<p style="margin:16px 0;">如果您想深入讨论挂牌定价、出价策略或看房安排，可以随时点此预约傍晚或周末 15 分钟视频通话：<a href="${escapeHtml(SITE_CONFIG.bookingUrl)}" style="color:#2563eb;font-weight:600;">预约 Google Meet 视频咨询</a></p>`
      : `<p style="margin:16px 0;">If you'd like to discuss pricing strategy or property specifics, you can book an evening or weekend 15-minute video call here: <a href="${escapeHtml(SITE_CONFIG.bookingUrl)}" style="color:#2563eb;font-weight:600;">Book a Google Meet Call</a></p>`
    : '';

  if (isZh) {
    const summaryLine = address
      ? `<p>以下是系统为您自动生成的房产评估参考报告（地址：<strong>${escapeHtml(address)}</strong>）：</p>`
      : `<p>我已收到您在 JayZhou.ca 提交的咨询信息（来源：${escapeHtml(data.source)}）。</p>`;

    return {
      subject: address
        ? `您的 GTA 房产市场参考报告 — ${address}`
        : '已收到您的咨询 — Jay Zhou | 安省持牌地产经纪',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1e293b;line-height:1.7;">
          <p>${greetingName}，</p>
          ${summaryLine}
          ${valuationBlock}
          <p>如果您目前有明确的买卖、换房或投资计划，欢迎直接回复这封邮件或加我微信进一步沟通，全程没有任何推销压力。</p>
          ${bookingBlock}
          <p style="margin-top:20px;color:#475569;font-size:13px;">${escapeHtml(SITE_CONFIG.availabilityNote.zh)}</p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;" />
          <p style="font-size:13px;color:#475569;margin:0;">
            <strong>${escapeHtml(SITE_CONFIG.tradeName)}</strong> · ${escapeHtml(SITE_CONFIG.designation.zh)}<br/>
            ${escapeHtml(SITE_CONFIG.brokerage)}<br/>
            ${escapeHtml(SITE_CONFIG.serviceArea.zh)} · ${escapeHtml(SITE_CONFIG.phoneDisplay)}
          </p>
        </div>
      `,
    };
  }

  const summaryLine = address
    ? `<p>Here is your automated GTA property market report for <strong>${escapeHtml(address)}</strong>:</p>`
    : `<p>I've received your inquiry from JayZhou.ca (${escapeHtml(data.source)}).</p>`;

  return {
    subject: address
      ? `Your GTA Property Market Report — ${address}`
      : 'We received your request — Jay Zhou | Salesperson',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1e293b;line-height:1.7;">
        <p>${greetingName},</p>
        ${summaryLine}
        ${valuationBlock}
        <p>If you have active buying, selling, or investing plans, feel free to reply to this email or connect on WeChat—always zero sales pressure.</p>
        ${bookingBlock}
        <p style="margin-top:20px;color:#475569;font-size:13px;">${escapeHtml(SITE_CONFIG.availabilityNote.en)}</p>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;" />
        <p style="font-size:13px;color:#475569;margin:0;">
          <strong>${escapeHtml(SITE_CONFIG.tradeName)}</strong> · ${escapeHtml(SITE_CONFIG.designation.en)}<br/>
          ${escapeHtml(SITE_CONFIG.brokerage)}<br/>
          ${escapeHtml(SITE_CONFIG.serviceArea.en)} · ${escapeHtml(SITE_CONFIG.phoneDisplay)}
        </p>
      </div>
    `,
  };
}

export async function POST(request: Request) {
  let body: LeadPayload;
  try {
    body = (await request.json()) as LeadPayload;
  } catch {
    return NextResponse.json(
      { error: 'Invalid request payload. / 请求格式无效。' },
      { status: 400 }
    );
  }

  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const source: LeadSource = VALID_SOURCES.has(body.source) ? body.source : 'general';
  const language: 'zh' | 'en' = body.language === 'en' ? 'en' : 'zh';
  const name = cleanText(body.name, 120);
  const email = cleanText(body.email, 160);
  const phone = cleanText(body.phone, 60);
  const wechat = cleanText(body.wechat, 100);
  const preferredTime = cleanText(body.preferredTime, 120);
  const notes = cleanText(body.notes, 2000);
  const context =
    body.context && typeof body.context === 'object' && !Array.isArray(body.context)
      ? body.context
      : {};

  if (!email && !phone && !wechat) {
    return NextResponse.json(
      {
        error:
          language === 'zh'
            ? '请至少填写邮箱、微信号或电话中的一项。'
            : 'Please provide at least an email, WeChat ID, or phone number.',
      },
      { status: 400 }
    );
  }

  if (email && !EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      {
        error:
          language === 'zh'
            ? '请输入有效的电子邮箱地址。'
            : 'Please enter a valid email address.',
      },
      { status: 400 }
    );
  }

  const address = context.address ? String(context.address) : '';
  const valuation =
    source === 'home-valuation' && address
      ? await generateAutomatedValuation({ address, language })
      : null;

  const storageMode = getStorageMode();
  let leadId = 'unsaved';

  try {
    const savedLead = await createLead({
      source,
      language,
      name,
      email,
      phone,
      wechat,
      preferredTime,
      notes,
      context,
      valuation,
    });
    leadId = savedLead.id;
  } catch (err) {
    console.error('[LEAD_STORE_ERROR]', err);
  }

  const sanitizedLead = {
    leadId,
    storageMode,
    source,
    language,
    name,
    email,
    phone,
    wechat,
    preferredTime,
    notes,
    context,
    valuation,
    submittedAt: new Date().toISOString(),
  };

  if (process.env.LEAD_WEBHOOK_URL) {
    try {
      await fetch(process.env.LEAD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sanitizedLead),
      });
    } catch (err) {
      console.error('[LEAD_WEBHOOK_ERROR]', err);
    }
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    console.info('[LEAD_CAPTURED]', JSON.stringify(sanitizedLead));
    return NextResponse.json({
      ok: true,
      mode: 'logged',
      storageMode,
      leadId,
      valuation,
    });
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Jay Zhou Real Estate <onboarding@resend.dev>';
  const toEmail = process.env.LEAD_TO_EMAIL || SITE_CONFIG.leadEmail;
  const identifier = name || email || wechat || phone;

  try {
    await sendResendEmail(resendApiKey, {
      from: fromEmail,
      to: [toEmail],
      subject: `[New Lead - ${source}] ${identifier}`,
      html: buildAgentNotificationHtml(sanitizedLead),
      ...(email ? { reply_to: email } : {}),
    });
  } catch (err) {
    console.error('[RESEND_AGENT_EMAIL_ERROR]', err);
    return NextResponse.json(
      {
        error:
          language === 'zh'
            ? '提交失败，请稍后再试或直接发送邮件至 ' + SITE_CONFIG.leadEmail
            : 'Failed to submit your request. Please try again or email ' + SITE_CONFIG.leadEmail,
      },
      { status: 500 }
    );
  }

  if (email) {
    try {
      const autoReply = buildAutoReplyEmail({
        language,
        name,
        source,
        context,
        valuation,
      });

      let attachments: Array<{ filename: string; content: string }> | undefined;
      if (source === 'home-valuation' && address && valuation) {
        try {
          const mode = context.intent === 'sell' ? 'seller' : 'buyer';
          const reportData = await buildDynamicOpinionReport({
            address,
            mode,
            language,
            clientEmail: email,
            clientName: name,
            valuation,
          });
          const pdfBuffer = await renderOpinionPdfBuffer(reportData);
          const safeSlug = address
            .replace(/[^a-zA-Z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
            .slice(0, 48);
          attachments = [
            {
              filename: `Opinion-of-Value-${safeSlug || 'GTA'}.pdf`,
              content: pdfBuffer.toString('base64'),
            },
          ];
        } catch (pdfErr) {
          console.error('[LEAD_PDF_ATTACHMENT_ERROR]', pdfErr);
        }
      }

      const pdfNoticeHtml = attachments
        ? language === 'zh'
          ? '<p style="margin:12px 0;padding:12px 14px;background:#f0f9ff;border-left:4px solid #1d4ed8;color:#0f172a;font-size:14px;">📎 <strong>附件说明：</strong>随邮件已附上为您定制生成的 <strong>5 页图文版《住宅房产估价意见与行动策略报告 (PDF)》</strong>（含实景街景图、社区 12 个月走势、2× 高清地图与装修预算回报清单），请查收附件。</p>'
          : '<p style="margin:12px 0;padding:12px 14px;background:#f0f9ff;border-left:4px solid #1d4ed8;color:#0f172a;font-size:14px;">📎 <strong>PDF Attached:</strong> Open the attached <strong>5-page Residential Opinion of Value & Strategy Report (PDF)</strong> featuring real street-view imagery, 12-month price trends, neighborhood comps, and ROI recommendations.</p>'
        : '';

      const finalHtml = pdfNoticeHtml
        ? autoReply.html.replace('</p>', `</p>${pdfNoticeHtml}`)
        : autoReply.html;

      await sendResendEmail(resendApiKey, {
        from: fromEmail,
        to: [email],
        subject: autoReply.subject,
        html: finalHtml,
        reply_to: toEmail,
        ...(attachments ? { attachments } : {}),
      });
    } catch (err) {
      console.error('[RESEND_AUTOREPLY_ERROR]', err);
    }
  }

  return NextResponse.json({
    ok: true,
    mode: 'emailed',
    storageMode,
    leadId,
    valuation,
  });
}
