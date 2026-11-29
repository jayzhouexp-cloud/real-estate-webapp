import { matchGtaMarketBenchmark } from '@/data/gtaMarketBenchmarks';

export interface ValuationComp {
  address: string;
  soldPrice: number;
  soldDate: string;
  notes: string;
}

export interface AutomatedValuationReport {
  mode: 'mls-comps' | 'gta-benchmark';
  provider: 'repliers' | 'proptx' | 'gta-benchmark';
  address: string;
  city: { en: string; zh: string };
  isExactCityMatch: boolean;
  generatedAt: string;
  estimateLow?: number;
  estimateHigh?: number;
  avgSold?: number;
  medianSold?: number;
  comps: ValuationComp[];
  benchmark: {
    detachedAvg: number;
    townhouseAvg: number;
    condoAvg: number;
    avgDaysOnMarket: number;
    yoyChangePct: number;
    note: { en: string; zh: string };
  };
  summary: { en: string; zh: string };
}

const cadFormatter = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  maximumFractionDigits: 0,
});

function computeEstimateStats(comps: ValuationComp[]) {
  const prices = comps
    .map((c) => c.soldPrice)
    .filter((p) => Number.isFinite(p) && p > 0)
    .sort((a, b) => a - b);

  if (prices.length === 0) return null;

  const avgSold = Math.round(prices.reduce((sum, p) => sum + p, 0) / prices.length);
  const mid = Math.floor(prices.length / 2);
  const medianSold =
    prices.length % 2 === 1
      ? prices[mid]
      : Math.round((prices[mid - 1] + prices[mid]) / 2);

  const estimateLow = Math.round((medianSold * 0.95) / 5000) * 5000;
  const estimateHigh = Math.round((medianSold * 1.05) / 5000) * 5000;

  return { avgSold, medianSold, estimateLow, estimateHigh };
}

function extractCityToken(address: string, fallbackCityEn: string): string {
  const segments = address
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (segments.length >= 2) {
    return segments[1];
  }
  return fallbackCityEn.split('(')[0].trim();
}

async function fetchRepliersComps(address: string, cityHint: string): Promise<ValuationComp[]> {
  const apiKey = process.env.REPLIERS_API_KEY;
  if (!apiKey) return [];

  const cityQuery = extractCityToken(address, cityHint);
  const url = `https://api.repliers.io/listings?status=U&lastStatus=Sld&resultsPerPage=5&sortBy=soldDateDesc&city=${encodeURIComponent(cityQuery)}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'REPLIERS-API-KEY': apiKey,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });

  if (!response.ok) return [];

  const data = (await response.json()) as {
    listings?: Array<{
      soldPrice?: number | string;
      soldDate?: string;
      address?: {
        streetNumber?: string;
        streetName?: string;
        streetSuffix?: string;
        city?: string;
      };
      details?: {
        numBedrooms?: number | string;
        numBathrooms?: number | string;
        propertyType?: string;
      };
    }>;
  };

  if (!Array.isArray(data.listings)) return [];

  return data.listings
    .map((item) => {
      const price = Number(item.soldPrice);
      const addrObj = item.address || {};
      const street = [addrObj.streetNumber, addrObj.streetName, addrObj.streetSuffix]
        .filter(Boolean)
        .join(' ');
      const fullAddress = [street, addrObj.city].filter(Boolean).join(', ');
      const specs = [
        item.details?.propertyType,
        item.details?.numBedrooms ? `${item.details.numBedrooms} Bed` : '',
        item.details?.numBathrooms ? `${item.details.numBathrooms} Bath` : '',
      ]
        .filter(Boolean)
        .join(' · ');

      return {
        address: fullAddress || cityQuery,
        soldPrice: Number.isFinite(price) && price > 0 ? Math.round(price) : 0,
        soldDate: item.soldDate ? String(item.soldDate).slice(0, 10) : '',
        notes: specs,
      };
    })
    .filter((c) => c.soldPrice > 0);
}

async function fetchPropTxComps(address: string, cityHint: string): Promise<ValuationComp[]> {
  const token = process.env.PROPTX_VOW_TOKEN;
  if (!token) return [];

  const apiBase = (process.env.PROPTX_API_BASE || 'https://query.ampre.ca/odata').replace(/\/$/, '');
  const cityQuery = extractCityToken(address, cityHint).replace(/'/g, "''");
  const filter = `StandardStatus eq 'Closed' and contains(City, '${cityQuery}')`;
  const url = `${apiBase}/Property?$filter=${encodeURIComponent(filter)}&$orderby=CloseDate desc&$top=5&$select=UnparsedAddress,ClosePrice,CloseDate,BedroomsTotal,BathroomsTotalInteger,PropertySubType`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    cache: 'no-store',
  });

  if (!response.ok) return [];

  const data = (await response.json()) as {
    value?: Array<{
      UnparsedAddress?: string;
      ClosePrice?: number;
      CloseDate?: string;
      BedroomsTotal?: number;
      BathroomsTotalInteger?: number;
      PropertySubType?: string;
    }>;
  };

  if (!Array.isArray(data.value)) return [];

  return data.value
    .map((row) => {
      const price = Number(row.ClosePrice);
      const specs = [
        row.PropertySubType,
        row.BedroomsTotal ? `${row.BedroomsTotal} Bed` : '',
        row.BathroomsTotalInteger ? `${row.BathroomsTotalInteger} Bath` : '',
      ]
        .filter(Boolean)
        .join(' · ');

      return {
        address: row.UnparsedAddress || cityQuery,
        soldPrice: Number.isFinite(price) && price > 0 ? Math.round(price) : 0,
        soldDate: row.CloseDate ? String(row.CloseDate).slice(0, 10) : '',
        notes: specs,
      };
    })
    .filter((c) => c.soldPrice > 0);
}

async function generateOptionalGeminiSummary(params: {
  address: string;
  cityLabel: string;
  language: 'zh' | 'en';
  detachedAvg: number;
  townhouseAvg: number;
  condoAvg: number;
  avgDom: number;
  comps: ValuationComp[];
  estimateLow?: number;
  estimateHigh?: number;
}): Promise<string | null> {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) return null;

  const isZh = params.language === 'zh';
  const prompt = isZh
    ? `请用简洁客观的中文（2-3 句话，约 90 字以内，不要保证房价）总结这份 GTA 房产自动参考报告：目标地址 ${params.address}（区域：${params.cityLabel}，独立屋均价 ${cadFormatter.format(params.detachedAvg)}，镇屋 ${cadFormatter.format(params.townhouseAvg)}，公寓 ${cadFormatter.format(params.condoAvg)}，平均挂牌 ${params.avgDom} 天${
        params.estimateLow && params.estimateHigh
          ? `，近期同区可比成交估算区间 ${cadFormatter.format(params.estimateLow)} - ${cadFormatter.format(params.estimateHigh)}`
          : ''
      }）。`
    : `Write a concise, objective 2-3 sentence summary (under 75 words, no price guarantees) for an automated GTA market report for ${params.address} in ${params.cityLabel} (Detached avg ${cadFormatter.format(params.detachedAvg)}, Townhouse ${cadFormatter.format(params.townhouseAvg)}, Condo ${cadFormatter.format(params.condoAvg)}, avg DOM ${params.avgDom} days${
        params.estimateLow && params.estimateHigh
          ? `, estimated comparable range ${cadFormatter.format(params.estimateLow)} - ${cadFormatter.format(params.estimateHigh)}`
          : ''
      }).`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 220 },
        }),
      }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch {
    return null;
  }
}

export async function generateAutomatedValuation(params: {
  address: string;
  language: 'zh' | 'en';
}): Promise<AutomatedValuationReport> {
  const { benchmark, isExactCityMatch } = matchGtaMarketBenchmark(params.address);
  const generatedAt = new Date().toISOString();

  // 1. Try Repliers MLS VOW API if configured
  if (process.env.REPLIERS_API_KEY) {
    try {
      const comps = await fetchRepliersComps(params.address, benchmark.city.en);
      const stats = computeEstimateStats(comps);
      if (stats && comps.length > 0) {
        const aiText = await generateOptionalGeminiSummary({
          address: params.address,
          cityLabel: benchmark.city[params.language],
          language: params.language,
          detachedAvg: benchmark.detachedAvg,
          townhouseAvg: benchmark.townhouseAvg,
          condoAvg: benchmark.condoAvg,
          avgDom: benchmark.avgDaysOnMarket,
          comps,
          estimateLow: stats.estimateLow,
          estimateHigh: stats.estimateHigh,
        });

        return {
          mode: 'mls-comps',
          provider: 'repliers',
          address: params.address,
          city: benchmark.city,
          isExactCityMatch,
          generatedAt,
          estimateLow: stats.estimateLow,
          estimateHigh: stats.estimateHigh,
          avgSold: stats.avgSold,
          medianSold: stats.medianSold,
          comps,
          benchmark: {
            detachedAvg: benchmark.detachedAvg,
            townhouseAvg: benchmark.townhouseAvg,
            condoAvg: benchmark.condoAvg,
            avgDaysOnMarket: benchmark.avgDaysOnMarket,
            yoyChangePct: benchmark.yoyChangePct,
            note: benchmark.note,
          },
          summary: {
            zh:
              (params.language === 'zh' && aiText) ||
              `基于 ${benchmark.city.zh} 近期 ${comps.length} 套 MLS 成交记录，可比均价 ${cadFormatter.format(stats.avgSold)}，自动参考区间为 ${cadFormatter.format(stats.estimateLow)} – ${cadFormatter.format(stats.estimateHigh)}。`,
            en:
              (params.language === 'en' && aiText) ||
              `Based on ${comps.length} recent MLS comparable sales in ${benchmark.city.en} (avg ${cadFormatter.format(stats.avgSold)}), the automated estimate range is ${cadFormatter.format(stats.estimateLow)} – ${cadFormatter.format(stats.estimateHigh)}.`,
          },
        };
      }
    } catch (err) {
      console.error('[VALUATION_REPLIERS_ERROR]', err);
    }
  }

  // 2. Try PropTx RESO VOW API if configured
  if (process.env.PROPTX_VOW_TOKEN) {
    try {
      const comps = await fetchPropTxComps(params.address, benchmark.city.en);
      const stats = computeEstimateStats(comps);
      if (stats && comps.length > 0) {
        return {
          mode: 'mls-comps',
          provider: 'proptx',
          address: params.address,
          city: benchmark.city,
          isExactCityMatch,
          generatedAt,
          estimateLow: stats.estimateLow,
          estimateHigh: stats.estimateHigh,
          avgSold: stats.avgSold,
          medianSold: stats.medianSold,
          comps,
          benchmark: {
            detachedAvg: benchmark.detachedAvg,
            townhouseAvg: benchmark.townhouseAvg,
            condoAvg: benchmark.condoAvg,
            avgDaysOnMarket: benchmark.avgDaysOnMarket,
            yoyChangePct: benchmark.yoyChangePct,
            note: benchmark.note,
          },
          summary: {
            zh: `基于 PropTx 近期 ${comps.length} 套 MLS 成交记录，可比均价 ${cadFormatter.format(stats.avgSold)}，自动参考区间为 ${cadFormatter.format(stats.estimateLow)} – ${cadFormatter.format(stats.estimateHigh)}。`,
            en: `Based on ${comps.length} recent PropTx MLS sold comparables (avg ${cadFormatter.format(stats.avgSold)}), the automated estimate range is ${cadFormatter.format(stats.estimateLow)} – ${cadFormatter.format(stats.estimateHigh)}.`,
          },
        };
      }
    } catch (err) {
      console.error('[VALUATION_PROPTX_ERROR]', err);
    }
  }

  // 3. Default zero-cost GTA public Market Watch automated benchmark
  const aiSummary = await generateOptionalGeminiSummary({
    address: params.address,
    cityLabel: benchmark.city[params.language],
    language: params.language,
    detachedAvg: benchmark.detachedAvg,
    townhouseAvg: benchmark.townhouseAvg,
    condoAvg: benchmark.condoAvg,
    avgDom: benchmark.avgDaysOnMarket,
    comps: [],
  });

  return {
    mode: 'gta-benchmark',
    provider: 'gta-benchmark',
    address: params.address,
    city: benchmark.city,
    isExactCityMatch,
    generatedAt,
    comps: [],
    benchmark: {
      detachedAvg: benchmark.detachedAvg,
      townhouseAvg: benchmark.townhouseAvg,
      condoAvg: benchmark.condoAvg,
      avgDaysOnMarket: benchmark.avgDaysOnMarket,
      yoyChangePct: benchmark.yoyChangePct,
      note: benchmark.note,
    },
    summary: {
      zh:
        (params.language === 'zh' && aiSummary) ||
        `${benchmark.city.zh}当前参考均价：独立屋约 ${cadFormatter.format(benchmark.detachedAvg)}、镇屋约 ${cadFormatter.format(benchmark.townhouseAvg)}、公寓约 ${cadFormatter.format(benchmark.condoAvg)}，平均挂牌约 ${benchmark.avgDaysOnMarket} 天。`,
      en:
        (params.language === 'en' && aiSummary) ||
        `Current ${benchmark.city.en} public benchmark: Detached ~${cadFormatter.format(benchmark.detachedAvg)}, Townhouse ~${cadFormatter.format(benchmark.townhouseAvg)}, Condo ~${cadFormatter.format(benchmark.condoAvg)}, avg ${benchmark.avgDaysOnMarket} days on market.`,
    },
  };
}
