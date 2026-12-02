/* 編輯器簡化（12-02 10:48 楊老師：編輯器有點複雜，要更簡單、不混淆；複製到 AI Studio 的指令學習單上已經有了）。
   只用 CSS 藏與一顆開關，不搬 React 管的節點：
   ・藏「玩法積木：勾起來，一次複製」整區與「複製給 AI Studio 的指令」——要加新玩法，回學習單的玩法卡疊積木、複製指令。
   ・「混合」與「匯出／匯入」收進「進階」開關，預設收起。 */
(function () {
  var st = document.createElement('style');
  st.textContent = '#root section.box.hot{display:none!important}#root .ezhide{display:none!important}'
    + '#root:not(.ez-adv) .mixbox,#root:not(.ez-adv) details.ezadv{display:none!important}'
    + '.ezbtn{display:block;margin:10px 0 0;padding:8px 12px;border:1px dashed #b9a98c;border-radius:10px;background:#fffaf0;color:#5a4a33;font:600 13.5px system-ui,sans-serif;cursor:pointer;width:100%;text-align:left}'
    + '.eznote{margin:8px 0 0;padding:8px 12px;border-radius:10px;background:#eef6ff;border:1px solid #9cc0ea;color:#1d3f66;font-size:13.5px;line-height:1.5}';
  document.head.appendChild(st);
  function txt(e) { return (e.textContent || '').replace(/\s+/g, ''); }
  function tidy() {
    var root = document.getElementById('root'); if (!root) return;
    [].forEach.call(root.querySelectorAll('button'), function (b) { if (/^複製給AIStudio的指令/.test(txt(b))) b.classList.add('ezhide'); });
    [].forEach.call(root.querySelectorAll('section.box'), function (s) {
      var h = s.querySelector('h2,h3,b,strong'), t = txt(s);
      if (/^4帶走你的版本/.test(t)) {
        [].forEach.call(s.querySelectorAll('p,div,span,small'), function (p) { if (p.children.length < 2 && /AIStudio的指令/.test(txt(p)) && !p.querySelector('button')) p.classList.add('ezhide'); });
        if (!s.querySelector('.eznote')) { var n = document.createElement('div'); n.className = 'eznote'; n.textContent = '想加新玩法：回到學習單，在玩法卡點積木（最多 3 塊），按「複製這一疊的指令」貼到 AI Studio。'; s.appendChild(n); }
      }
      if (/^3存版本/.test(t)) {
        [].forEach.call(s.querySelectorAll('details'), function (d) { if (/匯出/.test(txt(d.querySelector('summary') || d))) d.classList.add('ezadv'); });
        if (!s.querySelector('.ezbtn') && (s.querySelector('.mixbox') || s.querySelector('details.ezadv'))) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'ezbtn';
          var set = function () { b.textContent = root.classList.contains('ez-adv') ? '▾ 收起進階（混合兩版、匯出／匯入）' : '▸ 進階：混合兩版、匯出／匯入（需要時再打開）'; };
          b.onclick = function () { root.classList.toggle('ez-adv'); set(); }; set(); s.appendChild(b);
        }
      }
    });
  }
  var busy = false;
  function run() { if (busy) return; busy = true; requestAnimationFrame(function () { try { tidy(); } finally { busy = false; } }); }
  function go() { run(); var r = document.getElementById('root'); if (r) new MutationObserver(run).observe(r, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
