export type ReportMode = 'buyer' | 'seller';
export type ReportLanguage = 'zh' | 'en';

export interface CompAdjustment {
  text: string;
  type: 'pos' | 'neg' | 'neutral';
}

export interface OpinionComp {
  id: string;
  label: string;
  address: string;
  status: 'sold' | 'active';
  distanceKm: number;
  lat: number;
  lng: number;
  bedsBaths: string;
  sqft?: string;
  listPrice: number;
  soldPrice?: number;
  dom: number;
  adjustments: CompAdjustment[];
  photoDataUri?: string;
  photoSource?: 'streetview' | 'aerial';
}

export interface StrategyChecklistItem {
  title: string;
  detail: string;
  priority: 'high' | 'medium' | 'avoid';
  budgetLabel?: string;
  valueImpactLabel?: string;
}

export interface FinancialItem {
  label: string;
  amount: number;
  color: string;
}

export interface MapPinProjection {
  label: string;
  priceLabel?: string;
  status: 'subject' | 'sold' | 'active';
  xPct: number;
  yPct: number;
}

export type ReportMapVisual =
  | {
      kind: 'static-image';
      dataUri: string;
      pins: MapPinProjection[];
    }
  | {
      kind: 'tile-grid';
      cols: number;
      rows: number;
      tileSize: number;
      viewW: number;
      viewH: number;
      cropTop: number;
      tiles: string[];
      pins: MapPinProjection[];
    };

export interface OpinionOfValueReportData {
  reportId: string;
  generatedDate: string;
  mode: ReportMode;
  language: ReportLanguage;
  clientName: string;
  clientEmail: string;
  subject: {
    address: string;
    community: string;
    city: string;
    lat: number;
    lng: number;
    propertyType: string;
    bedsBaths: string;
    lotSize: string;
    approxSqft: string;
    listingStatus: 'active' | 'off-market';
    currentAskingPrice?: number;
    currentDom?: number;
    yearBuilt?: string;
    photoDataUri?: string;
    photoSource?: 'streetview' | 'aerial';
  };
  valuation: {
    low: number;
    mid: number;
    high: number;
    compMatchPct: number;
    floorPrice: number;
    ceilingPrice: number;
    recommendedAskingLow?: number;
    recommendedAskingHigh?: number;
    openingOffer?: number;
    targetOffer?: number;
    walkAwayPrice?: number;
  };
  market: {
    avgDom: number;
    saleToListPct: number;
    yoyChangePct: number;
    yoyPeriodLabel: { zh: string; en: string };
    /** 0 = Strong Buyer Market, 50 = Balanced, 100 = Strong Seller Market */
    marketTempScore: number;
    detachedAvg: number;
    townhouseAvg: number;
    condoAvg: number;
    monthlyTrend: Array<{ month: string; avgPrice: number }>;
  };
  comps: OpinionComp[];
  strategy: {
    headline: string;
    rationalePoints: string[];
    checklist: StrategyChecklistItem[];
    financialTitle: string;
    financialTotalLabel: string;
    financialTotalAmount: number;
    financialBreakdown: FinancialItem[];
  };
  mapVisual?: ReportMapVisual;
}

export function getSampleOpinionReport(
  mode: ReportMode = 'buyer',
  language: ReportLanguage = 'zh',
  clientEmail = 'jayzhouexp@gmail.com'
): OpinionOfValueReportData {
  const isZh = language === 'zh';
  const isBuyer = mode === 'buyer';

  const monthlyTrend = [
    { month: 'Jan', avgPrice: 1410000 },
    { month: 'Feb', avgPrice: 1435000 },
    { month: 'Mar', avgPrice: 1460000 },
    { month: 'Apr', avgPrice: 1485000 },
    { month: 'May', avgPrice: 1495000 },
    { month: 'Jun', avgPrice: 1470000 },
    { month: 'Jul', avgPrice: 1455000 },
    { month: 'Aug', avgPrice: 1438000 },
    { month: 'Sep', avgPrice: 1445000 },
    { month: 'Oct', avgPrice: 1458000 },
    { month: 'Nov', avgPrice: 1462000 },
    { month: 'Dec', avgPrice: 1455000 },
  ];

  // Coordinates are real verified PointAddress rooftops around 3573 Colonial Dr, Erin Mills, Mississauga (43.525805, -79.703831)
  const comps: OpinionComp[] = [
    {
      id: 'c1',
      label: '1',
      address: '3345 Ingram Rd, Mississauga',
      status: 'sold',
      distanceKm: 0.3,
      lat: 43.527267,
      lng: -79.706811,
      bedsBaths: '4 Bed · 3 Bath',
      sqft: '2,450 sf',
      listPrice: 1449000,
      soldPrice: 1415000,
      dom: 24,
      adjustments: [
        { text: isZh ? '装修较旧 (-$35k)' : 'Older Finishes (-$35k)', type: 'neg' },
        { text: isZh ? '邻街相似占地' : 'Comparable Lot', type: 'neutral' },
      ],
    },
    {
      id: 'c2',
      label: '2',
      address: '3195 The Collegeway, Mississauga',
      status: 'sold',
      distanceKm: 0.4,
      lat: 43.528105,
      lng: -79.700088,
      bedsBaths: '4 Bed · 4 Bath',
      sqft: '2,680 sf',
      listPrice: 1548000,
      soldPrice: 1510000,
      dom: 19,
      adjustments: [
        { text: isZh ? '精装地下室 (+$45k)' : 'Finished Bsmt (+$45k)', type: 'pos' },
        { text: isZh ? '翻新厨房 (+$25k)' : 'Upgraded Kitchen (+$25k)', type: 'pos' },
      ],
    },
    {
      id: 'c3',
      label: '3',
      address: '3590 Colonial Dr, Mississauga',
      status: 'sold',
      distanceKm: 0.2,
      lat: 43.524858,
      lng: -79.705855,
      bedsBaths: '4 Bed · 3 Bath',
      sqft: '2,520 sf',
      listPrice: 1488000,
      soldPrice: 1445000,
      dom: 31,
      adjustments: [
        { text: isZh ? '转角大地 (+$15k)' : 'Corner Lot (+$15k)', type: 'pos' },
        { text: isZh ? '同街最近成交' : 'Closest Comp', type: 'neutral' },
      ],
    },
    {
      id: 'c4',
      label: '4',
      address: '3955 Rushton Cres, Mississauga',
      status: 'sold',
      distanceKm: 0.6,
      lat: 43.527477,
      lng: -79.710809,
      bedsBaths: '4 Bed · 4 Bath',
      sqft: '2,610 sf',
      listPrice: 1499000,
      soldPrice: 1472000,
      dom: 22,
      adjustments: [
        { text: isZh ? '双车库保养佳 (+$15k)' : 'Clean Exterior (+$15k)', type: 'pos' },
        { text: isZh ? '安静内环路 (+$10k)' : 'Quiet Crescent (+$10k)', type: 'pos' },
      ],
    },
    {
      id: 'c5',
      label: '5',
      address: '3381 Colonial Dr, Mississauga',
      status: 'sold',
      distanceKm: 0.5,
      lat: 43.523495,
      lng: -79.697899,
      bedsBaths: '4 Bed · 3 Bath',
      sqft: '2,380 sf',
      listPrice: 1439000,
      soldPrice: 1395000,
      dom: 34,
      adjustments: [
        { text: isZh ? '部分老旧门窗 (-$30k)' : 'Original Windows (-$30k)', type: 'neg' },
        { text: isZh ? '后院朝西景致' : 'West Backyard', type: 'neutral' },
      ],
    },
    {
      id: 'a1',
      label: 'A',
      address: '3303 Charlebrook Crt, Mississauga',
      status: 'active',
      distanceKm: 0.2,
      lat: 43.525039,
      lng: -79.701103,
      bedsBaths: '4 Bed · 4 Bath',
      sqft: '2,590 sf',
      listPrice: 1479000,
      dom: 15,
      adjustments: [
        { text: isZh ? '当前直接竞品' : 'Direct Active Comp', type: 'neutral' },
        { text: isZh ? '挂牌 15 天未售' : '15 Days on Market', type: 'neutral' },
      ],
    },
  ];

  return {
    reportId: isBuyer ? 'JZ-BOV-2026-8841B' : 'JZ-BOV-2026-8841S',
    generatedDate: '2026-12-06',
    mode,
    language,
    clientName: '',
    clientEmail,
    subject: {
      address: '3573 Colonial Dr, Mississauga, ON',
      community: 'Erin Mills / Sawmill Valley',
      city: 'Mississauga',
      lat: 43.525805,
      lng: -79.703831,
      propertyType: isZh ? '两层独立屋 (2-Storey Detached)' : '2-Storey Detached',
      bedsBaths: isZh ? '4 卧 · 4 卫 · 双车库' : '4 Bed · 4 Bath · 2-Car Garage',
      lotSize: '50 × 120 ft',
      approxSqft: '2,450 – 2,750 sq ft',
      listingStatus: isBuyer ? 'active' : 'off-market',
      ...(isBuyer
        ? {
            currentAskingPrice: 1499000,
            currentDom: 28,
          }
        : {}),
      yearBuilt: '1992',
    },
    valuation: {
      low: 1435000,
      mid: 1460000,
      high: 1485000,
      compMatchPct: 94,
      floorPrice: 1415000,
      ceilingPrice: 1520000,
      ...(isBuyer
        ? {
            openingOffer: 1420000,
            targetOffer: 1455000,
            walkAwayPrice: 1480000,
          }
        : {
            recommendedAskingLow: 1488000,
            recommendedAskingHigh: 1499000,
          }),
    },
    market: {
      avgDom: 25,
      saleToListPct: 97.6,
      yoyChangePct: -1.8,
      yoyPeriodLabel: {
        zh: '过去 12 个月同比',
        en: 'Past 12 Months YoY',
      },
      marketTempScore: 44,
      detachedAvg: 1465000,
      townhouseAvg: 955000,
      condoAvg: 615000,
      monthlyTrend,
    },
    comps,
    strategy: isBuyer
      ? {
          headline: isZh
            ? '买家策略：利用 28 天挂牌周期与同街竞品分流，理性试探 3%–5% 议价空间'
            : 'Buyer Strategy: Leverage 28-Day DOM & Competing Inventory for a 3%–5% Negotiation Edge',
          rationalePoints: isZh
            ? [
                '挂牌时长信号：3573 Colonial Dr 已挂牌 28 天，超过 Erin Mills / Sawmill Valley 同类独立屋 25 天均值，卖方议价弹性正在增大。',
                '可比成交锚定：近邻 5 套已售独立屋（$1.395M–$1.510M）成交均价为 $1.447M，当前叫价 $1.499M 明显高于中枢成交价。',
                '同街在售替代筹码：3303 Charlebrook Crt 目前叫价 $1.479M 且已挂牌 15 天，为您提供极具说服力的比价与谈判筹码。',
              ]
            : [
                'DOM Signal: At 28 days on market (above the 25-day Erin Mills / Sawmill Valley average), seller motivation to negotiate is rising.',
                'Comp Anchor: Five nearby sold detached comps ($1.395M–$1.510M) average $1.447M, putting the $1.499M asking price above fair market value.',
                'Active Leverage: 3303 Charlebrook Crt ($1.479M, 15 DOM) gives you an immediate competing benchmark nearby.',
              ],
          checklist: isZh
            ? [
                {
                  title: '保留 5 个工作日贷款与验房条件',
                  detail: '当前市场节奏下无需盲目无条件抢单，建议用标准条件锁定屋况与最终批贷。',
                  priority: 'high',
                  budgetLabel: '验房费 ~$550',
                  valueImpactLabel: '规避 $20k–$50k 隐性风险 (必做)',
                },
                {
                  title: '重点排查屋顶、暖炉年限与地下室防水',
                  detail: '1990 年代社区住宅建议核查窗户密封与电气面板，作为交涉维修或减价依据。',
                  priority: 'high',
                  budgetLabel: '核查成本 $0',
                  valueImpactLabel: '二次谈判减价 $10k–$25k (值得)',
                },
                {
                  title: '交接周期设为 45–60 天作为谈判筹码',
                  detail: '提前摸清卖家搬迁时间表，用灵活交接日期换取更优成交价。',
                  priority: 'medium',
                  budgetLabel: '额外成本 $0',
                  valueImpactLabel: '换取折让 $10k–$20k (推荐)',
                },
              ]
            : [
                {
                  title: 'Include 5-Day Financing & Inspection Conditions',
                  detail: 'Balanced local inventory allows standard buyer protections without risking rejection.',
                  priority: 'high',
                  budgetLabel: 'Cost ~$550',
                  valueImpactLabel: 'Protects $20k–$50k Risk (Must)',
                },
                {
                  title: 'Audit Roof, Furnace & Basement Moisture',
                  detail: 'Early-1990s detached homes require mechanical age verification for second-round credits.',
                  priority: 'high',
                  budgetLabel: 'Cost $0',
                  valueImpactLabel: 'Credits $10k–$25k (High ROI)',
                },
                {
                  title: 'Offer Flexible 45–60 Day Closing',
                  detail: 'Align closing with the seller timeline in exchange for price movement toward $1.455M.',
                  priority: 'medium',
                  budgetLabel: 'Cost $0',
                  valueImpactLabel: 'Saves $10k–$20k (Recommended)',
                },
              ],
          financialTitle: isZh ? '预计交接总现金拆解（按 $1,455,000 · 20% 首付）' : 'Estimated Cash to Close ($1,455,000 @ 20% Down)',
          financialTotalLabel: isZh ? '交接预计需准备现金' : 'Total Cash Needed at Closing',
          financialTotalAmount: 319075,
          financialBreakdown: [
            { label: isZh ? '首付资金 (20%)' : 'Down Payment (20%)', amount: 291000, color: '#60A5FA' },
            { label: isZh ? '安省土地转让税 (LTT)' : 'Ontario Land Transfer Tax', amount: 25575, color: '#E5B85B' },
            { label: isZh ? '律师 / 产权保险 / 验房预留' : 'Legal, Title & Inspection', amount: 2500, color: '#34D399' },
          ],
        }
      : {
          headline: isZh
            ? '卖家策略：卡位 $1.488M–$1.499M 精准挂牌，严守 $1.425M 底线并冲刺 $1.52M'
            : 'Seller Strategy: List Sharply at $1.488M–$1.499M, Defend $1.425M Floor, Target $1.52M',
          rationalePoints: isZh
            ? [
                '精准卡位 $1.5M 门槛：挂牌 $1.488M–$1.499M 可完整覆盖预算上限设为 $1.5M 的买家搜索，同时预留约 2.5% 议价空间。',
                '避免虚高定价陷阱：参照 3345 Ingram Rd 与 3590 Colonial Dr 成交节奏，超价 8% 以上极易导致前 3 周看房冷清、后期被迫大幅降价。',
                '价值冲高路径：若厨卫维护得当且地下室装修完整，可对标 3195 The Collegeway（$1.510M）冲刺 $1.52M 区间。',
              ]
            : [
                'Capture the $1.5M Search Bracket: Listing at $1.488M–$1.499M reaches buyers filtering up to $1.5M while leaving ~2.5% negotiation room.',
                'Avoid the Overpricing Penalty: Compared against 3345 Ingram Rd and 3590 Colonial Dr, listing 8%+ above comps stalls early showing momentum.',
                'Condition Upside: Clean presentation and a finished lower level support targeting the $1.51M–$1.52M ceiling seen at 3195 The Collegeway.',
              ],
          checklist: isZh
            ? [
                {
                  title: '深度保洁 + 腾空台面 + 3000K 暖白灯',
                  detail: '低预算高产出，显著提升专业摄影质感与看房第一印象。',
                  priority: 'high',
                  budgetLabel: '预算 $800–$1.5k',
                  valueImpactLabel: '预计多卖 +$15k–$25k (值得)',
                },
                {
                  title: '全屋墙面浅色修补与前院门厅整洁',
                  detail: '统一浅色中性墙面与修剪前院绿植，加快上市首两周预约看房节奏。',
                  priority: 'high',
                  budgetLabel: '预算 $2k–$3.5k',
                  valueImpactLabel: '预计多卖 +$20k–$35k (值得)',
                },
                {
                  title: '勿在上市前大拆大改厨卫硬装',
                  detail: '大工程耗时 1–2 个月且平均仅回收 55%–65% 成本，易错过上市窗口。',
                  priority: 'avoid',
                  budgetLabel: '预算 $40k–$60k',
                  valueImpactLabel: '仅多卖 +$25k–$35k (不值得)',
                },
              ]
            : [
                {
                  title: 'Deep Clean, Declutter & 3000K Lighting',
                  detail: 'Low-cost prep dramatically boosts listing photography and first-impression perceived value.',
                  priority: 'high',
                  budgetLabel: 'Budget $800–$1.5k',
                  valueImpactLabel: 'Est. +$15k–$25k Value (Worth It)',
                },
                {
                  title: 'Neutral Paint Touch-Ups & Curb Appeal',
                  detail: 'Fresh trim and tidy landscaping accelerate early showing velocity in week 1–2.',
                  priority: 'high',
                  budgetLabel: 'Budget $2k–$3.5k',
                  valueImpactLabel: 'Est. +$20k–$35k Value (Worth It)',
                },
                {
                  title: 'Avoid Full Kitchen/Bath Remodels Pre-List',
                  detail: 'Typically recoups only 55%–65% at resale while delaying your market launch window.',
                  priority: 'avoid',
                  budgetLabel: 'Budget $40k–$60k',
                  valueImpactLabel: 'Only +$25k–$35k Back (Not Worth)',
                },
              ],
          financialTitle: isZh ? '预计成交资金拆解参考（按 $1,460,000 成交测算）' : 'Estimated Gross Sale Allocation ($1,460,000 Sale)',
          financialTotalLabel: isZh ? '预估市场公允成交价' : 'Estimated Mid-Point Sale Price',
          financialTotalAmount: 1460000,
          financialBreakdown: [
            { label: isZh ? '扣费前房屋权益留存（含还贷）' : 'Proceeds Before Mortgage Payoff', amount: 1375210, color: '#34D399' },
            { label: isZh ? '卖方+买方标准佣金预算含税' : 'Est. Total Brokerage Fee + HST', amount: 82490, color: '#E5B85B' },
            { label: isZh ? '卖方律师费与贷款解押预留' : 'Legal & Mortgage Discharge', amount: 2300, color: '#60A5FA' },
          ],
        },
  };
}
