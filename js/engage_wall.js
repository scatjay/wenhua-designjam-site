/* teacher.html「W14 投入狀況」分頁：方格牆＋可由 ctalk/sum 算出的監控指標。
   資料：ctalk/sum/{場次}/{信封編號}（助教代理程式鏡射的去文字摘要）；W14 投入狀態在 u.W14.eng（cur/ts/n/subs/miss），結果卡在 u.W14.res。
   只監聽所選場次那一個節點；沿用 teacher.html 已初始化的 firebase／登入（存取控制由 Firebase 規則負責）。唯讀。
   ?demo=1 → 假資料，完全不碰 Firebase。入口：window.loadEng()（切到分頁時）、window.stopEng()（切走時）。 */
(function () {
  'use strict';
  function range(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  var COURSES = { '47602': { name: '文化遊戲松', ids: range(1, 52) }, '46582': { name: '遊戲設計學', ids: range(101, 130) } };
  var TESTIDS = range(55, 60);
  var DEMO = /[?&]demo=1\b/.test(location.search);
  var STALE_MS = 10 * 60 * 1000, MIN_SUB = 5;
  var ST = { ok: { t: '正常', ic: '●' }, impatient: { t: '不耐煩', ic: '!' }, low: { t: '投入不足', ic: '▽' }, none: { t: '還沒開始', ic: '○' }, card: { t: '已拿卡', ic: '★' } };
  var ORDER = ['ok', 'impatient', 'low', 'none', 'card'];
  var CV = { ok: '--eg-ok', impatient: '--eg-imp', low: '--eg-low', none: '--eg-none', card: '--eg-card' };
  var MISSTXT = { swap: '換了哪幾塊', diff: '換前換後差在哪', why: '為什麼這樣換', proof: '截圖或作品證據' };
  var MISSTIP = { swap: '先問他這次換了哪幾塊', diff: '先看他截圖裡哪裡變了', why: '問他為什麼這樣換，說一句就好', proof: '請他補一張截圖或作品當證據' };
  var MISSKEYS = ['swap', 'diff', 'why', 'proof'];
  var CELLS = [['base', '你換的是哪一款'], ['moment', '換了（或骰到）哪幾塊、猜看起來會怎樣'], ['loop', 'AI Studio 玩一局，哪裡跟猜的不一樣'],
               ['tainan', '留哪一塊、換掉哪一塊、為什麼'], ['winlose', '下週想補哪個美術'], ['screens', '外觀跟哪個台南的東西最搭（選填）']];
  var WEEKS = ['W11', 'W12', 'W13', 'W14', 'W15', 'W16'];

  var S = { course: '47602', sess: '', data: {}, prev: {}, streak: {}, lastTs: {}, dismissed: {}, alertSeen: {}, sel: null,
            sound: false, ref: null, firstLoad: true, demoTimer: null, rows: null, built: false, tick: null, authUn: null };
  function $(i) { return document.getElementById(i); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function pad(n) { return ('0' + n).slice(-2); }
  function parseTs(v) {
    if (v == null || v === '') return 0;
    if (typeof v === 'number') return v < 1e11 ? v * 1000 : v;
    var m = /^(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d):(\d\d)/.exec(String(v));
    if (m) return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime();
    var t = Date.parse(v); return isNaN(t) ? 0 : t;
  }
  function hms(ms) { if (!ms) return '—'; var d = new Date(ms); return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }
  function missList(m) {
    var a = Array.isArray(m) ? m : (m && typeof m === 'object' ? Object.keys(m).map(function (k) { return m[k]; }) : []), out = [];
    a.forEach(function (v, i) { if (typeof v === 'string' && MISSTXT[v]) out.push(v); else if ((v === true || v === 1) && MISSKEYS[i]) out.push(MISSKEYS[i]); });
    return out;
  }
  function median(a) { if (!a.length) return null; a = a.slice().sort(function (x, y) { return x - y; }); var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  function ids() { var l = COURSES[S.course].ids.slice(); if (DEMO) l = l.concat(TESTIDS); return l; }
  function isTest(id) { return COURSES[S.course].ids.indexOf(id) < 0; }
  function wk(raw, w) { return (raw && raw.u && raw.u[w]) || {}; }

  function norm(env, raw) {
    var u = wk(raw, 'W14'), e = u.eng || {}, n = e.n || {};
    var started = (+u.n || 0) > 0 || !!e.cur, res = !!u.res, cur = e.cur;
    var status = res ? 'card' : (!started ? 'none' : (ST[cur] ? cur : 'ok'));
    var engTs = parseTs(e.ts);
    return { env: env, status: status, cur: cur, res: res, started: started, ts: engTs, last: Math.max(engTs, parseTs(raw && raw.last)),
             rounds: +u.n || 0, n: { ok: +n.ok || 0, impatient: +n.impatient || 0, low: +n.low || 0 }, subs: +e.subs || 0, miss: missList(e.miss), raw: raw || {} };
  }

  /* ---------- 骨架（第一次打開分頁時建一次） ---------- */
  function build() {
    if (S.built) return; S.built = true;
    $('tabEng').innerHTML =
      '<div class="egctl">' +
      '<label>課程 <select id="egCourse"><option value="47602">47602 文化遊戲松（1–52）</option><option value="46582">46582 遊戲設計學（101–130）</option></select></label>' +
      '<label>日期 <input type="date" id="egDate"></label>' +
      '<label>時段 <select id="egHalf"><option value="am">上午 am</option><option value="pm">下午／晚上 pm</option></select></label>' +
      '<button type="button" class="egb" id="egSound" aria-pressed="false">提示音：關</button>' +
      '<button type="button" class="egb" id="egTheme">本分頁亮／暗</button></div>' +
      '<div class="egmeta"><span id="egSess"></span><span id="egConn"></span></div>' +
      '<div class="egbox" id="egGate" hidden></div>' +
      '<div class="egalerts" id="egAlerts" aria-live="polite"></div>' +
      '<div class="egbox"><div class="egstack" id="egStack" role="img" aria-label="各狀態人數"></div><div class="eglegend" id="egLegend"></div><div class="egprog" id="egProg"></div></div>' +
      '<div class="eglayout"><div class="egwall" id="egWall"></div><aside class="egside" id="egSide" hidden><button type="button" class="egb egx" id="egSideX" aria-label="關閉">×</button><div id="egSideBody"></div></aside></div>' +
      '<div id="egMetrics"></div>';
    var now = new Date();
    $('egDate').value = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    $('egHalf').value = (now.getHours() * 60 + now.getMinutes()) < 12 * 60 + 30 ? 'am' : 'pm';
    ['egCourse', 'egDate', 'egHalf'].forEach(function (id) { $(id).addEventListener('change', start); });
    $('egWall').addEventListener('click', function (e) { var b = e.target.closest('.egcell'); if (!b) return; S.sel = +b.getAttribute('data-env'); render(); });
    $('egWall').addEventListener('animationend', function (e) { e.target.classList.remove('flash'); });
    $('egSideX').addEventListener('click', function () { S.sel = null; $('egSide').hidden = true; render(); });
    $('egAlerts').addEventListener('click', function (e) { var k = e.target.getAttribute('data-dis'); if (k) { S.dismissed[k] = 1; drawAlerts(S.rows || []); } });
    $('egSound').addEventListener('click', function () { S.sound = !S.sound; this.textContent = '提示音：' + (S.sound ? '開' : '關'); this.setAttribute('aria-pressed', S.sound); if (S.sound) beep(); });
    $('egTheme').addEventListener('click', function () { var t = $('tabEng'); t.setAttribute('data-theme', t.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); });
  }

  /* ---------- 計算與畫面 ---------- */
  function compute() {
    var now = Date.now(), rows = ids().map(function (id) { return norm(id, S.data[id]); });
    rows.forEach(function (r) {
      var bad = r.status === 'impatient' || r.status === 'low', last = S.lastTs[r.env];
      if (last === undefined) S.streak[r.env] = bad ? (r.n[r.cur] >= 2 ? 2 : 1) : 0;    // 剛打開頁面：用該狀態累計輪數推估已連續幾次
      else if (r.ts && r.ts !== last) S.streak[r.env] = bad ? (S.streak[r.env] || 0) + 1 : 0;
      else if (!bad) S.streak[r.env] = 0;
      S.lastTs[r.env] = r.ts; r.streak = S.streak[r.env] || 0;
      r.stale = r.started && !r.res && r.last && now - r.last > STALE_MS;
    });
    return rows;
  }
  function render() {
    var rows = compute(); S.rows = rows;
    drawWall(rows); drawOverview(rows); drawAlerts(rows); drawMetrics(rows);
    if (S.sel != null) drawSide(rows);
    S.firstLoad = false;
  }
  function drawWall(rows) {
    var w = $('egWall'), html = '';
    rows.forEach(function (r) {
      html += '<button type="button" class="egcell s-' + r.status + (isTest(r.env) ? ' test' : '') + (S.sel === r.env ? ' sel' : '') + '" data-env="' + r.env +
        '" aria-label="編號 ' + r.env + '，' + ST[r.status].t + '，實質輪數 ' + r.subs + ' 之 ' + MIN_SUB + '"><span class="no">' + r.env + '</span><span class="ic" aria-hidden="true">' + ST[r.status].ic +
        '</span><span class="sm">' + r.subs + '/' + MIN_SUB + '</span></button>';
    });
    w.innerHTML = html;
    rows.forEach(function (r) {
      var p = S.prev[r.env];
      if (p !== undefined && p !== r.status) { var c = w.querySelector('[data-env="' + r.env + '"]'); if (c) c.classList.add('flash'); }
      S.prev[r.env] = r.status;
    });
  }
  function drawOverview(rows) {
    var real = rows.filter(function (r) { return !isTest(r.env); }), total = real.length, cnt = {};
    ORDER.forEach(function (k) { cnt[k] = 0; }); real.forEach(function (r) { cnt[r.status]++; });
    $('egStack').innerHTML = ORDER.map(function (k) { return cnt[k] ? '<span style="width:' + (cnt[k] / (total || 1) * 100) + '%;background:var(' + CV[k] + ')" title="' + ST[k].t + ' ' + cnt[k] + '"></span>' : ''; }).join('');
    $('egLegend').innerHTML = ORDER.map(function (k) { return '<span><i style="background:var(' + CV[k] + ')"></i>' + ST[k].ic + ' ' + ST[k].t + ' <b>' + cnt[k] + '</b></span>'; }).join('');
    $('egProg').textContent = '拿卡進度 ' + cnt.card + '／' + total + '（' + Math.round(cnt.card / (total || 1) * 100) + '%）';
  }
  function sugg(r) { return r.miss.length ? MISSTIP[r.miss[0]] : '走過去看他卡在哪'; }
  function drawAlerts(rows) {
    var list = [], cur = {};
    rows.forEach(function (r) {
      if (r.res) return;
      if ((r.status === 'impatient' || r.status === 'low') && r.streak >= 2)
        list.push({ key: r.env + '|' + r.status, cls: r.status === 'low' ? 'low' : '', head: '#' + r.env + ' ' + ST[r.status].t + '（連續 ' + r.streak + ' 次）', tip: sugg(r) });
      if (r.stale)
        list.push({ key: r.env + '|stale', cls: 'stale', head: '#' + r.env + ' 已 ' + Math.floor((Date.now() - r.last) / 60000) + ' 分鐘沒更新', tip: r.miss.length ? sugg(r) : '走過去看看他是不是卡住或離開了' });
    });
    list.forEach(function (a) { cur[a.key] = 1; });
    Object.keys(S.dismissed).forEach(function (k) { if (!cur[k]) delete S.dismissed[k]; });
    var shown = list.filter(function (a) { return !S.dismissed[a.key]; }), fresh = false;
    shown.forEach(function (a) { if (!S.alertSeen[a.key]) fresh = true; });
    S.alertSeen = cur;
    $('egAlerts').innerHTML = shown.map(function (a) {
      return '<div class="egal ' + a.cls + '" role="status"><b>' + esc(a.head) + '</b><span class="msg">建議：' + esc(a.tip) + '</span><button type="button" data-dis="' + esc(a.key) + '" aria-label="關閉這一條">×</button></div>';
    }).join('');
    if (fresh && S.sound && !S.firstLoad) beep();
  }
  function drawSide(rows) {
    var r = rows.filter(function (x) { return x.env === S.sel; })[0]; if (!r) return;
    var miss = r.miss.length ? '還差：<ul style="margin:2px 0 0 18px;padding:0">' + r.miss.map(function (k) { return '<li>' + MISSTXT[k] + '</li>'; }).join('') + '</ul>' : (r.started ? '四項都齊了' : '—');
    $('egSideBody').innerHTML = '<h3>#' + r.env + '　' + ST[r.status].ic + ' ' + ST[r.status].t + '</h3><dl style="margin:0">' +
      '<dt>實質回答輪數</dt><dd>' + r.subs + '／' + MIN_SUB + '（對話共 ' + r.rounds + ' 輪）</dd>' +
      '<dt>各狀態輪數</dt><dd>正常 ' + r.n.ok + '　不耐煩 ' + r.n.impatient + '　投入不足 ' + r.n.low + '</dd>' +
      '<dt>四項檢核</dt><dd>' + miss + '</dd>' +
      '<dt>最近判定時間</dt><dd>' + hms(r.ts) + (r.stale ? '（超過 10 分鐘沒更新）' : '') + '</dd>' +
      '<dt>結果卡</dt><dd>' + (r.res ? '已拿到' : '還沒') + '</dd></dl>';
    $('egSide').hidden = false;
  }
  function beep() {
    try { var C = window.AudioContext || window.webkitAudioContext, c = new C(), o = c.createOscillator(), g = c.createGain();
      o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(c.destination); o.start(); setTimeout(function () { o.stop(); c.close(); }, 220); } catch (e) {}
  }

  /* ---------- 監控指標（對應本機 /w14 頁中，能由 ctalk/sum 算出的部分） ---------- */
  function idList(a) { return a.length ? a.map(function (x) { return '#' + x; }).join('、') : '<span style="color:var(--ink-soft)">沒有</span>'; }
  function drawMetrics(rows) {
    var real = rows.filter(function (r) { return !isTest(r.env); }), now = Date.now();
    var u14 = function (r) { return wk(r.raw, 'W14'); }, u13 = function (r) { return wk(r.raw, 'W13'); };
    var talk14 = real.filter(function (r) { return (+u14(r).n || 0) > 0; });
    var subsOf = function (r) { return +((u14(r).eng || {}).subs) || 0; };   // 實質回答輪數（與結果卡門檻 MIN_SUB 一致）
    var full3 = talk14.filter(function (r) { return subsOf(r) >= MIN_SUB; });
    var done14 = real.filter(function (r) { return u14(r).res; });
    var talk13 = real.filter(function (r) { return (+u13(r).n || 0) > 0; });
    var only13 = talk13.filter(function (r) { return !((+u14(r).n || 0) > 0); });
    var both = talk13.filter(function (r) { return (+u14(r).n || 0) > 0; });
    var only14 = talk14.filter(function (r) { return !((+u13(r).n || 0) > 0); });
    var envs = function (a) { return a.map(function (r) { return r.env; }); };
    var out = Object.keys(S.data).map(Number).filter(function (e) { return COURSES[S.course].ids.indexOf(e) < 0 && e !== 53 && e !== 54 && !(DEMO && TESTIDS.indexOf(e) >= 0); });
    var h = '<h2 class="egh">現況（由 ctalk/sum 現算）</h2><div class="egk">' +
      [[talk14.length, 'W14 有對話'], [full3.length, '實質回答滿 ' + MIN_SUB + ' 輪'], [done14.length, '拿到結果卡'], [only13.length, 'W13 有聊、W14 還沒'],
       [real.filter(function (r) { return u14(r).fig; }).length, '貼過 Figma 連結']].map(function (x) { return '<div><b>' + x[0] + '</b><span style="font-size:13px;color:var(--ink-soft)">' + x[1] + '</span></div>'; }).join('') + '</div>' +
      (out.length ? '<div style="font-size:12px;color:var(--ink-soft);margin:0 0 6px">有資料但超出本班發放範圍、未計入的編號：' + out.map(function (x) { return '#' + x; }).join('、') + '</div>' : '');
    h += '<h2 class="egh">現在可以過去看誰</h2><div class="egscroll"><table class="egtbl"><tr><th>情況</th><th>人數</th><th>編號</th></tr>';
    var cases = [
      ['聊過、超過 10 分鐘沒動、還沒拿結果卡', talk14.filter(function (r) { return !r.res && r.last && now - r.last > STALE_MS; })],
      ['開口了但實質回答不到 ' + MIN_SUB + ' 輪', talk14.filter(function (r) { return !r.res && subsOf(r) < MIN_SUB; })],
      ['實質回答滿 ' + MIN_SUB + ' 輪、還沒按「對，就這樣」', full3.filter(function (r) { return !r.res; })],
      ['有拿到規則句（模型沒回成或超過上限）', talk14.filter(function (r) { return +u14(r).rule > 0; })],
      ['上週（W13）有聊、這週還沒開口', only13]];
    cases.forEach(function (c) { var e = envs(c[1]); h += '<tr><td>' + c[0] + '</td><td><b>' + e.length + '</b></td><td>' + idList(e) + '</td></tr>'; });
    h += '</table></div>';
    h += '<h2 class="egh">W14 討論卡的格子（每人取最後一輪判定）</h2><div class="egscroll"><table class="egtbl"><tr><th>格子</th><th>清楚</th><th>模糊</th><th>空白</th><th></th></tr>';
    CELLS.forEach(function (c) {
      var k = { c: 0, v: 0, e: 0 };
      talk14.forEach(function (r) { var s = (u14(r).cells || {})[c[0]] || 'e'; k[s] = (k[s] || 0) + 1; });
      var n = talk14.length || 1;
      h += '<tr><td>' + esc(c[1]) + '</td><td>' + k.c + '</td><td>' + k.v + '</td><td>' + k.e + '</td><td><div class="egbar"><i style="width:' + k.c / n * 100 + '%;background:var(--eg-ok)"></i><i style="width:' + k.v / n * 100 + '%;background:#d9a93a"></i></div></td></tr>';
    });
    h += '</table></div><div style="font-size:12px;color:var(--ink-soft);margin:4px 0 0">格子順序依助教卡片欄位（' + CELLS.map(function (c) { return c[0]; }).join('、') + '）對應 W14 的六個問題；狀態是模型判定，只代表聊到哪裡，不代表作品做到哪裡。</div>';
    var m2 = function (a, w) { return median(a.map(function (r) { return +wk(r.raw, w).n || 0; })); };
    h += '<h2 class="egh">同一編號的延續（W13 → W14）</h2><div class="egscroll"><table class="egtbl"><tr><th></th><th>人數</th><th>編號</th></tr>' +
      '<tr><td>W13、W14 都有聊</td><td><b>' + both.length + '</b>／W13 的 ' + talk13.length + '</td><td>' + idList(envs(both)) + '</td></tr>' +
      '<tr><td>只有 W13</td><td><b>' + only13.length + '</b></td><td>' + idList(envs(only13)) + '</td></tr>' +
      '<tr><td>只有 W14</td><td><b>' + only14.length + '</b></td><td>' + idList(envs(only14)) + '</td></tr></table></div>' +
      '<div style="font-size:12px;color:var(--ink-soft);margin:4px 0 0">兩週都有聊的人：輪數中位 ' + (both.length ? m2(both, 'W13') + ' → ' + m2(both, 'W14') : '— → —') +
      '；有結果卡 ' + both.filter(function (r) { return u13(r).res; }).length + ' → ' + both.filter(function (r) { return u14(r).res; }).length + ' 人。W14 進行中，不能和已結束的 W13 直接比。</div>';
    h += '<h2 class="egh">各週對話量</h2><div class="egscroll"><table class="egtbl"><tr><th>週</th><th>有對話人數</th><th>總輪數</th><th>滿 ' + MIN_SUB + ' 輪（W14 以實質回答計）</th><th>拿到結果卡</th></tr>';
    WEEKS.forEach(function (w) {
      var t = real.filter(function (r) { return (+wk(r.raw, w).n || 0) > 0; });
      h += '<tr><td>' + w + '</td><td>' + t.length + '</td><td>' + t.reduce(function (a, r) { return a + (+wk(r.raw, w).n || 0); }, 0) + '</td><td>' +
        t.filter(function (r) { return (w === 'W14' ? subsOf(r) : +wk(r.raw, w).n) >= MIN_SUB; }).length + '</td><td>' + real.filter(function (r) { return wk(r.raw, w).res; }).length + '</td></tr>';
    });
    h += '</table></div>' +
      '<div class="egbox" style="margin-top:12px;font-size:13px;color:var(--ink-soft)">這頁沒有、只能看老師電腦的本機監控頁（<a href="http://127.0.0.1:8821/w14" target="_blank" rel="noopener">127.0.0.1:8821/w14</a>）：' +
      '助教被要求引用上週原句（prior_ref）與是否真的引用、退路分布（fallback_used：縮小問題／接住挫折）、走過退路的編號。這些只存在本機 jsonl，沒有鏡射到 ctalk/sum。</div>';
    $('egMetrics').innerHTML = h;
  }

  /* ---------- 資料來源 ---------- */
  function sessKey() { return S.course + '-' + $('egDate').value.replace(/-/g, '') + $('egHalf').value; }
  function gate(msg) { var g = $('egGate'); g.hidden = !msg; if (msg) g.textContent = msg; }
  function stopSource() {
    if (S.ref) { try { S.ref.off(); } catch (e) {} S.ref = null; }
    if (S.demoTimer) { clearInterval(S.demoTimer); S.demoTimer = null; }
    if (S.authUn) { try { S.authUn(); } catch (e) {} S.authUn = null; }
  }
  function start() {
    S.course = $('egCourse').value; S.sess = sessKey();
    $('egSess').textContent = '場次：' + S.sess + (DEMO ? '（示範假資料）' : '');
    stopSource(); S.data = {}; S.prev = {}; S.streak = {}; S.lastTs = {}; S.dismissed = {}; S.alertSeen = {}; S.sel = null; S.firstLoad = true;
    $('egSide').hidden = true; $('egWall').innerHTML = ''; $('egMetrics').innerHTML = '';
    if (DEMO) return startDemo();
    $('egConn').textContent = '連線中…';
    S.authUn = firebase.auth().onAuthStateChanged(function (u) {
      if (!u) { gate('這個分頁要用老師的 Google 帳號登入才讀得到助教摘要（目前是備援密碼或未登入）。請登出後用 Google 登入。'); $('egConn').textContent = '未登入'; return; }
      gate(''); attach();
    });
  }
  function attach() {
    if (S.ref) return; var sess = S.sess;
    S.ref = firebase.database().ref('ctalk/sum/' + sess);
    S.ref.on('value', function (snap) { if (sess !== S.sess) return; S.data = snap.val() || {}; $('egConn').textContent = '已連線 ' + hms(Date.now()) + '（只監聽此場次）'; render(); },
      function (err) { $('egConn').textContent = '讀取被拒：' + (err && err.code || err); gate('讀取被拒，請確認是用老師的 Google 帳號登入。'); });
  }

  /* ---------- 示範資料 ---------- */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function tsStr(ms) { var d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }
  function mkEng(cur, ago, n, subs, miss, res) {
    var tot = n.ok + n.impatient + n.low, cells = {}, st = ['c', 'v', 'e'];
    CELLS.forEach(function (c) { cells[c[0]] = st[Math.floor(Math.random() * 3)]; });
    var w = { n: tot, cells: cells, res: !!res, rule: 0, fig: Math.random() < 0.2, eng: { cur: cur, ts: tsStr(Date.now() - ago), n: n, subs: subs, miss: miss } };
    return { last: tsStr(Date.now() - ago), u: { W13: { n: 2 + Math.floor(Math.random() * 6), cells: cells, res: Math.random() < 0.6 }, W14: w } };
  }
  function startDemo() {
    $('egConn').textContent = '示範模式：假資料，不連 Firebase';
    var pool = ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'impatient', 'low'], l = ids();
    l.forEach(function (id, i) {
      if (i % 7 === 6) return;
      var c = pool[Math.floor(Math.random() * pool.length)], tot = 1 + Math.floor(Math.random() * 5), n = { ok: tot, impatient: 0, low: 0 };
      if (c !== 'ok') { n.ok = Math.max(0, tot - 2); n[c] = 2; }
      S.data[id] = mkEng(c, Math.floor(Math.random() * 6) * 60000, n, Math.min(5, tot), shuffle(MISSKEYS).slice(0, Math.floor(Math.random() * 4)), i % 9 === 0);
    });
    S.data[l[2]] = mkEng('impatient', 60000, { ok: 1, impatient: 3, low: 0 }, 2, ['diff', 'why']);
    S.data[l[4]] = mkEng('low', 90000, { ok: 1, impatient: 0, low: 2 }, 1, ['proof']);
    S.data[l[5]] = mkEng('ok', 12 * 60000, { ok: 3, impatient: 0, low: 0 }, 3, ['swap']);
    S.data[56] = mkEng('ok', 30000, { ok: 2, impatient: 0, low: 0 }, 2, []);
    S.data[58] = mkEng('impatient', 20000, { ok: 1, impatient: 2, low: 0 }, 1, ['swap', 'diff']);
    render();
    S.demoTimer = setInterval(function () {
      for (var k = 0; k < 3; k++) {
        var id = l[Math.floor(Math.random() * l.length)], o = S.data[id] || mkEng('ok', 0, { ok: 0, impatient: 0, low: 0 }, 0, MISSKEYS.slice());
        var w = o.u.W14, e = w.eng, c = ['ok', 'ok', 'impatient', 'low'][Math.floor(Math.random() * 4)];
        e.cur = c; e.n[c] = (e.n[c] || 0) + 1; w.n = (w.n || 0) + 1; e.subs = Math.min(5, e.subs + (c === 'ok' ? 1 : 0)); e.ts = tsStr(Date.now()); o.last = e.ts;
        if (e.miss.length && c === 'ok') e.miss.shift();
        if (e.subs >= 5 && Math.random() < 0.5) w.res = true;
        S.data[id] = o;
      }
      render();
    }, 2500);
  }

  window.loadEng = function () {
    build();
    if (S.sess) { if (S.tick) return; }
    start();
    if (!S.tick) S.tick = setInterval(function () { var t = $('tabEng'); if (t && !t.hidden && S.rows) render(); }, 30000);   // 沒有新資料時，「超過 10 分鐘」也要能跳出來
  };
  window.stopEng = function () { stopSource(); if (S.tick) { clearInterval(S.tick); S.tick = null; } S.sess = ''; };
  // 還原上次停留的分頁時，teacher.html 的切換程式比本檔先跑，這裡補開一次
  var _t = $('tabEng'); if (_t && !_t.hidden) window.loadEng();
})();
