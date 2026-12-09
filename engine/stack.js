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
    + '.stkp{border-radius:16px;padding:16px;border:2px solid var(--g,#c9822b)}.stkp .sd h4{color:var(--g)}'
    + '.stkp .cmd{background:#fffdf7;border:2px solid var(--g);border-radius:12px;overflow:hidden;margin:0 0 10px;box-shadow:0 4px 0 color-mix(in srgb,var(--g) 35%,transparent)}.stkp .cmd .hd{display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--g);color:#fff;padding:7px 12px;font-weight:700;font-size:14px}.stkp .cmd .hd span{font-weight:400;font-size:12px;opacity:.9;color:#fff}.stkp .cmd pre{margin:0;padding:10px 12px;font:12.5px/1.6 ui-monospace,Consolas,"Noto Sans TC",monospace;white-space:pre-wrap;max-height:112px;overflow:auto;color:#3a342c;background:#fffdf7;border:0;border-radius:0}.stkp .cmd .ft{border-top:2px dashed color-mix(in srgb,var(--g) 45%,transparent);padding:9px 12px}.stkp .cmd .cp{width:100%;font:700 15px system-ui,"Noto Sans TC",sans-serif;border:0;border-radius:9px;padding:11px;background:var(--g);color:#fff;cursor:pointer;margin:0}'
    + '.stkp,.stkp *{box-sizing:border-box;min-width:0}.stkp{max-width:100%}.stkp .chips2 button{min-height:34px!important}.stkp .ph{position:relative}.stkp .sy{position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:5;background:rgba(40,30,20,.82);color:#fff;font-size:11.5px;font-weight:700;padding:3px 10px;border-radius:999px;white-space:nowrap;pointer-events:none}.stkp .dice{display:block;width:100%;margin:6px 0 8px;padding:10px 12px;border-radius:12px;border:2px dashed var(--g);background:#fffdf3;color:#5a3a12;font:800 15px system-ui,sans-serif;cursor:pointer}.stkp .dice:hover{background:#fff3d6}.stkp .edhint{margin:2px 0 10px;font-size:13px;line-height:1.5;color:#3d2a12;background:#fff8e8;border:1px dashed #c9a46a;border-radius:10px;padding:6px 10px}.stkp .edt{margin:4px 0 10px;border:1px solid #d8c7a6;border-radius:10px;background:#fffdf7;padding:6px 10px}.stkp .edt summary{cursor:pointer;font-weight:700;font-size:13.5px;color:#4a3518;padding:4px 0}.stkp .edt label{display:block;margin:6px 0}.stkp .edt label span{display:block;font-size:12.5px;color:#4a3a23;margin-bottom:2px}.stkp .edt input{width:100%;padding:6px 8px;border:1px solid #cdb994;border-radius:8px;font:14px system-ui,sans-serif;color:#23201b;background:#fff}.stkp .edt input::placeholder{color:#7a6c55}.stkp .edn{font-size:12.5px;color:#4a3a23;margin:6px 0 2px}.stkp .xg{margin:0 0 8px;font-size:13px;line-height:1.5;color:#3d2a12}.stkp .xg button{margin-left:4px;padding:3px 10px;border-radius:999px;border:1px solid #8a5a1c;background:#fff;color:#5a3a12;font:700 13px system-ui,sans-serif;cursor:pointer}.stkp ol.how3{margin:4px 0 8px;padding-left:20px;font-size:13px;line-height:1.5}.stkp ol.how3 li{margin:1px 0}.stkp ol.how3 b{color:#b3392f}.stkp .acts .asbtn{display:block;flex:1 1 100%;width:100%;margin:0 0 6px;padding:12px 14px;border-radius:12px;background:#1a56db!important;color:#fff!important;text-decoration:none!important;box-shadow:0 0 0 3px #fff,0 0 0 6px #1a56db;line-height:1.35;text-align:left}.stkp .acts .asbtn b{display:block;font-size:17px}.stkp .acts .asbtn span{display:block;font-size:12.5px;opacity:.92;font-weight:400}.stkp .acts .asbtn:hover{background:#1442a8!important}.stkp .acts .ln{background:none!important;color:var(--g)!important;padding:8px 4px;text-decoration:underline;font-weight:600;font-size:13px}'
    + '.stkm{margin:18px 0;font-family:system-ui,"Noto Sans TC",sans-serif;color:#2b2a28}.stkm summary{cursor:pointer;font-weight:600;padding:8px 0}.stkm .mw{overflow-x:auto}.stkm table{border-collapse:separate;border-spacing:3px;font-size:12px;width:auto}.stkm th{text-align:left;font-weight:600;padding:0 4px 0 0;white-space:nowrap;background:none;border:0}.stkm td{padding:0;text-align:center;border:0;background:none}.stkm td.sep{padding-left:8px}.stkm .vt{vertical-align:bottom}.stkm .vt span{writing-mode:vertical-rl;font-size:11px;color:#6a6258;display:inline-block;white-space:nowrap;letter-spacing:1px}.stkm td button{width:19px!important;height:19px!important;min-height:0!important;min-width:0!important;padding:0!important;margin:0!important;border-radius:5px;border:1.5px solid #d5cab6;background:#fff;cursor:pointer;display:block}.stkm td button.c1{background:color-mix(in srgb,var(--c) 38%,#fff);border-color:var(--c)}.stkm td button.c2{background:var(--c);border-color:var(--c)}.stkm td button.ex{box-shadow:0 0 0 2px #e0a800}.stkm .cap{font-size:13px;margin:8px 0 4px}.stkm .cap a{font-weight:700}.stkm .lg{font-size:12px;color:#6a6258;margin:0}.stkm .lg i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;border:1.5px solid #8a7a60}.stkm .lg .c1{background:#d8cbb3}.stkm .lg .c2{background:#8a7a60}.stkm .lg .ex{border-color:#e0a800;box-shadow:0 0 0 1px #e0a800}'
    + 'body.eng .bcard{padding:0 0 12px;overflow:hidden;border-color:var(--g,#e3d3b4);box-shadow:0 4px 0 color-mix(in srgb,var(--g) 26%,transparent)}body.eng .bcard:before{content:"玩法指令卡";background:var(--g);color:#fff;font-size:12px;font-weight:700;padding:5px 12px;letter-spacing:.06em}body.eng .bcard>*{margin-left:12px;margin-right:12px}body.eng .bcard .mini{border:2px dashed var(--g);color:var(--g);background:#fff;font-weight:700}body.eng .bcard.on{background:color-mix(in srgb,var(--g) 12%,#fff)}body.eng .hot{border-color:var(--g);background:#fff}body.eng .hot h2,body.eng h1{color:var(--g)}body.eng .bar button,body.eng .box>button{background:var(--g)}body.eng a.card{border-left:7px solid var(--g)}body.eng a.card b{color:var(--g)}'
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
  function tower(g, L, id) {
    var m = id ? mine(id) : {}, ch = g.slots.filter(function (s) { return s[2] && typeof m[s[2]] === 'string' && m[s[2]].trim() && m[s[2]] !== s[1]; });
    var nm = (ch.filter(function (s) { return s[2] === 'title'; })[0] || null), base = nm ? m.title + '（原：' + g.name.split('・').pop() + '）' : g.name;
    var ed = ch.length ? '<div class="slab edslab" style="--c:#6b4a1f">✏️ 你改的字（' + ch.length + ' 處）<small>' + ch.slice(0, 3).map(function (s) { var v = m[s[2]]; return esc(s[0]) + '→' + esc(v.length > 14 ? v.slice(0, 14) + '…' : v); }).join('；') + (ch.length > 3 ? '；還有 ' + (ch.length - 3) + ' 處' : '') + '</small></div>' : '';
    return '<div class="slab" style="--c:' + K.base + '">底：' + esc(base) + '</div>' + ed + L.map(function (b) { return '<div class="slab" style="--c:' + (K[b.v.k] || K.rule) + '">＋ ' + esc(b.t) + '<small>' + esc(b.see) + '</small></div>'; }).join('');
  }
  function combo_log(id, L, how) { if (!L.length) return; try { var o = JSON.parse(localStorage.getItem('w13combos') || '{}'); var k = id + ':' + L.map(function (b) { return b.t; }).sort().join('+'); o[k] = o[k] || {}; o[k][how] = (o[k][how] || 0) + 1; localStorage.setItem('w13combos', JSON.stringify(o)); } catch (e) {} }
  /* W14 換皮卡要接著用：記住這一款現在疊的是哪幾塊（只存這台裝置） */
  function keep13(id, L) { try { var o = JSON.parse(localStorage.getItem('w13stack') || '{}') || {}; if (L.length) o[id] = L.map(function (b) { return b.t; }); else delete o[id]; localStorage.setItem('w13stack', JSON.stringify(o)); } catch (e) {} }
  /* 12-02 11:27 楊老師：編輯器的改動暗中帶進學習單指令，學生看不到過程、容易混淆 ⇒ 兩邊各自獨立，學習單只放積木 */
  function mine(id) { try { return (JSON.parse(localStorage.getItem('wh-engine-v1') || '{}') || {})[id] || {}; } catch (e) { return {}; } }
  function setMine(id, k, v, def) { try { var o = JSON.parse(localStorage.getItem('wh-engine-v1') || '{}') || {}; o[id] = o[id] || {}; if (!v.trim() || v === def) delete o[id][k]; else o[id][k] = v; localStorage.setItem('wh-engine-v1', JSON.stringify(o)); } catch (e) {} }
  function hasTable(el) { var c = el.closest && el.closest('.gcard'); return !!(c && c.querySelector('table.jt')); }
  /* 12-02 11:4x 楊老師：把進階編輯器整合進「你可以改這 N 格」表格；預覽改在卡片內試玩 */
  function wireTable(el, id, redraw) {
    var c = el.closest && el.closest('.gcard'); if (!c) return; var t = c.querySelector('table.jt'); if (!t || t.__w) return; t.__w = 1;
    var g = D.games[id], m = mine(id), rows = t.querySelectorAll('tr');
    [].forEach.call(rows, function (tr, i) {
      var td = tr.children; if (td.length < 2) return;
      if (i === 0) { td[1].innerHTML = '<b>改成（空白＝用灰字原本的）</b>'; return; }
      var lab = (td[0].textContent || '').trim(), sl = g.slots.filter(function (x) { return x[2] && (lab === x[0] || lab.indexOf(x[0]) === 0); })[0]; if (!sl) return;
      var v = typeof m[sl[2]] === 'string' ? m[sl[2]] : '', long = sl[1].length > 24;
      td[1].innerHTML = long ? '<textarea class="jin" rows="3" data-k="' + esc(sl[2]) + '" data-d="' + esc(sl[1]) + '" placeholder="' + esc(sl[1]) + '">' + esc(v) + '</textarea>' : '<input class="jin" data-k="' + esc(sl[2]) + '" data-d="' + esc(sl[1]) + '" placeholder="' + esc(sl[1]) + '" value="' + esc(v) + '">';
    });
    var dt = t.closest('details'); if (dt) { var sm = dt.querySelector('summary'); if (sm && sm.textContent.indexOf('✏️') < 0) sm.textContent = '✏️ ' + sm.textContent + '（選做，改了上方積木卡會跟著變）'; var nt = dt.querySelector('p.note'); if (nt) nt.textContent = '改了會即時出現在上方積木卡：積木塔、指令卡、試玩畫面都會跟著變（積木的新玩法還是要貼到 AI Studio 才會出現）。'; }
    var tm = 0;
    t.addEventListener('input', function (e) { var x = e.target; if (!x.classList || !x.classList.contains('jin')) return; setMine(id, x.dataset.k, x.value, x.dataset.d); redraw(); clearTimeout(tm); tm = setTimeout(function () { var f = c.querySelector('.playin iframe'); if (f && /embed=1/.test(f.src)) f.src = f.src.replace(/&t=\d+|$/, '&t=' + Date.now()); }, 1500); });
    var gl = c.querySelector('p.glinks a[href*="engine/#"]');
    if (gl && !c.querySelector('.playbtn')) {
      var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'playbtn'; bt.textContent = '▶ 用你改的字試玩（在這裡直接玩）';
            bt.onclick = function () { var bx = el.querySelector('.playin'); if (bt.textContent === '收起試玩' && bx) { bx.hidden = true; bx.innerHTML = ''; bt.textContent = '▶ 用你改的字試玩（在這裡直接玩）'; return; } showPlay(el, SITE + 'engine/?embed=1&t=' + Date.now() + '#' + id, '這是原版遊戲＋你在下面表格改的字；積木的新玩法要貼到 AI Studio 才會出現。改了表格，這裡會自動重新載入。'); bt.textContent = '收起試玩'; };
      var xg = el.querySelector('.xg'); if (xg) xg.parentNode.insertBefore(bt, xg.nextSibling); else el.appendChild(bt);
      gl.parentNode.removeChild(gl);   /* 12-02 11:45 楊老師：不再開新分頁去編輯器 */
    }
  }
  function showPlay(el, src, note) {
    var box = el.querySelector('.playin'); if (!box) { box = document.createElement('div'); box.className = 'playin'; el.insertBefore(box, el.firstChild); }
    box.hidden = false; box.innerHTML = '<p class="pn">' + note + '</p><div class="pwrap"><div class="ld">載入中，約 5 秒…</div><iframe title="試玩" src="' + src + '"></iframe></div>';
    var f = box.querySelector('iframe'), ld = box.querySelector('.ld'), tk = setInterval(function () { try { var d = f.contentDocument, inner = d && d.querySelector('#root iframe'), ok = inner ? (inner.contentDocument && (inner.contentDocument.body.innerText || '').trim().length > 20) : (d && d.readyState === 'complete' && !/engine\/\?embed/.test(src) && (d.body.innerText || '').trim().length > 20); if (ok) { ld.remove(); clearInterval(tk); } } catch (e) { ld.remove(); clearInterval(tk); } }, 400);
    setTimeout(function () { clearInterval(tk); if (ld.parentNode) ld.remove(); }, 20000);
    setTimeout(function () { box.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50);
    return box;
  }
  function edPanel(id) { var g = D.games[id], m = mine(id); return '<details class="edt"><summary>✏️ 改遊戲裡的字（選做）：名稱、數字、台詞，改了會直接寫進下面的指令卡</summary>' + g.slots.filter(function (s) { return s[2]; }).map(function (s) { var v = typeof m[s[2]] === 'string' ? m[s[2]] : ''; return '<label><span>' + esc(s[0]) + '</span><input data-k="' + esc(s[2]) + '" data-d="' + esc(s[1]) + '" placeholder="' + esc(s[1]) + '" value="' + esc(v) + '"></label>'; }).join('') + '<p class="edn">空白＝用原本的字（灰色那句）。改完往下看指令卡，你改的字會出現在「遊戲裡的內容」那一段。</p></details>'; }
  function nMine(id) { var g = D.games[id], m = mine(id), n = 0; g.slots.forEach(function (s) { if (s[2] && typeof m[s[2]] === 'string' && m[s[2]].trim() && m[s[2]] !== s[1]) n++; }); return n; }
  function combo(g, L, id) {
    var m = id ? mine(id) : {};
    var a = ['請做一個可以在手機上玩的網頁小遊戲：' + g.name + '。', g.oneLine, g.winLose ? '輸贏：' + g.winLose : '', '規則：'].concat(g.rules.map(function (r, i) { return (i + 1) + '. ' + r; }), ['', '遊戲裡的內容請照下面這些，一個字都不要改：'], g.slots.map(function (s) { var v = s[2] && typeof m[s[2]] === 'string' && m[s[2]].trim() ? m[s[2]] : s[1]; return '- ' + s[0] + '：' + v; }), ['', '畫面分三頁：開始、玩、結果；結果頁有「再玩一次」。全部用繁體中文，不要加我沒寫的文化說明。']).filter(Boolean).join('\n');
    return L.length ? a + '\n\n再加上這幾塊玩法積木（一塊一塊加，每加完一塊先停下來告訴我改了什麼）：\n' + L.map(function (b, i) { return (i + 1) + '.【' + b.t + '】' + b.cmd + '（做完要看得到：' + b.see + '）'; }).join('\n') + '\n其他都不要動。' : a;
  }
  var TH = { avg: ['#7a1f1f', '#fbf1e0', 'lines'], sim: ['#2f6b3c', '#f3f6e6', 'tile'], rhythm: ['#b81c63', '#fbeaf3', 'beat'], cards: ['#233a70', '#eef1fa', 'diam'], sneak: ['#37474f', '#eef1ef', 'grid'], walk: ['#1f6f94', '#e8f5fb', 'route'], puzzle: ['#9a3a2c', '#fbf0e4', 'dots'], social: ['#1f7a66', '#e8f6f1', 'wave'], towerdef: ['#7d3a22', '#f1eee8', 'grid'], roguelike: ['#5b39a3', '#f1ecfa', 'star'], tiles: ['#2a57b8', '#eaf0fc', 'blue'], runner: ['#b5350f', '#fff3c9', 'half'] };
  function pat(k, c) {
    var a = c + '1c', b = c + '26';
    return { lines: 'repeating-linear-gradient(115deg,' + a + ' 0 2px,transparent 2px 12px)', tile: 'radial-gradient(circle at 50% 100%,transparent 9px,' + b + ' 9px 11px,transparent 11px) 0 0/24px 14px', beat: 'repeating-linear-gradient(90deg,' + a + ' 0 3px,transparent 3px 18px)', diam: 'repeating-linear-gradient(45deg,' + a + ' 0 1.5px,transparent 1.5px 13px),repeating-linear-gradient(-45deg,' + a + ' 0 1.5px,transparent 1.5px 13px)', grid: 'linear-gradient(' + a + ' 1px,transparent 1px) 0 0/18px 18px,linear-gradient(90deg,' + a + ' 1px,transparent 1px) 0 0/18px 18px', route: 'radial-gradient(circle,' + b + ' 2px,transparent 2.5px) 0 0/22px 16px', dots: 'radial-gradient(circle,' + b + ' 1.6px,transparent 2px) 0 0/14px 14px', wave: 'radial-gradient(circle at 50% 0,transparent 8px,' + b + ' 8px 10px,transparent 10px) 0 0/22px 14px', star: 'radial-gradient(' + b + ' 1.5px,transparent 2px) 0 0/26px 26px,radial-gradient(' + b + ' 1px,transparent 1.5px) 13px 9px/26px 26px', blue: 'linear-gradient(' + b + ' 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,' + b + ' 1px,transparent 1px) 0 0/24px 24px,linear-gradient(' + a + ' 1px,transparent 1px) 0 0/6px 6px', half: 'radial-gradient(circle,' + b + ' 3px,transparent 3.5px) 0 0/14px 14px' }[k];
  }
  function theme(el, id) { var t = TH[id]; if (!t) return; if (el.__th === id) return; el.__th = id; el.style.setProperty('--g', t[0]); el.style.background = pat(t[2], t[0]) + ',' + t[1]; el.style.backgroundColor = t[1]; }
  /* 試過的矩陣：只存在這台裝置 */
  function mx() { try { return JSON.parse(localStorage.getItem('w13mx') || '{}'); } catch (e) { return {}; } }
  function mark(id, L, lv) { var m = mx(), ch = 0; m[id] = m[id] || {}; L.forEach(function (b) { if ((m[id][b.t] || 0) < lv) { m[id][b.t] = lv; ch = 1; } }); if (ch) { try { localStorage.setItem('w13mx', JSON.stringify(m)); } catch (e) {} drawM(); } }
  function drawM() {
    [].forEach.call(document.querySelectorAll('.stkm'), function (el) {
      var m = mx(), ids = Object.keys(D.games), n = 0, tot = 0, open = el.querySelector('details') && el.querySelector('details').open, cap = el.__cap || (document.getElementById('gsel') ? '點一格，就會切到那一款、幫你疊上那一塊。' : '點一格看是哪一塊。');
      var h = ids.map(function (id) { var g = D.games[id], A = all(id); return '<tr><th style="color:' + TH[id][0] + '">' + esc(g.name.split('・')[0]) + '</th>' + A.map(function (b, i) { var lv = (m[id] || {})[b.t] || 0, ex = g.ex && g.ex.indexOf(b.t) >= 0; tot++; if (lv) n++; return '<td' + (i === 3 ? ' class="sep"' : '') + '><button type="button" class="c' + lv + (ex ? ' ex' : '') + '" style="--c:' + TH[id][0] + '" data-g="' + id + '" data-i="' + i + '" aria-label="' + esc(g.name + '＋' + b.t) + (lv === 2 ? '，複製過指令' : lv ? '，疊過' : '，還沒試') + '"></button></td>'; }).join('') + '</tr>'; }).join('');
      el.innerHTML = '<details' + (open ? ' open' : '') + '><summary>我試過的玩法　<b>' + n + '</b>／' + tot + '</summary><div class="mw"><table><thead><tr><td></td><td colspan="3">專用</td>' + D.general.map(function (b, i) { return '<td class="vt' + (i ? '' : ' sep') + '"><span>' + esc(b.t) + '</span></td>'; }).join('') + '</tr></thead><tbody>' + h + '</tbody></table></div><p class="cap">' + cap + '</p><p class="lg"><i class="c1"></i> 疊過　<i class="c2"></i> 複製過指令　<i class="ex"></i> 有 AI Studio 範例。只記在這台裝置。</p></details>';
      if (!el.__on) { el.__on = 1; el.addEventListener('click', function (e) { var b = e.target.closest('button[data-g]'); if (!b) return; var id = b.dataset.g, x = all(id)[+b.dataset.i], g = D.games[id]; var gs = document.getElementById('gsel'); if (gs) { gs.value = id; gs.dispatchEvent(new Event('change', { bubbles: true })); setTimeout(function () { var cd = document.querySelector('#gc-' + id + ' .stk'); if (!cd) return; var cb = [].filter.call(cd.querySelectorAll('.chips2 button'), function (q) { return q.textContent.trim() === x.t; })[0]; if (cb && cb.getAttribute('aria-pressed') !== 'true') cb.click(); cd.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 600); return; } el.__cap = '<b>' + esc(g.name) + '　＋　' + esc(x.t) + '</b>：' + esc(x.see) + '　<a href="' + ROOT + '#' + id + '">去試這一塊</a>'; el.querySelector('.cap').innerHTML = el.__cap; }); }
    });
  }
  /* 12-02 楊老師：鼓勵跨款探索。只用本機紀錄（w13combos），挑一款還沒試過的建議切過去 */
  function xgame(el, id) {
    var x = el.querySelector('.xg'); if (!x) return; var sel = document.getElementById('gsel');
    var o = {}; try { o = JSON.parse(localStorage.getItem('w13combos') || '{}'); } catch (e) {}
    var tried = {}, n = 0; Object.keys(o).forEach(function (k) { tried[k.split(':')[0]] = 1; }); var m = mx(); Object.keys(m).forEach(function (k) { if (Object.keys(m[k] || {}).length) tried[k] = 1; });
    var ids = Object.keys(D.games); ids.forEach(function (g) { if (tried[g]) n++; });
    var left = ids.filter(function (g) { return !tried[g] && g !== id; });
    if (!tried[id] || !sel || !left.length) { x.textContent = tried[id] && !left.length ? '🗺️ 12 款都試過組合了！挑一款最喜歡的，貼到 AI Studio 做完整。' : ''; return; }
    var g = left[Math.floor(Math.random() * left.length)];
    x.innerHTML = '🗺️ 你已在 ' + n + '／' + ids.length + ' 款試過組合。同一塊通用積木，放到別款感覺會不一樣：<button type="button" data-xg="' + g + '">換到「' + esc(D.games[g].name.split('・')[0]) + '」試試</button>';
  }
  function all(id) { return D.games[id].blocks.concat(D.general); }
  function shell(id, inner) {
    var ex = D.games[id].ex;
    return '<div class="ph"><video muted loop playsinline autoplay preload="none" poster="' + SITE + 'clips/' + id + '.jpg" src="' + SITE + 'clips/' + id + '.mp4"></video><div class="ovbox"></div><span class="sy">示意畫面・遊戲本身不會變</span></div><div class="sd"><h4>疊起來看看（示意）</h4><ol class="how3"><li>點積木（或按「🎲 骰一組」）：手機上先看「加了會多出什麼」</li><li>按「複製這一疊的指令」</li><li>貼到 AI Studio，等它做出來（第一次約 5–6 分鐘），<b>新玩法才真的能玩</b></li></ol>' + inner + '<div class="tower"></div>' + (IN_ENGINE ? '' : '<div class="cmd"><div class="hd">給 AI Studio 的指令卡<span class="nb"></span></div><pre></pre><div class="ft"><button type="button" class="cp">複製這一疊的指令</button></div></div>') + '<div class="acts"></div><p class="note">左邊只是示意，遊戲本身不會變；要玩到新玩法，一定要把指令貼到 AI Studio 做出來（或先按「看 AI Studio 做出來的」看我們做好的樣子）。' + (ex ? '成品裡的圖是 AI 生的示意，不是真實的廟或神像。' : '') + '</p></div>';
  }
  function exLink(id) { var x = D.games[id].ex, p = D.games[id].exApp; return x ? (p ? '<a class="asbtn" href="https://ai.studio/apps/' + p + '" target="_blank" rel="noopener"><b>✦ 打開 AI Studio 範例專案</b><span>看我們怎麼跟 Gemini 一步一步做出來（完整對話，要登入 Google）</span></a>' : '') + '<button type="button" class="sw" style="background:#23835f">看 AI Studio 做出來的</button><button type="button" class="ln explay" data-ex="' + id + '">▶ 玩 AI Studio 做好的成品（＋' + x.map(esc).join('＋') + '）</button>' + '' : ''; }
  function sw(el, id, btn) {
    var v = el.querySelector('.ph video'), o = el.querySelector('.ovbox'), on = !el.__ex; el.__ex = on;
    v.poster = SITE + 'clips/' + (on ? 'ex_' : '') + id + '.jpg'; v.src = SITE + 'clips/' + (on ? 'ex_' : '') + id + '.mp4'; o.style.display = on ? 'none' : ''; btn.textContent = on ? '回到疊加示意' : '看 AI Studio 做出來的';
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  function paint(el, id, L, last) {
    var g = D.games[id], ov = el.querySelector('.ovbox'), tw = el.querySelector('.tower');
    ov.innerHTML = phone(g, L); tw.innerHTML = tower(g, L, id);
    /* 只讓最後一塊有落下動畫 */
    [].forEach.call(tw.children, function (x, i) { if (i < tw.children.length - 1) x.style.animation = 'none'; });
  }
  /* 學習單版 */
  function placeMap() { var m = document.querySelector('.stkm'), gs = document.getElementById('gsel'); if (!m || !gs || m.__placed) return; m.__placed = 1; var host = document.getElementById('gcards') || gs.nextSibling; gs.parentNode.insertBefore(m, host && host.parentNode === gs.parentNode ? host : gs.nextSibling); drawM(); }
  function mount(el) {
    if (el.__stk || !D.games[el.dataset.g]) return; el.__stk = 1; build(el, el.dataset.g); placeMap();
  }
  function build(el, id) {
    var P = [], ex = D.games[id].ex, A = all(id);
    if (ex) P = A.filter(function (b) { return ex.indexOf(b.t) >= 0; }); else P = [A[0], A[3]];
    el.className = 'stk stkp'; theme(el, id);
    el.innerHTML = shell(id, '<p>點積木看示意（最多 3 塊，再點一次取消）；要真的玩到，照上面 3 步貼到 AI Studio。</p><button type="button" class="dice">🎲 骰一組玩法（隨機 2 塊）</button><p class="xg"></p><div class="chips2">' + A.map(function (b, i) { return '<button type="button" data-i="' + i + '" style="--c:' + (K[b.v.k] || K.rule) + '">' + esc(b.t) + '</button>'; }).join('') + '</div>' + (hasTable(el) ? '<p class="edhint">✏️ 想改遊戲裡的字（選做）：在下面「你可以改這幾格」的表格改，改的字會出現在這裡的積木塔、指令卡和試玩畫面。</p>' : edPanel(id)));
    var acts = el.querySelector('.acts'); acts.innerHTML = exLink(id);   /* 12-02 11:5x：不再連到編輯器 */
    function r() { [].forEach.call(el.querySelectorAll('.chips2 button'), function (x) { x.setAttribute('aria-pressed', P.indexOf(A[+x.dataset.i]) >= 0 ? 'true' : 'false'); }); paint(el, id, P); el.querySelector('.cmd pre').textContent = combo(D.games[id], P, id); el.querySelector('.nb').textContent = '疊了 ' + P.length + ' 塊' + (nMine(id) ? '・你改了 ' + nMine(id) + ' 處字' : ''); xgame(el, id); }
    window.addEventListener('focus', function () { if (el.querySelector('.cmd pre')) r(); });
    wireTable(el, id, r);
    el.addEventListener('input', function (e) { var t = e.target; if (!t.matches || !t.matches('.edt input')) return; setMine(id, t.dataset.k, t.value, t.dataset.d); r(); });
    el.addEventListener('click', function (e) {
      var q = e.target.closest('.sw'); if (q) { sw(el, id, q); return; }
      var xp = e.target.closest('.explay'); if (xp) { showPlay(el, ROOT + 'ex/' + id + '/', '這是我們把這幾塊積木貼到 AI Studio 做出來的成品；你的版本要自己貼指令才會做出來。'); var pb = el.querySelector('.playbtn'); if (pb) pb.textContent = '▶ 用你改的字試玩（在這裡直接玩）'; return; }
      var xq = e.target.closest('[data-xg]'); if (xq) { var gs = document.getElementById('gsel'); if (gs) { gs.value = xq.dataset.xg; gs.dispatchEvent(new Event('change', { bubbles: true })); gs.scrollIntoView({ behavior: 'smooth', block: 'start' }); } return; }
      var b = e.target.closest('.chips2 button'); if (b) { if (el.__ex) sw(el, id, el.querySelector('.sw')); var x = A[+b.dataset.i], k = P.indexOf(x); if (k >= 0) P.splice(k, 1); else { if (P.length >= 3) P.shift(); P.push(x); mark(id, [x], 1); } keep13(id, P); r(); return; }
      var dz = e.target.closest('.dice'); if (dz) { var own = D.games[id].blocks.slice(), pick = []; if (own.length) pick.push(own.splice(Math.floor(Math.random() * own.length), 1)[0]); var pool = own.concat(D.general); while (pick.length < 2 && pool.length) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); /* 12-02：至少一塊是這一款自己的積木，避免骰到不合這款的組合 */ P.length = 0; pick.forEach(function (x) { P.push(x); }); mark(id, P, 1); combo_log(id, P, 'dice'); keep13(id, P); r(); return; }
      var c = e.target.closest('.cp'); if (c) { mark(id, P, 2); combo_log(id, P, 'copy'); var t = combo(D.games[id], P, id); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { c.textContent = '已複製，貼到 AI Studio'; }, function () { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); c.textContent = '已複製，貼到 AI Studio'; } catch (e) { c.textContent = '請到編輯器複製'; } a.remove(); }); setTimeout(function () { c.textContent = '複製這一疊的指令'; }, 2200); }
    });
    r();
  }
  /* 引擎版：跟著勾選走 */
  var lastKey = '';
  function engine() {
    var gid = (location.hash || '').replace('#', '').split('~')[0]; if (!document.body.classList.contains('eng')) document.body.classList.add('eng');
    var h1 = document.querySelector('.wrap h1'); if (h1 && h1.firstChild && h1.firstChild.nodeType === 3 && h1.firstChild.nodeValue === '文化遊戲工坊') { h1.firstChild.nodeValue = '玩法積木'; document.title = '玩法積木'; }
    if (TH[gid]) theme(document.body, gid);
    else {
      if (document.body.__th) { document.body.__th = ''; document.body.style.background = ''; document.body.style.removeProperty('--g'); }
      [].forEach.call(document.querySelectorAll('a.card[href^="#"]'), function (a) { theme(a, a.getAttribute('href').slice(1)); });
      var w = document.querySelector('.wrap'); if (w && w.querySelector('.grid') && !w.querySelector('.stkm')) { var mm = document.createElement('div'); mm.className = 'stkm'; mm.setAttribute('data-i18n-off', '1'); w.appendChild(mm); drawM(); }
    }
    var gr = document.querySelector('.bgrid'); if (!gr) return;
    var id = (location.hash || '').replace('#', '').split('~')[0]; if (!D.games[id]) return;
    var el = gr.parentNode.querySelector(':scope > .stkp');
    if (el && el.dataset.g !== id) { el.remove(); el = null; }
    if (!el) { el = document.createElement('div'); el.className = 'stkp'; el.dataset.g = id; theme(el, id); el.setAttribute('data-i18n-off', '1'); el.innerHTML = shell(id, '<p>點下面的積木看示意；要真的玩到，照上面 3 步貼到 AI Studio。</p>'); gr.parentNode.insertBefore(el, gr); el.querySelector('.acts').innerHTML = exLink(id); (function (el, id) { el.addEventListener('click', function (e) { var q = e.target.closest('.sw'); if (q) { e.preventDefault(); sw(el, id, q); } }); })(el, id); lastKey = ''; }
    var A = all(id), L = [].map.call(document.querySelectorAll('.bcard.on'), function (c) { var t = c.querySelector('b').firstChild; var s = [].filter.call(c.querySelector('b').childNodes, function (n) { return n.nodeType === 3; }).map(function (n) { return n.nodeValue; }).join('').replace('✓', '').trim(); return A.filter(function (b) { return b.t === s; })[0]; }).filter(Boolean);
    var key = id + L.map(function (b) { return b.t; }).join('|'); if (key === lastKey) return; lastKey = key; if (L.length) mark(id, L, 1); if (el.__ex) sw(el, id, el.querySelector('.sw')); paint(el, id, L);
  }
  function boot() {
    var st = document.createElement('style'); st.textContent = CSS + 'table.jt .jin{width:100%;min-width:9em;box-sizing:border-box;padding:6px 8px;border:1px solid #b9a27a;border-radius:8px;font:14px/1.45 system-ui,sans-serif;color:#23201b;background:#fffefa}table.jt .jin::placeholder{color:#6f6250}table.jt .jin:focus{outline:2px solid #1a56db;background:#fff}.playbtn{display:inline-block;margin:0 10px 6px 0;padding:10px 14px;border-radius:12px;border:0;background:#1a56db;color:#fff;font:700 15px system-ui,sans-serif;cursor:pointer}.playbtn:hover{background:#1442a8}a.advl{font-size:13px;color:#3d4a66}.playin{grid-column:1/-1;margin:0 0 4px}.stkp .playbtn{display:block;width:100%;margin:0 0 8px}.playin .pn{font-size:13px;color:#3d2a12;margin:0 0 6px}.playin .pwrap{position:relative}.playin .ld{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:700 16px system-ui,sans-serif;color:#3d2a12;background:#fffaf0;border-radius:12px;border:1px solid #d8c7a6;z-index:1}.stkp .acts .explay{border:0;cursor:pointer;font:inherit}.playin iframe{display:block;width:100%;height:680px;max-height:85vh;border:1px solid #d8c7a6;border-radius:12px;background:#fff}'; document.head.appendChild(st);
    [].forEach.call(document.querySelectorAll('.stk'), function (e) { if (!e.childNodes.length) e.innerHTML = '<p class="note">玩法積木載入中……超過 15 秒沒出現，請重新整理頁面。</p>'; });
    fetch(ROOT + 'stack_data.json?v=' + (ME.split('v=')[1] || '1')).then(function (r) { if (!r.ok) throw new Error('stack_data ' + r.status); return r.json(); }).then(function (j) {
      D = j;
      drawM();
      if (IN_ENGINE) {
        document.addEventListener('click', function (e) {
          var b = e.target.closest('button'), id = (location.hash || '').replace('#', '').split('~')[0]; if (!b || !D.games[id]) return;
          var A = all(id), tx = b.textContent, pick = function (q) { return A.filter(function (x) { return q.some(function (t) { return t.indexOf(x.t) >= 0; }); }); };
          if (/複製組合指令/.test(tx)) mark(id, pick([].map.call(document.querySelectorAll('.bcard.on b'), function (q) { return q.textContent; })), 2);
          else if (/只複製這一塊/.test(tx)) mark(id, pick([b.closest('.bcard').querySelector('b').textContent]), 2);
        }, true);
        engine(); new MutationObserver(function () { if (!engine.q) { engine.q = 1; setTimeout(function () { engine.q = 0; engine(); }, 60); } }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); return; }
      placeMap();   /* 一進頁面就把「我試過的玩法」放到選單下方 */
      var els = document.querySelectorAll('.stk');
      if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { mount(e.target); io.unobserve(e.target); } }); }, { rootMargin: '300px' }); [].forEach.call(els, function (e) { io.observe(e); }); }
      else [].forEach.call(els, mount);
      function vis() { [].forEach.call(els, function (e) { if (e.offsetParent !== null) mount(e); }); }   /* 後備：沒被捲動偵測到也掛上 */
      vis(); setTimeout(vis, 1500);
      document.addEventListener('change', function (e) { if (e.target && e.target.id === 'gsel') setTimeout(vis, 300); }, true);   /* 選了那一款就掛載 */
    }).catch(function (e) {
      console.warn('[stack]', e);
      [].forEach.call(document.querySelectorAll('.stk'), function (el) { if (!el.__stk) el.innerHTML = '<p class="note">玩法積木載入失敗，請重新整理頁面。</p>'; });
    });
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
