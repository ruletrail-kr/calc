const test = require('node:test');
const assert = require('node:assert');
const W = require('../docs/wedding-gift/calc.js');

test('absent coworker gives 50,000', () => {
  assert.strictEqual(W.calc({ relation: 'coworker', attend: 'absent' }).amount, 50000);
});
test('attending coworker gives 100,000', () => {
  assert.strictEqual(W.calc({ relation: 'coworker', attend: 'alone' }).amount, 100000);
});
test('attending friend at a hotel gives 150,000', () => {
  assert.strictEqual(W.calc({ relation: 'friend', attend: 'alone', venue: 'hotel' }).amount, 150000);
});
test('friend with a guest gives 150,000', () => {
  assert.strictEqual(W.calc({ relation: 'friend', attend: 'withGuest', venue: 'general' }).amount, 150000);
});
test('never gives less than the amount received before', () => {
  assert.strictEqual(W.calc({ relation: 'coworker', attend: 'absent', received: 100000 }).amount, 100000);
});
test('received amount between steps rounds up to the next step', () => {
  assert.strictEqual(W.calc({ relation: 'friend', attend: 'alone', received: 120000 }).amount, 150000);
});
test('unknown relation fails with a clear message', () => {
  assert.throws(() => W.calc({ relation: 'x' }), /관계/);
});
test('won formats ten-thousands', () => {
  assert.strictEqual(W.won(150000), '15만 원');
});
