/* 疊加預覽：底（這一款的 8 秒示範片）＋勾起來的玩法積木，一塊一塊疊上手機畫面。
   引擎頁自動掛在「玩法積木」上面；學習單放 <div class="stk" data-g="sim"></div> 就會出現可點的版本。 */
(function () {
  var ME = document.currentScript && document.currentScript.src || location.href, ROOT = ME.replace(/[^/]*$/, ''), SITE = ROOT.replace(/engine\/$/, '');
  var D = null, wait = [], IN_ENGINE = /\/engine\/(index\.html)?$/.test(location.pathname);
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var CSS = '.stkp{display:grid;grid-template-columns:minmax(0,212px) minmax(0,1fr);gap:16px;margin:12px 0;align-items:start;font-family:system-ui,"Noto Sans TC",sans-serif;color:#2b2a28;text-align:left}'
    + '@media(max-width:560px){.stkp{grid-template-columns:minmax(0,1fr)}.stkp .ph{margin:0 auto}}'
    + '.stkp .ph{position:relative;width:212px;aspect-ratio:390/700;border-radius:20px;border:6px solid #2d2823;overflow:hidden;background:#2d2823;box-sizing:border-box}'
    + '.stkp .ph video,.stkp .ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}'
    + '.stkp .ov{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:8px 7px;gap:6px;pointer-events:none}'
    + '.stkp .z{display:flex;flex-direction:column;gap:5px}'
    + '.stkp .w{background:rgba(255,253,247,.97);border:2px solid var(--c);border-radius:9px;padding:5px 7px;font-size:12px;line-height:1.35;box-shadow:0 3px 10px rgba(0,0,0,.28);animation:stkin .45s cubic-bezier(.2,1.5,.4,1) both;color:#2b2a28}'
    + '.stkp .w b{color:var(--c);font-weight:700}.stkp .w .r{display:flex;gap:5px;align-items:center;justify-content:space-between}'
    + '@keyframes stkin{from{transform:translateY(-26px) scale(.86);opacity:0}}'
    + '.stkp .bt{flex:1;text-align:center;border-radius:6px;padding:3px 4px;background:var(--c);color:#fff;font-size:11px}.stkp .bt.off{background:#cfc9bf;color:#77716a}'
    + '.stkp .bar2{height:7px;border-radius:9px;background:#e6ddcc;overflow:hidden;margin-top:3px}.stkp .bar2 i{display:block;height:100%;background:var(--c);animation:stkt 6s linear infinite;transform-origin:left}@keyframes stkt{to{transform:scaleX(0)}}'
    + '.stkp .dots{display:flex;align-items:center;gap:3px;margin-top:3px}.stkp .dots i{width:11px;height:11px;border-radius:50%;background:#d8cdb9}.stkp .dots i.n{background:var(--c);animation:stkp 1.2s ease-in-out infinite}.stkp .dots s{flex:1;height:2px;background:#d8cdb9}@keyframes stkp{50%{transform:scale(1.45)}}'
    + '.stkp .blink{animation:stkb 1.8s steps(1) infinite}@keyframes stkb{50%{opacity:.25}}.stkp .pop{display:inline-block;animation:stkpop 1.8s ease-out infinite;font-weight:800;color:var(--c)}@keyframes stkpop{0%{transform:translateY(6px);opacity:0}25%,75%{transform:none;opacity:1}100%{transform:translateY(-8px);opacity:0}}'
    + '.stkp .tap{animation:stktap 2.4s ease-in-out infinite}@keyframes stktap{0%,60%,100%{transform:none}70%{transform:scale(.92)}}'
    + '.stkp .sd h4{margin:0 0 6px;font-size:16px;font-weight:700}.stkp .sd p{margin:0 0 8px;font-size:13px;color:#6a6258}'
    + '.stkp .tower{display:flex;flex-direction:column-reverse;gap:3px;margin:6px 0 10px;max-width:320px}'
    + '.stkp .slab{position:relative;border-radius:7px;padding:8px 10px 7px;color:#fff;background:var(--c);font-size:14px;font-weight:700;animation:stkin .45s cubic-bezier(.2,1.5,.4,1) both;box-shadow:inset 0 -4px 0 rgba(0,0,0,.18)}'
    + '.stkp .slab:before{content:"";position:absolute;top:-5px;left:14px;width:16px;height:6px;border-radius:4px 4px 0 0;background:var(--c);box-shadow:26px 0 0 var(--c),52px 0 0 var(--c),78px 0 0 var(--c)}'
    + '.stkp .slab small{display:block;font-weight:400;font-size:12px;opacity:.94;color:#fff}'
    + '.stkp .chips2{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.stkp .chips2 button{font:600 13px system-ui,"Noto Sans TC",sans-serif;border:2px solid var(--c);color:var(--c);background:#fff;border-radius:999px;padding:6px 11px;cursor:pointer;margin:0;min-height:0}.stkp .chips2 button[aria-pressed=true]{background:var(--c);color:#fff}'
    + '.stkp .acts{display:flex;flex-wrap:wrap;gap:8px}.stkp .acts button,.stkp .acts a{font:700 14px system-ui,"Noto Sans TC",sans-serif;border-radius:10px;padding:9px 14px;border:0;background:#8c3b2a;color:#fff;text-decoration:none;cursor:pointer;margin:0}.stkp .acts a{background:#1f6f5b}.stkp .acts button:disabled{opacity:.45}'
    + '.stkp .note{font-size:12px;color:#8a8070;margin:8px 0 0}'
    + '@media(prefers-reduced-motion:reduce){.stkp *{animation:none!important}}';
  var K = { scene: '#2f6fb0', char: '#7a4fb0', rule: '#c26a1b', end: '#23835f', base: '#6a4a2a' };
  function W(c, h) { return '<div class="w" style="--c:' + c + '">' + h + '</div>'; }
  function draw(b) {
    var v = b.v, c = K[v.k] || K.rule, t = esc(v.t || b.t);
    switch (v.y) {
      case 'timer': return W(c, '<div class="r"><b>剩 26 秒</b><span class="blink">時間到就自動選</span></div><div class="bar2"><i></i></div>');
      case 'cost': return W(c, '<div class="r"><span class="bt">選這個　付體力 2</span></div><div class="r" style="margin-top:4px"><span class="bt off">選那個　體力不夠</span></div>');
      case 'path': return W(c, '<div class="r"><span class="bt">硬拚（快）</span><span class="bt tap" style="--c:#23835f">先問長輩（慢但安全）</span></div>');
      case 'secret': return W(c, '<b class="blink">隱藏結局 開了</b><br>你連續做對了兩件小事');
      case 'turns': return W(c, '<div class="r"><b>換你了</b><span>甲 3　乙 2</span></div>');
      case 'best': return W(c, '<b>上次最好：86</b>');
      case 'item': return W(c, '<div class="r"><span class="bt tap">香包</span><span class="bt">油燈</span><span class="bt off">用過了</span></div>');
      case 'retry': return W(c, '<b>輸了，改一件事再來</b><div class="r" style="margin-top:3px"><span class="bt">換路</span><span class="bt">換人</span><span class="bt">換時間</span></div>');
      case 'scene': { var d = ''; for (var i = 0; i < (v.n || 3); i++) d += '<i></i><s></s>'; return W(c, '<b>' + t + '</b><div class="dots">' + d + '<i class="n"></i></div>'); }
      case 'char': return W(c, '<b>＋ ' + t + '</b><br>' + esc(v.s || ''));
      case 'line': return W(c, '<div class="r"><span>' + t + '</span><b class="pop">' + esc(v.s || '12') + '</b></div>');
      case 'ending': return W(c, '<b>新結局：' + t + '</b><br>' + esc(v.s || '條件符合才會出現'));
      case 'tag': return W(c, '小上帝 剋 魁星 <span class="bt" style="flex:none;padding:1px 6px">原著</span> <span class="bt" style="flex:none;padding:1px 6px;--c:#c26a1b">我的想像</span>');
      case 'button': return W(c, '<div class="r"><span class="bt tap">' + t + '</span></div>' + (v.s ? esc(v.s) : ''));
      case 'plus': return W(c, '<div class="r"><span>' + t + '</span><b class="pop">' + esc(v.s) + '</b></div>');
      case 'event': return W(c, '<b>' + t + '</b><div class="r" style="margin-top:3px"><span class="bt tap">' + esc(v.a) + '</span><span class="bt">' + esc(v.b) + '</span></div>');
      case 'combine': return W(c, '<div class="r"><span class="bt">線索甲</span>＋<span class="bt">線索乙</span>＝<b class="blink">新線索</b></div>');
      case 'warn': return W('#b03030', '<b>放不下：</b>' + t);
    }
    return W(c, '<b>' + t + '</b>');
  }
  function phone(g, L) {
    var z = { t: '', m: '', b: '' }; L.forEach(function (b) { z[b.v.z || 'm'] += draw(b); });
    return '<div class="ov"><div class="z">' + z.t + '</div><div class="z">' + z.m + '</div><div class="z">' + z.b + '</div></div>';
  }
  function tower(g, L) {
    return '<div class="slab" style="--c:' + K.base + '">底：' + esc(g.name) + '</div>' + L.map(function (b) { return '<div class="slab" style="--c:' + (K[b.v.k] || K.rule) + '">＋ ' + esc(b.t) + '<small>' + esc(b.see) + '</small></div>'; }).join('');
  }
  function combo(g, L) {
    var a = ['請做一個可以在手機上玩的網頁小遊戲：' + g.name + '。', g.oneLine, g.winLose ? '輸贏：' + g.winLose : '', '規則：'].concat(g.rules.map(function (r, i) { return (i + 1) + '. ' + r; }), ['', '遊戲裡的內容請照下面這些，一個字都不要改：'], g.slots.map(function (s) { return '- ' + s[0] + '：' + s[1]; }), ['', '畫面分三頁：開始、玩、結果；結果頁有「再玩一次」。全部用繁體中文，不要加我沒寫的文化說明。']).filter(Boolean).join('\n');
    return L.length ? a + '\n\n再加上這幾塊玩法積木（一塊一塊加，每加完一塊先停下來告訴我改了什麼）：\n' + L.map(function (b, i) { return (i + 1) + '.【' + b.t + '】' + b.cmd + '（做完要看得到：' + b.see + '）'; }).join('\n') + '\n其他都不要動。' : a;
  }
  function all(id) { return D.games[id].blocks.concat(D.general); }
  function shell(id, inner) {
    var ex = D.games[id].ex;
    return '<div class="ph"><video muted loop playsinline autoplay preload="none" poster="' + SITE + 'clips/' + id + '.jpg" src="' + SITE + 'clips/' + id + '.mp4"></video><div class="ovbox"></div></div><div class="sd"><h4>疊起來看看</h4>' + inner + '<div class="tower"></div><div class="acts"></div><p class="note">左邊是示意，讓你看每一塊會多出什麼；真正做出來的樣子以 AI Studio 為準。</p></div>';
  }
  function exLink(id) { var x = D.games[id].ex, p = D.games[id].exApp; return x ? '<button type="button" class="sw" style="background:#23835f">看 AI Studio 做出來的</button><a href="' + ROOT + 'ex/' + id + '/" target="_blank" rel="noopener">自己玩這個成品（＋' + x.map(esc).join('＋') + '）</a>' + (p ? '<a style="background:#4a5a78" href="https://ai.studio/apps/' + p + '" target="_blank" rel="noopener">看這份專案的程式（要登入 Google）</a>' : '') : ''; }
  function sw(el, id, btn) {
    var v = el.querySelector('.ph video'), o = el.querySelector('.ovbox'), on = !el.__ex; el.__ex = on;
    v.poster = SITE + 'clips/' + (on ? 'ex_' : '') + id + '.jpg'; v.src = SITE + 'clips/' + (on ? 'ex_' : '') + id + '.mp4'; o.style.display = on ? 'none' : ''; btn.textContent = on ? '回到疊加示意' : '看 AI Studio 做出來的';
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  function paint(el, id, L, last) {
    var g = D.games[id], ov = el.querySelector('.ovbox'), tw = el.querySelector('.tower');
    ov.innerHTML = phone(g, L); tw.innerHTML = tower(g, L);
    /* 只讓最後一塊有落下動畫 */
    [].forEach.call(tw.children, function (x, i) { if (i < tw.children.length - 1) x.style.animation = 'none'; });
  }
  /* 學習單版 */
  function mount(el) {
    if (el.__stk || !D.games[el.dataset.g]) return; el.__stk = 1; build(el, el.dataset.g);
  }
  function build(el, id) {
    var P = [], ex = D.games[id].ex, A = all(id);
    if (ex) P = A.filter(function (b) { return ex.indexOf(b.t) >= 0; }); else P = [A[0], A[3]];
    el.className = 'stk stkp';
    el.innerHTML = shell(id, '<p>點積木，疊到手機畫面上（最多 3 塊）。</p><div class="chips2">' + A.map(function (b, i) { return '<button type="button" data-i="' + i + '" style="--c:' + (K[b.v.k] || K.rule) + '">' + esc(b.t) + '</button>'; }).join('') + '</div>');
    var acts = el.querySelector('.acts'); acts.innerHTML = '<button type="button" class="cp">複製這一疊的指令</button><a href="' + ROOT + (document.documentElement.lang === 'id' || /gd_/.test(location.pathname) ? '?lang=id' : '') + '#' + id + '">到引擎改內容</a>' + exLink(id);
    function r() { [].forEach.call(el.querySelectorAll('.chips2 button'), function (x) { x.setAttribute('aria-pressed', P.indexOf(A[+x.dataset.i]) >= 0 ? 'true' : 'false'); }); paint(el, id, P); }
    el.addEventListener('click', function (e) {
      var q = e.target.closest('.sw'); if (q) { sw(el, id, q); return; }
      var b = e.target.closest('.chips2 button'); if (b) { if (el.__ex) sw(el, id, el.querySelector('.sw')); var x = A[+b.dataset.i], k = P.indexOf(x); if (k >= 0) P.splice(k, 1); else { if (P.length >= 3) P.shift(); P.push(x); } r(); return; }
      var c = e.target.closest('.cp'); if (c) { var t = combo(D.games[id], P); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { c.textContent = '已複製，貼到 AI Studio'; }, function () { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); c.textContent = '已複製，貼到 AI Studio'; } catch (e) { c.textContent = '請到引擎複製'; } a.remove(); }); setTimeout(function () { c.textContent = '複製這一疊的指令'; }, 2200); }
    });
    r();
  }
  /* 引擎版：跟著勾選走 */
  var lastKey = '';
  function engine() {
    var gr = document.querySelector('.bgrid'); if (!gr) return;
    var id = (location.hash || '').replace('#', '').split('~')[0]; if (!D.games[id]) return;
    var el = gr.parentNode.querySelector(':scope > .stkp');
    if (el && el.dataset.g !== id) { el.remove(); el = null; }
    if (!el) { el = document.createElement('div'); el.className = 'stkp'; el.dataset.g = id; el.setAttribute('data-i18n-off', '1'); el.innerHTML = shell(id, '<p>在下面勾積木，馬上疊到手機畫面上。</p>'); gr.parentNode.insertBefore(el, gr); el.querySelector('.acts').innerHTML = exLink(id); (function (el, id) { el.addEventListener('click', function (e) { var q = e.target.closest('.sw'); if (q) { e.preventDefault(); sw(el, id, q); } }); })(el, id); lastKey = ''; }
    var A = all(id), L = [].map.call(document.querySelectorAll('.bcard.on'), function (c) { var t = c.querySelector('b').firstChild; var s = [].filter.call(c.querySelector('b').childNodes, function (n) { return n.nodeType === 3; }).map(function (n) { return n.nodeValue; }).join('').replace('✓', '').trim(); return A.filter(function (b) { return b.t === s; })[0]; }).filter(Boolean);
    var key = id + L.map(function (b) { return b.t; }).join('|'); if (key === lastKey) return; lastKey = key; if (el.__ex) sw(el, id, el.querySelector('.sw')); paint(el, id, L);
  }
  function boot() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    fetch(ROOT + 'stack_data.json?v=' + (ME.split('v=')[1] || '1')).then(function (r) { return r.json(); }).then(function (j) {
      D = j;
      if (IN_ENGINE) { engine(); new MutationObserver(function () { engine(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); return; }
      var els = document.querySelectorAll('.stk');
      if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { mount(e.target); io.unobserve(e.target); } }); }, { rootMargin: '300px' }); [].forEach.call(els, function (e) { io.observe(e); }); }
      else [].forEach.call(els, mount);
    });
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
