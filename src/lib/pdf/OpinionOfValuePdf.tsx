import React from 'react';
import fs from 'fs';
import path from 'path';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Image,
  Link,
  Svg,
  Rect,
  Line,
  Circle,
  Path,
} from '@react-pdf/renderer';
import { SITE_CONFIG } from '@/config/site';
import type { MapPinProjection, OpinionOfValueReportData } from '@/lib/pdf/types';

let fontRegistered = false;

function ensureFontsRegistered() {
  if (fontRegistered) return;
  const regularPath = path.join(process.cwd(), 'fonts', 'BrandSans-Regular.ttf');
  const boldPath = path.join(process.cwd(), 'fonts', 'BrandSans-Bold.ttf');

  if (fs.existsSync(regularPath)) {
    Font.register({
      family: 'BrandSans',
      fonts: [
        { src: regularPath, fontWeight: 'normal' },
        { src: fs.existsSync(boldPath) ? boldPath : regularPath, fontWeight: 'bold' },
      ],
    });
    Font.registerHyphenationCallback((word) => {
      if (/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(word)) {
        return (
          word.match(
            /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]|[^\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]+/g
          ) || [word]
        );
      }
      return [word];
    });
    fontRegistered = true;
  }
}

function getAssetDataUri(filename: string): string | null {
  const fullPath = path.join(process.cwd(), 'public', filename);
  if (!fs.existsSync(fullPath)) return null;
  const base64 = fs.readFileSync(fullPath).toString('base64');
  return `data:image/jpeg;base64,${base64}`;
}

const cad = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  maximumFractionDigits: 0,
});

function formatCompactMillions(price: number): string {
  if (price >= 1000000) {
    return `$${parseFloat((price / 1000000).toFixed(2))}M`;
  }
  return `$${Math.round(price / 1000)}k`;
}

const COLORS = {
  bg: '#0F172A',
  surface: '#1E293B',
  surfaceAlt: '#162033',
  border: '#334155',
  gold: '#E5B85B',
  goldSoft: '#2E2614',
  cobalt: '#60A5FA',
  cobaltBar: '#3B82F6',
  cobaltSoft: '#172554',
  emerald: '#34D399',
  emeraldSoft: '#064E3B',
  rose: '#F87171',
  roseBar: '#EF4444',
  roseSoft: '#450A0A',
  text: '#F8FAFC',
  muted: '#CBD5E1',
  dim: '#94A3B8',
  white: '#FFFFFF',
};

const styles = StyleSheet.create({
  page: {
    fontFamily: 'BrandSans',
    backgroundColor: COLORS.bg,
    color: COLORS.text,
    fontSize: 9.5,
    paddingTop: 54,
    paddingBottom: 48,
    paddingHorizontal: 38,
  },
  coverPage: {
    fontFamily: 'BrandSans',
    backgroundColor: COLORS.bg,
    color: COLORS.white,
    padding: 0,
    position: 'relative',
  },
  runningHeader: {
    position: 'absolute',
    top: 18,
    left: 38,
    right: 38,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 7,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  runningHeaderLeft: {
    fontSize: 8.5,
    fontWeight: 'bold',
    color: COLORS.gold,
  },
  runningHeaderRight: {
    fontSize: 8,
    color: COLORS.muted,
  },
  runningFooter: {
    position: 'absolute',
    bottom: 16,
    left: 38,
    right: 38,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  runningFooterText: {
    fontSize: 7.5,
    color: COLORS.dim,
  },
  sectionEyebrow: {
    fontSize: 7.5,
    fontWeight: 'bold',
    color: COLORS.gold,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 3,
  },
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 10,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 11,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
  },
  kpiGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 10,
  },
  kpiLabel: {
    fontSize: 7.5,
    color: COLORS.dim,
    marginBottom: 4,
  },
  kpiValue: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  kpiSub: {
    fontSize: 7,
    color: COLORS.muted,
    marginTop: 2,
  },
});

function HousePinIcon({ size = 13, color = COLORS.bg }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M3 10.5L12 3L21 10.5V20.5C21 21.05 20.55 21.5 20 21.5H15V15H9V21.5H4C3.45 21.5 3 21.05 3 20.5V10.5Z"
        fill={color}
      />
    </Svg>
  );
}

function renderMapPinOverlay(pin: MapPinProjection, idx: number, viewW: number, viewH: number) {
  if (pin.status === 'subject') {
    const size = 24;
    const px = Math.max(4, Math.min(viewW - size - 4, (pin.xPct / 100) * viewW - size / 2));
    const py = Math.max(4, Math.min(viewH - size - 4, (pin.yPct / 100) * viewH - size / 2));
    return (
      <View
        key={`pin-${idx}`}
        style={{
          position: 'absolute',
          left: px,
          top: py,
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: COLORS.gold,
          borderWidth: 2,
          borderColor: COLORS.bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <HousePinIcon size={13} color={COLORS.bg} />
      </View>
    );
  }

  const label = pin.priceLabel || pin.label;
  const pillW = Math.max(36, label.length * 4.5 + 11);
  const pillH = 16;
  const px = Math.max(4, Math.min(viewW - pillW - 4, (pin.xPct / 100) * viewW - pillW / 2));
  const py = Math.max(4, Math.min(viewH - pillH - 4, (pin.yPct / 100) * viewH - pillH / 2));

  return (
    <View
      key={`pin-${idx}`}
      style={{
        position: 'absolute',
        left: px,
        top: py,
        width: pillW,
        height: pillH,
        borderRadius: 8,
        backgroundColor: pin.status === 'sold' ? '#1D4ED8' : '#059669',
        borderWidth: 1.5,
        borderColor: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text
        style={{
          fontSize: 6.8,
          fontWeight: 'bold',
          color: COLORS.white,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

function RunningChrome({
  data,
  pageNumber,
}: {
  data: OpinionOfValueReportData;
  pageNumber: number;
}) {
  const isZh = data.language === 'zh';
  return (
    <>
      <View style={styles.runningHeader} fixed>
        <Text style={styles.runningHeaderLeft}>
          {data.subject.address} · {isZh ? '房产估价意见与策略报告' : 'Residential Opinion of Value'}
        </Text>
        <Text style={styles.runningHeaderRight}>
          {SITE_CONFIG.tradeName} | {SITE_CONFIG.brokerage}
        </Text>
      </View>
      <View style={styles.runningFooter} fixed>
        <Text style={styles.runningFooterText}>
          {isZh
            ? '仅作市场对比参考 (Opinion of Value / CMA)，非持牌资产评估 Appraisal'
            : 'Brokerage Opinion of Value / CMA for informational purposes only — not a formal appraisal'}
        </Text>
        <Text style={styles.runningFooterText}>
          {data.reportId} · Page {pageNumber} / 5
        </Text>
      </View>
    </>
  );
}

export function OpinionOfValuePdf({ data }: { data: OpinionOfValueReportData }) {
  ensureFontsRegistered();

  const isZh = data.language === 'zh';
  const isBuyer = data.mode === 'buyer';
  const heroImg = getAssetDataUri('hero-bg.jpg');
  const subjectPhoto = data.subject.photoDataUri || heroImg;
  const profileImg = getAssetDataUri('profile.jpg');
  const wechatImg = getAssetDataUri('wechat-qr.jpg');

  const shortSubject = data.subject.address.split(',')[0];
  const preparedForText = data.clientName
    ? `${data.clientName} · ${data.clientEmail}`
    : data.clientEmail;

  // --- Geometry helpers for Page 2 Valuation Spectrum ---
  const recAskMid =
    data.valuation.recommendedAskingLow && data.valuation.recommendedAskingHigh
      ? Math.round(
          (data.valuation.recommendedAskingLow + data.valuation.recommendedAskingHigh) / 2
        )
      : data.valuation.recommendedAskingHigh || null;
  const redMarkerPrice = isBuyer
    ? data.subject.currentAskingPrice || null
    : recAskMid;

  const specMin = Math.min(data.valuation.floorPrice, data.valuation.low) - 25000;
  const specMax =
    Math.max(
      data.valuation.ceilingPrice,
      data.valuation.high,
      data.subject.currentAskingPrice || 0,
      data.valuation.recommendedAskingHigh || 0
    ) + 25000;
  const specSpan = Math.max(1, specMax - specMin);
  const svgWidth = 490;
  const xForPrice = (p: number) =>
    Math.max(12, Math.min(svgWidth - 12, ((p - specMin) / specSpan) * svgWidth));

  const lowX = xForPrice(data.valuation.low);
  const midX = xForPrice(data.valuation.mid);
  const highX = xForPrice(data.valuation.high);
  const redMarkerX = redMarkerPrice ? xForPrice(redMarkerPrice) : null;

  // --- Geometry helpers for Page 3 12-Month Line Chart ---
  const trendPrices = data.market.monthlyTrend.map((m) => m.avgPrice);
  const tMin = Math.min(...trendPrices) - 20000;
  const tMax = Math.max(...trendPrices) + 20000;
  const tSpan = Math.max(1, tMax - tMin);
  const chartW = 480;
  const chartH = 110;
  const padL = 10;
  const padR = 10;
  const padT = 14;
  const padB = 14;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const trendPoints = data.market.monthlyTrend.map((pt, idx) => {
    const x =
      padL + (idx / Math.max(1, data.market.monthlyTrend.length - 1)) * plotW;
    const y = padT + (1 - (pt.avgPrice - tMin) / tSpan) * plotH;
    return { ...pt, x, y };
  });

  const linePath = trendPoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${trendPoints[trendPoints.length - 1].x.toFixed(1)} ${(
    padT + plotH
  ).toFixed(1)} L ${trendPoints[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  // --- Page 3 Zoomed Price Benchmark Dot/Lollipop Plot ---
  const subjectAreaShort = data.subject.approxSqft.includes('2,450')
    ? '~2,600 sf'
    : data.subject.approxSqft.replace(/\s*sq\s*ft/i, ' sf');

  const benchmarkRows = [
    ...(isBuyer && data.subject.currentAskingPrice
      ? [
          {
            street: shortSubject,
            statusLabel: isZh ? '当前叫价' : 'Asking',
            badgeBg: COLORS.roseSoft,
            badgeText: COLORS.rose,
            dotColor: COLORS.roseBar,
            price: data.subject.currentAskingPrice,
            area: subjectAreaShort,
            dom: data.subject.currentDom,
          },
        ]
      : !isBuyer && redMarkerPrice
        ? [
            {
              street: shortSubject,
              statusLabel: isZh ? '建议挂牌' : 'Rec. Ask',
              badgeBg: COLORS.roseSoft,
              badgeText: COLORS.rose,
              dotColor: COLORS.roseBar,
              price: redMarkerPrice,
              area: subjectAreaShort,
              dom: undefined,
            },
          ]
        : []),
    ...data.comps.map((c) => ({
      street: c.address.split(',')[0],
      statusLabel: c.status === 'sold' ? (isZh ? '已售' : 'Sold') : isZh ? '在售' : 'Active',
      badgeBg: c.status === 'sold' ? COLORS.cobaltSoft : COLORS.emeraldSoft,
      badgeText: c.status === 'sold' ? COLORS.cobalt : COLORS.emerald,
      dotColor: c.status === 'sold' ? COLORS.cobaltBar : COLORS.emerald,
      price: c.soldPrice || c.listPrice,
      area: c.sqft || '—',
      dom: c.dom,
    })),
  ];

  const allBenchPrices = [data.valuation.mid, ...benchmarkRows.map((r) => r.price)];
  const zoomMin = Math.min(...allBenchPrices) - 20000;
  const zoomMax = Math.max(...allBenchPrices) + 20000;
  const zoomSpan = Math.max(1, zoomMax - zoomMin);
  const trackW = 168;
  const trackPadX = 8;
  const xForZoomPrice = (p: number) =>
    trackPadX + ((p - zoomMin) / zoomSpan) * (trackW - trackPadX * 2);
  const zoomMidX = xForZoomPrice(data.valuation.mid);

  // --- Financial Breakdown Total for Page 5 stacked bar ---
  const finSum = Math.max(
    1,
    data.strategy.financialBreakdown.reduce((acc, item) => acc + item.amount, 0)
  );

  const soldCount = data.comps.filter((c) => c.status === 'sold').length;
  const activeCount = data.comps.filter((c) => c.status === 'active').length;
  const mapViewW = data.mapVisual?.kind === 'tile-grid' ? data.mapVisual.viewW : 516;
  const mapViewH = data.mapVisual?.kind === 'tile-grid' ? data.mapVisual.viewH : 196;

  return (
    <Document
      title={`${data.subject.address} - Opinion of Value`}
      author="Jay Zhou, Salesperson | Net More Real Estate Inc., Brokerage"
    >
      {/* ============================================================
          PAGE 1: EXECUTIVE COVER WITH SUBJECT PROPERTY PHOTO
         ============================================================ */}
      <Page size="LETTER" style={styles.coverPage}>
        <View
          style={{
            height: 148,
            backgroundColor: '#091124',
            paddingHorizontal: 44,
            paddingTop: 26,
            paddingBottom: 18,
            justifyContent: 'space-between',
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={{ fontSize: 13, fontWeight: 'bold', color: COLORS.white }}>
                JayZhou.ca
              </Text>
              <Text style={{ fontSize: 7.5, color: COLORS.muted, marginTop: 2 }}>
                GTA DATA-DRIVEN REAL ESTATE ADVISORY
              </Text>
            </View>
            <View
              style={{
                backgroundColor: COLORS.gold,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 99,
              }}
            >
              <Text style={{ fontSize: 8, fontWeight: 'bold', color: COLORS.bg }}>
                {isBuyer
                  ? isZh
                    ? '买家出价策略模式'
                    : 'BUYER ACQUISITION STRATEGY'
                  : isZh
                    ? '卖家定价策略模式'
                    : 'SELLER PRICING STRATEGY'}
              </Text>
            </View>
          </View>

          <View>
            <View style={{ width: 42, height: 3, backgroundColor: COLORS.gold, marginBottom: 8 }} />
            <Text style={{ fontSize: 9, color: COLORS.cobalt, fontWeight: 'bold', letterSpacing: 1 }}>
              {isZh ? '住宅房产估价意见与行动策略报告' : 'RESIDENTIAL OPINION OF VALUE & STRATEGY'}
            </Text>
            <Text style={{ fontSize: 22, fontWeight: 'bold', color: COLORS.white, marginTop: 4 }}>
              {data.subject.address}
            </Text>
            <Text style={{ fontSize: 10, color: COLORS.muted, marginTop: 4 }}>
              {data.subject.community} · {data.subject.propertyType} · {data.subject.bedsBaths}
            </Text>
          </View>
        </View>

        <View style={{ height: 3, backgroundColor: COLORS.gold }} />

        <View
          style={{
            paddingHorizontal: 44,
            paddingTop: 18,
            paddingBottom: 24,
            flex: 1,
            justifyContent: 'space-between',
          }}
        >
          <View>
            {/* Framed Real Subject Property Photo Showcase Card */}
            <View
              style={{
                height: 152,
                borderRadius: 10,
                borderWidth: 1.5,
                borderColor: COLORS.gold,
                overflow: 'hidden',
                marginBottom: 14,
                position: 'relative',
                backgroundColor: COLORS.surface,
              }}
            >
              {subjectPhoto && (
                <Image
                  src={subjectPhoto}
                  style={{ width: '100%', height: 152, objectFit: 'cover' }}
                />
              )}
              <View
                style={{
                  position: 'absolute',
                  top: 10,
                  left: 10,
                  backgroundColor: 'rgba(15, 23, 42, 0.85)',
                  borderWidth: 1,
                  borderColor: COLORS.gold,
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 6,
                }}
              >
                <Text style={{ fontSize: 7.5, fontWeight: 'bold', color: COLORS.gold }}>
                  {data.subject.photoSource === 'streetview'
                    ? isZh
                      ? '实景街景 · Street View'
                      : 'Street View Exterior'
                    : isZh
                      ? '实景地块航拍 · Aerial Lot View'
                      : 'Aerial Property View'}
                </Text>
              </View>
              <View
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  backgroundColor: 'rgba(15, 23, 42, 0.82)',
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Text style={{ fontSize: 8.5, fontWeight: 'bold', color: COLORS.white }}>
                  {data.subject.address}
                </Text>
                <Text style={{ fontSize: 7.5, color: COLORS.muted }}>
                  {data.subject.lotSize} · {data.subject.approxSqft}
                </Text>
              </View>
            </View>

            {/* Core Valuation Range Card */}
            <View
              style={{
                backgroundColor: COLORS.surface,
                borderWidth: 1,
                borderColor: COLORS.border,
                borderRadius: 10,
                padding: 15,
                marginBottom: 12,
              }}
            >
              <Text style={{ fontSize: 8, color: COLORS.gold, fontWeight: 'bold', letterSpacing: 0.8 }}>
                {isZh ? '核心估价意见区间 (ESTIMATED MARKET VALUE RANGE)' : 'ESTIMATED MARKET VALUE RANGE'}
              </Text>
              <Text style={{ fontSize: 25, fontWeight: 'bold', color: COLORS.white, marginTop: 4 }}>
                {cad.format(data.valuation.low)} – {cad.format(data.valuation.high)}
              </Text>
              <Text style={{ fontSize: 9.2, color: COLORS.muted, marginTop: 5, lineHeight: 1.45 }}>
                {data.strategy.headline}
              </Text>
            </View>

            {/* 3 Highlight KPIs */}
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
              <View
                style={{
                  flex: 1,
                  backgroundColor: COLORS.surface,
                  borderRadius: 8,
                  padding: 11,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                }}
              >
                <Text style={{ fontSize: 7.5, color: COLORS.dim }}>
                  {isBuyer
                    ? isZh
                      ? '当前挂牌叫价'
                      : 'Current Asking Price'
                    : isZh
                      ? '建议挂牌价区间'
                      : 'Recommended Asking'}
                </Text>
                <Text style={{ fontSize: 13.5, fontWeight: 'bold', color: COLORS.white, marginTop: 3 }}>
                  {isBuyer && data.subject.currentAskingPrice
                    ? cad.format(data.subject.currentAskingPrice)
                    : `${formatCompactMillions(data.valuation.recommendedAskingLow || data.valuation.low)} – ${formatCompactMillions(data.valuation.recommendedAskingHigh || data.valuation.high)}`}
                </Text>
              </View>

              <View
                style={{
                  flex: 1,
                  backgroundColor: COLORS.surface,
                  borderRadius: 8,
                  padding: 11,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                }}
              >
                <Text style={{ fontSize: 7.5, color: COLORS.dim }}>
                  {isZh ? '社区平均成交周期' : 'Community Avg. DOM'}
                </Text>
                <Text style={{ fontSize: 13.5, fontWeight: 'bold', color: COLORS.white, marginTop: 3 }}>
                  {data.market.avgDom} {isZh ? '天' : 'Days'}
                </Text>
              </View>

              <View
                style={{
                  flex: 1,
                  backgroundColor: COLORS.surface,
                  borderRadius: 8,
                  padding: 11,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                }}
              >
                <Text style={{ fontSize: 7.5, color: COLORS.dim }}>
                  {isZh ? '同社区可比匹配度' : 'Comparable Match'}
                </Text>
                <Text style={{ fontSize: 13.5, fontWeight: 'bold', color: COLORS.emerald, marginTop: 3 }}>
                  {data.valuation.compMatchPct}%
                </Text>
              </View>
            </View>

            {/* Metadata Strip Showing Captured Client Email */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingTop: 9,
                borderTopWidth: 1,
                borderTopColor: COLORS.border,
              }}
            >
              <View>
                <Text style={{ fontSize: 7, color: COLORS.dim }}>
                  {isZh ? '专属编制对象 (客户邮箱)' : 'Prepared For'}
                </Text>
                <Text style={{ fontSize: 9.5, color: COLORS.white, fontWeight: 'bold', marginTop: 2 }}>
                  {preparedForText}
                </Text>
              </View>
              <View>
                <Text style={{ fontSize: 7, color: COLORS.dim }}>
                  {isZh ? '报告生成日期' : 'Report Date'}
                </Text>
                <Text style={{ fontSize: 9.5, color: COLORS.white, fontWeight: 'bold', marginTop: 2 }}>
                  {data.generatedDate}
                </Text>
              </View>
              <View>
                <Text style={{ fontSize: 7, color: COLORS.dim }}>
                  {isZh ? '报告编号' : 'Report ID'}
                </Text>
                <Text style={{ fontSize: 9.5, color: COLORS.white, fontWeight: 'bold', marginTop: 2 }}>
                  {data.reportId}
                </Text>
              </View>
            </View>
          </View>

          {/* White Agent Business Card Footer */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: COLORS.white,
              borderRadius: 10,
              padding: 12,
              color: COLORS.bg,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
              {profileImg && (
                <Image
                  src={profileImg}
                  style={{ width: 44, height: 44, borderRadius: 22, objectFit: 'cover' }}
                />
              )}
              <View>
                <Text style={{ fontSize: 11.5, fontWeight: 'bold', color: COLORS.bg }}>
                  {SITE_CONFIG.tradeName} · {SITE_CONFIG.designation[data.language]}
                </Text>
                <Text style={{ fontSize: 8.2, color: '#475569', marginTop: 2 }}>
                  {SITE_CONFIG.brokerage}
                </Text>
                <Text style={{ fontSize: 7.8, color: '#1D4ED8', marginTop: 2 }}>
                  {SITE_CONFIG.leadEmail} · {SITE_CONFIG.phoneDisplay} · https://www.jayzhou.ca
                </Text>
              </View>
            </View>
            {wechatImg && (
              <View style={{ alignItems: 'center' }}>
                <Image src={wechatImg} style={{ width: 40, height: 40 }} />
                <Text style={{ fontSize: 6.5, color: '#475569', marginTop: 2 }}>
                  {isZh ? '微信扫码咨询' : 'WeChat QR'}
                </Text>
              </View>
            )}
          </View>
        </View>
      </Page>

      {/* ============================================================
          PAGE 2: VALUATION & MARKET OVERVIEW
         ============================================================ */}
      <Page size="LETTER" style={styles.page}>
        <RunningChrome data={data} pageNumber={2} />

        <Text style={styles.sectionEyebrow}>01 / VALUATION & MARKET OVERVIEW</Text>
        <Text style={styles.sectionTitle}>
          {isZh ? '估值概览与社区行情' : 'Valuation & Market Overview'}
        </Text>

        {/* 4 KPI Cards */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>{isZh ? '估值中位数' : 'Midpoint Value'}</Text>
            <Text style={[styles.kpiValue, { color: COLORS.gold }]}>
              {cad.format(data.valuation.mid)}
            </Text>
            <Text style={styles.kpiSub}>
              {cad.format(data.valuation.low)} – {cad.format(data.valuation.high)}
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>{isZh ? '成交/挂牌价比' : 'Sale-to-List Ratio'}</Text>
            <Text style={styles.kpiValue}>{data.market.saleToListPct.toFixed(1)}%</Text>
            <Text style={styles.kpiSub}>{isZh ? '近 90 天社区均值' : '90-Day Community Avg'}</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>{isZh ? '社区平均 DOM' : 'Community Avg DOM'}</Text>
            <Text style={styles.kpiValue}>{data.market.avgDom} {isZh ? '天' : 'd'}</Text>
            <Text style={styles.kpiSub}>
              {data.subject.currentDom
                ? isZh
                  ? `本盘已挂 ${data.subject.currentDom} 天`
                  : `Subject: ${data.subject.currentDom}d`
                : isZh
                  ? '正常去化周期'
                  : 'Normal Absorption'}
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>{isZh ? '近 12 个月同比变化' : '12-Month YoY Change'}</Text>
            <Text
              style={[
                styles.kpiValue,
                { color: data.market.yoyChangePct >= 0 ? COLORS.emerald : COLORS.rose },
              ]}
            >
              {data.market.yoyChangePct > 0 ? '+' : ''}
              {data.market.yoyChangePct.toFixed(1)}%
            </Text>
            <Text style={styles.kpiSub}>
              {data.subject.community.split('/')[0].trim()} · {data.market.yoyPeriodLabel[data.language]}
            </Text>
          </View>
        </View>

        {/* Vector Gauge 1: Valuation Spectrum */}
        <View style={styles.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={{ fontSize: 10.5, fontWeight: 'bold', color: COLORS.white }}>
              {isZh ? '市场价值区间分布图 (Valuation Spectrum)' : 'Market Valuation Spectrum'}
            </Text>
            <Text style={{ fontSize: 8.5, color: COLORS.emerald, fontWeight: 'bold' }}>
              {isZh ? `同社区可比匹配度 ${data.valuation.compMatchPct}%` : `${data.valuation.compMatchPct}% Comp Match`}
            </Text>
          </View>

          <Svg width={svgWidth} height={58}>
            <Rect x={10} y={24} width={svgWidth - 20} height={10} rx={5} fill="#334155" />
            <Rect
              x={lowX}
              y={22}
              width={Math.max(12, highX - lowX)}
              height={14}
              rx={7}
              fill="#1E3A8A"
              stroke={COLORS.cobalt}
              strokeWidth={1.4}
            />
            <Circle cx={midX} cy={29} r={7} fill={COLORS.gold} />
            <Circle cx={midX} cy={29} r={2.5} fill={COLORS.bg} />
            {redMarkerX !== null && (
              <>
                <Line x1={redMarkerX} y1={10} x2={redMarkerX} y2={48} stroke={COLORS.rose} strokeWidth={2} />
                <Circle cx={redMarkerX} cy={10} r={4} fill={COLORS.rose} />
              </>
            )}
          </Svg>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            <Text style={{ fontSize: 8, color: COLORS.muted }}>
              {isZh ? `底线参考：${cad.format(data.valuation.floorPrice)}` : `Floor: ${cad.format(data.valuation.floorPrice)}`}
            </Text>
            <Text style={{ fontSize: 8.5, fontWeight: 'bold', color: COLORS.gold }}>
              {isZh
                ? `核心估值区：${cad.format(data.valuation.low)} – ${cad.format(data.valuation.high)}`
                : `Core Range: ${cad.format(data.valuation.low)} – ${cad.format(data.valuation.high)}`}
            </Text>
            <Text style={{ fontSize: 8, color: redMarkerX !== null ? COLORS.rose : COLORS.muted, fontWeight: redMarkerX !== null ? 'bold' : 'normal' }}>
              {redMarkerX !== null && isBuyer && data.subject.currentAskingPrice
                ? isZh
                  ? `红线当前叫价：${cad.format(data.subject.currentAskingPrice)}`
                  : `Red Ask: ${cad.format(data.subject.currentAskingPrice)}`
                : redMarkerX !== null && !isBuyer && redMarkerPrice
                  ? isZh
                    ? `红线建议挂牌价：${formatCompactMillions(data.valuation.recommendedAskingLow || redMarkerPrice)}–${formatCompactMillions(data.valuation.recommendedAskingHigh || redMarkerPrice)}`
                    : `Red Rec. Ask: ${formatCompactMillions(data.valuation.recommendedAskingLow || redMarkerPrice)}–${formatCompactMillions(data.valuation.recommendedAskingHigh || redMarkerPrice)}`
                  : isZh
                    ? `上限参考：${cad.format(data.valuation.ceilingPrice)}`
                    : `Ceiling: ${cad.format(data.valuation.ceilingPrice)}`}
            </Text>
          </View>
        </View>

        {/* Vector Gauge 2: Market Temperature Meter */}
        <View style={styles.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={{ fontSize: 10.5, fontWeight: 'bold', color: COLORS.white }}>
              {isZh ? '社区供需温度计 (Market Temperature)' : 'Community Market Temperature'}
            </Text>
            <Text style={{ fontSize: 8.5, fontWeight: 'bold', color: COLORS.emerald }}>
              {data.market.marketTempScore < 40
                ? isZh
                  ? '买方主导市场'
                  : "Buyer's Market"
                : data.market.marketTempScore <= 60
                  ? isZh
                    ? '供需温和平衡（微偏向买方议价）'
                    : 'Balanced / Mild Negotiation Edge'
                  : isZh
                    ? '卖方主导市场'
                    : "Seller's Market"}
            </Text>
          </View>

          <Svg width={svgWidth} height={32}>
            <Rect x={10} y={11} width={154} height={10} rx={4} fill="#3B82F6" />
            <Rect x={168} y={11} width={154} height={10} rx={4} fill="#10B981" />
            <Rect x={326} y={11} width={154} height={10} rx={4} fill="#F59E0B" />
            <Circle
              cx={10 + ((svgWidth - 20) * data.market.marketTempScore) / 100}
              cy={16}
              r={8}
              fill={COLORS.gold}
              stroke={COLORS.bg}
              strokeWidth={2}
            />
          </Svg>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 }}>
            <Text style={{ fontSize: 7.5, color: COLORS.muted }}>{isZh ? '买方主导（议价空间大）' : "Buyer's Market"}</Text>
            <Text style={{ fontSize: 7.5, color: COLORS.muted }}>{isZh ? '供需平衡' : 'Balanced'}</Text>
            <Text style={{ fontSize: 7.5, color: COLORS.muted }}>{isZh ? '卖方主导（竞争激烈）' : "Seller's Market"}</Text>
          </View>
        </View>

        {/* 2-Column Subject Profile & Community-Specific Benchmarks */}
        <View style={[styles.row, { gap: 12 }]}>
          <View style={[styles.card, { flex: 1, marginBottom: 0 }]}>
            <Text style={{ fontSize: 10, fontWeight: 'bold', color: COLORS.gold, marginBottom: 8 }}>
              {isZh ? '目标物业档案' : 'Subject Property Profile'}
            </Text>
            {[
              [isZh ? '具体社区' : 'Community', data.subject.community],
              [isZh ? '物业类型' : 'Property Type', data.subject.propertyType],
              [isZh ? '卧室卫浴' : 'Layout', data.subject.bedsBaths],
              [isZh ? '占地尺寸' : 'Lot Size', data.subject.lotSize],
              [isZh ? '约建面积' : 'Approx. Area', data.subject.approxSqft],
              [isZh ? '建筑年份' : 'Year Built', data.subject.yearBuilt || '—'],
            ].map(([k, v]) => (
              <View
                key={k}
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingVertical: 4,
                  borderBottomWidth: 1,
                  borderBottomColor: COLORS.border,
                }}
              >
                <Text style={{ fontSize: 8.5, color: COLORS.dim }}>{k}</Text>
                <Text style={{ fontSize: 8.5, fontWeight: 'bold', color: COLORS.white }}>{v}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.card, { flex: 1, marginBottom: 0 }]}>
            <Text style={{ fontSize: 10, fontWeight: 'bold', color: COLORS.gold, marginBottom: 8 }}>
              {isZh
                ? `${data.subject.community} 社区价格基准`
                : `${data.subject.community} Benchmarks`}
            </Text>
            {[
              [isZh ? '独立屋均价' : 'Detached Avg', cad.format(data.market.detachedAvg)],
              [isZh ? '镇屋均价' : 'Townhouse Avg', cad.format(data.market.townhouseAvg)],
              [isZh ? '公寓均价' : 'Condo Avg', cad.format(data.market.condoAvg)],
            ].map(([k, v]) => (
              <View
                key={k}
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingVertical: 5,
                  borderBottomWidth: 1,
                  borderBottomColor: COLORS.border,
                }}
              >
                <Text style={{ fontSize: 8.5, color: COLORS.dim }}>{k}</Text>
                <Text style={{ fontSize: 9, fontWeight: 'bold', color: COLORS.cobalt }}>{v}</Text>
              </View>
            ))}
            <View style={{ marginTop: 10, padding: 8, backgroundColor: COLORS.surfaceAlt, borderRadius: 6, borderWidth: 1, borderColor: COLORS.border }}>
              <Text style={{ fontSize: 8, color: COLORS.muted, lineHeight: 1.45 }}>
                {isZh
                  ? `以上基准聚焦 ${data.subject.community} 本社区；精确门牌号定价须重点对比第 4 页同街真实成交。`
                  : `Benchmarks focus specifically on ${data.subject.community}; street-level pricing relies on the comps on Page 4.`}
              </Text>
            </View>
          </View>
        </View>
      </Page>

      {/* ============================================================
          PAGE 3: PRICE TREND & 6-COMP BAR COMPARISON
         ============================================================ */}
      <Page size="LETTER" style={styles.page}>
        <RunningChrome data={data} pageNumber={3} />

        <Text style={styles.sectionEyebrow}>02 / PRICE TREND & COMPARABLES</Text>
        <Text style={styles.sectionTitle}>
          {isZh ? '价格走势与可比对比' : 'Price Trend & Comparables'}
        </Text>

        {/* Chart 1: 12-Month Price Trend */}
        <View style={styles.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
            <Text style={{ fontSize: 10, fontWeight: 'bold', color: COLORS.white }}>
              {isZh
                ? `${data.subject.community} 社区同类住宅近 12 个月均价走势`
                : `${data.subject.community} 12-Month Benchmark Price Trend`}
            </Text>
            <Text style={{ fontSize: 8, color: COLORS.gold, fontWeight: 'bold' }}>
              {formatCompactMillions(Math.min(...trendPrices))} – {formatCompactMillions(Math.max(...trendPrices))}
            </Text>
          </View>

          <Svg width={chartW} height={chartH}>
            {[0.2, 0.5, 0.8].map((ratio, idx) => (
              <Line
                key={idx}
                x1={padL}
                y1={padT + plotH * ratio}
                x2={padL + plotW}
                y2={padT + plotH * ratio}
                stroke="#334155"
                strokeWidth={1}
                strokeDasharray="3 3"
              />
            ))}
            <Path d={areaPath} fill="#1E3A8A" opacity={0.55} />
            <Path d={linePath} stroke={COLORS.cobalt} strokeWidth={2.5} fill="none" />
            {trendPoints.map((pt, idx) => (
              <Circle
                key={idx}
                cx={pt.x}
                cy={pt.y}
                r={3.4}
                fill={idx === trendPoints.length - 1 ? COLORS.gold : COLORS.cobalt}
                stroke={COLORS.bg}
                strokeWidth={1}
              />
            ))}
          </Svg>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            {trendPoints.map((pt) => (
              <View key={pt.month} style={{ alignItems: 'center', width: 34 }}>
                <Text style={{ fontSize: 7, fontWeight: 'bold', color: COLORS.white }}>{pt.month}</Text>
                <Text style={{ fontSize: 6.5, color: COLORS.dim }}>
                  {formatCompactMillions(pt.avgPrice)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Chart 2: Zoomed Price Benchmark Dot/Lollipop Plot */}
        <View style={styles.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{ fontSize: 10, fontWeight: 'bold', color: COLORS.white }}>
              {isZh
                ? `同社区可比价格定位与偏离分析（锚定估值中位 ${cad.format(data.valuation.mid)}）`
                : `Zoomed Price Benchmark vs. Est. Midpoint (${cad.format(data.valuation.mid)})`}
            </Text>
            <Text style={{ fontSize: 7.5, color: COLORS.gold, fontWeight: 'bold' }}>
              {formatCompactMillions(zoomMin)} – {formatCompactMillions(zoomMax)}
            </Text>
          </View>

          {/* Column Header + Zoomed Axis Labels */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingBottom: 5,
              borderBottomWidth: 1,
              borderBottomColor: COLORS.border,
            }}
          >
            <Text style={{ width: 152, fontSize: 7.2, fontWeight: 'bold', color: COLORS.dim }}>
              {isZh ? '房源街道地址' : 'Property Address'}
            </Text>
            <View
              style={{
                width: trackW,
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingHorizontal: 4,
              }}
            >
              <Text style={{ fontSize: 6.8, color: COLORS.dim }}>{formatCompactMillions(zoomMin)}</Text>
              <Text style={{ fontSize: 6.8, fontWeight: 'bold', color: COLORS.gold }}>
                {isZh ? `估值 ${formatCompactMillions(data.valuation.mid)}` : `Est ${formatCompactMillions(data.valuation.mid)}`}
              </Text>
              <Text style={{ fontSize: 6.8, color: COLORS.dim }}>{formatCompactMillions(zoomMax)}</Text>
            </View>
            <Text style={{ width: 52, fontSize: 7.2, fontWeight: 'bold', color: COLORS.dim, textAlign: 'right' }}>
              {isZh ? '面积' : 'Area'}
            </Text>
            <Text style={{ width: 62, fontSize: 7.2, fontWeight: 'bold', color: COLORS.dim, textAlign: 'right' }}>
              {isZh ? '价格' : 'Price'}
            </Text>
            <Text style={{ width: 48, fontSize: 7.2, fontWeight: 'bold', color: COLORS.dim, textAlign: 'right' }}>
              {isZh ? '较估值' : 'vs Est.'}
            </Text>
            <Text style={{ width: 32, fontSize: 7.2, fontWeight: 'bold', color: COLORS.dim, textAlign: 'right' }}>
              DOM
            </Text>
          </View>

          {/* Lollipop Rows */}
          {benchmarkRows.map((row, idx) => {
            const dotX = xForZoomPrice(row.price);
            const diff = row.price - data.valuation.mid;
            const diffAbsK = Math.round(Math.abs(diff) / 1000);
            const diffSign = diff >= 0 ? '+' : '-';
            const diffColor =
              row.dotColor === COLORS.roseBar
                ? COLORS.rose
                : diff >= 0
                  ? COLORS.emerald
                  : COLORS.cobalt;

            return (
              <View
                key={idx}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 4,
                  borderTopWidth: idx === 0 ? 0 : 1,
                  borderTopColor: '#1E293B',
                }}
              >
                <View
                  style={{
                    width: 152,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 4,
                    paddingRight: 4,
                  }}
                >
                  <View
                    style={{
                      paddingHorizontal: 4,
                      paddingVertical: 1.5,
                      borderRadius: 3,
                      backgroundColor: row.badgeBg,
                    }}
                  >
                    <Text style={{ fontSize: 6.1, fontWeight: 'bold', color: row.badgeText }}>
                      {row.statusLabel}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 7.5, fontWeight: 'bold', color: COLORS.white }}>
                    {row.street}
                  </Text>
                </View>

                <View style={{ width: trackW, height: 18 }}>
                  <Svg width={trackW} height={18}>
                    <Line
                      x1={trackPadX}
                      y1={9}
                      x2={trackW - trackPadX}
                      y2={9}
                      stroke="#334155"
                      strokeWidth={2}
                    />
                    <Line
                      x1={zoomMidX}
                      y1={1}
                      x2={zoomMidX}
                      y2={17}
                      stroke={COLORS.gold}
                      strokeWidth={1.3}
                      strokeDasharray="2 2"
                    />
                    <Line
                      x1={zoomMidX}
                      y1={9}
                      x2={dotX}
                      y2={9}
                      stroke={row.dotColor}
                      strokeWidth={2.8}
                    />
                    <Circle
                      cx={dotX}
                      cy={9}
                      r={4.2}
                      fill={row.dotColor}
                      stroke={COLORS.white}
                      strokeWidth={1}
                    />
                  </Svg>
                </View>

                <Text
                  style={{
                    width: 52,
                    fontSize: 7.3,
                    color: COLORS.muted,
                    textAlign: 'right',
                  }}
                >
                  {row.area}
                </Text>

                <Text
                  style={{
                    width: 62,
                    fontSize: 7.8,
                    fontWeight: 'bold',
                    color: COLORS.white,
                    textAlign: 'right',
                  }}
                >
                  {cad.format(row.price)}
                </Text>

                <Text
                  style={{
                    width: 48,
                    fontSize: 7.4,
                    fontWeight: 'bold',
                    color: diffColor,
                    textAlign: 'right',
                  }}
                >
                  {diff === 0 ? '±$0' : `${diffSign}$${diffAbsK}k`}
                </Text>

                <Text
                  style={{
                    width: 32,
                    fontSize: 7.4,
                    color: COLORS.muted,
                    textAlign: 'right',
                  }}
                >
                  {typeof row.dom === 'number' ? `${row.dom}d` : '—'}
                </Text>
              </View>
            );
          })}

          <View
            style={{
              marginTop: 6,
              paddingTop: 5,
              borderTopWidth: 1,
              borderTopColor: COLORS.border,
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}
          >
            <Text style={{ fontSize: 7, color: COLORS.gold }}>
              {isZh
                ? `金色竖线 = 本套合理估值中位（${cad.format(data.valuation.mid)}）`
                : `Gold dashed line = Estimated Midpoint (${cad.format(data.valuation.mid)})`}
            </Text>
            <Text style={{ fontSize: 7, color: COLORS.dim }}>
              {isZh ? '横向坐标局部放大至可比真实价差区间，清晰对比议价弹性' : 'Zoomed axis highlights real street-level price spread'}
            </Text>
          </View>
        </View>

        {/* Bottom Insight Box */}
        <View style={[styles.card, { backgroundColor: COLORS.surfaceAlt, borderColor: COLORS.cobaltBar, marginBottom: 0 }]}>
          <Text style={{ fontSize: 9.5, fontWeight: 'bold', color: COLORS.gold, marginBottom: 5 }}>
            {isZh ? '核心定价观察 (Key Pricing Takeaways)' : 'Key Pricing Takeaways'}
          </Text>
          {data.strategy.rationalePoints.map((pt, i) => (
            <Text key={i} style={{ fontSize: 8.2, color: COLORS.muted, marginBottom: 3.5, lineHeight: 1.45 }}>
              • {pt}
            </Text>
          ))}
        </View>
      </Page>

      {/* ============================================================
          PAGE 4: PANORAMIC MAP + 6 COMPS WITH REAL PHOTO THUMBNAILS
         ============================================================ */}
      <Page size="LETTER" style={styles.page}>
        <RunningChrome data={data} pageNumber={4} />

        <Text style={styles.sectionEyebrow}>03 / MAP & COMPARABLE SALES</Text>
        <Text style={[styles.sectionTitle, { marginBottom: 8 }]}>
          {isZh ? '周边地图与成交明细' : 'Map & Comparable Sales'}
        </Text>

        {/* Full-Width Panoramic Map Card */}
        <View
          style={{
            backgroundColor: COLORS.surface,
            borderWidth: 1,
            borderColor: COLORS.border,
            borderRadius: 8,
            padding: 9,
            marginBottom: 8,
          }}
        >
          <View
            style={{
              width: mapViewW,
              height: mapViewH,
              position: 'relative',
              backgroundColor: '#F1F5F9',
              borderRadius: 6,
              borderWidth: 1.5,
              borderColor: COLORS.gold,
              overflow: 'hidden',
            }}
          >
            {data.mapVisual?.kind === 'static-image' ? (
              <>
                <Image
                  src={data.mapVisual.dataUri}
                  style={{ width: mapViewW, height: mapViewH, objectFit: 'cover' }}
                />
                {data.mapVisual.pins.map((pin, idx) =>
                  renderMapPinOverlay(pin, idx, mapViewW, mapViewH)
                )}
              </>
            ) : data.mapVisual?.kind === 'tile-grid' ? (
              <>
                {(() => {
                  const visual = data.mapVisual;
                  return visual.tiles.map((tileUri, idx) => {
                    const col = idx % visual.cols;
                    const row = Math.floor(idx / visual.cols);
                    return (
                      <Image
                        key={idx}
                        src={tileUri}
                        style={{
                          position: 'absolute',
                          left: col * visual.tileSize,
                          top: row * visual.tileSize - visual.cropTop,
                          width: visual.tileSize + 1,
                          height: visual.tileSize + 1,
                        }}
                      />
                    );
                  });
                })()}
                {data.mapVisual.pins.map((pin, idx) =>
                  renderMapPinOverlay(pin, idx, mapViewW, mapViewH)
                )}
              </>
            ) : (
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 12 }}>
                <Text style={{ fontSize: 8.5, color: COLORS.bg, textAlign: 'center' }}>
                  {data.subject.address}
                </Text>
              </View>
            )}
          </View>

          {/* Compact Horizontal Legend Bar */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 6,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <View
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 7,
                    backgroundColor: COLORS.gold,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <HousePinIcon size={8} color={COLORS.bg} />
                </View>
                <Text style={{ fontSize: 7.5, color: COLORS.gold, fontWeight: 'bold' }}>
                  {isZh ? `目标物业 (${shortSubject})` : `Subject (${shortSubject})`}
                </Text>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <View
                  style={{
                    paddingHorizontal: 5,
                    paddingVertical: 1.5,
                    borderRadius: 6,
                    backgroundColor: '#1D4ED8',
                  }}
                >
                  <Text style={{ fontSize: 6.5, fontWeight: 'bold', color: COLORS.white }}>SOLD</Text>
                </View>
                <Text style={{ fontSize: 7.5, color: COLORS.muted }}>
                  {isZh ? `近期已售 (${soldCount} 套)` : `Sold (${soldCount})`}
                </Text>
              </View>

              {activeCount > 0 && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <View
                    style={{
                      paddingHorizontal: 5,
                      paddingVertical: 1.5,
                      borderRadius: 6,
                      backgroundColor: '#059669',
                    }}
                  >
                    <Text style={{ fontSize: 6.5, fontWeight: 'bold', color: COLORS.white }}>ACTIVE</Text>
                  </View>
                  <Text style={{ fontSize: 7.5, color: COLORS.muted }}>
                    {isZh ? `当前在售 (${activeCount} 套)` : `Active (${activeCount})`}
                  </Text>
                </View>
              )}
            </View>

            <Text style={{ fontSize: 7.5, color: COLORS.dim }}>
              {data.subject.community}
            </Text>
          </View>
        </View>

        {/* 6-Comparable Visual Matrix Table with Property Photo Thumbnails */}
        <View
          style={{
            borderWidth: 1,
            borderColor: COLORS.border,
            borderRadius: 8,
            overflow: 'hidden',
            marginBottom: 7,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: '#020617',
              paddingVertical: 5,
              paddingHorizontal: 8,
              alignItems: 'center',
            }}
          >
            <Text style={{ width: 52, fontSize: 7.5, fontWeight: 'bold', color: COLORS.gold }}>
              {isZh ? '实景图' : 'Photo'}
            </Text>
            <Text style={{ flex: 2.15, fontSize: 7.5, fontWeight: 'bold', color: COLORS.gold }}>
              {isZh ? '可比地址与户型距离' : 'Address & Specs'}
            </Text>
            <Text style={{ flex: 0.95, fontSize: 7.5, fontWeight: 'bold', color: COLORS.gold }}>
              {isZh ? '挂牌价' : 'List'}
            </Text>
            <Text style={{ flex: 1.0, fontSize: 7.5, fontWeight: 'bold', color: COLORS.gold }}>
              {isZh ? '成交 / 状态' : 'Sold / Status'}
            </Text>
            <Text style={{ width: 30, fontSize: 7.5, fontWeight: 'bold', color: COLORS.gold }}>
              DOM
            </Text>
            <Text style={{ flex: 1.85, fontSize: 7.5, fontWeight: 'bold', color: COLORS.gold }}>
              {isZh ? '相对本套差异调整' : 'Adjustments'}
            </Text>
          </View>

          {data.comps.map((comp, idx) => (
            <View
              key={comp.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 4.5,
                paddingHorizontal: 8,
                backgroundColor: idx % 2 === 0 ? COLORS.surface : COLORS.surfaceAlt,
                borderTopWidth: 1,
                borderTopColor: COLORS.border,
              }}
            >
              <View style={{ width: 52 }}>
                {comp.photoDataUri ? (
                  <Image
                    src={comp.photoDataUri}
                    style={{
                      width: 44,
                      height: 28,
                      borderRadius: 4,
                      objectFit: 'cover',
                      borderWidth: 1,
                      borderColor: COLORS.border,
                    }}
                  />
                ) : (
                  <View
                    style={{
                      width: 44,
                      height: 28,
                      borderRadius: 4,
                      backgroundColor: COLORS.bg,
                      borderWidth: 1,
                      borderColor: COLORS.border,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 6.5, color: COLORS.dim }}>Photo</Text>
                  </View>
                )}
              </View>

              <View style={{ flex: 2.15, paddingRight: 5 }}>
                <Text style={{ fontSize: 8, fontWeight: 'bold', color: COLORS.white }}>
                  {comp.address.split(',')[0]}
                </Text>
                <Text style={{ fontSize: 6.8, color: COLORS.dim, marginTop: 1.5 }}>
                  {comp.bedsBaths} · {comp.distanceKm} km
                </Text>
              </View>

              <Text style={{ flex: 0.95, fontSize: 7.8, color: COLORS.muted }}>
                {cad.format(comp.listPrice)}
              </Text>

              <Text
                style={{
                  flex: 1.0,
                  fontSize: 8,
                  fontWeight: 'bold',
                  color: comp.status === 'sold' ? COLORS.cobalt : COLORS.emerald,
                }}
              >
                {comp.status === 'sold' && comp.soldPrice
                  ? cad.format(comp.soldPrice)
                  : isZh
                    ? '在售中'
                    : 'Active'}
              </Text>

              <Text style={{ width: 30, fontSize: 7.8, color: COLORS.muted }}>
                {comp.dom}d
              </Text>

              <View style={{ flex: 1.85, gap: 2 }}>
                {comp.adjustments.map((adj, aIdx) => (
                  <View
                    key={aIdx}
                    style={{
                      paddingHorizontal: 5,
                      paddingVertical: 1.5,
                      borderRadius: 3,
                      backgroundColor:
                        adj.type === 'pos'
                          ? COLORS.emeraldSoft
                          : adj.type === 'neg'
                            ? COLORS.roseSoft
                            : '#334155',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 6.5,
                        fontWeight: 'bold',
                        color:
                          adj.type === 'pos'
                            ? COLORS.emerald
                            : adj.type === 'neg'
                              ? COLORS.rose
                              : COLORS.muted,
                      }}
                    >
                      {adj.text}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>

        <View style={[styles.card, { padding: 8, marginBottom: 0 }]}>
          <Text style={{ fontSize: 8, fontWeight: 'bold', color: COLORS.gold, marginBottom: 2 }}>
            {isZh ? '可比调整说明' : 'Adjustment Methodology'}
          </Text>
          <Text style={{ fontSize: 7.4, color: COLORS.muted, lineHeight: 1.4 }}>
            {isZh
              ? `以上 ${data.comps.length} 套可比房源均位于 ${data.subject.community} 半径 1 公里内，综合占地、地下室装修、厨卫升级与挂牌周期进行价值校准。`
              : `All ${data.comps.length} comparables sit within 1 km in ${data.subject.community}, adjusted for lot frontage, basement finish, upgrades, and DOM.`}
          </Text>
        </View>
      </Page>

      {/* ============================================================
          PAGE 5: TAILORED STRATEGY & DIRECT JAY CONSULTATION
         ============================================================ */}
      <Page size="LETTER" style={styles.page}>
        <RunningChrome data={data} pageNumber={5} />

        <Text style={styles.sectionEyebrow}>04 / ACTION STRATEGY & NEXT STEPS</Text>
        <Text style={styles.sectionTitle}>
          {isBuyer
            ? isZh
              ? '出价策略与下一步'
              : 'Offer Strategy & Next Steps'
            : isZh
              ? '定价策略与下一步'
              : 'Pricing Strategy & Next Steps'}
        </Text>

        {isBuyer ? (
          <View style={[styles.kpiGrid, { marginBottom: 10 }]}>
            <View style={[styles.kpiCard, { backgroundColor: '#052E16', borderColor: '#166534' }]}>
              <Text style={[styles.kpiLabel, { color: COLORS.emerald, fontWeight: 'bold' }]}>
                {isZh ? '第 1 档 · 试探开价 (Opening)' : 'Tier 1 · Opening Offer'}
              </Text>
              <Text style={[styles.kpiValue, { color: COLORS.emerald }]}>
                {cad.format(data.valuation.openingOffer || data.valuation.low)}
              </Text>
              <Text style={styles.kpiSub}>{isZh ? '测试卖家底线与交接诉求' : 'Test seller flexibility'}</Text>
            </View>
            <View style={[styles.kpiCard, { backgroundColor: '#172554', borderColor: '#1D4ED8' }]}>
              <Text style={[styles.kpiLabel, { color: COLORS.cobalt, fontWeight: 'bold' }]}>
                {isZh ? '第 2 档 · 目标成交 (Target)' : 'Tier 2 · Target Settlement'}
              </Text>
              <Text style={[styles.kpiValue, { color: COLORS.cobalt }]}>
                {cad.format(data.valuation.targetOffer || data.valuation.mid)}
              </Text>
              <Text style={styles.kpiSub}>{isZh ? '最贴合可比公允价值' : 'Aligned with fair comps'}</Text>
            </View>
            <View style={[styles.kpiCard, { backgroundColor: '#450A0A', borderColor: '#991B1B' }]}>
              <Text style={[styles.kpiLabel, { color: COLORS.rose, fontWeight: 'bold' }]}>
                {isZh ? '第 3 档 · 理性封顶 (Walk-Away)' : 'Tier 3 · Walk-Away Ceiling'}
              </Text>
              <Text style={[styles.kpiValue, { color: COLORS.rose }]}>
                {cad.format(data.valuation.walkAwayPrice || data.valuation.high)}
              </Text>
              <Text style={styles.kpiSub}>{isZh ? '超价建议转向竞品盘' : 'Pivot to competing listings'}</Text>
            </View>
          </View>
        ) : (
          <View style={[styles.kpiGrid, { marginBottom: 10 }]}>
            <View style={[styles.kpiCard, { backgroundColor: '#172554', borderColor: '#1D4ED8' }]}>
              <Text style={[styles.kpiLabel, { color: COLORS.cobalt, fontWeight: 'bold' }]}>
                {isZh ? '建议挂牌价 (Asking Price)' : 'Recommended Asking'}
              </Text>
              <Text style={[styles.kpiValue, { color: COLORS.cobalt }]}>
                {formatCompactMillions(data.valuation.recommendedAskingLow || data.valuation.low)} –{' '}
                {formatCompactMillions(data.valuation.recommendedAskingHigh || data.valuation.high)}
              </Text>
              <Text style={styles.kpiSub}>{isZh ? '精准卡位 $1.5M 买家搜索上限' : 'Captures $1.5M buyer search filter'}</Text>
            </View>
            <View style={[styles.kpiCard, { backgroundColor: '#450A0A', borderColor: '#991B1B' }]}>
              <Text style={[styles.kpiLabel, { color: COLORS.rose, fontWeight: 'bold' }]}>
                {isZh ? '可接受底价下限 (Floor)' : 'Acceptable Floor'}
              </Text>
              <Text style={[styles.kpiValue, { color: COLORS.rose }]}>
                {cad.format(data.valuation.floorPrice)}
              </Text>
              <Text style={styles.kpiSub}>{isZh ? '贴近装修较旧可比底线' : 'Near unrenovated comp floor'}</Text>
            </View>
            <View style={[styles.kpiCard, { backgroundColor: '#052E16', borderColor: '#166534' }]}>
              <Text style={[styles.kpiLabel, { color: COLORS.emerald, fontWeight: 'bold' }]}>
                {isZh ? '理想冲高上限 (Ceiling)' : 'Target Upside Ceiling'}
              </Text>
              <Text style={[styles.kpiValue, { color: COLORS.emerald }]}>
                {cad.format(data.valuation.ceilingPrice)}
              </Text>
              <Text style={styles.kpiSub}>{isZh ? '屋况优良+首周高关注' : 'Peak week-1 buyer demand'}</Text>
            </View>
          </View>
        )}

        {/* Stacked Financial Breakdown Bar */}
        <View style={styles.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={{ fontSize: 9.5, fontWeight: 'bold', color: COLORS.white }}>
              {data.strategy.financialTitle}
            </Text>
            <Text style={{ fontSize: 9.5, fontWeight: 'bold', color: COLORS.gold }}>
              {data.strategy.financialTotalLabel}: {cad.format(data.strategy.financialTotalAmount)}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', marginBottom: 8 }}>
            {data.strategy.financialBreakdown.map((item, idx) => (
              <View
                key={idx}
                style={{
                  width: `${Math.max(4, (item.amount / finSum) * 100)}%`,
                  height: 12,
                  backgroundColor: item.color,
                }}
              />
            ))}
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {data.strategy.financialBreakdown.map((item, idx) => (
              <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: item.color }} />
                <Text style={{ fontSize: 7.5, color: COLORS.muted }}>
                  {item.label}: <Text style={{ fontWeight: 'bold', color: COLORS.white }}>{cad.format(item.amount)}</Text>
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Action Checklist */}
        <View style={styles.card}>
          <Text style={{ fontSize: 9.5, fontWeight: 'bold', color: COLORS.white, marginBottom: 7 }}>
            {isBuyer
              ? isZh
                ? 'Offer 条款与实地验房关键清单'
                : 'Offer Protection & Due-Diligence Checklist'
              : isZh
                ? '上市前 2 周高回报准备与避坑清单'
                : 'Pre-Listing High-ROI Prep & Pitfalls'}
          </Text>
          <View style={{ gap: 6 }}>
            {data.strategy.checklist.map((item, idx) => (
              <View key={idx} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                <View
                  style={{
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    borderRadius: 4,
                    backgroundColor:
                      item.priority === 'avoid'
                        ? COLORS.roseSoft
                        : item.priority === 'high'
                          ? COLORS.emeraldSoft
                          : COLORS.cobaltSoft,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 7,
                      fontWeight: 'bold',
                      color:
                        item.priority === 'avoid'
                          ? COLORS.rose
                          : item.priority === 'high'
                            ? COLORS.emerald
                            : COLORS.cobalt,
                    }}
                  >
                    {item.priority === 'avoid'
                      ? isZh
                        ? '避坑'
                        : 'AVOID'
                      : item.priority === 'high'
                        ? isZh
                          ? '重点'
                          : 'HIGH ROI'
                        : isZh
                          ? '建议'
                          : 'TIP'}
                  </Text>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Text style={{ fontSize: 8.5, fontWeight: 'bold', color: COLORS.white }}>
                      {item.title}
                    </Text>
                    {(item.budgetLabel || item.valueImpactLabel) && (
                      <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                        {item.budgetLabel && (
                          <View
                            style={{
                              paddingHorizontal: 5,
                              paddingVertical: 1.5,
                              borderRadius: 3,
                              backgroundColor: '#334155',
                            }}
                          >
                            <Text style={{ fontSize: 6.6, fontWeight: 'bold', color: COLORS.muted }}>
                              {item.budgetLabel}
                            </Text>
                          </View>
                        )}
                        {item.valueImpactLabel && (
                          <View
                            style={{
                              paddingHorizontal: 5,
                              paddingVertical: 1.5,
                              borderRadius: 3,
                              backgroundColor:
                                item.priority === 'avoid'
                                  ? COLORS.roseSoft
                                  : item.priority === 'high'
                                    ? COLORS.emeraldSoft
                                    : COLORS.cobaltSoft,
                            }}
                          >
                            <Text
                              style={{
                                fontSize: 6.6,
                                fontWeight: 'bold',
                                color:
                                  item.priority === 'avoid'
                                    ? COLORS.rose
                                    : item.priority === 'high'
                                      ? COLORS.emerald
                                      : COLORS.cobalt,
                              }}
                            >
                              {item.valueImpactLabel}
                            </Text>
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                  <Text style={{ fontSize: 7.5, color: COLORS.muted, marginTop: 2 }}>{item.detail}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Direct Contact & Strategy Discussion Card */}
        <View
          style={{
            backgroundColor: '#020617',
            borderWidth: 1,
            borderColor: COLORS.gold,
            borderRadius: 10,
            padding: 14,
            color: COLORS.white,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ fontSize: 10.5, fontWeight: 'bold', color: COLORS.gold }}>
              {isZh
                ? `联系 ${SITE_CONFIG.tradeName}，一对一复盘以上定价与行动方案`
                : `Connect with ${SITE_CONFIG.tradeName} to Review These Recommendations`}
            </Text>
            <Text style={{ fontSize: 7.8, color: COLORS.muted, marginTop: 5, lineHeight: 1.5 }}>
              {isZh
                ? `如果您对上述${isBuyer ? '出价阶梯、谈判筹码或交接预算' : '挂牌价建议、售前准备或净收益测算'}有任何疑问，欢迎直接扫码加我微信，或预约 15 分钟视频通话。我会结合您的具体情况与时间表，为您进一步细化落地方案。`
                : `Have questions about the ${isBuyer ? 'offer strategy, comps, or closing budget' : 'asking range, prep plan, or net proceeds'} above? Scan the WeChat QR or book a 15-minute video consultation so we can tailor the next steps to your timeline.`}
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 9, alignItems: 'center' }}>
              {SITE_CONFIG.bookingUrl && (
                <Link
                  src={SITE_CONFIG.bookingUrl}
                  style={{
                    backgroundColor: COLORS.cobaltBar,
                    color: COLORS.white,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 6,
                    fontSize: 8,
                    fontWeight: 'bold',
                    textDecoration: 'none',
                  }}
                >
                  {isZh ? '预约 15 分钟 Google Meet 视频讨论' : 'Book 15-Min Google Meet Discussion'}
                </Link>
              )}
              <Text style={{ fontSize: 7.5, color: COLORS.muted }}>
                {SITE_CONFIG.leadEmail} · {SITE_CONFIG.phoneDisplay}
              </Text>
            </View>
          </View>

          {wechatImg && (
            <View style={{ alignItems: 'center', backgroundColor: COLORS.white, padding: 5, borderRadius: 6 }}>
              <Image src={wechatImg} style={{ width: 52, height: 52 }} />
              <Text style={{ fontSize: 6.5, color: COLORS.bg, fontWeight: 'bold', marginTop: 2 }}>
                {isZh ? '微信扫码联系 Jay' : 'Scan WeChat'}
              </Text>
            </View>
          )}
        </View>
      </Page>
    </Document>
  );
}
