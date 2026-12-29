/* Pure logic for the fictional fund-portfolio reference product.
   Works in the browser (window.FundLogic) and in Node (module.exports).
   All data is fictional; nothing here is investment advice. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FundLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var PRODUCTS = [
    { id: 'F01', name: '澜江货币宝', type: '货币型', risk: '低', termMonths: 1,  annualReturn: 1.82, feeRate: 0.15, minAmount: 100 },
    { id: 'F02', name: '栖凤短债精选', type: '债券型', risk: '低', termMonths: 6,  annualReturn: 2.64, feeRate: 0.30, minAmount: 500 },
    { id: 'F03', name: '衡山稳健债基', type: '债券型', risk: '中低', termMonths: 12, annualReturn: 3.41, feeRate: 0.45, minAmount: 1000 },
    { id: 'F04', name: '紫阙平衡配置', type: '混合型', risk: '中', termMonths: 12, annualReturn: 5.28, feeRate: 0.80, minAmount: 1000 },
    { id: 'F05', name: '云汀红利低波', type: '股票型', risk: '中', termMonths: 24, annualReturn: 6.73, feeRate: 1.00, minAmount: 1000 },
    { id: 'F06', name: '星野科技成长', type: '股票型', risk: '高', termMonths: 36, annualReturn: 11.46, feeRate: 1.20, minAmount: 1000 },
    { id: 'F07', name: '沧澜全球精选', type: 'QDII', risk: '高', termMonths: 36, annualReturn: 9.87, feeRate: 1.35, minAmount: 2000 },
    { id: 'F08', name: '听泉现金管理', type: '货币型', risk: '低', termMonths: 1,  annualReturn: 1.65, feeRate: 0.10, minAmount: 100 },
    { id: 'F09', name: '望舒中短债', type: '债券型', risk: '中低', termMonths: 6,  annualReturn: 2.95, feeRate: 0.35, minAmount: 500 },
    { id: 'F10', name: '栖梧养老目标2045', type: '混合型', risk: '中', termMonths: 60, annualReturn: 6.12, feeRate: 0.60, minAmount: 500 },
    { id: 'F11', name: '逐光新能源主题', type: '股票型', risk: '高', termMonths: 24, annualReturn: 13.02, feeRate: 1.20, minAmount: 1000 },
    { id: 'F12', name: '安澜固收增强', type: '债券型', risk: '中低', termMonths: 24, annualReturn: 4.08, feeRate: 0.50, minAmount: 1000 }
  ];

  function filterProducts(products, filters) {
    filters = filters || {};
    return products.filter(function (p) {
      if (filters.risk && filters.risk !== '全部' && p.risk !== filters.risk) return false;
      if (filters.maxTermMonths != null && p.termMonths > filters.maxTermMonths) return false;
      if (filters.type && filters.type !== '全部' && p.type !== filters.type) return false;
      return true;
    });
  }

  function sortProducts(products, key) {
    var copy = products.slice();
    if (key === 'return-desc') copy.sort(function (a, b) { return b.annualReturn - a.annualReturn; });
    else if (key === 'fee-asc') copy.sort(function (a, b) { return a.feeRate - b.feeRate; });
    else if (key === 'term-asc') copy.sort(function (a, b) { return a.termMonths - b.termMonths; });
    return copy;
  }

  /* Monthly SIP (定投) future value.
     Net annual rate = gross annual return - annual fee rate (both in %).
     Monthly rate r = netAnnualRate / 100 / 12, contributions at month start:
       FV = P * (((1+r)^n - 1) / r) * (1+r),  n = years*12
     If r == 0, FV = P*n. */
  function parseFinite(name, value) {
    if (value === null || value === undefined ||
        (typeof value === 'string' && value.trim() === '')) {
      throw new Error(name + ' is required');
    }
    var num = Number(value);
    if (!Number.isFinite(num)) throw new Error(name + ' must be a finite number');
    return num;
  }

  function sipFutureValue(input) {
    if (!input || typeof input !== 'object') throw new Error('input is required');
    var monthly = parseFinite('monthly', input.monthly);
    var years = parseFinite('years', input.years);
    var gross = parseFinite('annualReturn', input.annualReturn);
    var fee = parseFinite('feeRate', input.feeRate);
    if (!(monthly > 0) || monthly > 10000000) throw new Error('monthly must be in (0, 10000000]');
    if (!Number.isInteger(years) || years < 1 || years > 40) throw new Error('years must be an integer in [1, 40]');
    if (gross < -50 || gross > 100) throw new Error('annualReturn must be in [-50, 100]');
    if (fee < 0 || fee > 20) throw new Error('feeRate must be in [0, 20]');
    var n = years * 12;
    var r = (gross - fee) / 100 / 12;
    function fvAt(m) {
      if (r === 0) return monthly * m;
      // expm1/log1p keeps precision for tiny non-zero monthly rates.
      return monthly * (Math.expm1(m * Math.log1p(r)) / r) * (1 + r);
    }
    var fv = fvAt(n);
    var principal = monthly * n;
    var yearly = [];
    for (var y = 1; y <= years; y++) {
      var m = y * 12;
      var v = fvAt(m);
      yearly.push({ year: y, principal: round2(monthly * m), value: round2(v) });
    }
    if (!Number.isFinite(fv) || !Number.isFinite(principal)) throw new Error('result out of range');
    return {
      months: n,
      principal: round2(principal),
      futureValue: round2(fv),
      gain: round2(fv - principal),
      netAnnualRate: round2(gross - fee),
      yearly: yearly
    };
  }

  function round2(x) { return Math.round(x * 100) / 100; }

  /* Risk questionnaire: 5 answers, each an integer 1..4 (total 5..20). */
  function riskProfile(answers) {
    if (!Array.isArray(answers) || answers.length !== 5) throw new Error('need exactly 5 answers');
    answers.forEach(function (a) {
      if (!Number.isInteger(a) || a < 1 || a > 4) throw new Error('each answer must be an integer 1..4');
    });
    var score = answers.reduce(function (s, a) { return s + a; }, 0);
    var level, allocation;
    if (score <= 8)       { level = '保守型'; allocation = { '货币型': 50, '债券型': 40, '混合型': 10, '股票型': 0 }; }
    else if (score <= 12) { level = '稳健型'; allocation = { '货币型': 25, '债券型': 45, '混合型': 20, '股票型': 10 }; }
    else if (score <= 16) { level = '平衡型'; allocation = { '货币型': 10, '债券型': 30, '混合型': 35, '股票型': 25 }; }
    else                  { level = '进取型'; allocation = { '货币型': 5,  '债券型': 15, '混合型': 30, '股票型': 50 }; }
    var total = Object.keys(allocation).reduce(function (s, k) { return s + allocation[k]; }, 0);
    return { score: score, level: level, allocation: allocation, allocationTotal: total };
  }

  return { PRODUCTS: PRODUCTS, filterProducts: filterProducts, sortProducts: sortProducts,
           sipFutureValue: sipFutureValue, riskProfile: riskProfile };
});
