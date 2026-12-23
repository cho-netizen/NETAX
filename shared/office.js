// [2026-12-23] 사무소 연락처·경력 한 자료(계획서 여섯째 판 2-카·차례 1-나 — 세무사님 「집을 합치는 것으로 계획서에 반영하라」)
//   소개(netax.kr)·전자명함(netax.kr/card)이 이 파일 하나를 읽는다. 연락처가 바뀌면 여기만 고친다.
//   (예외: 「연락처 저장」 파일 card/assets/cho-jongho.vcf는 휴대폰이 그대로 읽는 파일이라 같이 고칠 것)
//   화면의 [data-o="열쇠"] 칸은 이 값으로 채운다. HTML에 적어 둔 글은 이 파일이 늦게 올 때 보이는 같은 값.
window.OFFICE = {
  name: '이음세무컨설팅',
  rep: '조종호',
  mobile: '010-6341-9354',
  office: '031-342-9354',
  fax: '0508-118-0935',
  email: 'tax@netax.kr',
  addr1: '안양시 동안구 시민대로 273',
  addr2: '효성인텔리안 215호',
  addrFull: '경기도 안양시 동안구 시민대로 273, 효성인텔리안 215호',
  lat: 37.394788, lng: 126.960422, // 건물 자리(전자명함 티맵 길찾기) — 주소가 바뀌면 같이 고칠 것
  bizno: '112-36-31504',
  // 업무 시간 — 평일 9~18시(넥스 예약 기준 BOOKING_BUSINESS_HOURS와 같음). 공휴일은 넥스 HolidayDates.js에서 옮긴 2027년까지 — 해가 바뀌면 더할 것
  holidays: '2026-12-25 2027-01-01 2027-02-06 2027-02-07 2027-02-08 2027-02-09 2027-03-01 2027-05-01 2027-05-03 2027-05-05 2027-05-13 2027-06-06 2027-07-17 2027-07-19 2027-08-15 2027-08-16 2027-09-14 2027-09-15 2027-09-16 2027-10-03 2027-10-04 2027-10-09 2027-10-11 2027-12-25 2027-12-27',
  isOpen: function (now) { // 보는 기기의 시간대와 상관없이 한국 시각으로
    var k = new Date((now || Date.now()) + 9 * 3600000), d = k.getUTCDay(), h = k.getUTCHours();
    return d > 0 && d < 6 && h >= 9 && h < 18 && this.holidays.indexOf(k.toISOString().slice(0, 10)) < 0;
  },
  careers: ['국세청 경력 37년', '세무조사관련 25년', '동안양세무서장 역임']
};
(function () {
  var O = window.OFFICE;
  function hy(el, v) { // 번호 하이픈 앞뒤 여백(명함 모양) — <span class="hy">-</span>
    el.textContent = '';
    String(v).split('-').forEach(function (p, i) {
      if (i) { var s = document.createElement('span'); s.className = 'hy'; s.textContent = '-'; el.appendChild(s); }
      el.appendChild(document.createTextNode(p));
    });
  }
  function fill(root) {
    (root || document).querySelectorAll('[data-o]').forEach(function (el) {
      var k = el.getAttribute('data-o'), v = O[k];
      if (k.indexOf('careers.') === 0) v = O.careers[Number(k.split('.')[1])];
      if (v == null) return;
      if (el.textContent.replace(/\u00a0/g, ' ') === String(v)) return; // 같은 값이면 그대로(띄어쓰기 안 갈리는 칸 등 꾸밈 지킴)
      if (el.hasAttribute('data-o-hy')) hy(el, v); else if (el.textContent !== v) el.textContent = v;
    });
    (root || document).querySelectorAll('[data-o-aria]').forEach(function (el) {
      var p = el.getAttribute('data-o-aria').split('|'); var v = O[p[1]]; if (v != null) el.setAttribute('aria-label', p[0] + ', ' + v);
    });
  }
  window.officeFill = fill;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { fill(); }); else fill();
})();
