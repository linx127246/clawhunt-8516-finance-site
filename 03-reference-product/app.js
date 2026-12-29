(function () {
  'use strict';
  var L = window.FundLogic;
  var fmt = function (x) { return x.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

  /* --- ① products --- */
  var grid = document.getElementById('product-grid');
  var countEl = document.getElementById('product-count');
  function renderProducts() {
    var risk = document.getElementById('risk-filter').value;
    var term = document.getElementById('term-filter').value;
    var sort = document.getElementById('sort-select').value;
    var list = L.sortProducts(L.filterProducts(L.PRODUCTS, {
      risk: risk, maxTermMonths: term === '' ? null : Number(term)
    }), sort);
    countEl.textContent = '共 ' + list.length + ' 只产品';
    grid.innerHTML = list.map(function (p) {
      return '<article class="product"><h3>' + p.name + '</h3>' +
        '<p class="meta">' + p.id + ' · ' + p.type + ' · <span class="badge">风险 ' + p.risk + '</span></p><dl>' +
        '<dt>建议持有</dt><dd>' + p.termMonths + ' 个月</dd>' +
        '<dt>虚构年化</dt><dd>' + p.annualReturn.toFixed(2) + '%</dd>' +
        '<dt>年费率</dt><dd>' + p.feeRate.toFixed(2) + '%</dd>' +
        '<dt>起投金额</dt><dd>' + p.minAmount + ' 元</dd></dl></article>';
    }).join('') || '<p>没有符合条件的产品，请放宽筛选。</p>';
  }
  ['risk-filter', 'term-filter', 'sort-select'].forEach(function (id) {
    document.getElementById(id).addEventListener('change', renderProducts);
  });
  renderProducts();

  /* --- ② SIP calculator --- */
  function drawSipChart(yearly) {
    var c = document.getElementById('sip-chart'), ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    if (!yearly.length) return;
    var max = Math.max.apply(null, yearly.map(function (y) {
      return Math.max(y.value, y.principal);
    }));
    if (!(max > 0)) max = 1;
    var bw = c.width / yearly.length;
    var barW = Math.max(2, (bw - 8) / 2);
    var labelStep = yearly.length > 20 ? 5 : (yearly.length > 12 ? 2 : 1);
    yearly.forEach(function (y, i) {
      var hV = Math.max(0, (y.value / max) * (c.height - 40));
      var hP = Math.max(0, (y.principal / max) * (c.height - 40));
      // Side-by-side bars: principal (dark) left, future value (purple) right,
      // so neither occludes the other even when value < principal (negative net return).
      ctx.fillStyle = '#4a3f6e';
      ctx.fillRect(i * bw + 4, c.height - 24 - hP, barW, hP);
      ctx.fillStyle = '#9b7ede';
      ctx.fillRect(i * bw + 4 + barW, c.height - 24 - hV, barW, hV);
      if (i % labelStep === 0 || i === yearly.length - 1) {
        ctx.fillStyle = '#a79fc0'; ctx.font = '11px sans-serif';
        ctx.fillText(y.year + '年', Math.min(i * bw + 6, c.width - 34), c.height - 8);
      }
    });
    ctx.fillStyle = '#c9b8f2'; ctx.fillText('左深色=累计本金，右紫色=期末值', 6, 14);
  }
  function calcSip() {
    var out = document.getElementById('sip-result');
    try {
      var r = L.sipFutureValue({
        monthly: document.getElementById('sip-monthly').value,
        years: document.getElementById('sip-years').value,
        annualReturn: document.getElementById('sip-return').value,
        feeRate: document.getElementById('sip-fee').value
      });
      out.innerHTML = '净年化（已扣费率）<b>' + r.netAnnualRate.toFixed(2) + '%</b>，共投入 ' + r.months +
        ' 期，累计本金 <b>' + fmt(r.principal) + ' 元</b>，期末值 <b>' + fmt(r.futureValue) +
        ' 元</b>，收益 <b>' + fmt(r.gain) + ' 元</b>。';
      drawSipChart(r.yearly);
    } catch (e) {
      var c = document.getElementById('sip-chart');
      c.getContext('2d').clearRect(0, 0, c.width, c.height);
      out.textContent = '输入有误：每月金额须为正数，年限须为 1–40 的整数，预期收益与费率须填写有效数字（费率不小于 0）。';
    }
  }
  document.getElementById('sip-calc').addEventListener('click', calcSip);
  calcSip();

  /* --- ③ risk questionnaire --- */
  var QUESTIONS = [
    ['您的投资经验是？', ['从未投资', '买过货币/债券基金', '买过混合/股票基金', '有股票等高波动投资经验']],
    ['计划持有这笔钱多久？', ['1 年以内', '1–3 年', '3–5 年', '5 年以上']],
    ['账户短期下跌 10% 时您会？', ['立刻卖出', '卖出一部分', '持有不动', '追加买入']],
    ['这笔钱占您可投资资产的比例？', ['80% 以上', '50%–80%', '20%–50%', '20% 以下']],
    ['您更看重？', ['本金安全', '稳健增值', '收益与风险平衡', '长期高收益']]
  ];
  var form = document.getElementById('risk-form');
  form.innerHTML = QUESTIONS.map(function (q, i) {
    return '<fieldset><legend>' + (i + 1) + '. ' + q[0] + '</legend>' + q[1].map(function (opt, j) {
      return '<label><input type="radio" name="q' + i + '" value="' + (j + 1) + '"' +
        (j === 1 ? ' checked' : '') + '> ' + opt + '</label>';
    }).join('') + '</fieldset>';
  }).join('');
  var COLORS = { '货币型': '#c9b8f2', '债券型': '#9b7ede', '混合型': '#6f5bb0', '股票型': '#463a75' };
  function drawDonut(allocation) {
    var c = document.getElementById('risk-chart'), ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    var start = -Math.PI / 2;
    Object.keys(allocation).forEach(function (k) {
      var frac = allocation[k] / 100; if (!frac) return;
      ctx.beginPath(); ctx.moveTo(150, 150);
      ctx.arc(150, 150, 130, start, start + frac * Math.PI * 2);
      ctx.closePath(); ctx.fillStyle = COLORS[k]; ctx.fill();
      start += frac * Math.PI * 2;
    });
    ctx.beginPath(); ctx.arc(150, 150, 74, 0, Math.PI * 2);
    ctx.fillStyle = '#221d30'; ctx.fill();
  }
  document.getElementById('risk-submit').addEventListener('click', function () {
    var answers = QUESTIONS.map(function (_, i) {
      return Number(form.querySelector('input[name=q' + i + ']:checked').value);
    });
    var r = L.riskProfile(answers);
    document.getElementById('risk-result').innerHTML =
      '测评得分 <b>' + r.score + ' / 20</b>，风险类型：<b>' + r.level + '</b><br>' +
      Object.keys(r.allocation).map(function (k) {
        return '<span style="color:' + COLORS[k] + '">■</span> ' + k + ' ' + r.allocation[k] + '%';
      }).join('<br>') + '<br>占比合计 ' + r.allocationTotal + '%';
    drawDonut(r.allocation);
  });
})();
