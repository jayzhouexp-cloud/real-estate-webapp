import { NextResponse } from 'next/server';
import { buildDynamicOpinionReport } from '@/lib/pdf/buildDynamicReport';
import { renderOpinionPdfBuffer } from '@/lib/pdf/renderOpinionPdf';
import type { ReportLanguage, ReportMode } from '@/lib/pdf/types';
import { generateAutomatedValuation } from '@/lib/valuationEngine';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const address = (searchParams.get('address') || '').trim();
  const mode: ReportMode = searchParams.get('mode') === 'seller' ? 'seller' : 'buyer';
  const lang: ReportLanguage = searchParams.get('lang') === 'en' ? 'en' : 'zh';
  const email = (searchParams.get('email') || '').trim() || 'client@jayzhou.ca';
  const name = (searchParams.get('name') || '').trim();

  if (!address || address.length < 4) {
    return NextResponse.json(
      { error: 'Valid property address is required.' },
      { status: 400 }
    );
  }

  try {
    const valuation = await generateAutomatedValuation({ address, language: lang });
    const reportData = await buildDynamicOpinionReport({
      address,
      mode,
      language: lang,
      clientEmail: email,
      clientName: name,
      valuation,
    });
    const pdfBuffer = await renderOpinionPdfBuffer(reportData);
    const safeSlug = address
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    const filename = `Opinion-of-Value-${safeSlug || 'GTA'}.pdf`;

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('[DYNAMIC_PDF_DOWNLOAD_ERROR]', err);
    return NextResponse.json(
      { error: 'Failed to generate property PDF report.' },
      { status: 500 }
    );
  }
}
