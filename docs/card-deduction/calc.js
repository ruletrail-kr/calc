// 2026년 귀속 신용카드 등 소득공제 계산 (근로소득자, 단순화 추정)
(function (root) {
  var RATES = { credit: 0.15, debit: 0.30, culture: 0.30, market: 0.40, transit: 0.40 };
  // 최저사용액(총급여 25%)은 공제율이 낮은 항목부터 차감
  var ORDER = ['credit', 'debit', 'culture', 'market', 'transit'];

  function basicLimit(salary, kids) {
    var low = salary <= 70000000;
    var table = low ? [3000000, 3500000, 4000000] : [2500000, 2750000, 3000000];
    return table[Math.min(Math.max(kids, 0), 2)];
  }

  function marginalRate(taxBase) {
    var brackets = [[14000000, 0.06], [50000000, 0.15], [88000000, 0.24], [150000000, 0.35],
      [300000000, 0.38], [500000000, 0.40], [1000000000, 0.42], [Infinity, 0.45]];
    for (var i = 0; i < brackets.length; i++) if (taxBase <= brackets[i][0]) return brackets[i][1];
  }

  // 과세표준 대략치: 근로소득공제 후 인적공제(본인 150만)·4대보험 약 9% 차감
  function estimateTaxBase(salary) {
    var s = salary, ded;
    if (s <= 5000000) ded = s * 0.7;
    else if (s <= 15000000) ded = 3500000 + (s - 5000000) * 0.4;
    else if (s <= 45000000) ded = 7500000 + (s - 15000000) * 0.15;
    else if (s <= 100000000) ded = 12000000 + (s - 45000000) * 0.05;
    else ded = 14750000 + (s - 100000000) * 0.02;
    ded = Math.min(ded, 20000000);
    return Math.max(0, s - ded - 1500000 - s * 0.09);
  }

  function calc(input) {
    var salary = Number(input.salary) || 0;
    if (salary <= 0) throw new Error('총급여를 입력해 주세요.');
    var low = salary <= 70000000;
    var spend = {
      credit: Number(input.credit) || 0,
      debit: Number(input.debit) || 0,
      culture: low ? (Number(input.culture) || 0) : 0,
      market: Number(input.market) || 0,
      transit: Number(input.transit) || 0
    };
    // 총급여 7천만 원 초과면 문화비는 결제수단 기준(보수적으로 신용카드)으로 합산
    if (!low) spend.credit += Number(input.culture) || 0;

    var threshold = salary * 0.25;
    var total = ORDER.reduce(function (a, k) { return a + spend[k]; }, 0);
    var left = threshold, deductible = {};
    ORDER.forEach(function (k) {
      var used = Math.min(left, spend[k]);
      left -= used;
      deductible[k] = (spend[k] - used) * RATES[k];
    });
    var sumAll = ORDER.reduce(function (a, k) { return a + deductible[k]; }, 0);
    var special = deductible.market + deductible.transit + deductible.culture;
    var limit = basicLimit(salary, Number(input.kids) || 0);
    var extraLimit = low ? 3000000 : 2000000;
    var deduction = Math.min(sumAll, limit) + Math.min(Math.max(sumAll - limit, 0), special, extraLimit);
    deduction = Math.floor(deduction);

    var rate = marginalRate(estimateTaxBase(salary));
    return {
      threshold: threshold,
      totalSpend: total,
      shortOfThreshold: Math.max(0, threshold - total),
      deduction: deduction,
      basicLimit: limit,
      extraLimit: extraLimit,
      limitRoom: Math.max(0, limit - Math.min(sumAll, limit)),
      marginalRate: rate,
      taxSaving: Math.floor(deduction * rate * 1.1),
      deductibleByType: deductible
    };
  }

  var api = { calc: calc, basicLimit: basicLimit, marginalRate: marginalRate, estimateTaxBase: estimateTaxBase };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CardDeduction = api;
})(this);
