/* 老師後台：AI 助教用量（12-02 楊老師：用量要整合到整個後台）。
   資料：ctalk/ledger（助教代理程式每 60 秒鏡射；days＝每日帳本、units＝各課各週、envs＝各編號；只有數字，沒有學生原話；只有老師 Google 帳號讀得到）。
   放在「AI 助教」分頁最上面，不動 teacher_w11.js。 */
(function () {
  var FBB = 'https://gen-lang-client-0929530380-default-rtdb.asia-southeast1.firebasedatabase.app';
  var NM = { '47602': '文化遊戲松', '46582': '遊戲設計學' };
  var WK = { W11: 'Figma 單頁企劃', W12: 'Claude 自動企劃與介面編輯', W13: '遊戲玩法積木編輯器', W14: 'Figma 遊戲換皮編輯器', W15: '遊戲美術與出處整理', W16: 'AI Studio 遊戲成品發表' };
  var WD = '日一二三四五六', SEL = { c: '47602', open: false };
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function load() {
    var u = window.firebase && firebase.auth && firebase.auth().currentUser;
    if (!u) return Promise.resolve(null);
    return u.getIdToken().then(function (t) { return fetch(FBB + '/ctalk/ledger.json?auth=' + t, { cache: 'no-store' }); }).then(function (r) { return r.ok ? r.json() : null; });
  }
  function draw(L) {
    var box = document.getElementById('tuUsage'); if (!box) return;
    if (!L) { box.innerHTML = '<div style="font-size:13px;color:var(--ink-soft,#666)">用 Google 帳號登入後才看得到助教用量。</div>'; return; }
    var days = L.days || [], units = L.units || [], envs = L.envs || {}, mx = 1, tot = 0, n = 0;
    days.forEach(function (d) { mx = Math.max(mx, d[2]); tot += d[2]; n += d[1]; });
    var hot = L.pct >= 80;
    var h = '<div style="display:flex;gap:10px;flex-wrap:wrap;margin:0 0 12px">' + [
      ['NT$ ' + (L.today_twd || 0), '今天助教花費（上限 NT$ ' + (L.cap_twd || 0) + '，' + (L.pct || 0) + '%）', hot],
      ['NT$ ' + Math.round(tot), days.length ? days[0][0].slice(5) + ' 起累計' : '累計', false],
      ['NT$ ' + (n ? (tot / n).toFixed(2) : '—'), '平均每次', false]].map(function (x) {
        return '<div style="background:var(--panel,#fff);border:1px solid ' + (x[2] ? 'var(--warn,#b8860b)' : 'var(--line,#ddd)') + ';border-radius:12px;padding:8px 14px;min-width:150px"><div style="font-size:22px;font-weight:800' + (x[2] ? ';color:var(--warn,#b8860b)' : '') + '">' + x[0] + '</div><div style="font-size:12.5px;color:var(--ink-soft,#666)">' + esc(x[1]) + '</div></div>';
      }).join('') + '</div>';
    h += '<details' + (SEL.open ? ' open' : '') + ' id="tuMore"><summary style="cursor:pointer;font-weight:700;margin:0 0 8px">看每天用量、各週、每個編號</summary>';
    h += '<div style="font-size:13.5px;margin:6px 0 4px;font-weight:700">每天（帳本，含備課測試）</div>' + days.slice().reverse().slice(0, 14).map(function (d) {
      var w = WD[new Date(d[0] + 'T12:00:00').getDay()];
      return '<div style="display:grid;grid-template-columns:92px 1fr 130px;gap:8px;align-items:center;font-size:13px;margin:2px 0"><span>' + d[0].slice(5) + '（' + w + '）</span><div><i style="display:block;height:12px;border-radius:3px;background:var(--accent,#0f7d78);width:' + (100 * d[2] / mx).toFixed(1) + '%"></i></div><span>NT$ ' + d[2] + '・' + d[1] + ' 次</span></div>';
    }).join('');
    h += '<div style="font-size:13.5px;margin:12px 0 4px;font-weight:700">各週（只算學生）</div><div style="overflow-x:auto"><table class="w3tbl"><thead><tr><th>課</th><th>單元</th><th>用過的人</th><th>拿到結果卡</th><th>輪數</th><th>每人平均</th><th>約花費</th></tr></thead><tbody>' + units.map(function (u) {
      return '<tr><td>' + esc(NM[u[0]] || u[0]) + '</td><td><b>' + esc(u[1]) + '</b> ' + esc(WK[u[1]] || '') + '</td><td>' + u[2] + '</td><td>' + u[3] + '</td><td>' + u[4] + '</td><td>' + (u[2] ? (u[4] / u[2]).toFixed(1) : '—') + '</td><td>NT$ ' + u[5] + '</td></tr>';
    }).join('') + '</tbody></table></div><div style="font-size:12px;color:var(--ink-soft,#666)">約花費＝當天帳本每次平均 × 輪數。</div>';
    var ks = Object.keys(envs).filter(function (k) { return k.indexOf(SEL.c + '_') === 0; }).sort(function (a, b) { return (+a.split('_')[1]) - (+b.split('_')[1]); });
    h += '<div style="font-size:13.5px;margin:12px 0 4px;font-weight:700">每個編號　<select id="tuC">' + Object.keys(NM).map(function (c) { return '<option value="' + c + '"' + (c === SEL.c ? ' selected' : '') + '>' + NM[c] + '</option>'; }).join('') + '</select></div><div style="overflow-x:auto"><table class="w3tbl"><thead><tr><th>編號</th><th>各週輪數</th><th>共</th><th>約花費</th><th>最後一次</th></tr></thead><tbody>' + (ks.length ? ks.map(function (k) {
      var v = envs[k], uu = v[3] || {};
      return '<tr><td><b>#' + esc(k.split('_')[1]) + '</b></td><td>' + Object.keys(uu).sort().map(function (w) { return esc(w) + ' ' + uu[w]; }).join('　') + '</td><td>' + v[0] + '</td><td>NT$ ' + v[1] + '</td><td>' + esc(v[2]) + '</td></tr>';
    }).join('') : '<tr><td colspan="5">還沒有學生用過</td></tr>') + '</tbody></table></div>';
    h += '<div style="font-size:12px;color:var(--ink-soft,#666);margin-top:6px">更新 ' + (L.t ? new Date(L.t).toLocaleTimeString('zh-TW', { hour12: false }) : '—') + '；助教記得每位同學什麼、對話全文，在老師電腦的本機後台。</div></details>';
    box.innerHTML = h;
    var c = document.getElementById('tuC'); if (c) c.onchange = function () { SEL.c = c.value; draw(L); };
    var m = document.getElementById('tuMore'); if (m) m.ontoggle = function () { SEL.open = m.open; };
  }
  function mount() {
    var tab = document.getElementById('tabW11'); if (!tab || document.getElementById('tuUsage')) return;
    var box = document.createElement('div'); box.id = 'tuUsage';
    box.style.cssText = 'background:var(--panel,#fff);border:1px solid var(--line,#ddd);border-radius:12px;padding:12px 16px;margin:0 0 12px';
    tab.insertBefore(box, tab.firstChild);
    var go = function () { if (!tab.hidden && !document.hidden) load().then(draw).catch(function () { draw(null); }); };
    go(); setInterval(go, 60000);
    new MutationObserver(function () { if (!tab.hidden) go(); }).observe(tab, { attributes: true, attributeFilter: ['hidden'] });
    if (window.firebase && firebase.auth) firebase.auth().onAuthStateChanged(function () { go(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
