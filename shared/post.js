// [2026-12-23] 홈페이지 글(/글/) 쪽이 같이 쓰는 것 — 어두운 화면 기억·방문 세기·목록 거르기
(function () {
  try { if (localStorage.getItem('eum_theme') === 'dark') document.documentElement.className = 'dark'; } catch (e) {}
  if (/(^|\.)netax\.kr$/.test(location.hostname)) { // 시험 화면은 세지 않는다
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', 'G-RKBTW0W1C8');
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=G-RKBTW0W1C8'; document.head.appendChild(s);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.chips button'); if (!b) return;
    var f = b.getAttribute('data-f'), k = b.getAttribute('data-k');
    document.querySelectorAll('.chips button').forEach(function (x) { x.classList.toggle('on', x === b); });
    document.querySelectorAll('.list li').forEach(function (li) { li.hidden = !!((f && li.getAttribute('data-f') !== f) || (k && li.getAttribute('data-k') !== k)); });
  });
})();
