export interface CityBenchmark {
  id: string;
  city: { en: string; zh: string };
  keywords: string[];
  detachedAvg: number;
  townhouseAvg: number;
  condoAvg: number;
  avgDaysOnMarket: number;
  yoyChangePct: number;
  note: { en: string; zh: string };
}

export const GTA_MARKET_BENCHMARKS_META = {
  period: {
    en: 'Public GTA Market Watch Reference',
    zh: 'GTA 公开市场月报参考基准',
  },
  sourceNote: {
    en: 'Based on publicly reported TRREB Market Watch regional averages. Update figures monthly in src/data/gtaMarketBenchmarks.ts.',
    zh: '基于 TRREB 公开 Market Watch 区域均价整理，仅供初步参考；精确门牌号估值需结合同社区近期 MLS 成交明细。',
  },
} as const;

export const GTA_CITY_BENCHMARKS: CityBenchmark[] = [
  {
    id: 'toronto',
    city: { en: 'Toronto (City of Toronto)', zh: '多伦多市区 (Toronto)' },
    keywords: ['toronto', 'north york', 'scarborough', 'etobicoke', 'east york', 'york'],
    detachedAvg: 1620000,
    townhouseAvg: 980000,
    condoAvg: 695000,
    avgDaysOnMarket: 24,
    yoyChangePct: -1.8,
    note: {
      en: 'Central, North York, Scarborough & Etobicoke vary significantly by school district and lot size.',
      zh: '多伦多市区各片区（中区/北约克/士嘉堡/怡陶碧谷）受学区与占地影响价差较大。',
    },
  },
  {
    id: 'markham',
    city: { en: 'Markham', zh: '万锦 (Markham)' },
    keywords: ['markham', 'unionville', 'milliken', 'cornell', 'berczy'],
    detachedAvg: 1650000,
    townhouseAvg: 1120000,
    condoAvg: 685000,
    avgDaysOnMarket: 22,
    yoyChangePct: -1.2,
    note: {
      en: 'Top-ranked school pockets (Unionville, Berczy) continue to command stronger buyer demand.',
      zh: '渔人村、Berczy 等学区板块的抗跌性与成交活跃度通常高于均值。',
    },
  },
  {
    id: 'richmond-hill',
    city: { en: 'Richmond Hill', zh: '列治文山 (Richmond Hill)' },
    keywords: ['richmond hill', 'oak ridges', 'bayview hill', 'jefferson'],
    detachedAvg: 1690000,
    townhouseAvg: 1100000,
    condoAvg: 660000,
    avgDaysOnMarket: 25,
    yoyChangePct: -1.5,
    note: {
      en: 'Bayview Hill, Rouge Woods & Oak Ridges differ notably by lot frontage and home age.',
      zh: '富豪山庄、Rouge Woods 与 Oak Ridges 按面宽和房龄差异明显。',
    },
  },
  {
    id: 'vaughan',
    city: { en: 'Vaughan', zh: '旺市 (Vaughan)' },
    keywords: ['vaughan', 'woodbridge', 'thornhill', 'maple', 'concord', 'kleinburg'],
    detachedAvg: 1630000,
    townhouseAvg: 1080000,
    condoAvg: 650000,
    avgDaysOnMarket: 26,
    yoyChangePct: -1.9,
    note: {
      en: 'Transit-oriented condos around VMC and family homes in Thornhill/Woodbridge follow distinct cycles.',
      zh: 'VMC 地铁沿线公寓与 Thornhill/Woodbridge 低密度住宅的供需节奏差异较大。',
    },
  },
  {
    id: 'mississauga',
    city: { en: 'Mississauga', zh: '密西沙加 (Mississauga)' },
    keywords: ['mississauga', 'port credit', 'erin mills', 'streetsville', 'meadowvale', 'cooksville'],
    detachedAvg: 1460000,
    townhouseAvg: 940000,
    condoAvg: 610000,
    avgDaysOnMarket: 25,
    yoyChangePct: -2.1,
    note: {
      en: 'Erin Mills, Streetsville & South Mississauga detached homes remain tightly tied to lot depth & renovations.',
      zh: 'Erin Mills、Streetsville 与南密西等社区对占地和翻新程度非常敏感。',
    },
  },
  {
    id: 'oakville',
    city: { en: 'Oakville', zh: '奥克维尔 (Oakville)' },
    keywords: ['oakville', 'bronte', 'glen abbey', 'joshua creek'],
    detachedAvg: 1720000,
    townhouseAvg: 1090000,
    condoAvg: 690000,
    avgDaysOnMarket: 24,
    yoyChangePct: -1.0,
    note: {
      en: 'Joshua Creek, Glen Abbey & South Oakville have wide dispersion between older and custom-built homes.',
      zh: 'Joshua Creek、Glen Abbey 及南奥克维尔老房与翻建豪宅价差较大。',
    },
  },
  {
    id: 'burlington',
    city: { en: 'Burlington', zh: '伯灵顿 (Burlington)' },
    keywords: ['burlington', 'aldershot'],
    detachedAvg: 1340000,
    townhouseAvg: 870000,
    condoAvg: 605000,
    avgDaysOnMarket: 26,
    yoyChangePct: -1.4,
    note: {
      en: 'Lakeshore and Millcroft pockets show resilient end-user demand.',
      zh: '湖滨及 Millcroft 等自住成熟社区换手率较稳健。',
    },
  },
  {
    id: 'brampton',
    city: { en: 'Brampton', zh: '宾顿 (Brampton)' },
    keywords: ['brampton', 'bramalea', 'heart lake'],
    detachedAvg: 1140000,
    townhouseAvg: 825000,
    condoAvg: 525000,
    avgDaysOnMarket: 28,
    yoyChangePct: -2.8,
    note: {
      en: 'Legal basement / secondary-suite potential heavily affects resale and investor pricing.',
      zh: '是否带合法分门地下室（Legal Suite）对该区成交价影响显著。',
    },
  },
  {
    id: 'aurora-newmarket',
    city: { en: 'Aurora & Newmarket', zh: '奥罗拉 / 新市 (Aurora & Newmarket)' },
    keywords: ['aurora', 'newmarket'],
    detachedAvg: 1410000,
    townhouseAvg: 950000,
    condoAvg: 590000,
    avgDaysOnMarket: 25,
    yoyChangePct: -1.6,
    note: {
      en: 'Popular among York Region families seeking larger lots along the Highway 404 corridor.',
      zh: '404 高速沿线深受改善型家庭青睐，大占地独立屋表现较稳。',
    },
  },
  {
    id: 'durham',
    city: { en: 'Pickering, Ajax, Whitby & Oshawa', zh: '皮克林 / 阿贾克斯 / 惠特比 (Durham)' },
    keywords: ['pickering', 'ajax', 'whitby', 'oshawa', 'brooklin'],
    detachedAvg: 1060000,
    townhouseAvg: 790000,
    condoAvg: 530000,
    avgDaysOnMarket: 24,
    yoyChangePct: -2.0,
    note: {
      en: 'Strong first-time buyer entry points along GO Transit and Highway 401/407 corridors.',
      zh: 'GO Train 沿线及高性价比镇屋/独立屋对首次置业买家吸引力较强。',
    },
  },
  {
    id: 'milton',
    city: { en: 'Milton', zh: '米尔顿 (Milton)' },
    keywords: ['milton'],
    detachedAvg: 1240000,
    townhouseAvg: 890000,
    condoAvg: 565000,
    avgDaysOnMarket: 26,
    yoyChangePct: -2.2,
    note: {
      en: 'Newer family subdivisions show strong comparability between identical builder floor plans.',
      zh: '新区住宅户型相对规整，同开发商同户型的近期成交对比参考性极高。',
    },
  },
];

export const GTA_OVERALL_BENCHMARK: CityBenchmark = {
  id: 'gta-overall',
  city: { en: 'Greater Toronto Area (GTA Overall)', zh: '大多伦多地区整体 (GTA)' },
  keywords: [],
  detachedAvg: 1420000,
  townhouseAvg: 940000,
  condoAvg: 660000,
  avgDaysOnMarket: 25,
  yoyChangePct: -1.9,
  note: {
    en: 'GTA-wide average across all regions; actual street-level pricing depends heavily on school zone and condition.',
    zh: '以上为大多伦多全区参考均值，具体价格受学区、占地与翻新状况影响很大。',
  },
};

export function matchGtaMarketBenchmark(address?: string): {
  benchmark: CityBenchmark;
  isExactCityMatch: boolean;
} {
  const normalized = (address || '').toLowerCase();
  if (!normalized) {
    return { benchmark: GTA_OVERALL_BENCHMARK, isExactCityMatch: false };
  }

  for (const city of GTA_CITY_BENCHMARKS) {
    if (city.keywords.some((kw) => normalized.includes(kw))) {
      return { benchmark: city, isExactCityMatch: true };
    }
  }

  return { benchmark: GTA_OVERALL_BENCHMARK, isExactCityMatch: false };
}
