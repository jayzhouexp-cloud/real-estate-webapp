/** Owner-occupied home with a traditional down payment, in Canadian dollars.
 * FCAC down-payment tiers, CMHC homeowner premiums and debt-service ratios.
 * The calculator links the source tables. All outputs are illustrative.
 */
export type BudgetInputs = {
  income: number;
  down: number;
  debts: number;
  rate: number;
  tax: number;
  condo: number;
  heat: number;
  years: number;
  insured: boolean;
};

export const downtown = { tax: 3053.89, condo: 434.38 };
export const northYork = { tax: 2570.49, condo: 909.49 };
export const defaults: BudgetInputs = {
  income: 100000, down: 86000, debts: 0, rate: 4, ...downtown, heat: 50, years: 25, insured: true,
};

// The video compares walking with 12 round trips at the adult PRESTO fare.
// Travel is a cash expense, separate from mortgage qualification.
export function videoCosts(housing: number, income: number, area: 'dt' | 'ny') {
  const commute = area === 'ny' ? 12 * 2 * 3.30 : 0;
  const total = housing + commute;
  return { commute, total, share: total * 12 / income };
}

export function minimumDown(price: number, insured: boolean) {
  if (!insured || price >= 1500000) return price / 5;
  return Math.min(price, 500000) / 20 + Math.max(0, price - 500000) / 10;
}

function premiumRate(price: number, down: number) {
  if (down * 5 >= price) return 0;
  if (down * 100 >= price * 15) return 0.028;
  if (down * 10 >= price) return 0.031;
  return 0.04;
}

// Quoted fixed rate compounded twice annually, monthly payments.
export function payment(principal: number, rate: number, years: number) {
  const months = years * 12;
  if (rate === 0) return principal / months;
  const i = Math.expm1(Math.log1p(rate / 200) / 6);
  return principal * i / -Math.expm1(-months * Math.log1p(i));
}

export function evaluateHome(price: number, p: BudgetInputs) {
  const down = Math.min(price, p.down);
  const required = minimumDown(price, p.insured);
  const enoughDown = down >= required;
  const premium = enoughDown ? (price - down) * premiumRate(price, down) : 0;
  const mortgage = price - down + premium;
  const stressRate = Math.max(5.25, p.rate + 2);
  const actual = payment(mortgage, p.rate, p.years);
  const stressed = payment(mortgage, stressRate, p.years);
  const qualifying = stressed + p.tax / 12 + p.heat + p.condo / 2;
  const gds = qualifying * 12 / p.income;
  const tds = (qualifying + p.debts) * 12 / p.income;
  return {
    price, required, enoughDown, premium, mortgage, stressRate, actual, stressed,
    gds, tds, qualifying, monthly: actual + p.tax / 12 + p.condo,
    fits: enoughDown && gds <= 0.39 && tds <= 0.44,
  };
}

export function estimateBudget(p: BudgetInputs) {
  if (!Number.isFinite(p.income) || p.income <= 0 ||
      ![p.down, p.debts, p.rate, p.tax, p.condo, p.heat].every(n => Number.isFinite(n) && n >= 0) ||
      !Number.isInteger(p.years) || p.years < 1 || p.years > 25) return null;
  // The cost jumps at mortgage insurance thresholds. Search whole dollars
  // instead of inverting a payment and assuming a single loan-to-value tier.
  let low = Math.floor(p.down);
  let high = Math.floor(Math.min(p.down * 20, p.down + p.income * p.years * 0.39));
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (evaluateHome(mid, p).fits) low = mid;
    else high = mid - 1;
  }
  if (low <= p.down) return null;
  const next = evaluateHome(low + 1, p);
  const limit = !next.enoughDown ? 'down' : next.tds > 0.44 ? 'tds' : 'gds';
  return { ...evaluateHome(low, p), limit };
}
