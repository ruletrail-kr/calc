// 축의금 추천 금액 계산 (관행·설문 기반 단순 규칙)
(function (root) {
  var STEPS = [50000, 100000, 150000, 200000, 300000, 500000, 1000000];
  var BASE = { acquaintance: 0, coworker: 0, closeCoworker: 1, friend: 1, bestFriend: 3, family: 4 };
  var LABEL = { acquaintance: '지인·SNS 친구', coworker: '업무로 아는 직장 동료', closeCoworker: '친한 직장 동료',
    friend: '친구', bestFriend: '가장 친한 친구', family: '가족·가까운 친척' };

  function stepUpTo(amount) {
    for (var i = 0; i < STEPS.length; i++) if (STEPS[i] >= amount) return i;
    return STEPS.length - 1;
  }

  function calc(input) {
    if (!(input.relation in BASE)) throw new Error('관계를 선택해 주세요.');
    var idx = BASE[input.relation];
    var reasons = [LABEL[input.relation] + ' 기준 ' + won(STEPS[idx])];
    var attend = input.attend || 'alone';

    if (attend === 'absent') {
      if (idx > 0) { idx -= 1; reasons.push('불참이라 식대만큼 한 단계 낮춤'); }
      else reasons.push('불참이어도 5만 원이 가장 흔한 금액');
    } else {
      if (idx === 0) { idx = 1; reasons.push('참석하면 식대(서울 중간값 약 8만 원)를 고려해 10만 원'); }
      if (input.venue === 'hotel' && STEPS[idx] < 150000) { idx += 1; reasons.push('호텔 예식은 식대가 높아 한 단계 올림'); }
      if (attend === 'withGuest') { idx += 1; reasons.push('동반 1인 식대만큼 한 단계 올림'); }
    }

    var received = Number(input.received) || 0;
    if (received > 0 && STEPS[idx] < received) {
      idx = stepUpTo(received);
      reasons.push('예전에 받은 ' + won(received) + ' 이상으로 맞춤');
    }
    idx = Math.min(idx, STEPS.length - 1);
    return { amount: STEPS[idx], reasons: reasons };
  }

  function won(n) {
    return n >= 10000 ? (n / 10000).toLocaleString('ko-KR') + '만 원' : n.toLocaleString('ko-KR') + '원';
  }

  var api = { calc: calc, won: won, STEPS: STEPS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WeddingGift = api;
})(this);
