/* 引擎中文／印尼文並列：?lang=id 或按右上角按鈕開啟。只改畫面文字，不動輸入框內容與「複製」出去的指令。 */
(function () {
  var KEY = 'w13lang', on = /[?&]lang=id/.test(location.search);
  try { if (!on) on = localStorage.getItem(KEY) === 'id'; } catch (e) {}
  var D = null, busy = false;
  function look(t) {
    if (D[t]) return D[t];
    var n = t.match(/\d+/g); if (!n) return '';
    var k = t.replace(/\d+/g, '#'), v = D['#' + k];
    if (!v) return '';
    var i = 0; return v.replace(/#/g, function () { return n[i++] || ''; });
  }
  function walk(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), a = [], n;
    while ((n = w.nextNode())) a.push(n);
    a.forEach(function (n) {
      var p = n.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(p.tagName) || p.closest('[data-i18n-off]')) return;
      var t = n.nodeValue.trim(); if (!/[一-鿿]/.test(t) || n.__zh === t) return;
      var v = look(t); if (!v) return;
      n.__zh = t;
      var s = p.querySelector(':scope > .i18n-id[data-z="' + CSS.escape(t.slice(0, 40)) + '"]');
      if (s) return;
      [].forEach.call(p.querySelectorAll(':scope > .i18n-id'), function (x) { if (x.__n === n) x.remove(); });
      s = document.createElement('span'); s.className = 'i18n-id'; s.lang = 'id'; s.dataset.z = t.slice(0, 40); s.__n = n; s.textContent = v;
      p.insertBefore(s, n.nextSibling);
    });
    /* React 換掉文字後，收掉對不上的譯文 */
    [].forEach.call(document.querySelectorAll('.i18n-id'), function (s) { if (!s.__n || !s.__n.isConnected || s.__n.nodeValue.trim() !== s.__n.__zh) { if (s.__n) s.__n.__zh = ''; s.remove(); } });
  }
  function run() { if (busy || !D) return; busy = true; requestAnimationFrame(function () { try { walk(document.getElementById('root') || document.body); } finally { setTimeout(function () { busy = false; }, 60); } }); }
  function start() {
    fetch('./i18n_flat_id.json').then(function (r) { return r.json(); }).then(function (j) {
      D = j; Object.keys(j).forEach(function (k) { if (/\d/.test(k)) { var v = j[k], a = (k.match(/\d+/g) || []).join(), b = (v.match(/\d+/g) || []).join(); if (a === b && !D['#' + k.replace(/\d+/g, '#')]) D['#' + k.replace(/\d+/g, '#')] = v.replace(/\d+/g, '#'); } });
      run(); new MutationObserver(function (ms) { if (ms.some(function (m) { return !(m.target.classList && m.target.classList.contains('i18n-id')); })) { run(); setTimeout(run, 200); } }).observe(document.body, { childList: true, subtree: true, characterData: true });
    });
  }
  var st = document.createElement('style');
  st.textContent = '.i18n-id{display:block;font-size:.86em;font-weight:400;line-height:1.45;opacity:.78;margin-top:2px}#i18nBtn{position:fixed;right:10px;top:8px;z-index:60;font:600 13px system-ui,sans-serif;border:1px solid #c9bda6;background:#fffaf0;color:#5a4a33;border-radius:999px;padding:6px 12px;cursor:pointer}';
  document.head.appendChild(st);
  function btn() {
    if (!on && !/[?&]lang=/.test(location.search)) return;
    var b = document.createElement('button'); b.id = 'i18nBtn'; b.type = 'button'; b.setAttribute('data-i18n-off', '1');
    b.textContent = on ? '中文' : 'Bahasa Indonesia';
    b.onclick = function () { try { localStorage.setItem(KEY, on ? 'zh' : 'id'); } catch (e) {} var h = location.hash; location.href = location.pathname + '?lang=' + (on ? 'zh' : 'id') + h; };
    document.body.appendChild(b);
  }
  function boot() { btn(); if (on && !/[?&]lang=zh/.test(location.search)) start(); }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
