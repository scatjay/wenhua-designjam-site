/* 學習單單元入口：一次綁定（編號 ＋ Gmail ＋ QR）
   用法：在任何一個單元頁的 </body> 前加
     <script>window.DJ_BIND_UNIT='w2';</script>
     <script src="js/bind_gate.js"></script>
   前提：該頁已經 firebase.initializeApp 過（unit1/w2/w3/sf3k 都有）。

   🔴 踩過的坑，這裡一次擋掉：
   ① 編號 0 是合法值（楊老師本人測試編號），**不能用 !v 判斷**。
   ② qrcode-generator 的全域是小寫 `qrcode`；不要寫 if(window.QRCode) 之類的守衛，
      那在換版之後永遠是 false，QR 會靜默不出現（2026-09-22 學習單就是這樣壞了三輪）。
   ③ QR 容器要寫死尺寸，否則各頁網址長度不同→模組數不同→自然尺寸對不齊、還會撐爆卡片。
   ④ 手機一律 signInWithRedirect（popup 會被擋）；錯誤訊息絕對不能吞成空字串。
   ⑤ 綁好之後 reload，讓各頁原本讀 localStorage 的邏輯照常運作，不用改各頁程式。 */
(function () {
  'use strict';
  var UNIT = window.DJ_BIND_UNIT || 'unknown';
  var LS_ENV = 'designjam_env', LS_MAIL = 'designjam_email', LS_UID = 'designjam_uid', LS_SKIP = 'designjam_skip';
  var QR_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.5.2/qrcode.min.js';
  var st = { email: null, uid: null, name: null, env: null, busy: false, bound: null, unlocked: false };
  /* 楊老師＝00、駱老師＝99（harness 2026-09-09 定案）。老師要能現場示範、也要能替學生改，不受鎖限制。 */
  function isTeacher(v) { return String(v) === '0' || String(v) === '99'; }
  var TEACHER_CODE = '0909';   // 跟 teacher.html 的備援密碼同一組，老師本來就記得

  /* 🔴 合法編號範圍必須跟 unit1.html / w2.html 的 validEnv 完全一致，否則某一班會整班進不來。
     0＝楊老師｜1-52 文化遊戲松學生（實體信封）｜53-61 測試/demo｜99＝駱老師｜101-130 遊戲設計學｜201-299 跨域AI機器人3D（47618，2026-10-01 起，38 人編 201-238）。
     ⚠ 100 是刻意跳過的，不要「順手」補回去。
     （2026-09-22：原本寫死 0-99，遊戲設計學的學生會全部被擋在門外才發現。）*/
  function validEnv(v) {
    if (v == null || isNaN(v)) return false;
    return v === 0 || (v >= 1 && v <= 98) || v === 99 || (v >= 101 && v <= 130) || (v >= 201 && v <= 299);
  }

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[<>&"]/g, function (c) {
    return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); }

  function root() { return firebase.database().ref('whgm/analysis/w3game'); }

  /* ── 樣式 ── */
  var CSS = [
'#dj-gate{position:fixed;inset:0;z-index:99999;background:rgba(32,42,48,.62);backdrop-filter:blur(3px);',
'  display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow-y:auto;',
'  -webkit-overflow-scrolling:touch}',
'#dj-gate .box{display:block;gap:0;align-items:stretch;border:0;background:#fff;color:#202a30;max-width:520px;width:100%;border-radius:16px;padding:22px 20px 18px;',
'  margin:auto;',   /* 🔴 搭配外層 flex-start：塞得下→置中；塞不下→頂端靠上且捲得到 */
'  box-shadow:0 10px 44px rgba(32,42,48,.28);font-family:-apple-system,"PingFang TC","Microsoft JhengHei",sans-serif;',
'  font-size:16px;line-height:1.7}',
'#dj-gate .course{font-size:13px;font-weight:800;color:#7a3f92;line-height:1.75;margin:0 0 10px;',
'  padding-bottom:10px;border-bottom:1.5px solid #dbd3e2}',
'#dj-gate .course span{font-weight:400;color:#5d5566}',
'#dj-gate h2{margin:0 0 4px;font-size:20px;font-weight:800}',
'#dj-gate .sub{color:#54646e;font-size:14.5px;margin:0 0 16px;line-height:1.7}',
'#dj-gate .step{border:1.5px solid #cfdae1;border-radius:12px;padding:13px 14px;margin:10px 0;background:#f7f9fa}',
'#dj-gate .step.done{border-color:#3f7a34;background:#e9f3e3}',
'#dj-gate .stitle{font-weight:800;font-size:14.5px;display:flex;gap:7px;align-items:center}',
'#dj-gate .tick{color:#3f7a34;font-weight:800}',
'#dj-gate input{font:inherit;font-size:16px;padding:13px 15px;border:1.5px solid #cfdae1;border-radius:10px;',
'  width:100%;background:#fff;color:#202a30}',
'#dj-gate input:focus{outline:2px solid #7a3f92;border-color:#7a3f92}',
'#dj-gate button{font:inherit;font-weight:700;font-size:15px;padding:12px 18px;border-radius:10px;',
'  border:1.5px solid #cfdae1;background:#eaf0f3;color:#202a30;cursor:pointer}',
'#dj-gate button.pri{background:#f2e7f6;color:#7a3f92;border-color:#7a3f92}',
'#dj-gate button.ok{background:#e9f3e3;color:#3f7a34;border-color:#3f7a34}',
'#dj-gate button:disabled{opacity:.42;cursor:not-allowed}',
'#dj-gate .row{display:flex;gap:9px;align-items:center;flex-wrap:wrap}',
'#dj-gate .grow{flex:1 1 auto;min-width:0}',
'#dj-gate .err{color:#b8452f;font-size:13.5px;font-weight:600;margin:8px 0 0}',
'#dj-gate .qrwrap{text-align:center;margin:14px 0 2px}',
'#dj-gate .qrbox{display:inline-block;padding:9px;background:#fff;border:1.5px solid #cfdae1;border-radius:12px;line-height:0}',
/* 容器 id 要跟 innerHTML 裡的 id 完全一致，打錯的話這條規則從加進去那一刻就是死的 */
'#dj-gate #dj-qr svg{display:block;width:132px;height:132px}',
'@media (max-height:640px){#dj-gate #dj-qr svg{width:88px;height:88px}',
'  #dj-gate .qrwrap{margin:8px 0 0}#dj-gate .box{padding:16px 16px 14px}',
'  #dj-gate .step{padding:10px 12px;margin:7px 0}}',
'#dj-gate .qrcap{font-size:13px;color:#54646e;margin-top:7px;line-height:1.6}',
'#dj-gate .tiny{font-size:13px;color:#54646e;margin-top:14px;line-height:1.7}',
'#dj-gate .tiny a{color:#2f6690}',
/* ── 單元導覽：不管 3 週還是 18 週，收起來永遠只佔一列 ──
   色票只有五個、依「單元性質」循環，不是每週一個新顏色（15 個可分辨的顏色不存在，
   硬給只會變成一堆分不出來的灰）。相鄰兩週一定不同色，這樣才認得出「我在對的那一頁」。*/
'.dj-nav{margin:0 0 16px;position:relative;',
'  font:700 13.5px/1.45 -apple-system,"PingFang TC","Microsoft JhengHei",sans-serif}',
'.dj-cur{display:flex;align-items:center;gap:9px;width:100%;text-align:left;cursor:pointer;',
'  background:#eaf0f3;border:1.5px solid #cfdae1;border-left-width:5px;border-radius:12px;',
'  padding:10px 13px;color:#54646e;font:inherit}',
'.dj-cur .dj-k{font-size:14.5px;font-weight:800;white-space:nowrap}',
'.dj-cur .dj-t{flex:1 1 auto;min-width:0;font-weight:400;font-size:12.5px;color:#7b8892;',
'  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'.dj-cur .dj-c{flex:0 0 auto;font-size:12px;opacity:.7;transition:transform .15s}',
'.dj-nav.open .dj-cur .dj-c{transform:rotate(180deg)}',
'.dj-list{margin-top:6px;border:1.5px solid #cfdae1;border-radius:12px;background:#fff;',
'  overflow:auto;max-height:56vh;box-shadow:0 6px 20px rgba(32,42,48,.10)}',
'.dj-list a{display:block;text-decoration:none;padding:10px 13px;border-left:5px solid transparent;',
'  border-bottom:1px solid #eef2f4;color:#54646e;font:inherit}',
'.dj-list a:last-child{border-bottom:none}',
'.dj-list a b{display:block;font-size:14px}',
'.dj-list a span{display:block;font-weight:400;font-size:12px;color:#7b8892;margin-top:2px}',
'.dj-list a.on{font-weight:800}',
/* 五色循環：warm 橘 / cool 藍 / plum 紫 / leaf 綠 / clay 磚，另加 slate 灰給總入口。
   第 1-3 週的顏色跟已經上線的完全一樣，不要動——學生已經認得了。 */
'[data-tone=slate]{border-left-color:#9aa8b2}',
'[data-tone=warm]{border-left-color:#e0821f}',
'[data-tone=cool]{border-left-color:#2f6690}',
'[data-tone=plum]{border-left-color:#7a3f92}',
'[data-tone=leaf]{border-left-color:#3f7a34}',
'[data-tone=clay]{border-left-color:#b8452f}',
'.dj-cur[data-tone=slate]{background:#eef1f3;border-color:#9aa8b2;color:#465059}',
'.dj-cur[data-tone=warm]{background:#fbead2;border-color:#e0821f;color:#a35f14}',
'.dj-cur[data-tone=cool]{background:#e5eff6;border-color:#2f6690;color:#2f6690}',
'.dj-cur[data-tone=plum]{background:#f2e7f6;border-color:#7a3f92;color:#7a3f92}',
'.dj-cur[data-tone=leaf]{background:#e9f3e3;border-color:#3f7a34;color:#3f7a34}',
'.dj-cur[data-tone=clay]{background:#fae9e4;border-color:#b8452f;color:#b8452f}',
'.dj-cur .dj-t{color:inherit;opacity:.72}',
/* ── 全站按鈕度量：三頁原本三套（unit1 是 14px/20px 且 border:none、
   w2 的 .btn 一律 width:100%、sf3k 是 12px/18px）。統一成 sf3k 那套，
   寬度維持各頁原本的意圖（主要動作滿寬、次要動作抱文字），只把「看起來像不像同一家」對齊。*/
'.btn,.btn-primary,.btn-ghost,button.pri,button.ok,button.wide{',
'  font-family:inherit;font-weight:700;font-size:15px;line-height:1.35;',
'  padding:12px 18px;border-radius:10px;border-width:1.5px;border-style:solid;cursor:pointer}',
'button.sm,.langbtn,.dj-lang button{padding:7px 12px;font-size:13px;border-radius:8px;',
'  border-width:1.5px;border-style:solid;line-height:1.35}',
/* ── 語言切換：收進右上角身分列，不要每頁再擺一排國旗大按鈕 ── */
/* 🔴 登入畫面的語言列一定要用 #dj-gate .dj-gatelang button（權重 1,1,1）——
   低於 #dj-gate button（1,0,1）的寫法會被套上大按鈕樣式：實測三顆變成 155/317/479px、
   折三行吃掉 134px，把 910px 高的綁定框頂出手機畫面外（clipped:true）。
   ⇒ 小膠囊、只放語言名、絕不換行。 */
'#dj-gate .dj-gatelang{display:flex;gap:5px;margin:0 0 10px;overflow-x:auto;',
'  -webkit-overflow-scrolling:touch;scrollbar-width:none}',
'#dj-gate .dj-gatelang::-webkit-scrollbar{display:none}',
'#dj-gate .dj-gatelang button{flex:0 0 auto;background:#f7f9fa;border:1.5px solid #cfdae1;',
'  color:#54646e;border-radius:999px;padding:4px 10px;font:700 12px/1.35 inherit;',
'  cursor:pointer;white-space:nowrap;min-height:0}',
'#dj-gate .dj-gatelang button.sel{background:#f2e7f6;border-color:#7a3f92;color:#7a3f92}',
'#dj-gate .dj-gatelang button:disabled{opacity:.45;cursor:not-allowed}',
'#dj-gate .dj-gatelang .dj-note{display:none}',
/* 每頁頂端的語言列（登入之後）。位置固定在最上面，樣式四頁一致。 */
'.dj-lock{position:fixed;right:12px;top:52px;z-index:9999;background:#fff;border:1.5px solid #cfdae1;',
'  border-radius:12px;box-shadow:0 6px 20px rgba(32,42,48,.16);padding:13px 15px;max-width:300px;',
'  font:700 14px/1.5 -apple-system,"PingFang TC",sans-serif;color:#37414a}',
'@media (max-width:560px){.dj-lock{right:10px;left:10px;max-width:none}}',
'.dj-lock .lk{font-weight:400;font-size:12.5px;color:#54646e;line-height:1.7;margin-top:6px}',
'.dj-lock .lkerr{font-size:12px;color:#b8452f;font-weight:700;margin-top:6px;min-height:1em}',
'.dj-lock input{width:100%;padding:8px 11px;font-size:14px;border-radius:8px;',
'  border:1.5px solid #cfdae1;font-family:inherit}',
'.dj-lock button{padding:8px 13px;font-size:13px;border-radius:8px;background:#f7f9fa;',
'  border:1.5px solid #cfdae1;color:#54646e;font-weight:700;cursor:pointer;font-family:inherit}',
'.dj-lock .row{display:flex;gap:8px;align-items:center}',
'.dj-lock .grow{flex:1 1 auto;min-width:0}',
'.dj-langrow{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 10px}',
'.dj-langrow button{flex:0 0 auto;background:#fff;border:1.5px solid #cfdae1;color:#54646e;',
'  border-radius:999px;padding:5px 12px;font:700 12.5px/1.4 -apple-system,"PingFang TC",sans-serif;',
'  cursor:pointer;white-space:nowrap}',
'.dj-langrow button.sel{background:#f2e7f6;border-color:#7a3f92;color:#7a3f92}',
'.dj-langrow button:disabled{opacity:.45;cursor:not-allowed}',
'.dj-langrow .dj-note{flex:1 1 100%;font-size:11px;font-weight:400;color:#7b8892;',
'  line-height:1.5;margin:1px 0 0}',
/* 總入口的單元清單：本週一張大卡，其餘一行一週——十幾週也不會變成十幾張大卡 */
'.dj-hubnow{display:block;text-decoration:none;color:inherit;background:#fff;',
'  border:1.5px solid #cfdae1;border-left-width:5px;border-radius:14px;padding:14px 16px;margin:0 0 10px}',
'.dj-hubnow .k{font-size:12.5px;font-weight:800;letter-spacing:.02em;margin-bottom:4px}',
'.dj-hubnow .n{font-size:17px;font-weight:800;margin:0 0 5px}',
'.dj-hubnow .d{font-size:14px;color:#54646e;line-height:1.7}',
'.dj-hublist{border:1.5px solid #cfdae1;border-radius:12px;overflow:hidden;background:#fff}',
'.dj-hublist a{display:flex;gap:10px;align-items:baseline;text-decoration:none;color:#54646e;',
'  padding:11px 14px;border-bottom:1px solid #eef2f4;border-left:5px solid transparent;',
'  font:700 14px/1.5 -apple-system,"PingFang TC",sans-serif}',
'.dj-hublist a:last-child{border-bottom:none}',
'.dj-hublist a i{flex:1 1 auto;font-style:normal;font-weight:400;font-size:13px;color:#7b8892}',
'.dj-hubcap{font-size:13px;color:#7b8892;margin:14px 0 6px;font-weight:700}',
'.dj-lang{position:fixed;right:12px;top:52px;z-index:9998;background:#fff;',
'  border:1.5px solid #cfdae1;border-radius:12px;box-shadow:0 6px 20px rgba(32,42,48,.14);',
'  padding:6px;min-width:172px}',
'.dj-lang button{display:block;width:100%;text-align:left;background:#fff;border-color:transparent;',
'  color:#54646e;font-family:inherit;font-weight:700;cursor:pointer;margin:1px 0}',
'.dj-lang button.sel{background:#eef1f3;border-color:#cfdae1;color:#2f6690}',
'.dj-lang .dj-note{font-size:11.5px;font-weight:400;color:#7b8892;padding:5px 12px 3px;line-height:1.5}',
'@media (max-width:560px){.dj-lang{right:10px;left:auto;max-width:calc(100vw - 20px)}}',
'#dj-bar{position:fixed;right:12px;top:12px;z-index:9998;background:#fff;border:1.5px solid #cfdae1;',
'  border-radius:999px;padding:6px 13px;font:700 13px/1.5 -apple-system,"PingFang TC",sans-serif;color:#54646e;',
'  box-shadow:0 2px 12px rgba(32,42,48,.14);cursor:pointer;max-width:72vw;overflow:hidden;',
'  text-overflow:ellipsis;white-space:nowrap}',
/* 🔴 media query 不加權重：這條一定要排在上面 #dj-bar 基準規則之後，
   排前面的話 right:66px 會在手機上照樣贏，覆寫等於沒寫（2026-09-22 當場量到）。 */
'@media (max-width:560px){#dj-bar{max-width:calc(100vw - 24px);font-size:12px;padding:5px 11px}}'
].join('\n');

  function injectCss() {
    if (document.getElementById('dj-gate-css')) return;
    var s = document.createElement('style'); s.id = 'dj-gate-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ── QR：載入 qrcode-generator 再畫。全域是小寫 qrcode ── */
  function withQr(cb) {
    if (typeof window.qrcode === 'function') return cb();
    var s = document.createElement('script');
    s.src = QR_SRC;
    s.onload = function () { cb(); };
    s.onerror = function () { cb(new Error('QR 函式庫載入失敗')); };
    document.head.appendChild(s);
  }
  function drawQr(elId, text) {
    withQr(function (err) {
      var el = document.getElementById(elId);
      if (!el) return;
      if (err) { el.innerHTML = '<span style="font-size:13px;color:#b8452f">QR 載入失敗，請直接用網址</span>'; return; }
      var q = window.qrcode(0, 'M');
      q.addData(text);
      q.make();
      el.innerHTML = q.createSvgTag(5, 8);
    });
  }

  /* ── 主畫面 ── */
  function openGate(reason) {
    injectCss();
    if (document.getElementById('dj-gate')) return;
    var d = document.createElement('div');
    d.id = 'dj-gate';
    var pageUrl = location.origin + location.pathname;
    d.innerHTML =
      '<div class="box" role="dialog" aria-modal="true" aria-label="進入前先綁定">' +
      '<div class="dj-gatelang" id="dj-gate-lang"></div>' +
      '<div class="course">文化遊戲松實作　<span>通識・綜合實踐領域</span><br>' +
        '遊戲設計學　<span>夜四技多樂一甲</span></div>' +
      '<h2>進入前，先綁定編號（只要做一次）</h2>' +
      '<p class="sub">' + (reason || '請用學校 Google 帳號登入，再輸入你的信封編號。做完這一步，你每一週的紀錄都會記在同一個編號下。') + '</p>' +

      '<div class="step" id="dj-s1">' +
        '<div class="stitle"><span id="dj-t1">①</span> 確認 Google 帳號</div>' +
        '<div class="row" style="margin-top:7px">' +
          '<button class="pri" id="dj-google">用 Google 登入</button>' +
          '<span class="grow" id="dj-mail" style="font-size:14px;color:#54646e">尚未登入</span>' +
        '</div>' +
      '</div>' +

      '<div class="step" id="dj-s2">' +
        '<div class="stitle"><span id="dj-t2">②</span> 輸入你的信封編號</div>' +
        '<div class="row" style="margin-top:7px">' +
          '<div class="grow"><input id="dj-env" type="number" inputmode="numeric" min="0" max="299" ' +
            'placeholder="文化遊戲松 1-52 ／ 遊戲設計學 101 起"></div>' +
        '</div>' +
        '<p class="tiny" id="dj-bound" style="display:none;margin:8px 0 0"></p>' +
      '</div>' +

      '<div class="qrwrap"><div class="qrbox"><div id="dj-qr"></div></div>' +
        '<div class="qrcap">用手機掃這個 QR 碼，就能在手機上打開同一頁</div></div>' +

      '<div class="row" style="margin-top:10px"><button class="ok grow" id="dj-go" disabled>綁定並進入</button></div>' +
      '<p class="err" id="dj-err" style="display:none"></p>' +
      '<p class="tiny">登不進 Google？<a href="#" id="dj-skip">先只用編號進去</a>，' +
        '之後點頁面右上角的編號，再補上 Google 帳號。</p>' +
      '</div>';
    document.body.appendChild(d);
    drawQr('dj-qr', pageUrl);
    renderLangUI();   // 登入畫面就要能選語言，不是進去之後才有
    paintGate();

    var envI = document.getElementById('dj-env');
    var saved = ls(LS_ENV);
    if (saved != null && saved !== '') envI.value = saved;

    document.getElementById('dj-google').onclick = signIn;
    envI.addEventListener('input', refresh);
    document.getElementById('dj-go').onclick = commit;
    document.getElementById('dj-skip').onclick = function (e) { e.preventDefault(); commit(true); };
    refresh();
  }

  function showErr(msg) {
    var e = document.getElementById('dj-err');
    if (!e) return;
    e.textContent = msg; e.style.display = msg ? '' : 'none';
  }

  function refresh() {
    var envI = document.getElementById('dj-env');
    if (!envI) return;
    var raw = envI.value.trim();
    var v = raw === '' ? NaN : parseInt(raw, 10);
    var envOk = validEnv(v);                        // ⚠ 0 合法；100 不合法；上限 130
    st.env = envOk ? v : null;
    document.getElementById('dj-s1').className = 'step' + (st.email ? ' done' : '');
    document.getElementById('dj-s2').className = 'step' + (envOk ? ' done' : '');
    document.getElementById('dj-t1').textContent = st.email ? '✓' : '①';
    document.getElementById('dj-t1').className = st.email ? 'tick' : '';
    document.getElementById('dj-t2').textContent = envOk ? '✓' : '②';
    document.getElementById('dj-t2').className = envOk ? 'tick' : '';
    document.getElementById('dj-mail').textContent = st.email || '尚未登入';
    document.getElementById('dj-go').disabled = !(envOk && st.email) || st.busy;
  }

  function signIn() {
    showErr('');
    var auth = firebase.auth();
    var p = new firebase.auth.GoogleAuthProvider();
    var ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    /* 🔴 iOS Safari 的 redirect 會丟失登入結果（ITP 擋跨網域儲存：authDomain 是 firebaseapp.com、
       頁面在 github.io），跳回來永遠像沒登入。iOS 一律走 popup（使用者點擊當下呼叫，不會被擋）。 */
    /* 10-28 更正：手機（Android Chrome 156）的轉頁登入會丟掉登入結果，改成一律先彈窗；被擋才轉頁 */
    auth.signInWithPopup(p).catch(function (e) {
      var code = (e && e.code) || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') { showErr('登入視窗被關掉了，請再按一次。'); return; }
      if (/popup-blocked/i.test(code)) {            // popup 被擋 → 退回 redirect（手機轉頁登入不可靠，所以只有被擋才用）
        try { localStorage.setItem('designjam_bind_pending', UNIT); } catch (x) {}
        return auth.signInWithRedirect(p);
      }
      // 🔴 不要吞掉：使用者要能判斷是不是該重試
      showErr('登入失敗：' + (e && (e.message || e.code) || '不明原因'));
    });
  }

  function commit(skipMail) {
    if (st.busy) return;
    var envI = document.getElementById('dj-env');
    var v = envI ? parseInt(envI.value, 10) : NaN;
    if (!validEnv(v)) { showErr('這個編號不在名單範圍內。文化遊戲松是 1-52，遊戲設計學是 101 以上。'); return; }
    /* 伺服器上已經有綁定、又不是老師、也沒解鎖 ⇒ 不准改成別的號碼。
       前面已經把輸入框設成 readOnly，這裡是第二道——readOnly 在 devtools 裡兩秒就能拿掉。 */
    if (st.bound != null && !isTeacher(st.bound) && !st.unlocked && String(v) !== String(st.bound)) {
      showErr('這個帳號已經綁定 #' + st.bound + '，不能自己改。要換編號請找老師。');
      return;
    }
    if (!skipMail && !st.email) { showErr('請先用 Google 登入'); return; }
    st.busy = true; refresh();
    lset(LS_ENV, String(v));
    if (skipMail === true && !st.email) lset(LS_SKIP, '1');   // 🔴 「先只用編號進去」要記下來，否則 boot 會再把綁定畫面打開（2026-10-07 #48 進不去）
    if (st.email) { lset(LS_MAIL, st.email); lset(LS_UID, st.uid || ''); }
    var rec = { env: v, unit: UNIT, ts: firebase.database.ServerValue.TIMESTAMP };
    if (st.email) { rec.email = st.email; rec.name = st.name || null; rec.uid = st.uid || null; }
    var jobs = [root().child('envIndex/' + v).update(rec)];
    if (st.uid) jobs.push(root().child('identity/' + st.uid).update(rec));
    if (!st.email) jobs.push(root().child('unbound').push({ env: v, unit: UNIT, ts: rec.ts }));
    Promise.all(jobs).catch(function (e) {
      // 寫不進去也要讓學生進得去；但要留痕，不要假裝成功
      console.warn('[bind_gate] 寫入失敗', e);
    }).then(function () { location.reload(); });
  }


  /* ── 語言：一把鍵、一個控制項、四頁共用 ──
     🔴 LS_LANG 只有一把。舊的 designjam_w2_lang 只在第一次載入時搬過來，之後不再讀。 */
  var LS_LANG = 'designjam_lang';
  var LANGS = [
    { k: 'zh', label: '中文',            flag: '🇹🇼', short: '中' },
    { k: 'vi', label: 'Tiếng Việt',      flag: '🇻🇳', short: 'VI' },
    { k: 'id', label: 'Bahasa Indonesia', flag: '🇮🇩', short: 'ID' }
  ];
  /* 登入畫面自己的字。這是外籍生看到的第一個畫面，所以它一定要能翻，
     不能等到「哪一週做了多語系」才有。翻譯由 Vertex 產生，不是手打的。 */
  var GATE_I18N = window.DJ_GATE_I18N || {};

  (function migrateLang() {
    try {
      if (!localStorage.getItem(LS_LANG)) {
        var old = localStorage.getItem('designjam_w2_lang');
        if (old) localStorage.setItem(LS_LANG, old);
      }
    } catch (e) {}
  })();
  function getLang() {
    try { return localStorage.getItem(LS_LANG) || 'zh'; } catch (e) { return 'zh'; }
  }
  /* 這一頁翻得了嗎？＝它有沒有自己的翻譯器。
     unit1／w2／sf3k 現在都曝了（unit1 用 applyLang、w2／sf3k 用 setLang／applyLang）；
     index 沒有 ⇒ 選項停用。
     🔴 停用要「看得到且講得出原因」，不是把按鈕藏起來——藏起來學生會以為是自己沒找到。
     🔴🔴 2026-09-29 修正：「有翻譯器」跟「這個語言真的翻好了」是兩件事——
     sf3k 的字典只有 id（1,288 條），vi 一條都沒有，但舊版只要 pageTranslator() 存在
     就把 zh 以外全部點亮，於是 W3 的越南文鈕看起來按得下去、按了卻什麼都沒變（悄悄退回中文）。
     ⇒ 頁面可以在自己的 applyLang／setLang 函式上多掛一個 .langs（例如 ['id']），
     宣告「我真的只翻了這些」；沒掛的頁面（unit1/w2，兩種語言都真的有）維持舊行為，
     視為「有翻譯器就全部支援」，不用回頭補宣告。 */
  function pageSupportsLang(k) {
    var fn = pageTranslator();
    if (!fn) return false;
    var list = fn.langs;
    return list ? (list.indexOf(k) >= 0) : true;
  }
  function pageTranslator() {
    return (typeof window.applyLang === 'function') ? window.applyLang
         : (typeof window.setLang   === 'function') ? window.setLang
         : null;
  }
  function tGate(zh) {
    var lang = getLang();
    if (lang === 'zh') return zh;
    var e = GATE_I18N[zh];
    return (e && e[lang]) || zh;
  }
  /* 登入畫面的字是 bind_gate 自己畫的，所以直接掃它自己的子樹換字，
     不用管各頁的 i18n 機制長什麼樣。切回中文靠 __djZh 存的原文，不 reload。 */
  function paintGate() {
    var root = document.getElementById('dj-gate');
    if (!root) return;
    var lang = getLang();
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) {
      if (n.__djZh == null) n.__djZh = n.nodeValue;
      var zh = n.__djZh, key = zh.trim();
      if (!key) continue;
      var tr = GATE_I18N[key] && GATE_I18N[key][lang];
      /* 12-02 楊老師：印尼版要夾雜中文——印尼模式中文在前、印尼文在後，兩種都留。 */
      if (tr && lang === 'id') tr = key + ' / ' + tr;
      n.nodeValue = (lang === 'zh') ? zh : zh.replace(key, tr || key);
    }
    var envI = document.getElementById('dj-env');
    if (envI) {
      if (envI.__djZh == null) envI.__djZh = envI.placeholder;
      envI.placeholder = (lang === 'zh') ? envI.__djZh
        : ((GATE_I18N[envI.__djZh] && GATE_I18N[envI.__djZh][lang])
          ? (lang === 'id' ? envI.__djZh + ' / ' : '') + GATE_I18N[envI.__djZh][lang] : envI.__djZh);
    }
  }
  function setLangShared(k) {
    try { localStorage.setItem(LS_LANG, k); } catch (e) {}
    var fn = pageTranslator();
    if (fn) { try { fn(k); } catch (e) { console.warn('[lang] 頁面翻譯器出錯', e); } }
    paintGate();
    renderLangUI();
  }
  /* 語言選單：登入畫面直接把三個選項攤開（那是第一個畫面，要一眼看到）；
     綁定之後收進右上角身分列旁邊的 🌐，點開才展開。位置固定，不隨週次跑。 */
  /* onGate=true 時代表畫在登入畫面上。
     🔴 登入畫面是 bind_gate 自己畫的、自己有字典（gate_i18n.js），所以它永遠翻得動——
        不可以因為「這一頁的內容還沒翻」就把登入畫面的語言選項也停用（2026-09-22 犯過）。 */
  function langMenuHtml(onGate) {
    var cur = getLang();
    var only = window.DJ_PAGE_LANGS;   // 頁面宣告「我只有這些語言」（遊戲設計學＝中文＋印尼文，沒有越南文）；沒宣告＝全部
    var h = LANGS.filter(function (L) { return !only || only.indexOf(L.k) >= 0; }).map(function (L) {
      var off = (L.k !== 'zh') && !(onGate || pageSupportsLang(L.k));
      return '<button type="button" data-lang="' + L.k + '"'
        + (off ? ' disabled title="這一頁還沒有翻譯"' : '')
        + ' class="' + (L.k === cur ? 'sel' : '') + '">'
        + L.flag + ' ' + L.label + '</button>';
    }).join('');
    // 楊老師 2026-09-22：不能選的語系不要寫字解釋，直接不能按＋灰掉就好。
    return h;
  }
  function wireLangButtons(scope) {
    Array.prototype.forEach.call(scope.querySelectorAll('[data-lang]'), function (b) {
      if (b.disabled) return;
      b.onclick = function (e) { e.stopPropagation(); setLangShared(b.dataset.lang); };
    });
  }
  function renderLangUI() {
    var inGate = document.getElementById('dj-gate-lang');
    if (inGate) { inGate.innerHTML = langMenuHtml(true); wireLangButtons(inGate); }
    var row = document.getElementById('dj-langrow');
    if (row) { row.innerHTML = langMenuHtml(false); wireLangButtons(row); }
    /* 各頁原本那排國旗按鈕藏掉——留著就會有兩個控制項，而且它們讀的是舊的鍵。
       功能不是拿掉，是搬到共用的那一列去（每個單元都有，位置樣式一致）。 */
    ['.langswitch', '#w2LangZh', '#w2LangNote'].forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (o) {
        var box = (sel === '#w2LangZh') ? o.parentNode : o;
        if (box && box.style) box.style.display = 'none';
      });
    });
  }
  /* 每頁頂端的語言列。楊老師 2026-09-22：「每個單元還是要留切換語言的版本」——
     所以不是收成一顆浮動小圖示，是每一頁都看得到的一列；但只有一份實作、一個位置。 */
  function renderLangRow() {
    injectCss();
    if (document.getElementById('dj-langrow')) return;
    var row = document.createElement('div');
    row.id = 'dj-langrow';
    row.className = 'dj-langrow';
    var host = document.querySelector('.wrap') || document.body;
    host.insertBefore(row, host.firstChild);   // 排在導覽之前 ⇒ 永遠在最上面
    renderLangUI();
    /* 🔴 身分列是 fixed 的，它讓開的方式是把 body 往下推——但那個補償不是每一頁都生效
       （2026-09-22 實測：w2/sf3k 的語言列 top=70/68 沒事，index 是 22 就跟帳號疊在一起）。
       與其去猜哪一頁的 padding 沒套上，直接量兩個矩形有沒有相交，相交才推開。 */
    var fix = function () {
      var bar = document.getElementById('dj-bar');
      if (!bar) return;
      var a = bar.getBoundingClientRect(), c = row.getBoundingClientRect();
      var hit = !(a.right <= c.left || c.right <= a.left || a.bottom <= c.top || c.bottom <= a.top);
      if (hit) row.style.marginTop = Math.round(a.bottom - c.top + 10) + 'px';
    };
    requestAnimationFrame(function () { requestAnimationFrame(fix); });
    window.addEventListener('resize', function () { row.style.marginTop = ''; setTimeout(fix, 60); });
    var saved = getLang(), fn = pageTranslator();
    if (saved !== 'zh' && fn) { try { fn(saved); } catch (e) {} }
  }
  window.DJ_setLang = setLangShared;
  window.DJ_getLang = getLang;

  /* ── 共用單元導覽：一個定義，四頁共用 ──
     原本 unit1/w2 各寫一份（只有兩週、而且 w2 還標著過期的「本週」），sf3k 又是第三套。
     這裡注入 .dj-nav 並把各頁原本的 .unitnav 藏起來，之後換週只要改這個陣列。 */
  /* 🔴 加新的一週＝在這裡加一行，其他什麼都不用動（導覽、總入口清單、配色全部從這裡生）。
     tone 依五色循環取：warm→cool→plum→leaf→clay→warm…（第 6 週回到 warm），
     照 wk 數字算、不看陣列排列順序，所以下面倒序排列不影響配色。
     「本週」＝wk 數字最大的那個，一樣不看陣列順序（見下面 NOW_KEY）。 */
  var TONES = ['warm', 'cool', 'plum', 'leaf', 'clay'];
  var UNITS = [
    { key: 'hub',  href: 'hub.html', name: '總入口', desc: '每一週的學習單都在這裡', tone: 'slate' },
    /* 行政調查，跟週次無關 ⇒ 不給 wk（不進 index.html 的每週清單，只在下拉選單裡）。
       排在總入口之後——tone 借用 clay（磚色）：目前 W1-4 用掉 warm/cool/plum/leaf，
       clay 還空著，跟任何一週的顏色都不會混淆；之後真的排到 W5 用掉 clay 時再挑一個新色。 */
    { key: 'laptop', href: 'laptop_survey.html', name: '設備調查', tone: 'clay',
      desc: '調查你會不會帶筆電，以及願不願意讓老師遠端協助你的電腦（行政調查，跟週次無關）' },
    /* 2026-10-28 期中作業 W8-9：不給 wk（不進每週清單、不搶「本週」），排在設備調查後面（楊老師指定）。 */
    { key: 'mid', href: 'mid.html', name: '第8–9週', tone: 'plum',
      desc: '期中作業：把 W4–W7 接成同一款改版遊戲' },
    /* 2026-09-29 楊老師：選單長了，週次改倒序（最新的排最上面，緊接在設備調查下面），
       不用往下捲才找得到本週。加新的一週＝插在這一段最前面，其他不用動。 */
    /* 2026-11-24 W12：遊戲設計學（信封編號 101–130）的頁面是 gd_ 開頭的中文＋印尼文版，gdHref 給他們；沒給 gdHref 的單元兩班共用同一頁。 */
    { key: 'w12',  href: 'w12.html',   gdHref: 'gd_w12.html', wk: 12, name: '第 12 週（W12）', desc: 'W12 Claude 自動企劃與介面編輯',
      long: '把 W11 在 Figma 排好的畫面（PNG）和你挑的樣板一起交給 AI Studio，做成一個能點、能玩的頁面，再自己檢查 AI 有沒有偷偷改掉規則。' },
    { key: 'w11',  href: 'w11.html',   gdHref: 'gd_w11.html', wk: 11, name: '第 11–16 週（W11–W16）', desc: 'W11 Figma 單頁企劃 → W16 AI Studio 遊戲成品發表' },
    { key: 'w4',   href: 'w4.html',    wk: 4, name: '第4–7週', desc: '從企劃、原型到 NotebookLM 成果包',
      long: '延伸你們 W3 實際玩到的卡片組合：先用 Gemini Deep Research 跑三輪，'
          + '把企劃定案、加上介面與美術設定，再用 Google AI Studio 做出一個真的能玩的網頁原型，最後用 NotebookLM 做資訊圖表、語音摘要、簡報。' },
    { key: 'sf3k', href: 'sf3k.html',  wk: 3, desc: 'SiSSYFiGHT 三輪試玩',
      long: '同一個遊戲玩三輪：原版 → 只改一個地方 → 整組改。一場 3-6 人，'
          + '出牌前在公開討論區串通，玩完寫下你看到的差別。' },
    { key: 'w2',   href: 'w2.html',    wk: 2, desc: '文化怎麼放進遊戲裡' },
    { key: 'w1',   href: 'unit1.html', wk: 1, desc: '四種角色，孵出一個點子' }
  ];
  /* 遊戲設計學（信封編號 101–130）用 gdHref；其餘（含還沒綁定）用 href */
  function hrefOf(u) {
    var n = parseInt(ls(LS_ENV), 10);
    return (u.gdHref && n >= 101 && n <= 130) ? u.gdHref : u.href;
  }
  UNITS.forEach(function (u) {
    if (u.wk) {
      if (!u.name) u.name = '第' + u.wk + '週';
      if (!u.tone) u.tone = TONES[(u.wk - 1) % TONES.length];
    }
  });
  /* 🔴 改成陣列倒序之後，「最後一個有 wk 的項目」就不再是本週了——改成比大小，
     不管陣列怎麼排都對（2026-09-29 跟著上面的倒序改動一起修，避免首頁「本週」大卡挑錯週）。 */
  var NOW_KEY = (function () {
    var top = null;
    UNITS.forEach(function (u) { if (u.wk && (!top || u.wk > top.wk)) top = u; });
    return top ? top.key : null;
  })();
  /* 2026-10-28 楊老師：各學習單的字數顯示在頁尾。
     只算學習單本文：排除導覽、輸入欄、浮動按鈕、對話框、頁尾、進度條與 QR，空白不計。
     每週的學習單（有 wk）與期中頁才顯示；動態內容晚一點才出現，所以 2 秒與 7 秒各重算一次。 */
  function renderWordCount() {
    var cur = null; UNITS.forEach(function (u) { if (u.key === UNIT) cur = u; });
    if (!cur || !(cur.wk || cur.key === 'mid')) return;
    function count() {
      var root = document.querySelector('.wrap') || document.body;
      var c = root.cloneNode(true);
      Array.prototype.forEach.call(c.querySelectorAll('.dj-nav,.unitnav,script,style,.fab,.dlg,footer,#prog,.qrbox,textarea,input,select,button,#chatLog,.dj-wc'), function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
      var t = (c.textContent || '').replace(/\s+/g, '');
      return t.length;
    }
    function put() {
      var n = count(), txt = '本頁約 ' + n.toLocaleString('en-US') + ' 字（不含導覽與輸入欄）';
      var el = document.getElementById('dj-wc');
      if (!el) {
        el = document.createElement('span'); el.id = 'dj-wc'; el.className = 'dj-wc';
        var f = document.querySelector('footer');
        if (f) { f.appendChild(document.createTextNode(' · ')); f.appendChild(el); }
        else {
          var d = document.createElement('div'); d.style.cssText = 'text-align:center;color:#8a8478;font-size:12px;padding:18px 16px 28px'; d.appendChild(el);
          (document.querySelector('.wrap') || document.body).appendChild(d);
        }
      }
      el.textContent = txt;
    }
    setTimeout(put, 2000); setTimeout(put, 7000);
  }
  function renderNav() {
    injectCss();
    if (document.querySelector('.dj-nav')) return;
    var cur = null;
    UNITS.forEach(function (u) { if (u.key === UNIT) cur = u; });
    if (!cur) cur = UNITS[0];

    /* 2026-09-29 楊老師：「你在這裡」跟「本週」這兩個文字標記拿掉——每次調順序
       都要跟著想這兩個標記會不會擠在一起看混，太麻煩。當前項目改靠 .on 這個
       class 的粗體樣式辨識（CSS 早就有），不再額外印文字。 */
    var items = UNITS.map(function (u) {
      var on = (u.key === UNIT) ? ' on' : '';
      return '<a class="' + on.trim() + '" data-tone="' + u.tone + '" href="' + hrefOf(u) + '">'
        + '<b>' + u.name + '</b>'
        + '<span>' + u.desc + '</span></a>';
    }).join('');

    var nav = document.createElement('nav');
    nav.className = 'dj-nav';
    nav.innerHTML =
      '<button type="button" class="dj-cur" data-tone="' + cur.tone + '" aria-expanded="false">'
      + '<span class="dj-k">' + cur.name + '</span>'
      + '<span class="dj-t">' + cur.desc + '</span>'
      + '<span class="dj-c">▼</span></button>'
      + '<div class="dj-list" hidden>' + items + '</div>';

    // 各頁原本自己那份導覽藏掉，避免兩排
    Array.prototype.forEach.call(document.querySelectorAll('.unitnav'), function (o) { o.style.display = 'none'; });
    var host = document.querySelector('.wrap') || document.body;
    host.insertBefore(nav, host.firstChild);

    var btn = nav.querySelector('.dj-cur'), list = nav.querySelector('.dj-list');
    btn.onclick = function () {
      var open = list.hidden;
      list.hidden = !open;
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    document.addEventListener('click', function (e) {
      if (!nav.contains(e.target) && !list.hidden) {
        list.hidden = true; nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* 總入口的單元清單：從 UNITS 生成，所以加一週不用動 index.html。
     本週給一張大卡（學生真正要點的），其餘週次收成一行一列——
     十幾週的時候，十幾張大卡會讓總入口變成要捲三螢幕才看得完的東西。 */
  function renderHub() {
    var box = document.getElementById('hub-units');
    if (!box) return;
    injectCss();
    var weeks = UNITS.filter(function (u) { return u.wk; });
    var now = null;
    weeks.forEach(function (u) { if (u.key === NOW_KEY) now = u; });
    var html = '';
    if (now) {
      html += '<a class="dj-hubnow" data-tone="' + now.tone + '" href="' + hrefOf(now) + '"'
        + ' style="border-color:transparent">'
        + '<div class="k">第 ' + now.wk + ' 週 · 本週</div>'
        + '<div class="n">' + now.desc + '</div>'
        + '<div class="d">' + (now.long || '') + '</div></a>';
    }
    var rest = weeks.filter(function (u) { return u.key !== NOW_KEY; })
                    .sort(function (a, b) { return b.wk - a.wk; });
    if (rest.length) {
      html += '<div class="dj-hubcap">前面幾週（隨時可以回來看）</div><div class="dj-hublist">'
        + rest.map(function (u) {
            return '<a data-tone="' + u.tone + '" href="' + hrefOf(u) + '">'
              + '<b>第 ' + u.wk + ' 週</b><i>' + u.desc + '</i></a>';
          }).join('') + '</div>';
    }
    box.innerHTML = html;
  }

  /* ── 已綁定時的小列 ── */
  function showBar() {
    injectCss();
    if (document.getElementById('dj-bar')) return;
    var env = ls(LS_ENV), mail = ls(LS_MAIL);
    var b = document.createElement('div');
    b.id = 'dj-bar';
    b.title = '點一下可以重新綁定';
    b.textContent = '#' + env + (mail ? ' · ' + mail : ' · 未綁 Google 帳號');
    b.onclick = function () {
      /* 沒綁 Google 的人要補綁，這條路要留著（跳過登入只用編號進來的情況）。
         已經綁好的人就不能自己改編號了——整學期的紀錄要接得起來，號碼就不能浮動。 */
      if (!mail || isTeacher(env)) {
        b.remove();
        openGate(mail ? '要換人或換編號就改這裡。' : '你還沒綁 Google 帳號，現在補上。');
        return;
      }
      var old = document.getElementById('dj-locked');
      if (old) { old.remove(); return; }
      var p = document.createElement('div');
      p.id = 'dj-locked';
      p.className = 'dj-lock';
      p.innerHTML = '<b>你的編號是 #' + env + '</b>'
        + '<div class="lk">這個編號綁在 ' + (mail || '') + ' 上面，<b>整學期都不會變</b>——'
        + '之前幾週留下的紀錄才接得起來。<br><b>要換編號請找老師。</b></div>'
        + '<div class="row" style="margin-top:9px"><div class="grow">'
        + '<input id="dj-unlock" type="password" inputmode="numeric" placeholder="老師解鎖碼"></div>'
        + '<button class="sm" id="dj-unlock-go">解鎖</button></div>'
        + '<div class="lkerr" id="dj-unlock-err"></div>';
      document.body.appendChild(p);
      document.getElementById('dj-unlock-go').onclick = function () {
        var v = (document.getElementById('dj-unlock').value || '').trim();
        if (v !== TEACHER_CODE) {
          document.getElementById('dj-unlock-err').textContent = '解鎖碼不對。要換編號請找老師。';
          return;
        }
        st.unlocked = true;
        p.remove(); b.remove();
        openGate('老師已解鎖，可以改編號了。');
      };
      setTimeout(function () {
        document.addEventListener('click', function close(ev) {
          var pp = document.getElementById('dj-locked');
          if (pp && !pp.contains(ev.target) && ev.target !== b) {
            pp.remove(); document.removeEventListener('click', close);
          }
        });
      }, 0);
    };
    document.body.appendChild(b);
    // 🔴 固定定位會蓋住頁面最上緣（實測蓋掉單元導覽的「第3週」）。
    //    顯示時把 body 往下推讓出它的高度——不要只調 z-index，那只是決定誰蓋誰，內容還是被擋。
    requestAnimationFrame(function () {
      var h = b.getBoundingClientRect().height || 30;
      var cur = parseFloat(getComputedStyle(document.body).paddingTop) || 0;
      if (cur < h + 20) document.body.style.paddingTop = (h + 20) + 'px';
    });
  }

  /* ── 起手 ── */
  function boot() {
    if (typeof firebase === 'undefined' || !firebase.apps || !firebase.apps.length) {
      return setTimeout(boot, 120);                  // 等該頁自己 initializeApp
    }
    var auth;
    try { auth = firebase.auth(); } catch (e) {
      console.warn('[bind_gate] 這頁沒載 firebase-auth-compat，只能綁編號');
    }
    if (auth) {
      auth.onAuthStateChanged(function (u) {
        if (!u) return;
        st.uid = u.uid; st.email = u.email; st.name = u.displayName || (u.email || '').split('@')[0];
        refresh();
        /* 🔴 這個帳號以前綁過哪個編號？以伺服器為準，不是以這台裝置的 localStorage 為準。
           不讀這一筆的話，同一個人在不同裝置／不同週可以綁成不同號碼，
           而整學期的紀錄就再也接不起來了（而且不會有任何錯誤訊息）。 */
        root().child('identity/' + u.uid).once('value').then(function (s) {
          var rec = s.val();
          if (!rec || rec.env == null) return;
          st.bound = rec.env;
          var envI = document.getElementById('dj-env');
          if (!envI) return;
          envI.value = String(rec.env);
          if (!isTeacher(rec.env) && !st.unlocked) {
            envI.readOnly = true;
            envI.style.background = '#eef1f3';
            var note = document.getElementById('dj-bound');
            if (note) {
              note.style.display = '';
              note.innerHTML = '這個 Google 帳號已經綁定 <b>#' + rec.env + '</b>，'
                + '整學期都用這個編號。<b>要換請找老師。</b>';
            }
          }
          refresh();
        }).catch(function (e) { console.warn('[bind_gate] 讀不到既有綁定', e); });
      });
      auth.getRedirectResult().then(function (r) {
        if (r && r.user) {
          try { localStorage.removeItem('designjam_bind_pending'); } catch (e) {}
        }
      }).catch(function (e) {
        if (e) showErr('登入失敗：' + (e.message || e.code));
      });
    }
    renderNav();
    renderLangRow();
    renderHub();
    renderWordCount();
    var env = ls(LS_ENV), mail = ls(LS_MAIL);
    /* 🔴 只用編號進去的人沒有 mail；原本這裡要求 mail，於是「先只用編號進去」永遠回到綁定畫面。
       要有 mail，或是明確按過「先只用編號進去」（LS_SKIP）才放行。 */
    if (env != null && env !== '' && (mail || ls(LS_SKIP) === '1')) showBar();
    else openGate();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* 點擊區 ≥44px（手機 390、iPad 820；2026-12-01 稽核）：所有學習單共用，放在這支是因為每頁都載入它 */
  (function () {
    if (/sf3k/.test(location.pathname)) return; /* 遊戲頁牌桌版面另案處理，不套全域點擊區放大 */
    var css = [
      'button,summary,select,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]){min-height:44px!important;box-sizing:border-box}',
      '.unitnav2 a,.jumprow a,.tabs a,.dj-hublist a,.topnav a,a.tpl,.vjump button,.coltools button{display:inline-flex!important;align-items:center;justify-content:center;min-height:44px!important;min-width:44px!important;box-sizing:border-box}',
      'footer a,.hint a,p.sub a{display:inline-block;min-height:44px;line-height:44px;padding:0 6px;box-sizing:border-box}',
      'label.chk,label.rad,label.dlab{min-height:44px;box-sizing:border-box}',
      'label.chk,label.rad{display:flex;align-items:center;gap:8px}'
    ].join(' ');
    var st = document.createElement('style'); st.id = 'dj-tap-css'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  })();

  window.DJBind = { open: openGate, env: function () { var v = ls(LS_ENV); return v == null || v === '' ? null : parseInt(v, 10); },
                    email: function () { return ls(LS_MAIL); } };
})();
