const test = require('node:test');
const assert = require('node:assert');
const C = require('../docs/card-deduction/calc.js');

test('spending below 25% threshold gives zero deduction', () => {
  assert.strictEqual(C.calc({ salary: 40000000, credit: 9000000 }).deduction, 0);
});
test('credit card above threshold deducts at 15%', () => {
  // threshold 10,000,000; excess 4,000,000 * 15% = 600,000
  assert.strictEqual(C.calc({ salary: 40000000, credit: 14000000 }).deduction, 600000);
});
test('threshold is filled by credit card before debit card', () => {
  // credit 10M fills threshold; debit 2M * 30% = 600,000
  assert.strictEqual(C.calc({ salary: 40000000, credit: 10000000, debit: 2000000 }).deduction, 600000);
});
test('basic limit caps general deduction at 3,000,000 for no kids under 70M', () => {
  assert.strictEqual(C.calc({ salary: 40000000, credit: 10000000, debit: 20000000 }).deduction, 3000000);
});
test('market and transit spending can use the extra limit', () => {
  // debit 20M*30%=6M (over 3M limit) + market 5M*40%=2M -> 3M + min(5M, 2M, 3M) = 5M
  assert.strictEqual(C.calc({ salary: 40000000, credit: 10000000, debit: 20000000, market: 5000000 }).deduction, 5000000);
});
test('basic limit for over 70M with two kids is 3,000,000', () => {
  assert.strictEqual(C.basicLimit(80000000, 2), 3000000);
});
test('culture spending over 70M salary is treated as credit card', () => {
  // threshold 20M; credit 20M + culture 4M -> 4M*15% = 600,000
  assert.strictEqual(C.calc({ salary: 80000000, credit: 20000000, culture: 4000000 }).deduction, 600000);
});
test('reports how much spending is short of the threshold', () => {
  assert.strictEqual(C.calc({ salary: 40000000, credit: 6000000 }).shortOfThreshold, 4000000);
});
test('missing salary fails with a clear message', () => {
  assert.throws(() => C.calc({ credit: 1 }), /총급여/);
});
