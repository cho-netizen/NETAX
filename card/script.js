
// GA4 이벤트 전송 헬퍼 — 라벨 문구를 보고 이벤트명을 자동 분류
function trackCardAction(key, label){
  let eventName = "card_other";
  if (label.includes("의뢰")) eventName = "click_home";
  else if (label === "번호 복사") eventName = key === "fax" ? "click_fax_copy" : "click_phone_copy";
  else if (label === "이메일 복사") eventName = "click_email_copy";
  else if (label.includes("전화")) eventName = "click_phone";
  else if (label.includes("주소 복사")) eventName = "click_addr_copy";
  else if (label.includes("카카오맵") || label.includes("티맵")) eventName = "click_map";
  else if (label.includes("문자")) eventName = "click_sms";
  else if (label.includes("이메일")) eventName = "click_email";
  else if (label.includes("지도")) eventName = "click_map";
  else if (label.includes("연락처 저장")) eventName = "click_vcard";
  else if (label.includes("복사")) eventName = "click_fax_copy";
  hit({click_home:"ask",click_phone:"call",click_phone_copy:"call",click_sms:"sms",click_email:"mail",click_email_copy:"mail",click_map:"way",click_vcard:"save"}[eventName]);
  if (typeof gtag === "function") gtag('event', eventName, { event_category:'engagement', event_label:`${key}:${label}` });
}

// [2026-12-24] 명함 쓰임 — 넥스 설정 › 시스템 관리 「이음챗 쓰임」 카드에서 달마다 보이게 횟수만 센다.
//   보내는 것은 무엇을(k)·어느 길로(t) 두 낱말뿐(사람·기기를 가리는 값 없음). 운영 주소에서만 보낸다.
const HIT_URL = "https://script.google.com/macros/s/AKfycbxnruhEVQURJupt1eM7K8Iyn_EDDwSJ6mcmdvQhGqxF7rxB1VLxZkxJMi5jAYuj8e9woQ/exec";
const VIA = (location.search.match(/[?&]t=([a-z]+)/)||[])[1] || "";
function hit(k){
  if (!k || location.hostname !== "netax.kr") return;
  try{ navigator.sendBeacon(HIT_URL, JSON.stringify({__card:{k:k,t:VIA}})); }catch(e){}
}
hit("open");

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
// [2026-12-24] v6.0 — 첫 글을 채워 드림(아이폰은 &body=, 그 밖은 ?body=)
const HELLO = "전자명함 보고 연락드립니다.\n성함: \n문의 내용: ";
const SMS = "sms:"+dg(O.mobile)+(TMAP_OS==="ios"?"&":"?")+"body="+encodeURIComponent(HELLO);
const MAIL = "mailto:"+O.email+"?subject="+encodeURIComponent("[문의] ")+"&body="+encodeURIComponent(HELLO);
// 업무 시간(평일 9~18시, 넥스 예약 기준과 같음) 밖이면 글로 남기기를 먼저
const OFF_NOTE = "지금은 업무 시간(평일 9~18시)이 아닙니다. 글로 남겨 주시면 업무 시간에 확인하고 연락드리겠습니다.";
const isOpen = () => typeof O.isOpen !== "function" || O.isOpen();
const callSheet = calls => () => isOpen() ? {actions:[...calls,["문자 보내기",SMS]]} : {note:OFF_NOTE,actions:[["문자 보내기",SMS],["상담 의뢰 남기기","/#ask"],...calls]};
const TEL_M = "tel:"+dg(O.mobile), TEL_O = "tel:"+dg(O.office);
const sheets = {
  "call": callSheet([["휴대전화로 전화하기",TEL_M],["사무실로 전화하기",TEL_O]]),
  "saved": {note:"휴대폰에 뜬 연락처 화면에서 「저장」까지 누르시면 끝납니다.",actions:[["상담 의뢰하기","/#ask"],["가족에게 명함 보내기",()=>shareCard("card_share_after_save")]]},
  // 카톡 등 앱 안에서는 연락처 파일을 못 받는 휴대폰이 있어 기본 브라우저로 먼저 안내한다
  "inapp": () => ({note:NXPHONE.app+" 안에서는 연락처가 저장되지 않을 수 있습니다. 기본 브라우저로 열어 「연락처 저장」을 눌러 주세요.",actions:[["기본 브라우저로 열기",()=>NXPHONE.outside(location.href.replace(/#.*/,""),async()=>{ await copyText(SHARE_URL); alert("바로 열리지 않아 명함 주소를 복사했습니다. 인터넷 앱의 주소 칸에 붙여 넣어 주세요.\n"+SHARE_URL); })],["여기서 저장해 보기",()=>{ location.href = "assets/cho-jongho.vcf?v=2"; afterSave(); }]]}),
  "phone-office": callSheet([["전화하기",TEL_O],["번호 복사",()=>copyText(O.office)]]),
  "phone-mobile": callSheet([["전화하기",TEL_M],["번호 복사",()=>copyText(O.mobile)]]),
  "fax": {actions:[["번호 복사", () => copyText(O.fax)]]},
  "email": {actions:[["이메일 보내기",MAIL],["이메일 복사",()=>copyText(O.email)]]},
  "address": {actions:[["네이버지도 열기","https://map.naver.com/p/search/"+encodeURIComponent(O.addr1+" "+O.addr2)],["카카오맵 열기","https://map.kakao.com/link/search/"+encodeURIComponent(O.addr1)],["구글지도 열기","https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(O.addr1)],...(TMAP_OS?[["티맵 열기", openTmap]]:[]),["주소 복사", () => copyText(O.addrFull || O.addr1+" "+O.addr2)]]}
};

const backdrop = document.getElementById("sheetBackdrop");
const actionsEl = document.getElementById("sheetActions");
const noteEl = document.getElementById("sheetNote");
const cancelEl = document.getElementById("sheetCancel");

document.querySelectorAll("[data-sheet]").forEach(btn=>{
  btn.addEventListener("click",()=>openSheet(btn.dataset.sheet));
});

function openSheet(key){
  const sheet = typeof sheets[key] === "function" ? sheets[key]() : sheets[key];
  if(!sheet) return;
  noteEl.hidden = !sheet.note; noteEl.textContent = sheet.note || "";
  cancelEl.textContent = key === "saved" ? "닫기" : "취소";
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
// 연락처 저장을 누른 뒤 이어서 할 일(상담 의뢰·가족에게 보내기) — 모든 저장 자리에서 같게
function afterSave(){
  try{ localStorage.setItem("card_saved", String(Date.now())); }catch(e){}
  setTimeout(()=>openSheet("saved"),900);
}
const copyText = text => NXPHONE.copy(text);
// [2026.12.22] v4.0 — 맨 위 「상담 의뢰 · 고객 창구」(netax.kr), 종이명함 보기·저장·보내기. 카카오 상담 줄은 걷음.
// [2026-12-24] v5.3 — 첫 화면 「연락처 저장」·「명함 보내기」(누름 창·명함보기 안에 숨어 있던 것을 꺼냄). 보내는 주소의 ?t=share는 보낸 링크로 들어온 방문을 세는 표시
const SHARE_URL = "https://netax.kr/card/?t=share", SHARE_TITLE = "이음세무컨설팅 조종호 세무사";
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
  hit("share");
  if (typeof gtag==="function") gtag('event',ev,{event_category:'engagement'});
  try{
    const files = navigator.canShare ? await loadPaper() : [];
    if (files.length && navigator.canShare({files})){ await navigator.share({files,title:SHARE_TITLE,text:SHARE_TITLE+" 명함 · "+SHARE_URL}); return; }
    if (navigator.share){ await navigator.share({title:SHARE_TITLE,url:SHARE_URL}); return; }
  }catch(e){ if (e && e.name==="AbortError") return; } // 보내기 창을 닫은 경우
  await copyText(SHARE_URL); alert("명함 주소를 복사했습니다. 카톡이나 문자에 붙여 넣으세요.\n"+SHARE_URL);
}
document.getElementById("acts").addEventListener("click",e=>{
  const b = e.target.closest("[data-act]"); if(!b) return;
  const k = b.dataset.act;
  if (k==="save" && NXPHONE.inapp){ e.preventDefault(); trackCardAction("quick","연락처 저장"); openSheet("inapp"); }
  else if (k==="save"){ trackCardAction("quick","연락처 저장"); afterSave(); }
  else if (k==="share") shareCard("card_share");
  else if (k==="way") openSheet("address");
  else if (k==="call") openSheet("call");
  else { hit(k==="room"?"room":"ask"); if (typeof gtag==="function") gtag('event',k==="room"?'click_room':'click_home',{event_category:'engagement',event_label:'cta:'+(k==="room"?'이음챗':'상담 의뢰')}); }
});
document.querySelectorAll(".services a").forEach(a=>a.addEventListener("click",()=>{ if (typeof gtag==="function") gtag('event','click_field',{event_category:'engagement',event_label:a.textContent}); }));
(function(){
  const pv=document.getElementById("pv"), ps=document.getElementById("ps"), pn=document.getElementById("pn"), sv=document.getElementById("psave"), hold=document.getElementById("phold");
  const imgs=ps.querySelectorAll("img");
  let side=0;
  function setSide(i){
    side=i;
    pn.textContent=i?"뒷면 2 / 2 — 옆으로 밀면 앞면":"앞면 1 / 2 — 옆으로 밀면 뒷면";
  }
  document.getElementById("paperOpen").addEventListener("click",()=>{
    pv.classList.add("on"); hold.hidden=true; ps.hidden=false; ps.scrollLeft=0; setSide(0);
    hit("paper");
    if (typeof gtag==="function") gtag('event','card_paper_open',{event_category:'engagement'});
  });
  ps.addEventListener("scroll",()=>{ const i=Math.round(ps.scrollLeft/ps.clientWidth); if(i!==side) setSide(i?1:0); });
  document.getElementById("pclose").addEventListener("click",()=>pv.classList.remove("on"));
  pv.addEventListener("click",e=>{ if(e.target===pv) pv.classList.remove("on"); });
  // [2026-12-24] 앞면·뒷면을 위아래로 이은 사진 한 장으로 저장(전에는 보이는 한 면씩, 아이폰은 사진 앱에 안 들어감)
  function both(){
    const w=imgs[0].naturalWidth, h=imgs[0].naturalHeight, h2=Math.round(imgs[1].naturalHeight*w/imgs[1].naturalWidth), c=document.createElement("canvas"), g=c.getContext("2d");
    c.width=w; c.height=h+h2+24; g.fillStyle="#fff"; g.fillRect(0,0,w,c.height); g.drawImage(imgs[0],0,0); g.drawImage(imgs[1],0,h+24,w,h2);
    return c.toDataURL("image/jpeg",.92);
  }
  sv.addEventListener("click",()=>{
    if (typeof gtag==="function") gtag('event','card_paper_save',{event_category:'engagement'});
    if (!imgs[0].naturalWidth || !imgs[1].naturalWidth){ pn.textContent="명함 그림을 받는 중입니다. 잠시 뒤 다시 눌러 주세요."; return; }
    const pic=both();
    NXPHONE.savePhoto(NXPHONE.toFile(pic,"이음세무컨설팅_조종호_명함.jpg"),t=>{ pn.textContent=t; },()=>{ hold.src=pic; hold.hidden=false; ps.hidden=true; pn.textContent="아래 사진을 길게 눌러 저장해 주세요."; });
  });
  document.getElementById("pshare").addEventListener("click",()=>shareCard("card_paper_share"));
})();
