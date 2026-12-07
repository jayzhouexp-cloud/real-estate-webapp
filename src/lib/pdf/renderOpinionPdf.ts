import React from 'react';
import { renderToBuffer } from '@react-pdf/renderer';
import { SITE_CONFIG } from '@/config/site';
import { escapeHtml } from '@/lib/adminAuth';
import { OpinionOfValuePdf } from '@/lib/pdf/OpinionOfValuePdf';
import { buildMapVisual, fetchPropertyPhoto } from '@/lib/pdf/mapImage';
import type { OpinionOfValueReportData } from '@/lib/pdf/types';

const cad = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  maximumFractionDigits: 0,
});

export async function renderOpinionPdfBuffer(
  data: OpinionOfValueReportData
): Promise<Buffer> {
  const [mapVisual, subjectPhoto, compPhotos] = await Promise.all([
    data.mapVisual ? Promise.resolve(data.mapVisual) : buildMapVisual(data),
    data.subject.photoDataUri
      ? Promise.resolve({
          dataUri: data.subject.photoDataUri,
          source: data.subject.photoSource ?? 'aerial',
        })
      : fetchPropertyPhoto({
          address: data.subject.address,
          lat: data.subject.lat,
          lng: data.subject.lng,
          isHero: true,
        }),
    Promise.all(
      data.comps.map((comp) =>
        comp.photoDataUri
          ? Promise.resolve({
              dataUri: comp.photoDataUri,
              source: comp.photoSource ?? 'aerial',
            })
          : fetchPropertyPhoto({
              address: comp.address,
              lat: comp.lat,
              lng: comp.lng,
              isHero: false,
            })
      )
    ),
  ]);

  const enrichedData: OpinionOfValueReportData = {
    ...data,
    subject: {
      ...data.subject,
      ...(subjectPhoto
        ? {
            photoDataUri: subjectPhoto.dataUri,
            photoSource: subjectPhoto.source,
          }
        : {}),
    },
    comps: data.comps.map((comp, idx) => {
      const photo = compPhotos[idx];
      return photo
        ? {
            ...comp,
            photoDataUri: photo.dataUri,
            photoSource: photo.source,
          }
        : comp;
    }),
    ...(mapVisual ? { mapVisual } : {}),
  };
  const element = React.createElement(OpinionOfValuePdf, { data: enrichedData });
  // React-PDF types expect ReactElement<DocumentProps>; cast through unknown safely
  return renderToBuffer(element as unknown as Parameters<typeof renderToBuffer>[0]);
}

export async function sendOpinionPdfEmail(params: {
  to: string;
  data: OpinionOfValueReportData;
}): Promise<{ mode: 'emailed' | 'logged'; filename: string }> {
  const pdfBuffer = await renderOpinionPdfBuffer(params.data);
  const safeSlug = params.data.subject.address
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  const filename = `Opinion-of-Value-${safeSlug || 'GTA'}.pdf`;

  const isZh = params.data.language === 'zh';
  const subject = isZh
    ? `您的专属房产估价与策略报告 (PDF 附件) — ${params.data.subject.address}`
    : `Your Residential Opinion of Value & Strategy (PDF Attached) — ${params.data.subject.address}`;

  const bookingBlock = SITE_CONFIG.bookingUrl
    ? `<p style="margin:16px 0;"><a href="${escapeHtml(SITE_CONFIG.bookingUrl)}" style="display:inline-block;padding:10px 18px;background:#1d4ed8;color:#ffffff;text-decoration:none;font-weight:700;border-radius:8px;font-size:14px;">${
        isZh ? '预约 15 分钟 Google Meet 视频解读' : 'Book a 15-Min Google Meet Review'
      }</a></p>`
    : '';

  const html = isZh
    ? `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#0f172a;line-height:1.7;">
        <h2 style="color:#0f172a;margin-bottom:8px;">您的《住宅估价意见与行动策略报告》已生成</h2>
        <p>您好，附件 PDF 是针对 <strong>${escapeHtml(params.data.subject.address)}</strong> 编制的 5 页图文版房产估值与执行策略报告。</p>
        <div style="padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;margin:16px 0;">
          <p style="margin:0;font-size:13px;color:#475569;">核心估价意见区间</p>
          <p style="margin:4px 0 0 0;font-size:22px;font-weight:800;color:#1d4ed8;">
            ${escapeHtml(cad.format(params.data.valuation.low))} – ${escapeHtml(cad.format(params.data.valuation.high))}
          </p>
          <p style="margin:6px 0 0 0;font-size:13px;color:#334155;">${escapeHtml(params.data.strategy.headline)}</p>
        </div>
        <p>请查收邮件附件 <strong>${escapeHtml(filename)}</strong>（共 5 页，含社区 12 个月价格走势图、可比房源分布图、差异调整表及执行策略）。</p>
        ${bookingBlock}
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
        <p style="font-size:12px;color:#64748b;">
          <strong>${escapeHtml(SITE_CONFIG.tradeName)}</strong> · ${escapeHtml(SITE_CONFIG.designation.zh)} | ${escapeHtml(SITE_CONFIG.brokerage)}<br/>
          ${escapeHtml(SITE_CONFIG.leadEmail)} · ${escapeHtml(SITE_CONFIG.phoneDisplay)}
        </p>
      </div>
    `
    : `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#0f172a;line-height:1.7;">
        <h2 style="color:#0f172a;margin-bottom:8px;">Your Residential Opinion of Value PDF Is Ready</h2>
        <p>Please find attached your 5-page visual Opinion of Value & Strategy Report for <strong>${escapeHtml(params.data.subject.address)}</strong>.</p>
        <div style="padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;margin:16px 0;">
          <p style="margin:0;font-size:13px;color:#475569;">Estimated Market Value Range</p>
          <p style="margin:4px 0 0 0;font-size:22px;font-weight:800;color:#1d4ed8;">
            ${escapeHtml(cad.format(params.data.valuation.low))} – ${escapeHtml(cad.format(params.data.valuation.high))}
          </p>
          <p style="margin:6px 0 0 0;font-size:13px;color:#334155;">${escapeHtml(params.data.strategy.headline)}</p>
        </div>
        <p>Open the attached PDF (<strong>${escapeHtml(filename)}</strong>) for the 12-month price trend chart, proximity pin map, comparable matrix, and execution roadmap.</p>
        ${bookingBlock}
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
        <p style="font-size:12px;color:#64748b;">
          <strong>${escapeHtml(SITE_CONFIG.tradeName)}</strong> · ${escapeHtml(SITE_CONFIG.designation.en)} | ${escapeHtml(SITE_CONFIG.brokerage)}<br/>
          ${escapeHtml(SITE_CONFIG.leadEmail)} · ${escapeHtml(SITE_CONFIG.phoneDisplay)}
        </p>
      </div>
    `;

  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    console.info(
      '[OPINION_PDF_EMAIL_LOGGED]',
      JSON.stringify({ to: params.to, filename, bytes: pdfBuffer.length })
    );
    return { mode: 'logged', filename };
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Jay Zhou Real Estate <onboarding@resend.dev>';
  const bccEmail = process.env.LEAD_TO_EMAIL || SITE_CONFIG.leadEmail;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [params.to],
      ...(params.to.toLowerCase() !== bccEmail.toLowerCase() ? { bcc: [bccEmail] } : {}),
      reply_to: bccEmail,
      subject,
      html,
      attachments: [
        {
          filename,
          content: pdfBuffer.toString('base64'),
        },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Resend PDF email failed (${response.status}): ${errText}`);
  }

  return { mode: 'emailed', filename };
}
