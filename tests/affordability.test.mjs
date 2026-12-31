import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, northYork, evaluateHome, estimateBudget, minimumDown, payment } from '../src/lib/affordability.ts';

test('DT case comparisons use the full fee for cash flow and half for ratios', () => {
  for (const [income, costs, tds, ceiling] of [
    [100000, {}, '43.5', 430000], [100000, northYork, '45.8', 406052],
    [150000, {}, '29.0', 704263], [150000, northYork, '30.6', 674357],
  ]) {
    const inputs = { ...defaults, ...costs, income };
    const home = evaluateHome(430000, inputs);
    assert.equal(home.actual.toFixed(2), '1809.51');
    assert.equal(home.stressed.toFixed(2), '2200.93');
    assert.equal((home.tds * 100).toFixed(1), tds);
    assert.equal(estimateBudget(inputs).price, ceiling);
  }
  const base = evaluateHome(430000, defaults);
  const other = evaluateHome(430000, { ...defaults, ...northYork });
  assert.equal((other.monthly - base.monthly + 24 * 3.30).toFixed(2), '514.03');
});

test('down payment and premiums at insurance bands', () => {
  assert.equal(minimumDown(500000, true), 25000);
  assert.equal(minimumDown(600000, true), 35000);
  assert.equal(minimumDown(1499999, true), 124999.9);
  assert.equal(minimumDown(1500000, true), 300000);
  assert.equal(minimumDown(600000, false), 120000);
  for (const [down, premium] of [[25000,19000], [50000,13950], [75000,11900], [100000,0]]) {
    assert.equal(evaluateHome(500000, {...defaults,down}).premium, premium);
  }
  assert.equal(evaluateHome(500000, {...defaults,down:24999}).enoughDown, false);
  assert.equal(estimateBudget({...defaults,insured:false,income:150000}).price,430000);
});

test('zero interest, floor, no borrowing room and invalid data', () => {
  assert.equal(payment(300000,0,25),1000);
  assert.equal(evaluateHome(430000,{...defaults,rate:2}).stressRate,5.25);
  for (const override of [{income:0},{down:0},{rate:NaN},{debts:6000},{condo:-1},{years:26}]) {
    assert.equal(estimateBudget({...defaults,...override}),null);
  }
});

test('last affordable dollar really is the boundary', () => {
  for (const income of [60000,100000,150000,350000,900000])
    for (const down of [5000,25000,86000,299999,300000])
      for (const insured of [true,false]) {
        const p = {...defaults,income,down,insured};
        const top = estimateBudget(p);
        if (top) assert.ok(evaluateHome(top.price,p).fits);
        assert.ok(!evaluateHome((top?.price ?? down)+1,p).fits);
      }
});
