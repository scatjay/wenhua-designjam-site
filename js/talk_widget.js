/* 助教討論元件（W11 起）：學習單頁上和 AI 助教多輪討論，討論佔成績 50%。
   傳輸：寫 ctalk/q/{場次}/{編號}/{qid}，輪詢 ctalk/a/{場次}/{編號}/{qid}（和 tutor_core 的第二層同一個做法）；對話正本只在老師電腦本機。
   ⚠ 不用 alert／confirm／prompt。學生打的字一律用 textContent 顯示。網址 ?emu=1 只對測試編號 55–60 生效（打本機模擬器）。 */
(function () {
  var DB = 'https://gen-lang-client-0929530380-default-rtdb.asia-southeast1.firebasedatabase.app', NS = 'gen-lang-client-0929530380-default-rtdb';
  var OPEN = {
    '47602': { W11: '你的遊戲裡最好玩的那一刻是什麼？', W13: '你改了哪幾格？為什麼這樣改？', W14: '換皮前先猜一下：換完之後，遊戲畫面看起來會比較像哪一種？①比較熱鬧 ②比較安靜、神祕 ③差不多。回一個就好；已經玩過了，就說畫面上哪裡跟之前不一樣，好嗎？' },
    '46582': { W11: '你的遊戲裡最好玩的那一刻是什麼？', W13: '你改了哪幾格？為什麼這樣改？', W14: '換皮前先猜一下：換完之後，遊戲畫面看起來會比較像哪一種？①比較熱鬧 ②比較安靜、神祕 ③差不多。回一個就好；已經玩過了，就說畫面上哪裡跟之前不一樣，好嗎？' }
  };
  var HINTS = window.CT_HINTS || {};
  var DAY_CAP = 100, MIN_ROUNDS = 3, MAX_ROUNDS = 8, TIMEOUT = 90000;
  var $ = function (id) { return document.getElementById(id); };
  var WID = window.CT_WID || {}, ID = false;
  function T(zh) { var t = WID[zh]; return ID && t ? zh + ' / ' + t.charAt(0).toUpperCase() + t.slice(1) : zh; }
  function idOn(env) { env = Number(env); var s = false; try { s = localStorage.getItem('gd_w11_id') === '1'; } catch (e) { s = false; } var q = new URLSearchParams(location.search).get('lang'); return q === 'id' ? true : q === 'zh' ? false : ((env >= 101 && env <= 130) || s); }
  function qparam(n) { try { return new URLSearchParams(location.search).get(n); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tw(ms) { var d = new Date(ms + 8 * 3600 * 1000); return { ymd: d.toISOString().slice(0, 10).replace(/-/g, ''), h: d.getUTCHours() }; }
  function courseOf(env) { env = Number(env); if (env >= 55 && env <= 60) return 'test'; if (env >= 1 && env <= 52) return '47602'; if (env >= 101 && env <= 130) return '46582'; return ''; }
  function sessKey(env, ms) { var p = tw(ms), c = courseOf(env), half = p.h < 14 ? 'am' : 'pm'; if (!c) c = half === 'am' ? '47602' : '46582'; return c + '-' + p.ymd + half; }
  function openOf(env, unit) { var c = courseOf(env); if (c === 'test') c = '47602'; if (!c) c = pageCourse(); return (OPEN[c] || {})[unit] || ''; }
  function pageCourse() { return /gd_w/.test(location.pathname) ? '46582' : '47602'; }
  function hintsOf(env, unit, rounds) { var c = courseOf(env); if (c === 'test') c = '47602'; if (!c) c = pageCourse(); var u = ((HINTS[c] || {})[unit]) || {}, st = u.rounds || []; return st.length ? st[Math.min(rounds, st.length - 1)] : []; }
  function stepHintsOf(env, unit, n) { var c = courseOf(env); if (c === 'test') c = '47602'; if (!c) c = pageCourse(); var u = ((HINTS[c] || {})[unit]) || {}; return ((u.steps || {})[String(n)]) || []; }
  function curStep() { var ds = document.querySelectorAll('details.stage'), cur = 0, h = window.innerHeight * 0.55; for (var i = 0; i < ds.length; i++) { var r = ds[i].getBoundingClientRect(); if (r.top < h) cur = i + 1; } if (!ds.length) return 0; if (cur === 0) cur = 1; var sn = ds[cur - 1].querySelector('.sn'); return sn ? parseInt(sn.textContent, 10) || cur : cur; }
  function decisionOf(env, unit) { var c = courseOf(env); if (c === 'test') c = '47602'; if (!c) c = pageCourse(); return (((HINTS.decision || {})[c]) || {})[unit] || ''; }
  function ledgerChecks() { return []; }   // 紀錄欄已撤除（11-17 21:06）；保留空函式以免舊呼叫處出錯
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function stampNow(ms) { var d = new Date(ms || Date.now()); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function hm(ms) { var d = new Date(ms); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  var WDAY = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  function qid() { return String(Date.now()) + '_' + String(Math.floor(Math.random() * 1000000)).padStart(6, '0'); }
  function css() {
    if ($('talkcss')) return;
    var s = document.createElement('style'); s.id = 'talkcss';
    s.textContent = '.tk{background:var(--surface);border:1px solid var(--hair);border-radius:14px;padding:12px 14px;margin:10px 0}.tk .log{display:flex;flex-direction:column;gap:8px;margin:8px 0;max-height:420px;overflow:auto}'
      + '.tk .b{padding:8px 12px;border-radius:12px;max-width:92%;white-space:pre-wrap;word-break:break-word;line-height:1.6}.tk .a{background:var(--accent-soft,rgba(0,0,0,.05));align-self:flex-start}.tk .s{background:var(--accent);color:#fff;align-self:flex-end}'
      + '.tk textarea{width:100%;box-sizing:border-box;min-height:84px;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--hair);background:var(--bg,#fff);color:inherit}'
      + '.tk button{min-height:44px;min-width:88px;padding:6px 16px;border-radius:999px;border:1px solid var(--accent);background:var(--accent);color:#fff;font:inherit;cursor:pointer}.tk button.g{background:transparent;color:var(--accent)}.tk button[disabled]{opacity:.5;cursor:default}'
      + '.tk .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}.tk .cnt{font-size:13px;opacity:.8}.tk .sumbox{border:1px dashed var(--accent);border-radius:10px;padding:10px;margin-top:8px}'
      + '.tk .hints{margin-top:8px}.tk .hints .hb{display:flex;gap:6px;flex-wrap:wrap}.tk .hints button.h{min-width:0;min-height:44px;padding:6px 12px;border-radius:12px;background:transparent;color:var(--accent);text-align:left;font-size:14px;line-height:1.35}'
      + '.tk .tm{display:block;font-size:11px;opacity:.65;margin-top:2px}.tk .s .tm{text-align:right}.tk .prev{border-bottom:1px dashed var(--hair);padding-bottom:6px}.tk .prev .pt{font-size:12px;opacity:.75;margin:0 0 4px}.tk .prev details{margin:2px 0}.tk .prev summary{cursor:pointer;font-size:13px;min-height:32px;display:flex;align-items:center}.tk .prev .pl{display:flex;flex-direction:column;gap:6px;margin:4px 0 6px;padding-left:8px}.tk .prev .none{font-size:12px;opacity:.65;margin:0}.tk .rc{border:2px solid var(--accent);border-radius:14px;padding:12px 14px;margin-top:10px;background:var(--bg,#fff)}.tk .rc h4{margin:0 0 6px;font-size:17px}.tk .rc dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:15px;line-height:1.5}.tk .rc dt{opacity:.75}.tk .rc dd{margin:0;word-break:break-word}.tk .rc .code{font:700 26px ui-monospace,Consolas,monospace;letter-spacing:.1em}.tk .rc .tag{font-size:12px;opacity:.8}';
    document.head.appendChild(s);
  }
  /* ---- W14「本週對話進度」：只呈現做到哪（資料＝助教回覆的 prog），不顯示任何其他判讀 ---- */
  var PG_ITEMS = [['swap', '換了哪幾塊'], ['diff', '哪裡變了'], ['why', '為什麼這樣換'], ['proof', '截圖裡看到什麼']];
  var PG_STATE = [['○', '還沒聊到'], ['◐', '講到了，再清楚一點'], ['●', '講清楚了']];
  var PG_REDO = '我想再演練一輪';
  function progOf(p) {
    p = p || {}; var it = p.items || {};
    var int = function (v, lo, hi) { v = Math.floor(Number(v)); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo; };
    var need = int(p.need || 5, 1, 10), items = {};
    PG_ITEMS.forEach(function (x) { items[x[0]] = int(it[x[0]], 0, 2); });
    return { need: need, subs: int(p.subs, 0, need), items: items, card: !!p.card, ready: !!p.ready };
  }
  function progCss() {
    if ($('talkpgcss')) return;
    var dark = '--pg2b:#17331f;--pg2l:#7fd196;--pg2on:#10251a';
    var s = document.createElement('style'); s.id = 'talkpgcss';
    s.textContent = '.tk .pg{--pg2b:#dcefdd;--pg2l:#2f6b3a;--pg2on:#fff;border:1px solid var(--hair);border-radius:12px;padding:2px 10px 6px;margin:0 0 8px;background:var(--surface,#fff);color:var(--ink,#1c2a31)}'
      + '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .tk .pg{' + dark + '}}:root[data-theme="dark"] .tk .pg{' + dark + '}'
      + '.tk button.pg-top{display:flex;width:100%;min-width:0;min-height:36px;justify-content:space-between;align-items:center;gap:8px;padding:0;border:0;border-radius:0;background:transparent;color:inherit;font:inherit;font-size:14px;font-weight:700;line-height:1.4;text-align:left}.tk .pg-n{min-width:0;overflow-wrap:anywhere}.tk .pg-body[hidden]{display:none}'
      + '.tk .pg-seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;margin:6px 0}'
      + '.tk .pg-seg i{font-style:normal;font-size:12px;font-weight:700;line-height:18px;text-align:center;border-radius:6px;border:2px solid var(--muted,#566872);background:var(--surface2,#e5edf0);color:var(--ink,#1c2a31);transition:background-color .3s,border-color .3s}'
      + '.tk .pg-seg i.on{background:var(--pg2l);border-color:var(--pg2l);color:var(--pg2on)}'
      + '.tk .pg-items{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:0;padding:0;list-style:none}'
      + '.tk .pg-items li{min-width:0;margin:0;padding:4px 7px;border-radius:8px;border:1px solid var(--muted,#566872);border-left-width:5px;background:var(--surface2,#e5edf0);color:var(--ink,#1c2a31);font-size:12px;line-height:1.35;overflow-wrap:anywhere}'
      + '.tk .pg-items li[data-s="1"]{background:var(--gold-soft,#f1e5c6);border-color:var(--gold,#8a6414)}.tk .pg-items li[data-s="2"]{background:var(--pg2b);border-color:var(--pg2l)}'
      + '.tk .pg-rv{margin:0 0 4px;font-size:13px;font-weight:700;line-height:1.4}.tk .pg-rv[hidden]{display:none}'
      + '.tk .pg-k{display:block;font-weight:700;font-size:13px}.tk .pg-ic{margin-right:4px}'
      + '.tk .pg-card{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-top:6px;padding:6px 9px;border-radius:8px;border:2px solid var(--pg2l);background:var(--pg2b);color:var(--ink,#1c2a31);font-size:14px;font-weight:700}.tk .pg-card[hidden],.tk .pg-card button[hidden]{display:none}'
      + '.tk .pg-card button{background:var(--surface,#fff);color:var(--ink,#1c2a31);border:2px solid var(--accent);font-weight:700;font-size:14px}'
      + '@media (min-height:700px){.tk .pg{position:sticky;top:-10px;z-index:2}#ta-panel.big .tk .pg{top:-12px;flex:none}.tk .pg.pg-tall,#ta-panel.big .tk .pg.pg-tall{position:static}}';
    document.head.appendChild(s);
  }
  function progBuild(host, onRedo) {
    progCss();
    function mk(tag, cls, text, to) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (to) to.appendChild(e); return e; }
    var box = mk('div', 'pg'); box.id = 'tk-pg'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', T('本週對話進度'));
    var top = mk('button', 'pg-top', null, box); top.type = 'button'; var num = mk('span', 'pg-n', '', top), caret = mk('span', '', '', top); caret.setAttribute('aria-hidden', 'true');
    var rv = mk('p', 'pg-rv', T('現在是複習上週；下面四格要講你這週換的'), box); rv.hidden = true;
    var body = mk('div', 'pg-body', null, box);
    var seg = mk('div', 'pg-seg', null, body); seg.setAttribute('aria-hidden', 'true');
    var ul = mk('ul', 'pg-items', null, body), cells = {};
    PG_ITEMS.forEach(function (x) {
      var li = mk('li', '', null, ul); li.setAttribute('data-k', x[0]); mk('span', 'pg-k', T(x[1]), li);
      var v = mk('span', 'pg-v', null, li), ic = mk('span', 'pg-ic', '', v); ic.setAttribute('aria-hidden', 'true');
      cells[x[0]] = { li: li, ic: ic, tx: mk('span', '', '', v) };
    });
    var card = mk('div', 'pg-card', null, body); card.setAttribute('role', 'status'); card.hidden = true;
    var label = mk('span', '', '', card), redo = mk('button', '', T('再演練一輪'), card); redo.type = 'button'; redo.hidden = true; redo.onclick = onRedo;
    host.insertBefore(box, host.firstChild);
    /* 展開後超過 210px（手機約四分之一屏）就預設收成一列；學生點過就照他的 */
    var user = null, open = false;
    function setOpen(v) { open = v; body.hidden = !v; top.setAttribute('aria-expanded', String(v)); caret.textContent = v ? '▴' : '▾'; }
    function fit() {
      var was = open; setOpen(true);
      var h = box.getBoundingClientRect().height;
      if (!h) { setOpen(was); return; }   /* 面板沒開著，量不到 */
      setOpen(user === null ? h <= 210 : user);
      box.classList.toggle('pg-tall', open && h > 210);   /* 展開很高時跟著捲，不蓋住對話 */
    }
    setOpen(false);
    top.onclick = function () { user = !open; fit(); if (open) box.scrollIntoView({ block: 'nearest' }); };
    return function (raw, confirmed) {
      var p = progOf(raw), got = confirmed || p.card;
      rv.hidden = !(raw && raw.review === true);
      var say = got ? '已拿到' : p.ready ? '可以拿結果卡了' : '';
      var k = PG_ITEMS.filter(function (x) { return p.items[x[0]] === 2; }).length;
      var keys = ['實質回答 {n}／{m}', '四件 {k}／4'].concat(say ? [say] : []);
      var fill = function (t) { return t.split('{n}').join(p.subs).split('{m}').join(p.need).split('{k}').join(k); };
      var idLine = ID ? keys.map(function (x) { var t = WID[x] || x; return fill(t.charAt(0).toUpperCase() + t.slice(1)); }).join(' · ') : '';
      num.textContent = keys.map(fill).join(' · ') + (idLine ? ' / ' + idLine : '');
      while (seg.children.length < p.need) mk('i', '', String(seg.children.length + 1), seg);
      while (seg.children.length > p.need) seg.removeChild(seg.lastChild);
      for (var i = 0; i < seg.children.length; i++) seg.children[i].className = i < p.subs ? 'on' : '';
      PG_ITEMS.forEach(function (x) { var c = cells[x[0]], v = p.items[x[0]]; c.li.setAttribute('data-s', v); c.ic.textContent = PG_STATE[v][0]; c.tx.textContent = T(PG_STATE[v][1]); });
      var line = say ? T(say) : '';
      card.hidden = !say; if (label.textContent !== line) label.textContent = line; redo.hidden = !got;
      fit();
    };
  }
  var W14_CELL = { swap: 'moment', diff: 'loop', why: 'winlose' };   /* 後端結果卡的格名（沒有同名欄位時用） */
  /* 同一編號 W14 其他場次留在這台裝置的最新進度與結果卡；伺服器回的 prog 一到就以伺服器為準 */
  function carryW14(st, env, LK) {
    var re = /^talk_(?:47602|46582|test)-(20[0-9]{6})(am|pm)_([0-9]+)_W14$/, list = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i), m = re.exec(k || '');
        if (!m || m[3] !== String(env) || k === LK) continue;
        var v = null; try { v = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { v = null; }
        if (!v) continue;
        var at = v.progAt || (v.msgs || []).reduce(function (t, x) { return Math.max(t, x.at || 0); }, 0);
        list.push({ v: v, at: at, key: m[1] + (m[2] === 'am' ? '0' : '1') });
      }
    } catch (e) { return; /* 讀不到就當沒有 */ }
    list.sort(function (a, b) { return (b.at - a.at) || (a.key < b.key ? 1 : -1); });
    var pick = function (f) { return list.filter(function (x) { return f(x.v); })[0]; };
    var pr = pick(function (v) { return v.prog; });
    if (pr && (!st.prog || st.progCarried)) {
      var q = {}; Object.keys(pr.v.prog).forEach(function (n) { q[n] = pr.v.prog[n]; });
      q.ready = false; q.review = false;   /* 上一場的「可以拿卡／複習中」不帶過來 */
      st.prog = q; st.progAt = pr.at; st.progCarried = true;
    }
    var cd = !st.confirmed && pick(function (v) { return v.confirmed; });
    if (cd) {
      var o = cd.v; st.confirmed = true; st.done = false; st.editing = false;
      st.summary = o.summary || ''; st.code = o.code || st.code; st.at = o.at || ''; st.next_step = o.next_step || '';
      st.cardSnap = o.cardSnap || { items: (o.prog || {}).items, cells: o.card }; if (o.result) st.result = o.result;
    }
  }
  var APIREF = { a: null };
  function mount(el, DK) {
    css();
    var unit = el.getAttribute('data-unit') || 'W11';
    var MINR = unit === 'W14' ? 5 : MIN_ROUNDS;   /* 12-08：W14 結果卡門檻 5 輪實質回答 */
    var env = parseInt(localStorage.getItem('designjam_env'), 10);
    var qe = parseInt(qparam('env'), 10); if (isFinite(qe) && qe >= 55 && qe <= 60) env = qe;
    ID = idOn(env);
    var unbound = !isFinite(env), forced = 0, DOCK = DK || window.TA_DOCK && window.TA_DOCK.get();
    var emu = qparam('emu') === '1' && env >= 55 && env <= 60, port = qparam('emuPort') || '9012';
    var base = emu ? 'http://127.0.0.1:' + port : DB, qs = emu ? '?ns=' + NS : '';
    var sess = sessKey(env, Date.now()), LK = 'talk_' + sess + '_' + env + '_' + unit;
    var st = { rounds: 0, done: false, summary: '', confirmed: false, msgs: [] };
    try { var sv = JSON.parse(localStorage.getItem(LK) || 'null'); if (sv && sv.msgs) st = sv; } catch (e) { /* 讀不到就從頭 */ }
    if (unit === 'W14' && isFinite(env)) carryW14(st, env, LK);
    var open = openOf(env, unit); if (open) open = T(open);
    var TPL = unit === 'W13' ? ['我骰到（或疊了）＿＿和＿＿，我猜會＿＿', '貼到 AI Studio 玩了之後，＿＿跟我猜的不一樣', '我要留＿＿、換掉＿＿，因為＿＿'] : unit === 'W14' ? ['我換了（或隨機到）＿＿這幾塊，猜會變成＿＿', 'AI Studio 做出來跟我猜的不一樣的是＿＿', '我想留＿＿、換掉＿＿，因為＿＿'] : ['我想放進遊戲的台南東西是＿＿（像廟、節慶、小吃、老街）', '我想讓它在遊戲裡變成＿＿', '我現在卡在＿＿'];
    el.innerHTML = '<div class="tk"><div class="log" id="tk-log" aria-live="polite"></div>'
      + '<p class="note" id="tk-warn" style="margin:4px 0">' + T('AI 不一定是對的') + '</p>'
      + '<div class="hints" id="tk-hints"></div>'
      + '<div class="hints" id="tk-tpl"><div class="hb"></div></div>'
      + '<textarea id="tk-in" maxlength="600" placeholder="' + T('用你自己的話回答（一兩句就好）') + '" aria-label="' + T('用你自己的話回答（一兩句就好）') + '"></textarea>'
      + '<div class="row"><button type="button" id="tk-send">' + T('送出') + '</button><span class="cnt" id="tk-cnt"></span></div>'
      + '<p class="note" id="tk-msg" role="status"></p><div id="tk-sum"></div></div>';
    var tplRow = $('tk-tpl').firstChild; TPL.forEach(function (h) { var b = document.createElement('button'); b.type = 'button'; b.className = 'h'; b.textContent = T(h); b.onclick = function () { inp.value = (inp.value ? inp.value + ' ' : '') + h; inp.focus(); }; tplRow.appendChild(b); });
    var hintBox = $('tk-hints'), log = $('tk-log'), inp = $('tk-in'), btn = $('tk-send'), msg = $('tk-msg'), cnt = $('tk-cnt'), sum = $('tk-sum');
    var paintProg = unit === 'W14' ? progBuild(el.firstChild, function () { if (inp.disabled) return; inp.value = PG_REDO; inp.focus(); }) : null;
    function save() { try { localStorage.setItem(LK, JSON.stringify(st)); } catch (e) { /* 存不下照樣可用 */ } }
    function bubble(cls, t, at, host) { var d = document.createElement('div'); d.className = 'b ' + cls; if (cls === 'a' && window.TA_DOCK) window.TA_DOCK.linkify(d, t); else d.textContent = t; if (at) { var tm = document.createElement('span'); tm.className = 'tm'; tm.textContent = hm(at); d.appendChild(tm); } (host || log).appendChild(d); if (!host) log.scrollTop = log.scrollHeight; }
    function prevDays() {
      var re = /^talk_(?:47602|46582|test)-(20[0-9]{6})(am|pm)_([0-9]+)_(W1[0-9])$/, by = {};
      try {
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i), m = re.exec(k || '');
          if (!m || m[3] !== String(env) || m[4] !== unit || k === LK) continue;
          var v = JSON.parse(localStorage.getItem(k) || 'null'); if (!v || !v.msgs || !v.msgs.length) continue;
          (by[m[1]] = by[m[1]] || []).push({ half: m[2], v: v });
        }
      } catch (e) { /* 讀不到就當沒有 */ }
      return Object.keys(by).sort().reverse().map(function (ymd) {
        var parts = by[ymd].sort(function (a, b) { return a.half < b.half ? -1 : 1; }), msgs = [], rounds = 0, last = 0;
        parts.forEach(function (p) { p.v.msgs.forEach(function (x) { msgs.push(x); if (x.at && x.at > last) last = x.at; }); rounds += p.v.rounds || 0; });
        return { ymd: ymd, msgs: msgs, rounds: rounds, last: last };
      });
    }
    function dayLabel(d) {
      var y = +d.ymd.slice(0, 4), mo = +d.ymd.slice(4, 6), da = +d.ymd.slice(6, 8), wd = new Date(y, mo - 1, da).getDay();
      return mo + '/' + da + '（' + T(WDAY[wd]) + '）・' + T('聊了 {n} 輪').split('{n}').join(d.rounds) + (d.last ? '・' + T('最後 {t}').split('{t}').join(hm(d.last)) : '');
    }
    function dayEl(d) {
      var det = document.createElement('details'), sm = document.createElement('summary'), box = document.createElement('div'); sm.textContent = dayLabel(d); box.className = 'pl';
      det.appendChild(sm); det.appendChild(box);
      det.addEventListener('toggle', function () { if (det.open && !box.firstChild) d.msgs.forEach(function (m) { bubble(m.w === 's' ? 's' : 'a', m.t, m.at, box); }); });   // 展開才畫那一天的對話
      return det;
    }
    function buildPrev() {
      var days = prevDays(), el = document.createElement('div'); el.className = 'prev';
      var h = document.createElement('p'); h.className = 'pt'; h.textContent = T('先前聊過的'); el.appendChild(h);
      if (!days.length) { var n = document.createElement('p'); n.className = 'none'; n.textContent = T('這台裝置沒有先前聊過的紀錄。'); el.appendChild(n); return el; }
      days.slice(0, 3).forEach(function (d) { el.appendChild(dayEl(d)); });
      if (days.length > 3) {
        var more = document.createElement('details'), ms = document.createElement('summary'), mb = document.createElement('div'); ms.textContent = T('更早的（{n} 天）').split('{n}').join(days.length - 3); mb.className = 'pl';
        more.appendChild(ms); more.appendChild(mb); days.slice(3).forEach(function (d) { mb.appendChild(dayEl(d)); }); el.appendChild(more);
      }
      return el;
    }
    var prevEl = buildPrev();   // 只建一次，重畫對話時重複使用（展開狀態才不會被洗掉）
    /* 頁面開著跨日或跨上下午：送出前重算場次鍵（常駐只收當天場次） */
    function roll() {
      var s = sessKey(env, Date.now()); if (s === sess) return;
      var old = st; save();
      sess = s; LK = 'talk_' + sess + '_' + env + '_' + unit;
      st = { rounds: 0, done: false, summary: '', confirmed: false, msgs: [] };
      var kept = false;
      try { var sv = JSON.parse(localStorage.getItem(LK) || 'null'); if (sv && sv.msgs) { st = sv; kept = true; } } catch (e) { /* 讀不到就從頭 */ }
      if (!kept && !old.confirmed) ['done', 'summary', 'autoSummary', 'card', 'next_step', 'editing', 'code'].forEach(function (n) { if (old[n] !== undefined) st[n] = old[n]; });   /* 等著確認的那一句不能不見 */
      if (unit === 'W14') carryW14(st, env, LK);
      prevEl = buildPrev();
    }
    function paint() {
      log.innerHTML = ''; log.appendChild(prevEl); if (open) bubble('a', open);
      st.msgs.forEach(function (m) { bubble(m.w === 's' ? 's' : 'a', m.t, m.at); });
      cnt.textContent = T('已聊 {n} 輪（你說一次、AI 助教回一次＝1 輪）。至少 {m} 輪老師才會評分。').split('{n}').join(st.rounds).split('{m}').join(MINR);
      if (paintProg) paintProg(st.prog, st.confirmed);
      if (st.done && !st.confirmed) showSummary();
      else if (unit === 'W14' && !st.confirmed && st.prog && st.prog.card) showWrap(true);
      else if (!st.confirmed && !st.editing && (st.rounds >= MINR || (paintProg && st.prog && st.prog.ready && !st.progCarried))) showWrap();
      paintHints();
      if (st.confirmed) { paintCard(); var mo = document.createElement('p'); mo.className = 'note'; mo.textContent = T('還想繼續聊你的點子？接著在上面的框裡寫就好，助教會繼續問你。'); sum.appendChild(mo); }
    }
    function paintHints() {
      hintBox.innerHTML = '';
      if (st.confirmed || st.done || st.editing) return;
      var stp = forced || (st.rounds === 0 ? curStep() : 0), hs = stp ? stepHintsOf(env, unit, stp) : []; if (!hs.length) hs = hintsOf(env, unit, st.rounds); if (!hs.length) return;
      var p = document.createElement('p'); p.className = 'note'; p.textContent = (stp && stepHintsOf(env, unit, stp).length) ? T('你在第 {n} 步。不知道怎麼說，點下面一句（會放進輸入框），改成你自己的話再送出。').split('{n}').join(stp) : T('不知道怎麼說？點一個填空句放進輸入框，把＿＿換成你自己的話再送出。'); hintBox.appendChild(p);
      var row = document.createElement('div'); row.className = 'hb';
      hs.forEach(function (h) { var b = document.createElement('button'); b.type = 'button'; b.className = 'h'; b.textContent = T(h); b.onclick = function () { inp.value = h; inp.focus(); }; row.appendChild(b); });
      hintBox.appendChild(row);
    }
    function paintCard() {
      sum.innerHTML = '';
      var cd = st.card || {}, cell = function (k) { return (cd[k] || {}).text || ''; }, clr = function (k) { return (cd[k] || {}).state === 'clear'; };
      var card = document.createElement('div'); card.className = 'rc'; card.setAttribute('role', 'group');
      var h = document.createElement('h4'); h.textContent = T('助教結果卡（本週討論已完成）'); card.appendChild(h);
      function sec(title) { var b = document.createElement('b'); b.textContent = title; b.style.cssText = 'display:block;margin-top:8px'; card.appendChild(b); }
      function line(l, v) { if (!v) return; var d = document.createElement('div'); d.style.cssText = 'font-size:15px;line-height:1.55;margin:2px 0'; d.textContent = l + '：' + v; card.appendChild(d); }
      var LBS = { W12: ['你交給 AI 的是哪張畫面、哪個樣板', 'AI 做出來哪裡和你的畫面不像', '你下了什麼指令去修', '你加了哪個互動、拿掉哪個', '規則有沒有被偷改、你怎麼檢查', '下一步要修哪一處'],
        W13: ['你選了哪一款、為什麼', '你改了哪幾格', '套用後玩出來，哪裡和你想的不一樣', '你想再加一個什麼（延伸）', '沒改成的格子或卡住的地方', '改動句（一句話）'] };
      // W12 起：涵蓋格 ●◐○ N／6＋共聊幾輪＋沒涵蓋的格一句提示（不阻擋確認）
      if (unit !== 'W11') {
        var KEYS = ['base', 'moment', 'loop', 'tainan', 'winlose', 'screens'];
        var LB = LBS[unit];
        if (LB) {
          var sy = { clear: '●', vague: '◐', empty: '○' }, got = 0, bar = '', rest = [];
          KEYS.forEach(function (k, i) { var s2 = (cd[k] || {}).state || 'empty'; if (s2 === 'clear') got++; else rest.push(LB[i]); bar += sy[s2] || '○'; });
          sec(T('這次討論涵蓋了哪幾格'));
          var cv = document.createElement('div'); cv.className = 'cov'; cv.style.cssText = 'font-size:16px;line-height:1.6'; cv.textContent = bar + '　' + got + '／6　' + T('共聊 {n} 輪').split('{n}').join(st.rounds); card.appendChild(cv);
          rest.forEach(function (r) { var d = document.createElement('div'); d.style.cssText = 'font-size:14px;line-height:1.5;opacity:.85'; d.textContent = T('還可以聊：') + T(r); card.appendChild(d); });
        }
      }
      if (unit === 'W14') {   // W14：四件事（和學習單「完成怎麼算」一致）
        var snap = st.cardSnap || { items: (st.prog || {}).items, cells: st.card }, cells = snap.cells || {};
        sec(T('你講到的四件事'));
        var said = null; if (st.result && st.result.fields) { said = {}; st.result.fields.forEach(function (f) { if (f) said[f.key] = f.text || ''; }); }
        PG_ITEMS.forEach(function (x) {
          var v = snap.items ? progOf({ items: snap.items }).items[x[0]] : null;
          var txt = said ? said[x[0]] || '' : (cells[x[0]] || {}).text || (cells[W14_CELL[x[0]]] || {}).text || '';
          var d = document.createElement('div'); d.className = 'w14row'; d.style.cssText = 'font-size:15px;line-height:1.55;margin:4px 0';
          var h4w = document.createElement('div'); h4w.textContent = (v == null ? '・' : PG_STATE[v][0] + ' ') + T(x[1]) + (v == null ? '' : '（' + T(PG_STATE[v][1]) + '）'); d.appendChild(h4w);
          if (txt) { var q = document.createElement('div'); q.style.cssText = 'opacity:.85;padding-left:1.4em'; q.textContent = txt; d.appendChild(q); }
          card.appendChild(d);
        });
        line(T('你確認的那一句'), st.summary);
      } else {
      sec(T('AI 助教看到的提案（用你自己的話）'));
      if (LBS[unit]) {   // W12／W13：六格用該週的意思顯示，不用 W11 的「最好玩的一刻／台南的東西／及格線」
        line(T('一句話說你的遊戲'), st.summary); line(T(LBS[unit][1]), cell('moment')); line(T(LBS[unit][3]), cell('tainan'));
      } else {
      line(T('一句話說你的遊戲'), st.summary); line(T('最好玩的一刻'), cell('moment')); line(T('台南的東西，在遊戲裡變成'), cell('tainan'));
      sec(T('這週的及格線（AI 助教看到的）'));
      [[T('3 個遊戲畫面'), clr('screens')], [T('一句話說你的遊戲'), !!st.summary], [T('一個台南的東西'), clr('tainan')]].forEach(function (r) {
        var d = document.createElement('div'); d.style.cssText = 'font-size:15px;line-height:1.7'; d.textContent = (r[1] ? '✓ ' : '－ ') + r[0] + (r[1] ? '' : T('（還缺）')); card.appendChild(d);
      });
      }
      }
      if (st.next_step && unit !== 'W14') { sec(T('下一步建議')); var ns = document.createElement('div'); ns.style.cssText = 'font-size:15px;line-height:1.55'; ns.textContent = st.next_step; card.appendChild(ns); }
      var meta = document.createElement('dl'), rows = [[T('完成碼'), st.code || '—'], [T('完成時間'), st.at || '']];
      rows.forEach(function (r) { var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = r[0]; dd.textContent = r[1]; if (r[0] === T('完成碼')) dd.className = 'code'; meta.appendChild(dt); meta.appendChild(dd); });
      meta.style.marginTop = '8px'; card.appendChild(meta);
      var tag = document.createElement('p'); tag.className = 'tag'; tag.textContent = T('AI 助教不打分數，但討論會被評分、老師會讀。'); card.appendChild(tag);
      var sub = unit === 'W14' && st.result && st.result.submit;
      var tip = document.createElement('p'); tip.className = 'note'; if (sub && sub.length) tip.style.whiteSpace = 'pre-line'; tip.textContent = sub && sub.length ? [T('這週作業要交兩樣')].concat(sub.map(function (x, i) { return (i + 1) + '. ' + T(x); })).join('\n') : unit === 'W14' ? T('請把換皮後的 AI Studio 專案連結（Public＋打開對話紀錄）和這個完成碼一起交到這週的作業。畫面上只有完成碼，不會顯示你的編號。') : T(unit === 'W11' ? '請把這張「助教結果卡」截圖，連同你的 Figma 連結交到 flipclass 的 W11-2。畫面上只有完成碼，不會顯示你的編號。想讓老師更快看到作品，也可以把 Figma 連結貼在上面的輸入框，送給 AI 助教（選填）。' : '請把這張「助教結果卡」截圖，連同你的 Figma 連結交到 flipclass 的 W11-2。畫面上只有完成碼，不會顯示你的編號。想讓老師更快看到作品，也可以把 Figma 連結貼在上面的輸入框，送給 AI 助教（選填）。'.replace('W11-2', unit)); card.appendChild(tip);
      sum.appendChild(card);
    }
    function showWrap(fetchCard) {   // fetchCard：別台裝置拿過卡；按同一顆鈕，後端回同一組完成碼
      var b = document.createElement('button'); b.type = 'button'; b.className = 'g'; b.id = 'tk-wrap'; b.textContent = T('對，就這樣');
      var hint = document.createElement('span'); hint.className = 'note'; hint.style.marginLeft = '8px'; hint.textContent = T(fetchCard ? '這週你已經拿過結果卡，按這個再顯示完成碼。' : '聊夠了，按這個，AI 助教把你剛剛說的整理成一句話。');
      var row = document.createElement('div'); row.className = 'row'; row.appendChild(b); row.appendChild(hint); sum.innerHTML = ''; sum.appendChild(row);
      b.onclick = function () { inp.value = T('我想整理了，請幫我整理成一句話。').split(' / ')[0]; btn.onclick(); };
    }
    function showSummary() {
      sum.innerHTML = '<div class="sumbox"><b id="tk-sh"></b><div id="tk-s"></div><div class="row"><button type="button" id="tk-ok"></button><button type="button" class="g" id="tk-ed"></button></div></div>';
      $('tk-sh').textContent = T('AI 助教把你剛剛說的整理成一句話：'); $('tk-ok').textContent = T('對，就這樣'); $('tk-ed').textContent = T('我改一下');
      $('tk-s').textContent = st.summary;
      $('tk-ok').onclick = function () { confirmIt(st.summary); };
      $('tk-ed').onclick = function () { inp.value = st.summary; inp.focus(); msg.textContent = T('改好後按「送出」，結果卡就會用你改的版本。'); st.editing = true; };
      if (unit === 'W13') setTimeout(function () { try { $('tk-ok').scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* 捲不動也沒關係 */ } }, 80);
    }
    function showRequest() {
      var box = $('tk-req'); if (!box) { box = document.createElement('div'); box.id = 'tk-req'; box.className = 'row'; msg.parentNode.insertBefore(box, msg); }
      box.innerHTML = ''; var b = document.createElement('button'); b.type = 'button'; b.textContent = T('申請多聊幾輪');
      b.onclick = function () { b.disabled = true; roll(); put('talk', '__REQUEST_MORE__').then(function () { box.innerHTML = ''; var n = document.createElement('span'); n.className = 'note'; n.textContent = T('申請已送出，老師看到之後會回覆你。'); box.appendChild(n); }).catch(function () { b.disabled = false; msg.textContent = T('現在送不出去，過一下再按一次。'); }); };
      box.appendChild(b);
    }
    function put(kind, text) {
      var at = sess, id = qid(), url = function (n) { return base + '/ctalk/' + (n === 'talkq' ? 'q' : 'a') + '/' + encodeURIComponent(at) + '/' + encodeURIComponent(env) + '/' + id + '.json' + qs; };
      return fetch(url('talkq'), { method: 'PUT', body: JSON.stringify({ t: { '.sv': 'timestamp' }, unit: unit, text: text, kind: kind }), headers: { 'Content-Type': 'application/json' } }).then(function (r) {
        if (!r.ok) throw new Error('put-' + r.status);
        var t0 = Date.now();
        return new Promise(function (res, rej) {
          (function poll() {
            if (Date.now() - t0 > TIMEOUT) return rej(new Error('timeout'));
            fetch(url('talka')).then(function (g) { return g.ok ? g.json() : null; }).then(function (a) { if (a && a.say) res(a); else setTimeout(poll, 1200); }).catch(function () { setTimeout(poll, 1500); });
          })();
        });
      });
    }
    function confirmIt(text) {
      roll(); btn.disabled = true; msg.textContent = T('記下中…');
      put('confirm', text).then(function (a) { if (a && a.limited) { btn.disabled = false; msg.style.whiteSpace = 'pre-line'; msg.textContent = a.say; paint(); return; } if (a && a.prog) { st.prog = a.prog; st.progAt = Date.now(); st.progCarried = false; } if (unit === 'W14') { st.cardSnap = { items: (st.prog || {}).items, cells: st.card }; if (a && a.result) st.result = a.result; } st.confirmed = true; st.edited = (text !== st.autoSummary); st.summary = text; st.editing = false; st.at = stampNow(); try { var fm = st.msgs.filter(function (m) { return m.w === 's'; })[0]; localStorage.setItem('ct_pf_' + env, JSON.stringify({ unit: unit, mine: text, feel: fm ? String(fm.t).slice(0, 100) : '', t: Date.now() })); if (window.CT_HOOK && window.CT_HOOK.prefill) window.CT_HOOK.prefill(); } catch (e) { /* 預填失敗不影響結果卡 */ } btn.disabled = false; inp.disabled = false; if (a && a.code) { st.code = a.code; try { localStorage.setItem('ct_code_' + unit, a.code); } catch (e) { /* 存不下照樣可用 */ } } save(); msg.textContent = ''; paint(); })
        .catch(function () { msg.textContent = T('現在送不出去，過一下再按一次。'); btn.disabled = false; });
    }
    btn.onclick = function () {
      var text = inp.value.trim();
      if (!text) { msg.textContent = T('先寫一兩句再送出。'); return; }
      roll();
      if (st.editing) { confirmIt(text); inp.value = ''; return; }
      btn.disabled = true; inp.disabled = true; msg.textContent = T('AI 助教想一下…（最多等 1 分半）');
      st.msgs.push({ w: 's', t: text, at: Date.now() }); inp.value = ''; forced = 0; paint(); save(); hintBox.innerHTML = '';
      put('talk', text).then(function (a) {
        if (a.limited) {   /* 限速或舊頁面：這句沒有送成，不算輪數，字留在框裡 */
          st.msgs.pop(); inp.value = text; btn.disabled = false; inp.disabled = false; save(); paint();
          msg.style.whiteSpace = 'pre-line'; msg.textContent = a.say; return;
        }
        st.msgs.push({ w: 'a', t: a.say, at: Date.now() }); if (!a.rule && !a.capped) st.rounds = a.n || (st.rounds + 1);
        if (a.code) { st.code = a.code; try { localStorage.setItem('ct_code_' + unit, a.code); } catch (e) { /* 沒存成也沒關係 */ } }
        if (a.prog) { st.prog = a.prog; st.progAt = Date.now(); st.progCarried = false; }
        if (unit === 'W14' && a.result) { st.result = a.result; if (a.prog && a.prog.card && !st.confirmed) { st.confirmed = true; st.done = false; st.editing = false; st.summary = a.result.summary || ''; st.code = a.result.code || st.code; st.at = String(a.result.at || '').slice(0, 16); st.cardSnap = { items: a.prog.items, cells: st.card }; } }   /* 別的場次／裝置已經拿過卡 */
        if (a.card) st.card = a.card; if (a.granted != null) st.granted = a.granted;
        if (a.done && !st.confirmed) { st.done = true; st.summary = a.summary || ''; st.autoSummary = st.summary; st.next_step = a.next_step || ''; }
        if (a.capped) showRequest();
        if (DOCK) DOCK.setPause(false);
        save(); msg.textContent = ''; btn.disabled = false; inp.disabled = false; paint(); inp.focus();
      }).catch(function (e) {
        if (DOCK) DOCK.setPause(true);
        st.msgs.pop(); inp.value = text; save(); paint();
        msg.textContent = e && e.message === 'timeout' ? T('AI 助教這會兒沒有回。你寫的字還在框裡，過一下再按送出。') : T('現在送不出去。你寫的字還在框裡，過一下再按送出。');
        btn.disabled = false; inp.disabled = false;
      });
    };
    paint();
    if (unbound) {
      inp.disabled = true; btn.disabled = true; msg.textContent = '';
      if (DOCK) DOCK.setLock(T('你還沒綁定編號，AI 助教先鎖住。請按頁面右上角的編號鈕（或重新整理頁面），登入並輸入編號。綁好就能聊了。'));
      hintBox.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
      var iv = setInterval(function () { var e = parseInt(localStorage.getItem('designjam_env'), 10); if (isFinite(e)) { clearInterval(iv); if (DOCK) DOCK.setLock(''); mount(el, DOCK); } }, 2000);
    }
    APIREF.a = { ask: function (n, title) { forced = n; if (DOCK) DOCK.setCtx('第 ' + n + ' 步：' + title); paintHints(); } };
    var tmr = null; window.addEventListener('scroll', function () { if (st.rounds !== 0 || st.confirmed) return; clearTimeout(tmr); tmr = setTimeout(paintHints, 250); }, { passive: true });
  }
  window.CT_TALK = { mount: mount, _sessKey: sessKey, _courseOf: courseOf };
  function auto() {
    var el = $('talkMount'); if (!el || !window.TA_DOCK) return;
    css();
    var unit = el.getAttribute('data-unit') || 'W11';
    var env0 = parseInt(localStorage.getItem('designjam_env'), 10); ID = idOn(env0);
    var DK = window.TA_DOCK.create({}), holder = document.createElement('div'), mounted = false;
    if (DK.relabel) DK.relabel(T);
    holder.setAttribute('data-unit', unit); DK.body.appendChild(holder);
    function ensure() { if (!mounted) { mounted = true; mount(holder, DK); } }
    DK.onOpen = function () { ensure(); if (!APIREF.a || !DK.panel.querySelector('#ta-ctx').textContent) DK.setCtx(T('目前在：第 {n} 步').split('{n}').join(curStep() || 1)); };
    el.innerHTML = '<p class="note">' + esc(T('右下角的「問AI助教」，還沒綁定編號也能先打開看看。')) + '</p><button type="button" id="tk-open" style="min-height:44px;padding:6px 18px;border-radius:999px;border:1px solid var(--accent);background:var(--accent);color:#fff;font:inherit;cursor:pointer">' + esc(T('打開「問AI助教」')) + '</button>';
    $('tk-open').onclick = function () { DK.open(true); };
    // 每一步旁邊的「問AI助教」小鈕＋給每一步一個可以被連結的 id
    document.querySelectorAll('details.stage').forEach(function (d) {
      var sn = d.querySelector('.sn'), n = sn ? parseInt(sn.textContent, 10) : 0, sb = d.querySelector('.sb'); if (!n || !sb) return;
      if (!d.id) d.id = 'step' + n;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'askbtn'; b.textContent = T('問AI助教');
      b.onclick = function () { ensure(); DK.open(true); var t = d.querySelector('.st2'); if (APIREF.a) APIREF.a.ask(n, t ? t.textContent : ''); };
      sb.insertBefore(b, sb.firstChild);
    });
    window.CT_TALK_OPEN = function () { DK.open(true); };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
