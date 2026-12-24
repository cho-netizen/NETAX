// 휴대폰 도우미 — 전자명함(/card/)·입금 계좌(/pay/)·고객 창구(/chat/)가 같이 쓴다.
// [2026-12-24] 세무사님 「왜 권장순서가 있나 몽땅 구현하지 않고」 — 입금 계좌 화면에만 있던 「사진으로 저장」·토스·카카오페이를 한 벌로 떼어 냄.
(function(){
  'use strict';
  var ua = navigator.userAgent;
  var IOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), ANDROID = /Android/i.test(ua);
  var KAKAO = /KAKAOTALK/i.test(ua), INAPP = KAKAO || /NAVER\(|Instagram|FBAN|FBAV|Line\/|DaumApps|; wv\)/i.test(ua);
  var APP = KAKAO ? '카카오톡' : /NAVER\(/i.test(ua) ? '네이버 앱' : /DaumApps/i.test(ua) ? '다음 앱' : /Instagram/i.test(ua) ? '인스타그램' : /FBAN|FBAV/i.test(ua) ? '페이스북' : /Line\//i.test(ua) ? '라인' : '이 앱';
  function go(u){ (window.top === window ? window : window.top).location.href = u; } // 홈페이지 안에 뜬 고객 창구에서도 앱이 열리게 맨 위 창으로

  function copy(t){
    function old(){ var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok; }
    try { return navigator.clipboard.writeText(t).then(function(){ return true; }, old); } catch (e) { return Promise.resolve(old()); }
  }
  // 앱 안(카톡 등) → 기본 브라우저. 1.8초 뒤에도 이 화면이면 못 넘어간 것 — fail()
  function outside(url, fail){
    var u = KAKAO ? 'kakaotalk://web/openExternal?url=' + encodeURIComponent(url)
      : ANDROID ? 'intent://' + url.replace(/^https:\/\//, '') + '#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end'
      : IOS ? 'x-safari-' + url : '';
    if (!u) return fail();
    var left = false, h = function(){ if (document.hidden) left = true; };
    document.addEventListener('visibilitychange', h);
    setTimeout(function(){ document.removeEventListener('visibilitychange', h); if (!left && !document.hidden) fail(); }, 1800);
    go(u);
  }
  function toFile(dataUrl, name){ var b = atob(dataUrl.split(',')[1]), n = b.length, a = new Uint8Array(n); while (n--) a[n] = b.charCodeAt(n); return new File([a], name, { type: dataUrl.slice(5, dataUrl.indexOf(';')) }); }
  // 사진 한 장 저장 — 앱 안은 내려받기가 막혀 길게 누르기(hold), 아이폰은 사진 앱으로 가는 보내기 창, 그 밖은 내려받기
  function savePhoto(file, say, hold){
    if (INAPP) return hold();
    if (IOS){
      if (!navigator.canShare || !navigator.canShare({ files:[file] })) return hold();
      say('「이미지 저장」을 누르시면 사진 앱에 들어갑니다.');
      navigator.share({ files:[file] }).catch(function(e){ if (e.name !== 'AbortError') hold(); });
      return;
    }
    var u = URL.createObjectURL(file), l = document.createElement('a'); l.href = u; l.download = file.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function(){ URL.revokeObjectURL(u); }, 60000);
    say(ANDROID ? '사진을 저장했습니다. 갤러리의 「Download」 앨범에서 보실 수 있습니다.' : '사진을 저장했습니다. 다운로드 폴더에서 보실 수 있습니다.');
  }

  // ── 계좌 ── a = { bank, no, name, toss, code }
  var BANKS = { '신한':'088', '국민':'004', '기업':'003', '농협':'011', '하나':'081', '우리':'020', '카카오뱅크':'090', '케이뱅크':'089', '토스뱅크':'092', '새마을':'045', '우체국':'071', '신협':'048' };
  // 서버가 주는 한 줄 「○○은행 번호 · 예금주 이름」을 가른다. 못 가르면 null(그때는 「계좌 복사」만)
  function parse(line){
    var m = String(line || '').match(/^\s*(\S+?)\s+(\d[\d-]{6,}\d)\s*(?:[·,\/]\s*)?(?:예금주\s*)?(.*)$/); if (!m) return null;
    var k = Object.keys(BANKS).filter(function(b){ return m[1].indexOf(b) === 0; })[0];
    return { bank: m[1], no: m[2], name: m[3].trim(), toss: k || '', code: k ? BANKS[k] : '' };
  }
  function draw(a, logo){
    var c = document.createElement('canvas'), g = c.getContext('2d'), F = getComputedStyle(document.body).fontFamily, tel = (window.OFFICE && OFFICE.office) || '031-342-9354';
    c.width = 1080; c.height = 1080;
    function t(s, y, px, w, col){ do { g.font = (w || 400) + ' ' + px + 'px ' + F; px -= 2; } while (g.measureText(s).width > 900); g.fillStyle = col || '#0D1B3D'; g.fillText(s, 540, y); }
    g.fillStyle = '#F6F1E4'; g.fillRect(0, 0, 1080, 1080); g.fillStyle = '#fff'; g.fillRect(40, 40, 1000, 1000);
    g.strokeStyle = '#B08A2A'; g.lineWidth = 4; g.strokeRect(40, 40, 1000, 1000); g.textAlign = 'center';
    if (logo && logo.naturalWidth) g.drawImage(logo, 365, 105, 350, 350 * logo.naturalHeight / logo.naturalWidth); else t('NETAX', 170, 70, 700);
    t('이음세무컨설팅', 238, 44, 700); t('입금 계좌', 355, 50, 700);
    g.fillStyle = '#F6F1E4'; g.fillRect(80, 400, 920, 370);
    t(a.bank, 485, 56, 700); t(a.no, 605, 96, 700); if (a.name) t('예금주 ' + a.name, 710, 48);
    t('보내는 분 성함으로 입금해 주세요', 865, 44); t('문의 ' + tel, 945, 44, 400, '#4A5266');
    return c.toDataURL('image/png');
  }
  function saveAcct(a, logo, say, hold){ var pic = draw(a, logo); savePhoto(toFile(pic, '이음세무컨설팅_입금계좌.png'), say, function(){ hold(pic); }); }
  // 앱이 안 열리면 알림 한 줄. 안드로이드에서 카카오페이 앱이 없으면 카카오톡 안의 카카오페이로 한 번 더(아이폰은 「열까요?」 창과 겹쳐 하지 않는다)
  // 카카오페이 — 「계좌송금 앱링크 가이드 v1.0」의 주소 모양. 토스 주소는 공식 글을 못 찾은 모양이다.
  function pay(kind, a, say){
    var n = a.no.replace(/\D/g, ''), app = kind === 'toss' ? '토스' : '카카오페이', kq = 'money/to/bank?bank_code=' + a.code + '&bank_account_number=' + n;
    var next = kind === 'kakao' && ANDROID;
    function miss(){ setTimeout(function(){ if (document.hidden) return; if (next){ next = false; go('kakaotalk://kakaopay/' + kq); return miss(); } say(app + ' 앱이 열리지 않으면 계좌번호를 복사해 쓰시는 은행 앱에서 보내 주세요.'); }, 1500); }
    miss();
    go(kind === 'toss' ? 'supertoss://send?bank=' + encodeURIComponent(a.toss) + '&accountNo=' + n + '&origin=qr' : 'kakaopay://' + kq);
  }
  window.NXPHONE = { ios: IOS, android: ANDROID, kakao: KAKAO, inapp: INAPP, app: APP, copy: copy, outside: outside, savePhoto: savePhoto, toFile: toFile, parseAcct: parse, saveAcct: saveAcct, pay: pay };
})();
