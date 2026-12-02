/* 編輯器頁的「目前上線 N 位」（12-02 楊老師）。只讀 whgm/analysis/online（學習單頁每 90 秒寫的心跳），編輯器頁也寫心跳（綁過編號的學生才寫，老師與測試編號不寫），所以只開編輯器的人也算在內。
   課別用本機綁定過的編號（designjam_env）判斷；沒綁過就合計兩門課。失敗就不顯示。 */
(function () {
  var DB = 'https://gen-lang-client-0929530380-default-rtdb.asia-southeast1.firebasedatabase.app', FRESH = 4 * 60000;
  function course() {
    var e = NaN; try { e = parseInt(localStorage.getItem('designjam_env') || '', 10); } catch (x) {}
    if (e >= 1 && e <= 52) return ['47602']; if (e >= 101 && e <= 130) return ['46582']; return ['47602', '46582'];
  }
  var b = null;
  function show(n) {
    if (!b) { b = document.createElement('div'); b.id = 'dj-online'; b.setAttribute('data-i18n-off', '1');
      b.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9997;background:#fff;color:#23201b;border:1px solid #d9d2bd;border-radius:999px;padding:6px 12px;font:600 13px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.12)';
      document.body.appendChild(b); }
    b.textContent = '🟢 目前上線 ' + n + ' 位';
  }
  function poll() {
    if (document.hidden) return;
    var cs = course(), now = Date.now();
    Promise.all(cs.map(function (c) { return fetch(DB + '/whgm/analysis/online/' + c + '.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }); }))
      .then(function (L) { var n = 0; L.forEach(function (d) { Object.keys(d || {}).forEach(function (k) { var t = d[k] && d[k].t; if (t && now - t < FRESH) n++; }); }); show(n); });
  }
  function beat() {
    var e = NaN; try { e = parseInt(localStorage.getItem('designjam_env') || '', 10); } catch (x) {}
    var c = (e >= 1 && e <= 52) ? '47602' : (e >= 101 && e <= 130) ? '46582' : null;
    if (!c || document.hidden) return;
    fetch(DB + '/whgm/analysis/online/' + c + '/' + e + '.json', { method: 'PUT', body: JSON.stringify({ t: { '.sv': 'timestamp' } }) }).catch(function () {});
  }
  function go() { beat(); setInterval(beat, 90000); poll(); setInterval(poll, 60000); document.addEventListener('visibilitychange', poll); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
