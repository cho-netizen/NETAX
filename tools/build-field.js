// [2026-12-24] 전문분야 설명 쪽 — 홈페이지·전자명함의 「전문분야」를 누르면 여는 쪽. 글은 아래 표 한 곳에서 고치고 `node tools/build-field.js`로 다시 만든다.
//   광고 규정: 사실만 적는다(결과 보장·비교·최상급 없음). 기한은 법령 원문 확인(2026-12-24): 상증법 §67①·§68①, 소득세법 §105①·§70①·§70의2②·§128①,
//   국세기본법 §45의2①·§61①·§66⑥·§68①·§81의7①·§81의15②, 부가가치세법 §49①, 법인세법 §60①. 준비 서류는 사무소 의뢰서 양식의 구비서류.
//   ask = 의뢰 창에서 미리 고를 분야(chat/index.html ASK_FIELDS와 같은 글자).
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const F = [
  { slug: 'inheritance', t: '상속세', ask: '상속', lead: '상속재산 평가, 상속세 절세 구조 설계, 상속세 신고 및 납부 전략',
    when: ['가족이 돌아가셔서 상속세 신고를 준비하실 때', '미리 상속을 준비하면서 재산 나누는 방법을 정하실 때', '상속재산이 부동산·주식처럼 값을 매기기 어려울 때', '신고한 뒤 세무서의 상속세 조사가 예정되어 있을 때'],
    due: '상속세 신고는 돌아가신 날이 속하는 달의 말일부터 6개월 안에 합니다(돌아가신 분이나 상속인이 외국에 주소를 둔 경우 9개월).', law: '상속세 및 증여세법 제67조',
    doit: ['상속재산과 채무를 찾아 정리하고 재산마다 평가 방법을 검토합니다.', '사망 전 증여와 예금 인출 내역을 살펴 신고에 넣을 것을 가려냅니다.', '재산 나누는 안마다 세액을 계산해 비교표로 드립니다.', '신고서를 작성해 제출하고, 나누어 내는 방법을 함께 정합니다.'],
    docs: ['가족관계증명서·제적등본', '사망진단서 또는 기본증명서', '부동산 등기부등본, 토지·건축물대장', '사망일 전후 금융거래내역', '대출 등 채무 서류', '예전 증여세 신고 자료', '장례비 영수증', '유언장, 보험금 지급 내역(있으면)'] },
  { slug: 'gift', t: '증여세', ask: '증여', lead: '증여세 리스크 관리, 부담부증여·일반증여 구조 설계, 증여세 최소화 전략',
    when: ['자녀나 배우자에게 집·땅·현금·주식을 주려 하실 때', '대출이나 전세보증금이 있는 부동산을 함께 넘기려 하실 때', '이미 돈이나 재산을 옮겼는데 신고가 필요한지 궁금하실 때', '세무서에서 자금출처나 증여 해명 안내를 받으셨을 때'],
    due: '증여세 신고는 증여받은 날이 속하는 달의 말일부터 3개월 안에 합니다.', law: '상속세 및 증여세법 제68조',
    doit: ['지난 10년 증여를 포함해 이번 증여의 세액을 계산합니다.', '일반증여와 부담부증여를 증여세·양도세·취득세까지 합쳐 비교합니다.', '재산 평가 방법과 감정평가가 필요한지 검토합니다.', '증여계약서 내용을 살피고 증여세 신고서를 작성해 제출합니다.'],
    docs: ['가족관계증명서', '부동산 등기부등본, 토지·건축물대장', '공시가격 자료, 감정평가서(있으면)', '대출·전세보증금 서류(함께 넘길 때)', '예전 증여세 신고 자료', '증여계약서, 이체내역(이미 하셨으면)', '비상장주식은 재무제표·주식변동상황명세서'] },
  { slug: 'transfer', t: '양도소득세', ask: '양도', lead: '양도소득세 신고, 부동산 매매·증여 절세 설계',
    when: ['부동산이나 주식을 팔고 양도소득세를 신고하셔야 할 때', '팔지 증여할지 정하지 못해 세금을 비교하고 싶으실 때', '오래전에 산 부동산이라 산 값을 확인하기 어려울 때', '공동명의이거나 상속·증여로 받은 재산을 파셨을 때'],
    due: '부동산은 판 날이 속하는 달의 말일부터 2개월 안에 예정신고를 합니다. 이익이 없거나 손해를 보고 파셨어도 신고합니다.', law: '소득세법 제105조',
    doit: ['산 값과 필요경비로 인정되는 지출을 증빙으로 확인합니다.', '적용할 수 있는 공제와 감면을 검토해 세액을 계산합니다.', '매매와 증여, 파는 시기에 따른 세액을 비교합니다.', '양도소득세와 개인지방소득세 신고를 함께 챙깁니다.'],
    docs: ['등기부등본, 토지·건축물대장', '살 때와 팔 때 계약서', '취득세 영수증', '중개수수료·수리비 등 비용 영수증', '주민등록초본, 가족관계증명서', '임대차계약서, 임대사업자 등록증(있으면)', '농지는 직접 농사지은 자료'],
    note: '양도 전에 비과세가 되는지만 판단해 드리는 자문은 맡지 않습니다. 양도하신 뒤의 신고는 도와 드립니다.' },
  { slug: 'audit', t: '세무조사·자료제출', ask: '세무조사', lead: '세무조사 사전 대비, 조사 중 대응, 자료 제출 및 이의 제기',
    when: ['세무조사 사전통지를 받으셨을 때', '세무서에서 자료 제출이나 해명을 요구받으셨을 때', '조사가 진행 중인데 요구 자료와 질문에 어떻게 답할지 막막하실 때', '조사 결과 통지를 받고 내용에 이견이 있으실 때'],
    due: '세무조사는 원칙적으로 시작 20일 전까지 통지됩니다. 조사 결과나 과세예고 통지에 이견이 있으면 통지를 받은 날부터 30일 안에 과세전적부심사를 청구할 수 있습니다.', law: '국세기본법 제81조의7·제81조의15',
    doit: ['통지서와 지난 신고 내용을 보고 예상되는 쟁점을 정리합니다.', '제출할 자료를 점검하고 해명서를 작성합니다.', '세무대리인으로 조사에 참여해 의견을 냅니다.', '결과 통지의 내용을 검토하고 다음 절차를 안내합니다.'],
    docs: ['세무조사 사전통지서 또는 자료제출 요구서', '최근 3~5년 신고서', '장부와 증빙', '이미 내신 자료 사본', '위임장, 신분증 사본'] },
  { slug: 'appeal', t: '불복청구·경정청구', ask: '불복·경정청구', lead: '이의신청, 심사청구, 조세심판원 심판청구, 경정청구 진행',
    when: ['받으신 세금 고지서의 내용이 사실과 다르다고 보실 때', '조사 결과대로 고지가 나와 다투고 싶으실 때', '예전에 세금을 더 내신 것 같아 돌려받을 수 있는지 궁금하실 때', '경정청구를 했는데 거부 통지를 받으셨을 때'],
    due: '이의신청·심사청구·심판청구는 처분 통지를 받은 날부터 90일 안에 합니다. 경정청구는 원칙적으로 법정신고기한이 지난 뒤 5년 안에 합니다.', law: '국세기본법 제45조의2·제61조·제66조·제68조',
    doit: ['고지서와 신고 내용을 보고 다툴 근거가 있는지 검토합니다.', '이의신청·심사·심판 가운데 사건에 맞는 절차를 정합니다.', '법령·판례·예규를 찾아 청구서를 작성합니다.', '의견서에 답하고 진행 상황을 보고서로 알려 드립니다.'],
    docs: ['납세고지서 또는 결정통지서', '과세예고 통지서, 조사결과 통지서', '신고서와 접수증 사본', '다투려는 내용의 증빙', '조사 때 내신 자료', '위임장, 신분증 사본'] },
  { slug: 'family-corp', t: '가족법인·가업승계', ask: '가족법인·가업승계', lead: '가족법인 설립, 현물출자, 법인전환, 가업승계 구조 설계',
    when: ['가족이 주주인 법인을 세우는 것을 검토하실 때', '개인사업이나 임대사업을 법인으로 바꾸려 하실 때', '운영하시는 회사를 자녀에게 물려줄 계획이 있으실 때', '법인과 가족 사이의 돈·부동산 거래가 걱정되실 때'],
    due: '설립이나 출자를 마친 뒤에는 바꾸기 어려운 것이 많아, 계약과 등기를 하시기 전에 검토하는 편이 좋습니다.', law: '',
    doit: ['지금 재산과 사업을 정리하고 하시려는 목적을 확인합니다.', '개인으로 두는 안과 법인으로 바꾸는 안의 세금을 비교합니다.', '지분 구성과 출자 방법에 따른 세금 문제를 검토합니다.', '정한 안의 차례와 세무 신고 일정을 보고서로 드립니다.'],
    docs: ['사업자등록증', '최근 3년 신고서와 재무제표', '부동산 등기부등본, 토지·건축물대장', '임대차계약서', '대출 잔액증명서', '감정평가서(있으면)', '가족관계증명서'] },
  { slug: 'bookkeeping', t: '기장·세무조정', ask: '기장·세무조정', lead: '개인·법인 장부 작성과 결산, 종합소득세·법인세 세무조정, 성실신고확인',
    when: ['사업을 새로 시작해 장부를 맡기려 하실 때', '직접 신고해 왔지만 매출이 늘어 부담되실 때', '종합소득세나 법인세 신고 안내를 받으셨을 때', '성실신고확인 대상이 되셨을 때'],
    due: '종합소득세는 다음 해 5월 1일부터 31일까지(성실신고확인 대상은 6월 30일까지), 법인세는 사업연도가 끝나는 달의 말일부터 3개월 안에 신고합니다.', law: '소득세법 제70조·제70조의2, 법인세법 제60조',
    doit: ['거래 자료를 모아 장부를 작성하고 결산합니다.', '받을 수 있는 공제와 감면을 검토합니다.', '종합소득세·법인세 세무조정과 신고를 합니다.', '성실신고확인서를 작성합니다.'],
    docs: ['사업자등록증', '신고 안내문', '사업용 통장·카드 내역', '세금계산서·계산서 자료', '원천징수영수증', '직전 신고서', '사업장 임대차계약서'] },
  { slug: 'payroll', t: '부가세·원천세·4대보험', ask: '기장·세무조정', lead: '부가가치세·원천세 정기 신고, 급여·연말정산, 4대보험 취득·상실 신고',
    when: ['부가가치세 신고를 맡기려 하실 때', '직원을 처음 채용해 급여와 4대보험이 필요하실 때', '프리랜서나 일용직에게 돈을 지급하실 때', '연말정산이나 퇴직금 계산이 필요하실 때'],
    due: '원천세는 지급한 달의 다음 달 10일까지, 부가가치세 확정신고는 과세기간이 끝난 뒤 25일 안에 합니다.', law: '소득세법 제128조, 부가가치세법 제49조',
    doit: ['부가가치세 매출·매입 자료를 확인해 신고합니다.', '급여대장을 만들고 원천세를 신고합니다.', '직원 입사·퇴사에 맞춰 4대보험을 신고합니다.', '연말정산과 지급명세서를 처리합니다.'],
    docs: ['사업자등록증', '매출·매입 세금계산서와 카드 자료', '직원 인적사항과 근로계약서', '급여 지급 내역', '프리랜서 지급 내역', '4대보험 고지서(있으면)'] }
];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const li = a => a.map(x => '<li>' + esc(x) + '</li>').join('');
const page = f => `<!doctype html>
<!-- tools/build-field.js가 만든 쪽 — 글은 그 파일의 표에서 고칩니다 -->
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-RKBTW0W1C8"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-RKBTW0W1C8');try{if(localStorage.getItem('eum_theme')==='dark')document.documentElement.className='dark';}catch(e){}</script>
<title>${esc(f.t)} | 이음세무컨설팅 NETAX</title>
<meta name="description" content="${esc(f.lead)} — 언제 필요한지, 무엇을 해 드리는지, 준비하실 서류.">
<link rel="canonical" href="https://netax.kr/field/${f.slug}/">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(f.t)} | 이음세무컨설팅"><meta property="og:description" content="${esc(f.lead)}"><meta property="og:url" content="https://netax.kr/field/${f.slug}/"><meta property="og:image" content="https://netax.kr/card/assets/og-image.png">
<link rel="icon" type="image/png" href="/assets/icon/favicon-32.png"><link rel="apple-touch-icon" href="/assets/icon/apple-touch-icon-dark.png">
<link rel="stylesheet" href="/field/field.css?v=1"></head><body>
<header><a class="home" href="/">이음세무컨설팅</a><a class="cardlink" id="back" href="/card/">전자명함</a></header>
<main>
<h1>${esc(f.t)}</h1><p class="lead">${esc(f.lead)}</p>
<section><h2>이럴 때 필요합니다</h2><ul>${li(f.when)}</ul></section>
<section class="due"><h2>${f.law ? '기한' : '때'}</h2><p>${esc(f.due)}</p>${f.law ? '<p class="law">' + esc(f.law) + '</p>' : ''}</section>
<section><h2>해 드리는 일</h2><ol>${li(f.doit)}</ol></section>${f.note ? '\n<p class="note">' + esc(f.note) + '</p>' : ''}
<section><h2>준비하실 서류</h2><ul class="docs">${li(f.docs)}</ul><p class="sub">다 갖추지 못하셔도 의뢰하실 수 있습니다. 있는 것부터 보내 주시면 나머지는 안내해 드립니다.</p></section>
<nav class="more" aria-label="다른 분야">${F.filter(x => x !== f).map(x => '<a href="/field/' + x.slug + '/">' + esc(x.t) + '</a>').join('')}</nav>
</main>
<div class="bar"><a class="go" id="go" href="/#ask=${encodeURIComponent(f.ask)}">${esc(f.t)} 상담 의뢰</a><a class="tel" id="tel" href="tel:0313429354">전화</a></div>
<script src="/shared/office.js?v=3"></script>
<script>(function(){var g=function(n){try{gtag('event',n,{event_category:'engagement',event_label:'field:${f.slug}'});}catch(e){}};
document.getElementById('go').addEventListener('click',function(){g('click_ask');});
var t=document.getElementById('tel');if(window.OFFICE)t.href='tel:'+OFFICE.office.replace(/\\D/g,'');t.addEventListener('click',function(){g('click_phone');});
document.getElementById('back').addEventListener('click',function(e){try{if(document.referrer&&new URL(document.referrer).origin===location.origin&&/^\\/card\\//.test(new URL(document.referrer).pathname)){e.preventDefault();history.back();}}catch(x){}});})();</script>
</body></html>
`;
F.forEach(f => { const d = path.join(root, 'field', f.slug); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'index.html'), page(f)); });
const day = '2026-12-24';
fs.writeFileSync(path.join(root, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [['https://netax.kr/', '1.0']].concat(F.map(f => ['https://netax.kr/field/' + f.slug + '/', '0.8'])).map(u => `  <url>\n    <loc>${u[0]}</loc>\n    <lastmod>${day}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${u[1]}</priority>\n  </url>\n`).join('') + '</urlset>\n');
console.log(F.length + '쪽');
