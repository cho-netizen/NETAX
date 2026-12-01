// ===== 이음챗(netax.kr/chat/) 서버 연결 =====
// [2026-11-30] 옛 고객창구(/my/)의 공통 설정에서 이음챗이 쓰는 것만 옮겼다(옛 로그인·세션 도우미는 걷음).
const GAS_URL = 'https://script.google.com/macros/s/AKfycbyFbvXiV6rSzCvhtc_T2WrzNF5ZxhOFWtSSsgzSavzPbjv4LBGhjXhu_Q2_8m-PDj8s/exec';
// 공개 화면 열쇠 — 서버가 이 열쇠로는 이음챗 고객 입구 같은 공개 입구만 연다(휴대폰 확인·기기표는 서버가 따로 검사).
const GAS_API_KEY = 'c235d6c3e3fd0eb7567da6e58849c61eeeb8d904497f5f1d41729d705208330e';

async function callGas(payload) {
  const res = await fetch(GAS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // GAS doPost 호환을 위해 text/plain 사용
    body: JSON.stringify(Object.assign({ _key: GAS_API_KEY }, payload))
  });
  return res.json();
}

// [2026-12-01] 빠른 길 — 세무사님 「고객화면에서 느리면 절대로 용납할 수 없는 거다」. 넥스 서버는 부를 때마다 5~10초라
// 새 글 읽기·글 보내기만 작은 서버(관리 서버, 1~2초)로 먼저 보낸다. 10초 안에 답이 없거나 { fallback:true }면 넥스 서버로 다시(index.html api).
const FAST_URL = 'https://script.google.com/macros/s/AKfycbxnruhEVQURJupt1eM7K8Iyn_EDDwSJ6mcmdvQhGqxF7rxB1VLxZkxJMi5jAYuj8e9woQ/exec';
// [2026-12-01 최고 속도] 새 글 기다려 받기(eum_wait)는 서버가 최대 20초 잡고 있으므로 ms를 길게 준다(index.html waitLoop).
async function callFast(payload, ms) {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const t = ctl ? setTimeout(function () { ctl.abort(); }, ms || 10000) : 0;
  try {
    const res = await fetch(FAST_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), signal: ctl ? ctl.signal : undefined });
    return await res.json();
  } finally { if (t) clearTimeout(t); }
}

// [2026-12-01 파이어베이스 실시간] 세무사님 「권장대로 구현하라」(계획서 이음챗_파이어베이스_실시간_계획서_20261201) —
// 글을 구글 파이어베이스(Firestore, 서울)에 바로 쓰고 서로 들어 0.3~0.5초 안에 뜬다. 장부(시트)는 지금처럼 서버가 쓴다.
// 출입증은 출입증 서버(netax-eum-token)가 기기표를 확인하고 내준다 — 파이어베이스 연결 설정(공개 값)도 출입증과 함께 받는다(문은 보안 규칙이 지킴).
// 12-01 세무사님 번호 방으로 시험한 뒤 모든 고객 방이 이 길을 쓴다(세무사님 「모든 고객방으로 넓히고 커푸배하라」). 출입증을 못 받으면 지금 길 그대로.
const EUM_FB = {
  tokenUrl: 'https://netax-eum-token-721297467805.asia-northeast3.run.app/token',
  sdk: 'https://www.gstatic.com/firebasejs/10.14.1/'
};
