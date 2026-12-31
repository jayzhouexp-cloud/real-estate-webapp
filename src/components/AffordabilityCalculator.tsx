'use client';

import { useRef, useState } from 'react';
import { ChevronDown, ChevronRight, LockKeyhole, RotateCcw } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CalculatorLeadCard } from '@/components/CalculatorLeadCard';
import { useLanguage } from '@/context/LanguageContext';
import { defaults, downtown, northYork, estimateBudget, evaluateHome, videoCosts } from '@/lib/affordability';

const dollars = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 });
const cad = (n: number) => dollars.format(n);
const pct = (n: number) => (n * 100).toFixed(1) + '%';
const fields = {
  income: ['家庭税前年薪', 'Gross annual household income', 1, 10000000],
  down: ['可用首付', 'Down payment', 0, 20000000],
  debts: ['每月其他还款', 'Other monthly debt payments', 0, 500000],
  rate: ['固定年利率', 'Fixed rate', 0, 30],
  years: ['摊还年数', 'Amortization (years)', 1, 25],
  condo: ['每月管理费', 'Monthly condo fees', 0, 20000],
  tax: ['每年地税', 'Annual property tax', 0, 500000],
  heat: ['每月供暖估值', 'Monthly heat estimate', 0, 2000],
} as const;
type Key = keyof typeof fields;
type Values = Record<Key, string>;
const initial = Object.fromEntries(Object.keys(fields).map(k => [k, String(defaults[k as Key])])) as Values;
const pill = "rounded-full px-3 py-1.5 border text-sm font-semibold transition-colors aria-pressed:border-blue-800 aria-pressed:bg-blue-800 aria-pressed:text-white border-slate-300 hover:border-blue-600";
const sources = [
  ['FCAC · GDS / TDS', 'https://www.canada.ca/en/financial-consumer-agency/services/mortgages/preparing-mortgage.html'],
  ['OSFI · MQR', 'https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages'],
  ['FCAC · Down payment', 'https://www.canada.ca/en/financial-consumer-agency/services/mortgages/down-payment.html'],
  ['CMHC · Insurance', 'https://www.cmhc-schl.gc.ca/consumers/home-buying/mortgage-loan-insurance-for-consumers/cmhc-mortgage-loan-insurance-cost'],
];

export function AffordabilityCalculator({ video = false }: { video?: boolean }) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const t = (cn: string, en: string) => zh ? cn : en;
  const [raw, setRaw] = useState(initial);
  const [insured, setInsured] = useState(true);
  const [property, setProperty] = useState<'dt' | 'ny' | 'custom'>('dt');
  const advanced = useRef<HTMLDetailsElement>(null);
  function reset() {
    setRaw(initial);
    setInsured(true);
    setProperty('dt');
    if (advanced.current) advanced.current.open = false;
  }
  const p = { ...defaults, insured };
  const invalid = new Set<Key>();
  for (const key of Object.keys(fields) as Key[]) {
    const [, , min, max] = fields[key];
    const value = raw[key].trim() || (key === 'debts' ? '0' : '');
    const n = Number(value.replaceAll(',', ''));
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,3})?$/.test(value) ||
        n < min || n > max || (key === 'years' && !Number.isInteger(n))) invalid.add(key);
    p[key] = n;
  }
  const result = invalid.size ? null : estimateBudget(p);
  const example = invalid.size ? null : evaluateHome(430000, p);
  const costs = video && example?.enoughDown && property !== 'custom'
    ? videoCosts(example.monthly, p.income, property) : null;
  const invalidAdvanced = [...invalid].some(key => key !== 'income' && key !== 'down');
  const feeTitle = property === 'custom' ? t('自定义费用', 'Custom expenses')
    : property === 'dt' ? t('金融区', 'Financial District') : t('北约克', 'North York');
  const selectProperty = (key: 'dt' | 'ny') => {
    const cost = key === 'dt' ? downtown : northYork;
    setProperty(key);
    setRaw({ ...raw, tax: String(cost.tax), condo: String(cost.condo) });
  };
  function field(key: Key) {
    const [cn, en, min, max] = fields[key];
    return <label key={key} className="min-w-0 flex flex-col justify-end gap-1.5 text-sm font-medium text-slate-700">
      {t(cn, en)}
      <span className="relative">
        <span className="absolute top-3 left-3 text-slate-500" aria-hidden>{key === 'rate' ? '%' : key === 'years' ? t('年','yr') : '$'}</span>
        <input inputMode={key === 'years' ? 'numeric' : 'decimal'} autoComplete="off" placeholder={key === 'debts' ? '0' : undefined}
          aria-invalid={invalid.has(key)} className="w-full bg-white rounded-lg border border-slate-300 py-2.5 pl-10 pr-2 text-base font-semibold text-slate-900 tabular-nums focus:ring-2 focus:ring-blue-500 outline-none aria-invalid:border-red-600"
          value={raw[key]} onChange={e => {
            setRaw({...raw, [key]: e.target.value});
            if (key === 'tax' || key === 'condo') setProperty('custom');
          }} />
      </span>
      {invalid.has(key) && <span className="text-red-700 text-xs">{t('请输入','Enter')} {min} – {max}</span>}
    </label>;
  }
  return <div className="min-h-screen bg-slate-50 text-slate-900">
    <Header />
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-14 sm:px-8 sm:pt-12">
      <div className="mb-5 sm:mb-8">
        <p className="text-blue-800 text-xs tracking-wide font-bold mb-2">{video ? t('多伦多 DT 上班 · 43 万公寓实例', 'DOWNTOWN TORONTO · $430K CONDO EXAMPLE') : t('大多伦多 · 自住购房预算', 'GTA · HOME AFFORDABILITY')}</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{t('我能买多少钱的房子？','How much home can I afford?')}</h1>
        <p className="text-slate-600 mt-2 text-sm sm:text-base">{t('输入年薪和首付，估算购房预算和月供。金额均为加元。','Enter your income and down payment to estimate your home budget and monthly mortgage payment in CAD.')}</p>
      </div>
      <div className="grid md:grid-cols-2 gap-5 items-start">
        <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-1 mb-4">
            <h2 className="font-bold text-lg">{t('用你的数字算','Your numbers')}</h2>
            <button type="button" className="inline-flex items-center gap-1 text-sm text-blue-800" onClick={reset}><RotateCcw size={14}/>{t('重置','Reset')}</button>
          </div>
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {[100000, 150000].map(amount => <button key={amount} type="button" className={pill}
              aria-pressed={p.income === amount} onClick={() => setRaw({...raw, income: String(amount)})}>
              {t('年薪 ' + amount / 10000 + ' 万', cad(amount) + ' / yr')}</button>)}
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">{field('income')}{field('down')}</div>
            <p className="text-xs text-slate-500">{t('请先留出交割费用，再填写可用首付。','Set aside closing costs before entering your down payment.')}</p>
          </div>
          <div className="mt-5 pt-4 border-t border-slate-200">
            <p className="text-sm font-semibold mb-2">{t('选择一套公寓的费用','Try the two condo expense examples')}</p>
            <div className="flex flex-wrap gap-2">
              <button className={pill} aria-pressed={property==='dt'} onClick={() => selectProperty('dt')}>{t('金融区','Financial District')}</button>
              <button className={pill} aria-pressed={property==='ny'} onClick={() => selectProperty('ny')}>{t('北约克','North York')}</button>
            </div>
            <p className="text-sm text-slate-600 mt-3">{feeTitle} · {t('管理费','Fees')} {invalid.has('condo') ? '—' : cad(p.condo)}{t('/月','/mo')} · {t('地税','Tax')} {invalid.has('tax') ? '—' : cad(p.tax)}{t('/年','/yr')}</p>
          </div>
          <details ref={advanced} className="mt-4 group">
            <summary className="cursor-pointer text-blue-800 text-sm font-semibold flex gap-1 items-center">
              <ChevronDown className="shrink-0 group-open:rotate-180" size={18}/>
              {t('高级选项','Advanced options')}
              {invalidAdvanced ? <span className="text-red-700">{t('请检查输入','Check inputs')}</span>
                : p.debts > 0 && <span className="font-normal">{t('· 其他还款','· Other payments')} {cad(p.debts)}{t('/月','/mo')}</span>}
            </summary>
            <div className="grid grid-cols-2 gap-3 mt-3">{field('rate')}{field('years')}{field('tax')}{field('condo')}{field('heat')}{field('debts')}</div>
            <p className="mt-2 text-xs text-slate-600">{t('其他还款默认为 0。如有固定还款，请填每月总额，不含这笔新房贷。','Other payments default to $0. Include existing monthly debt payments and exclude the new mortgage.')}</p>
            <label className="flex items-start gap-2 mt-4 text-sm"><input type="checkbox" checked={insured} onChange={e => setInsured(e.target.checked)} className="mt-1 accent-blue-700"/>{t('允许首付低于 20%，将符合条件的按揭保险费计入贷款。取消勾选则至少付两成。','Allow under 20% down with financed mortgage insurance where eligible. Uncheck for at least 20% down.')}</label>
          </details>
          <p className="mt-4 flex gap-1.5 items-center text-slate-500 text-xs"><LockKeyhole size={14}/>{t('本机计算，无需注册或留电话。','Calculated here. No signup or phone required.')}</p>
          <a href="#estimate" className="mt-4 flex md:hidden w-full justify-center gap-1 items-center bg-blue-800 rounded-xl py-3 text-white font-semibold">{t('查看预算','View my estimate')} <ChevronRight size={16}/></a>
        </section>
        <section id="estimate" className="scroll-mt-20 space-y-4" aria-live="polite">
          <div className="bg-slate-950 text-white rounded-2xl px-5 py-6 sm:px-7 shadow-sm">
            <h2 className="text-blue-200 text-sm font-semibold">{t('估算购房上限','Estimated maximum purchase price')}</h2>
            {result ? <>
              <p className="my-3 text-4xl sm:text-5xl font-bold tracking-tight tabular-nums">{cad(result.price)}</p>
              <p className="text-sm text-slate-300">{p.rate}% · {p.years}{t(' 年摊还',' years')} · {feeTitle}</p>
              <dl className="border-t border-white/20 mt-5 pt-4 space-y-2.5 text-sm">
                {[[t('贷款总额','Mortgage balance'),result.mortgage],[t('其中按揭保险费','Insurance included'),result.premium],
                  [t('月供（本金和利息）','Monthly principal & interest'), result.actual],
                  [t('月供＋地税＋全额管理费','Payment + tax + full fees'), result.monthly]].map(([name, n]) =>
                  <div className="flex justify-between gap-2 last:text-amber-200" key={name}><dt>{name}</dt><dd className="font-semibold text-base">{cad(Number(n))}</dd></div>)}
              </dl>
              <p className="mt-4 text-xs text-slate-300 leading-relaxed">{t('另算未包含的水电暖、保险、通勤及维修。估算上限不代表银行批贷或舒适的月支出。','Budget separately for extra utilities, insurance, travel and maintenance. This ceiling is an estimate. Lender approval and personal affordability may differ.')}</p>
            </> : <p className="mt-3">{invalid.size ? t('请检查输入的数字。','Check the highlighted inputs.') : t('按目前的条件算不出可贷金额。请检查年薪、首付和高级选项。','No mortgage room under these assumptions. Check your income, down payment and advanced options.')}</p>}
          </div>
          {example && <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <h2 className="font-bold text-lg">{t('如果买 43 万的公寓','Buying a $430,000 condo')} · {feeTitle}</h2>
            {example.enoughDown ? <>
              <p className="mt-2 text-sm text-slate-600">{t('月供','Mortgage per month')} {cad(example.actual)} · {t('加地税和管理费','With tax and fees')} {cad(example.monthly)}</p>
              {costs && <>
                <p className="mt-2 text-sm text-slate-600">{costs.commute
                  ? t('地铁每月往返 12 天，按成人 PRESTO 票价估算 $79.20。','12 round trips by subway at the adult PRESTO fare cost $79.20 per month.')
                  : t('步行上班，通勤费按 $0 估算。','Walking to work adds $0 in transit fares.')}</p>
                <p className="mt-3 font-semibold text-blue-900 tabular-nums">{t('住房和通勤每月约','Housing and commute per month')} {cad(costs.total)} · {t('占税前收入','Share of gross income')} {pct(costs.share)}</p>
              </>}
              <details className="group mt-4 border-t border-slate-200 pt-3">
                <summary className="flex gap-1 items-center cursor-pointer font-semibold text-blue-800 text-sm"><ChevronDown size={18} className="group-open:rotate-180"/>{t('查看压力测试','Mortgage stress test')} · {Number(example.stressRate.toFixed(3))}%</summary>
                {[[t('住房偿债比 GDS','Housing GDS'),example.gds,0.39],[t('总偿债比 TDS','Total TDS'),example.tds,0.44]].map(([label,v,threshold]) =>
                  <div key={label} className="mt-4">
                    <div className="flex justify-between gap-1 text-sm"><span>{label}</span><span className={Number(v)>Number(threshold)?'text-orange-800 font-bold':'font-bold'}>{pct(Number(v))} / {pct(Number(threshold))}</span></div>
                    <div className="h-2 mt-1.5 rounded-full bg-slate-100 overflow-hidden"><div className={'h-full rounded-full '+(Number(v)>Number(threshold)?'bg-orange-600':'bg-teal-600')} style={{width: Math.min(100,Number(v)/Number(threshold)*100)+'%'}} /></div>
                  </div>)}
                <p className="mt-3 font-semibold text-sm">{example.fits?t('两项都在常用参考线内。','Both estimates fall within the reference limits.'):t('超过参考线。可以试试增加首付或降低购房预算。','Above a reference limit. Try a larger down payment or a lower purchase price.')}</p>
              </details>
            </> : <p className="mt-2">{t('按当前条件，首付还差','Down payment shortfall under these settings')} {cad(example.required-p.down)}。</p>}
          </div>}
        </section>
      </div>
      <details className="bg-white rounded-2xl mt-5 border border-slate-200 p-5 group">
        <summary className="flex items-center gap-2 font-bold cursor-pointer"><ChevronDown className="group-open:rotate-180" size={18}/>{t('估算方法和资料来源','How the estimate works and sources')}</summary>
        <div className="space-y-2 mt-4 text-sm text-slate-600 leading-relaxed">
          <p>{t('按自住、传统首付来源、固定年利率半年复利、按月还款估算。以合约利率加 2 个百分点和 5.25% 的较高者计算测试月供。测试月供、地税、供暖估值及一半管理费合计不超过税前月收入的 39%，加入其他还债后不超过 44%。','Assumes an owner-occupied home, traditional down payment, fixed rate compounded semi-annually and monthly payments. At the higher of 5.25% or the contract rate plus two percentage points, mortgage payments, property tax, estimated heating and half the condo fee are capped at 39% of gross income. The limit including other debt is 44%.')}</p>
          <p>{t('首付低于两成时，房价须低于 150 万。最低首付为首 50 万的 5% 加其余部分的 10%。按首付比例估算 2.8%、3.1% 或 4% 的按揭保险费。保费省税、土地转让税及其他交割费用另备现金。','With less than 20% down, the price must be below $1.5 million. Minimum down is 5% on the first $500,000 and 10% on the balance. Mortgage insurance is estimated at 2.8%, 3.1% or 4% of the base loan. Reserve cash for provincial tax on the premium, land transfer taxes and other closing costs.')}</p>
          <p>{t('使用 2026 年 9 月两套公寓的费用作为例子。上限试算会保持地税和管理费不变，请用目标房源的真实数字替换。如供暖已含在管理费内，请向贷款方确认测试口径。','Two September 2026 condo examples supply the starting costs. Taxes and fees are held constant as prices change. Enter the actual property expenses and check with your lender how included heat is treated.')}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {sources.map(([name,url])=><a className="underline text-blue-800" href={url} key={name} target="_blank" rel="noopener noreferrer">{name}</a>)}
            {video && <a className="underline text-blue-800" href="https://www.ttc.ca/Fares-and-passes" target="_blank" rel="noopener noreferrer">{t('TTC 票价','TTC fares')}</a>}
          </div>
        </div>
      </details>
      <div className="max-w-3xl mx-auto">
        <CalculatorLeadCard source="affordability" context={{ entry: video ? 'dt-video' : 'website' }}
          summaryBadge={{zh:'购房预算咨询',en:'Buyer consultation'}}
          title={{zh:'这个预算，能在哪儿买到合适的房子？',en:'Where could this budget take you?'}}
          subtitle={{zh:'告诉 Jay 你想住的区域、通勤地点和房型。提交后仅发送联系方式、留言和页面来源，计算器里的财务数字保留在本机。',en:'Tell Jay about your commute and preferred area. Only your contact details, message and page source are sent. Your financial inputs stay here.'}}
          ctaLabel={{zh:'请 Jay 联系我',en:'Ask Jay to contact me'}}
          notesPlaceholder={{zh:'例如，每周去金融区三天，想找地铁沿线一房',en:'E.g. a one-bedroom near the subway, 3 days downtown'}} />
      </div>
    </main>
    <Footer />
  </div>;
}
