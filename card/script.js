const VCARD = "assets/cho-jongho.vcf?v=2";

// GA4 이벤트 전송 헬퍼 — 라벨 문구를 보고 이벤트명을 자동 분류
function trackCardAction(key, label){
  if (typeof gtag !== "function") return;
  let eventName = "card_other";
  if (label.includes("전화")) eventName = "click_phone";
  else if (label.includes("주소 복사")) eventName = "click_addr_copy";
  else if (label.includes("카카오맵") || label.includes("티맵")) eventName = "click_map";
  else if (label.includes("문자")) eventName = "click_sms";
  else if (label.includes("이메일")) eventName = "click_email";
  else if (label.includes("지도")) eventName = "click_map";
  else if (label.includes("연락처 저장")) eventName = "click_vcard";
  else if (label.includes("복사")) eventName = "click_fax_copy";
  gtag('event', eventName, { event_category:'engagement', event_label:`${key}:${label}` });
}

// [2026-12-23] 번호·주소는 사무소 한 자료(/shared/office.js)에서
const O = window.OFFICE || {mobile:"010-6341-9354",office:"031-342-9354",fax:"0508-118-0935",email:"tax@netax.kr",addr1:"안양시 동안구 시민대로 273",addr2:"효성인텔리안 215호"};
const dg = v => String(v).replace(/\D/g,"");
// 티맵은 휴대폰 앱뿐(웹 지도 없음) — PC에서는 줄을 안 보이고, 앱이 없으면 설치 화면으로
const TMAP_OS = /Android/i.test(navigator.userAgent) ? "android" : (/iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) ? "ios" : "";
function openTmap(){
  // 길찾기 목적지 — 칸 이름이 안드로이드(goal…)·아이폰(rGo…)에서 달라 둘 다 보냄. 좌표 = 효성인텔리안(구글지도 8Q989XV6+W57)
  const nm = encodeURIComponent(O.name || "이음세무컨설팅"), x = O.lng || 126.960422, y = O.lat || 37.394788;
  const q = `route?goalname=${nm}&goalx=${x}&goaly=${y}&rGoName=${nm}&rGoX=${x}&rGoY=${y}`;
  if (TMAP_OS === "android") {
    location.href = "intent://"+q+"#Intent;scheme=tmap;package=com.skt.tmap.ku;S.browser_fallback_url="+encodeURIComponent("https://play.google.com/store/apps/details?id=com.skt.tmap.ku")+";end";
    return;
  }
  const t = setTimeout(()=>{ if(!document.hidden) location.href = "https://apps.apple.com/kr/app/id431589174"; }, 2000);
  document.addEventListener("visibilitychange", ()=>{ if(document.hidden) clearTimeout(t); }, {once:true});
  location.href = "tmap://"+q;
}
const sheets = {
  "phone-office": {actions:[["전화하기","tel:"+dg(O.office)],["연락처 저장", VCARD]]},
  "phone-mobile": {actions:[["전화하기","tel:"+dg(O.mobile)],["문자 보내기","sms:"+dg(O.mobile)],["연락처 저장", VCARD]]},
  "fax": {actions:[["번호 복사", () => copyText(O.fax)],["연락처 저장", VCARD]]},
  "email": {actions:[["이메일 보내기","mailto:"+O.email],["연락처 저장", VCARD]]},
  "address": {actions:[["네이버지도 열기","https://map.naver.com/p/search/"+encodeURIComponent(O.addr1+" "+O.addr2)],["카카오맵 열기","https://map.kakao.com/link/search/"+encodeURIComponent(O.addr1)],["구글지도 열기","https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(O.addr1)],...(TMAP_OS?[["티맵 열기", openTmap]]:[]),["주소 복사", () => copyText(O.addrFull || O.addr1+" "+O.addr2)],["연락처 저장", VCARD]]}
};

const backdrop = document.getElementById("sheetBackdrop");
const actionsEl = document.getElementById("sheetActions");
const cancelEl = document.getElementById("sheetCancel");

document.querySelectorAll("[data-sheet]").forEach(btn=>{
  btn.addEventListener("click",()=>openSheet(btn.dataset.sheet));
});

function openSheet(key){
  const sheet = sheets[key];
  if(!sheet) return;
  actionsEl.innerHTML = "";
  sheet.actions.forEach(([label, action])=>{
    if(typeof action === "function"){
      const button = document.createElement("button");
      button.type="button";
      button.textContent=label;
      button.addEventListener("click", async ()=>{ trackCardAction(key, label); await action(); closeSheet(); });
      actionsEl.appendChild(button);
    }else{
      const a = document.createElement("a");
      a.textContent=label;
      a.href=action;
      if(action.startsWith("http")){ a.target="_blank"; a.rel="noopener"; }
      a.addEventListener("click",()=>{ trackCardAction(key, label); setTimeout(closeSheet,160); });
      actionsEl.appendChild(a);
    }
  });
  backdrop.hidden=false;
}
function closeSheet(){backdrop.hidden=true;actionsEl.innerHTML="";}
cancelEl.addEventListener("click",closeSheet);
backdrop.addEventListener("click",e=>{if(e.target===backdrop) closeSheet();});
async function copyText(text){
  try{ await navigator.clipboard.writeText(text); }
  catch(e){
    const ta=document.createElement("textarea"); ta.value=text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
  }
}
// [2026.12.22] v4.0 — 맨 위 「상담 의뢰 · 고객 창구」(netax.kr), 종이명함 보기·저장·보내기. 카카오 상담 줄은 걷음.
// [2026-12-24] v5.3 — 첫 화면 「연락처 저장」·「명함 보내기」(누름 창·명함보기 안에 숨어 있던 것을 꺼냄). 보내는 주소의 ?t=share는 보낸 링크로 들어온 방문을 세는 표시
const SHARE_URL = "https://netax.kr/card/?t=share", SHARE_TITLE = "이음세무컨설팅 조종호 세무사";
document.getElementById("qSave").addEventListener("click",()=>trackCardAction("quick","연락처 저장"));
// [2026-12-24] v5.4 — 세무사님 「그냥 종이명함 전후면을 모두 보내주면 되지 않나?」: 종이명함 앞·뒤 그림 두 장과 명함 주소를 함께 보낸다. 그림을 못 받는 기기는 주소만.
//   그림은 미리 받아 둔다 — 누른 뒤 받으면 늦어져 아이폰이 보내기 창을 막는다.
let paperFiles = null;
function loadPaper(){
  return paperFiles || (paperFiles = Promise.all([...document.querySelectorAll("#ps img")].map(async (img,i)=>{
    const r = await fetch(img.getAttribute("src")); if (!r.ok) throw new Error("명함 그림 "+r.status);
    return new File([await r.blob()],"이음세무컨설팅_조종호_명함_"+(i?"뒷면":"앞면")+".jpg",{type:"image/jpeg"});
  })).catch(()=>{ paperFiles = null; return []; }));
}
window.addEventListener("load",()=>setTimeout(loadPaper,600));
async function shareCard(ev){
  if (typeof gtag==="function") gtag('event',ev,{event_category:'engagement'});
  try{
    const files = navigator.canShare ? await loadPaper() : [];
    if (files.length && navigator.canShare({files})){ await navigator.share({files,title:SHARE_TITLE,text:SHARE_TITLE+" 명함 · "+SHARE_URL}); return; }
    if (navigator.share){ await navigator.share({title:SHARE_TITLE,url:SHARE_URL}); return; }
  }catch(e){ if (e && e.name==="AbortError") return; } // 보내기 창을 닫은 경우
  await copyText(SHARE_URL); alert("명함 주소를 복사했습니다. 카톡이나 문자에 붙여 넣으세요.\n"+SHARE_URL);
}
document.getElementById("qShare").addEventListener("click",()=>shareCard("card_share"));
document.getElementById("ctaHome").addEventListener("click",()=>{ if (typeof gtag==="function") gtag('event','click_home',{event_category:'engagement',event_label:'cta:상담 의뢰'}); });
(function(){
  const pv=document.getElementById("pv"), ps=document.getElementById("ps"), pn=document.getElementById("pn"), sv=document.getElementById("psave");
  const imgs=ps.querySelectorAll("img");
  let side=0;
  function setSide(i){
    side=i;
    pn.textContent=i?"뒷면 2 / 2 — 옆으로 밀면 앞면":"앞면 1 / 2 — 옆으로 밀면 뒷면";
    sv.href=imgs[i].getAttribute("src");
    sv.download="이음세무컨설팅_조종호_명함_"+(i?"뒷면":"앞면")+".jpg";
  }
  document.getElementById("paperOpen").addEventListener("click",()=>{
    pv.classList.add("on"); ps.scrollLeft=0; setSide(0);
    if (typeof gtag==="function") gtag('event','card_paper_open',{event_category:'engagement'});
  });
  ps.addEventListener("scroll",()=>{ const i=Math.round(ps.scrollLeft/ps.clientWidth); if(i!==side) setSide(i?1:0); });
  document.getElementById("pclose").addEventListener("click",()=>pv.classList.remove("on"));
  pv.addEventListener("click",e=>{ if(e.target===pv) pv.classList.remove("on"); });
  sv.addEventListener("click",()=>{ if (typeof gtag==="function") gtag('event','card_paper_save',{event_category:'engagement',event_label:side?'뒷면':'앞면'}); });
  document.getElementById("pshare").addEventListener("click",()=>shareCard("card_paper_share"));
})();
