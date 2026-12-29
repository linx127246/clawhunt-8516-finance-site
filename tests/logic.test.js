'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../03-reference-product/logic.js');

test('dataset has 12 fictional products', () => {
  assert.equal(L.PRODUCTS.length, 12);
});

test('filter by risk 高 matches manual count (F06,F07,F11)', () => {
  const list = L.filterProducts(L.PRODUCTS, { risk: '高' });
  assert.deepEqual(list.map(p => p.id), ['F06', 'F07', 'F11']);
});

test('filter by risk 低 + term<=6 months (F01,F02,F08)', () => {
  const list = L.filterProducts(L.PRODUCTS, { risk: '低', maxTermMonths: 6 });
  assert.deepEqual(list.map(p => p.id), ['F01', 'F02', 'F08']);
});

test('sort by return desc puts F11 (13.02%) first, F08 (1.65%) last', () => {
  const list = L.sortProducts(L.PRODUCTS, 'return-desc');
  assert.equal(list[0].id, 'F11');
  assert.equal(list[list.length - 1].id, 'F08');
});

test('sort by fee asc puts F08 (0.10%) first', () => {
  assert.equal(L.sortProducts(L.PRODUCTS, 'fee-asc')[0].id, 'F08');
});

test('SIP: 1000/mo, 10y, gross 6%, fee 1% -> net 5%', () => {
  const r = L.sipFutureValue({ monthly: 1000, years: 10, annualReturn: 6, feeRate: 1 });
  assert.equal(r.months, 120);
  assert.equal(r.principal, 120000);
  assert.equal(r.netAnnualRate, 5);
  assert.equal(r.futureValue, 155929.29);
  assert.equal(r.gain, 35929.29);
  assert.equal(r.yearly.length, 10);
  assert.equal(r.yearly[9].value, r.futureValue);
});

test('SIP: fee fully offsets return -> future value equals principal', () => {
  const r = L.sipFutureValue({ monthly: 500, years: 3, annualReturn: 2, feeRate: 2 });
  assert.equal(r.futureValue, 18000);
  assert.equal(r.gain, 0);
});

test('SIP: higher fee strictly lowers future value', () => {
  const a = L.sipFutureValue({ monthly: 1000, years: 10, annualReturn: 6, feeRate: 0.5 });
  const b = L.sipFutureValue({ monthly: 1000, years: 10, annualReturn: 6, feeRate: 1.5 });
  assert.ok(a.futureValue > b.futureValue);
});

test('SIP rejects non-positive monthly/years', () => {
  assert.throws(() => L.sipFutureValue({ monthly: 0, years: 10, annualReturn: 6, feeRate: 1 }));
  assert.throws(() => L.sipFutureValue({ monthly: 1000, years: 0, annualReturn: 6, feeRate: 1 }));
});

test('risk profile boundaries and allocation sums to 100', () => {
  assert.equal(L.riskProfile([1,1,1,1,1]).level, '保守型');
  assert.equal(L.riskProfile([2,2,2,2,2]).level, '稳健型');
  assert.equal(L.riskProfile([3,3,3,3,3]).level, '平衡型');
  assert.equal(L.riskProfile([4,4,4,4,4]).level, '进取型');
  for (const a of [[1,1,1,1,1],[2,2,2,2,2],[3,3,3,3,3],[4,4,4,4,4],[1,4,2,3,4]]) {
    assert.equal(L.riskProfile(a).allocationTotal, 100);
  }
});

test('risk profile rejects wrong answer count / out-of-range', () => {
  assert.throws(() => L.riskProfile([1,2,3]));
  assert.throws(() => L.riskProfile([1,2,3,4,5]));
});

test('input materials JSON mirrors PRODUCTS', () => {
  const data = require('../02-input-materials/products.json');
  assert.equal(data.products.length, L.PRODUCTS.length);
  assert.deepEqual(data.products.map(p => p.id), L.PRODUCTS.map(p => p.id));
});
