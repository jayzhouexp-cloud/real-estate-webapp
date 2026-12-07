import { NextResponse } from 'next/server';
import { verifyAdminPasscode } from '@/lib/adminAuth';
import { renderOpinionPdfBuffer, sendOpinionPdfEmail } from '@/lib/pdf/renderOpinionPdf';
import { getSampleOpinionReport, ReportLanguage, ReportMode } from '@/lib/pdf/types';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode: ReportMode = searchParams.get('mode') === 'seller' ? 'seller' : 'buyer';
  const lang: ReportLanguage = searchParams.get('lang') === 'en' ? 'en' : 'zh';
  const rawEmail = searchParams.get('email')?.trim() || '';
  const email = rawEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) ? rawEmail : undefined;

  try {
    const data = getSampleOpinionReport(mode, lang, email);
    const pdfBuffer = await renderOpinionPdfBuffer(data);
    const filename = `Opinion-of-Value-${mode}-${lang}.pdf`;

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('[SAMPLE_PDF_RENDER_ERROR]', err);
    return NextResponse.json(
      { error: 'Failed to generate sample PDF report.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const passcode = request.headers.get('x-admin-passcode');
  const auth = verifyAdminPasscode(passcode);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { to?: string; mode?: ReportMode; lang?: ReportLanguage };
  try {
    body = (await request.json()) as {
      to?: string;
      mode?: ReportMode;
      lang?: ReportLanguage;
    };
  } catch {
    return NextResponse.json({ error: 'Invalid request JSON.' }, { status: 400 });
  }

  const to = typeof body.to === 'string' ? body.to.trim() : '';
  if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return NextResponse.json({ error: 'Valid recipient email is required.' }, { status: 400 });
  }

  const mode: ReportMode = body.mode === 'seller' ? 'seller' : 'buyer';
  const lang: ReportLanguage = body.lang === 'en' ? 'en' : 'zh';

  try {
    const data = getSampleOpinionReport(mode, lang, to);
    const result = await sendOpinionPdfEmail({ to, data });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error('[SAMPLE_PDF_EMAIL_ERROR]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to send PDF email.' },
      { status: 500 }
    );
  }
}
