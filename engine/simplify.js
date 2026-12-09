/* 編輯器簡化（12-02 10:48 楊老師：編輯器有點複雜，要更簡單、不混淆；複製到 AI Studio 的指令學習單上已經有了）。
   只用 CSS 藏與一顆開關，不搬 React 管的節點：
   ・藏「玩法積木：勾起來，一次複製」整區與「複製給 AI Studio 的指令」——要加新玩法，回學習單的玩法卡疊積木、複製指令。
   ・「混合」與「匯出／匯入」收進「進階」開關，預設收起。 */
(function () {
  var st = document.createElement('style');
  st.textContent = '#root small{color:#62563f!important}#root section.box.hot,#root details.blk{display:none!important}#root .ezhide{display:none!important}'
    + '#root:not(.ez-adv) .mixbox,#root:not(.ez-adv) details.ezadv{display:none!important}'
    + '#root .ezbtn,#root .ezbtn:hover{display:block;margin:10px 0 0;padding:8px 12px;border:1px dashed #b9a98c!important;border-radius:10px;background:#fffaf0!important;color:#4a3a23!important;font:600 13.5px system-ui,sans-serif;cursor:pointer;width:100%;text-align:left}'
    + 'a.ezgo{display:block;margin:10px 0 0;padding:14px 16px;border-radius:12px;background:#1a56db;color:#fff!important;text-decoration:none;font:700 16px system-ui,sans-serif;box-shadow:0 0 0 3px #fff,0 0 0 6px #1a56db;line-height:1.4}a.ezgo span{display:block;font-weight:400;font-size:12.5px;opacity:.92}'
    + '.ezcopy{background:#1a56db!important;color:#fff!important;font-weight:700!important}.eznote2{display:block;margin:10px 0 0;padding:10px 12px;border-radius:10px;background:#eef4ff;border:1px solid #9cb8e8;color:#1d2f52!important;font:400 14px/1.6 system-ui,sans-serif;box-shadow:none}.eznote2 a{color:#1a47b8;font-weight:700}.eznote{margin:8px 0 0;padding:8px 12px;border-radius:10px;background:#eef6ff;border:1px solid #9cc0ea;color:#1d3f66;font-size:13.5px;line-height:1.5}';
  document.head.appendChild(st);
  function txt(e) { return (e.textContent || '').replace(/\s+/g, ''); }
  function tidy() {
    var root = document.getElementById('root'); if (!root) return;
    [].forEach.call(root.querySelectorAll('button'), function (b) { var t = txt(b); if (/^複製我的版本連結/.test(t) || t === '收') b.classList.add('ezhide'); if (/^複製給AIStudio的指令/.test(t)) { b.classList.add('ezcopy'); if (b.textContent.indexOf('含你改的字') < 0) b.textContent = '複製給 AI Studio 的指令（含你改的字）'; } });
    [].forEach.call(root.querySelectorAll('section.box'), function (s) {
      var h = s.querySelector('h2,h3,b,strong'), t = txt(s);
      if (/^4帶(走你的版本|回學習單|去AIStudio)/.test(t)) {
        [].forEach.call(s.querySelectorAll('p.sub'), function (p) { p.classList.add('ezhide'); });
        if (!s.querySelector('.ezgo')) {
          var a = document.createElement('p'); a.className = 'ezgo eznote2';
          a.innerHTML = '按上面的按鈕，會複製這一款的規則和<b>你改過的字</b>；貼到 AI Studio，就會做出用你的字的遊戲。這一步是選做；學習單玩法卡裡的「✏️ 改遊戲裡的字」也可以直接改，兩邊改的是同一份（同一台電腦、同一個瀏覽器）。';
          s.appendChild(a);
        }
      }
      if (/^3存(版本|起來)/.test(t)) {
        [].forEach.call(s.querySelectorAll('details'), function (d) { if (/匯出/.test(txt(d.querySelector('summary') || d))) d.classList.add('ezadv'); });
        if (!s.querySelector('.ezbtn') && (s.querySelector('.mixbox') || s.querySelector('details.ezadv'))) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'ezbtn';
          var set = function () { b.textContent = root.classList.contains('ez-adv') ? '▾ 收起進階（混合兩版、匯出／匯入）' : '▸ 進階：混合兩版、匯出／匯入（需要時再打開）'; };
          b.onclick = function () { root.classList.toggle('ez-adv'); set(); }; set(); s.appendChild(b);
        }
      }
    });
  }
  /* 12-02 11:4x 楊老師：以學習單玩法卡為主體。?embed=1 時只留遊戲本身，自動開始並套用改過的字（玩法卡內嵌用） */
  var EMB = /[?&]embed=1/.test(location.search);
  if (EMB) {
    var es = document.createElement('style');
    es.textContent = 'body{background:#fff!important}#root>*:not(.ezemb){display:none!important}#root .ezemb>*:not(.ezkeep){display:none!important}#root .ezemb{margin:0!important;padding:0!important;border:0!important;box-shadow:none!important;background:none!important}#dj-online{display:none!important}';
    document.head.appendChild(es);
  }
  var embDone = 0;
  function embed() {
    var root = document.getElementById('root'); if (!root || embDone > 2) return;
    var start = [].filter.call(root.querySelectorAll('button'), function (b) { return /開始玩這款樣板/.test(b.textContent); })[0];
    if (start && !embDone) { embDone = 1; start.click(); setTimeout(function () { if (!root.querySelector('iframe')) { embDone = 0; run(); } }, 1200); return; }
    var f = root.querySelector('iframe'); if (!f) return;
    var sec = f.closest('section') || f.parentNode, top = sec; while (top.parentNode && top.parentNode !== root) top = top.parentNode;
    top.classList.add('ezemb'); var k = f; while (k.parentNode && k.parentNode !== top) k = k.parentNode; k.classList.add('ezkeep');
    if (sec !== top) { sec.classList.add('ezkeep'); [].forEach.call(sec.children, function (c) { if (!c.contains(f)) c.style.display = 'none'; }); }
    if (embDone === 1) { embDone = 2; var ap = function () { var a = [].filter.call(root.querySelectorAll('button'), function (b) { return /^套用到上面的遊戲/.test(b.textContent.trim()); })[0]; if (a) a.click(); setTimeout(function () { try { var d = f.contentDocument; var h = [].filter.call(d.querySelectorAll('button,a'), function (x) { return /回主畫面/.test(x.textContent) && x.offsetParent; })[0]; if (h && /載入成功/.test(d.body.innerText)) h.click(); } catch (e) {} }, 900); };
      var tries = 0, tk = setInterval(function () { tries++; var ok = false; try { ok = f.contentDocument && f.contentDocument.readyState === 'complete' && (f.contentDocument.body.innerText || '').trim().length > 20; } catch (e) {} if (ok || tries > 20) { clearInterval(tk); if (ok) setTimeout(ap, 300); } }, 300); embDone = 3; }
  }
  var busy = false;
  function run() { if (busy) return; busy = true; requestAnimationFrame(function () { try { tidy(); if (EMB) embed(); } finally { busy = false; } }); }
  function go() { run(); var r = document.getElementById('root'); if (r) new MutationObserver(run).observe(r, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
