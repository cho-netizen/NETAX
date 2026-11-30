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
