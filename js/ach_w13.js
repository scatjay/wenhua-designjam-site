/* W13 成就（12-02 楊老師：這幾週學習單也要設成就系統，鼓勵多投入）。
   只讀這台裝置已有的紀錄：編輯器（wh-engine-v1／versions／blocks）、玩法矩陣（w13mx）、助教（talk_*、ct_code_W13）。不上傳、不計分。 */
(function () {
  var ID = false; /* 12-02 19:33：印尼文只跟著語言切換（body.show-id），不看檔名 */
  function J(k, d) { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } }
  function talks(unit) {
    var r = 0, any = 0;
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^talk_/.test(k) && k.slice(-unit.length - 1) === '_' + unit) { var s = J(k, {}); any = 1; r = Math.max(r, s.rounds || 0); } } } catch (e) {}
    return { r: r, any: any };
  }
  function state() {
    var cb = J('w13combos', {}), nC = 0, nDice = 0, nCopy = 0; Object.keys(cb).forEach(function (k) { nC++; if (cb[k].dice) nDice++; if (cb[k].copy) nCopy++; });
    var vals = J('wh-engine-v1', {}), vers = J('wh-engine-versions-v1', {}), box = J('wh-engine-blocks-v1', []), mx = J('w13mx', {});
    var g = {}, maxEdit = 0, nVer = 0, maxVer = 0, cells = 0, maxStack = 0, copied = 0;
    Object.keys(vals).forEach(function (k) { var n = Object.keys(vals[k] || {}).length; if (n) g[k] = 1; maxEdit = Math.max(maxEdit, n); });
    Object.keys(vers).forEach(function (k) { var n = Object.keys(vers[k] || {}).length; if (n) g[k] = 1; nVer += n; maxVer = Math.max(maxVer, n); });
    Object.keys(mx).forEach(function (k) { var o = mx[k] || {}, n = Object.keys(o).length; if (n) g[k] = 1; cells += n; maxStack = Math.max(maxStack, n); Object.keys(o).forEach(function (b) { if (o[b] >= 2) copied = 1; }); });
    var t13 = talks('W13'), t12 = talks('W12'), t11 = talks('W11');
    return { nC: nC, nDice: nDice, nCopy: nCopy, stackGames: Object.keys(mx).filter(function (k) { return Object.keys(mx[k] || {}).length; }).length, games: Object.keys(g).length, maxEdit: maxEdit, nVer: nVer, maxVer: maxVer, box: box.length, cells: cells, maxStack: maxStack, copied: copied,
             talk: t13.r, card: !!localStorage.getItem('ct_code_W13'), streak: (t11.any || t12.any) && t13.any };
  }
  var A = [
    ['stack', '🧱', '第一疊', '在玩法卡疊過積木', function (s) { return s.cells >= 1; }],
    ['dice', '🎲', '擲骰手', '按過「骰一組」', function (s) { return s.nDice >= 1; }],
    ['c3', '🔀', '三種組合', '試過 3 種不同的積木組合', function (s) { return s.nC >= 3; }],
    ['c5', '🌀', '五種組合', '試過 5 種不同的積木組合', function (s) { return s.nC >= 5; }],
    ['c10', '🌈', '組合狂人', '試過 10 種不同的積木組合', function (s) { return s.nC >= 10; }],
    ['g3', '🎮', '跨三款', '在 3 款遊戲都疊過積木', function (s) { return s.stackGames >= 3; }],
    ['map10', '🗺️', '玩法探險家', '試過的玩法格達 10 格', function (s) { return s.cells >= 10; }],
    ['map30', '🧭', '玩法地圖師', '試過的玩法格達 30 格', function (s) { return s.cells >= 30; }],
    ['cmd', '📋', '帶去 AI Studio', '複製過一疊的指令', function (s) { return s.nCopy >= 1; }],
    ['cmd3', '🚀', '三次實驗', '複製過 3 種不同組合的指令', function (s) { return s.nCopy >= 3; }],
    ['edit', '🔧', '改成我的（選做）', '在玩法卡表格改過遊戲裡的任何一格字', function (s) { return s.maxEdit >= 1; }],
    ['talk', '💬', '聊滿三輪', '和助教聊了 3 輪', function (s) { return s.talk >= 3; }],
    ['card', '🏅', '拿到結果卡', '助教整理成一句、你按了「對，就這樣」', function (s) { return s.card; }]
  ];
  var IDN = { '第一疊': 'Tumpukan pertama', '擲骰手': 'Lempar dadu', '三種組合': '3 kombinasi', '五種組合': '5 kombinasi', '組合狂人': '10 kombinasi', '跨三款': '3 game', '帶去 AI Studio': 'Bawa ke AI Studio', '三次實驗': '3 eksperimen', '改成我的（選做）': 'Ubah (opsional)',  '動手改': 'Mulai ubah', '六格改造': 'Ubah 6 kotak', '三款嚐鮮': 'Coba 3 game', '存了一版': 'Simpan 1 versi', '版本收藏家': 'Kolektor versi', '積木盒': 'Kotak balok', '疊疊樂': 'Tumpuk 3 balok', '玩法探險家': 'Penjelajah 10', '玩法地圖師': 'Pemeta 30', '帶走指令': 'Salin perintah', '聊滿三輪': '3 putaran chat', '拿到結果卡': 'Dapat kartu hasil', '一路走來': 'Konsisten' };
  var css = '#achW13{border:2px solid #c9893a;border-radius:14px;background:linear-gradient(180deg,#fff8ea,#fffdf7);padding:12px 14px;margin:14px 0}#achW13 h3{margin:0 0 4px;font-size:17px;color:#7a4a12}#achW13 .bar{height:10px;border-radius:5px;background:#f0e2c8;overflow:hidden;margin:6px 0 10px}#achW13 .bar i{display:block;height:100%;background:linear-gradient(90deg,#e0a23a,#c9622e)}'
    + '#achW13 .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px}#achW13 .b{border:1px solid #e6d3b0;border-radius:10px;padding:7px 8px;background:#fff;min-width:0}#achW13 .b.off{opacity:.45;filter:grayscale(1)}#achW13 .b b{display:block;font-size:14px}#achW13 .b span{display:block;font-size:12px;color:#6b5a44;line-height:1.35}#achW13 .b .i{font-size:20px}#achW13 .note{font-size:12px;color:#7a6a52;margin-top:8px}'
    + '#achToast{position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:9999;background:#7a4a12;color:#fff;padding:10px 16px;border-radius:999px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.25);max-width:90vw;text-align:center}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function seen() { try { return JSON.parse(localStorage.getItem('achW13_seen') || '{}'); } catch (e) { return {}; } }
  function toast(t) { var d = document.createElement('div'); d.id = 'achToast'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3200); }
  var box, first = true;
  function draw() {
    ID = !!(document.body && document.body.classList.contains('show-id'));
    if (!box) return;
    var s = state(), sn = seen(), got = 0, fresh = [];
    var h = A.map(function (a) { var on = false; try { on = !!a[4](s); } catch (e) {} if (on) { got++; if (!sn[a[0]]) { fresh.push(a); sn[a[0]] = 1; } }
      return '<div class="b' + (on ? '' : ' off') + '"><span class="i">' + a[1] + '</span><b>' + a[2] + (ID ? ' <small>' + (IDN[a[2]] || '') + '</small>' : '') + '</b><span>' + a[3] + '</span></div>'; }).join('');
    box.innerHTML = '<h3>🏆 我的成就 ' + got + '／' + A.length + (ID ? ' <small>Pencapaianku</small>' : '') + '</h3><div class="bar"><i style="width:' + (100 * got / A.length).toFixed(0) + '%"></i></div><div class="g">' + h + '</div><div class="note">成就只記在你這台裝置，不算分數；多疊、多骰、多帶去 AI Studio 試，就會亮起來。' + (ID ? '<br>Pencapaian hanya tersimpan di perangkatmu, tidak dinilai.' : '') + '</div>';
    if (fresh.length) { try { localStorage.setItem('achW13_seen', JSON.stringify(sn)); } catch (e) {} if (!first) toast('🏆 解鎖成就：' + fresh.map(function (a) { return a[2]; }).join('、')); }
    first = false;
  }
  function mount() {
    if (document.getElementById('achW13')) return;
    box = document.createElement('section'); box.id = 'achW13'; box.setAttribute('data-i18n-off', '1');
    var anchor = [].filter.call(document.querySelectorAll('h2,h3'), function (x) { return /挑一款玩法/.test(x.textContent); })[0];
    var host = anchor ? (anchor.closest('section,details,.card') || anchor.parentNode) : null;
    if (host && host.parentNode) host.parentNode.insertBefore(box, host); else (document.querySelector('main') || document.body).appendChild(box);
    draw(); setInterval(draw, 4000);
    window.addEventListener('storage', draw); window.addEventListener('focus', draw);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
