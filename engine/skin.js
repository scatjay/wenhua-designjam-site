/* W14 換皮卡：選你 W13 那一款 → 疊換皮積木（內建＋自己做的）→ 手機示意 → 複製換皮指令貼到 AI Studio。
   學習單放 <div class="skn" data-g="rhythm"></div> 就會長出一張卡。只存這台裝置：w14skin、w14combos、w14mine、w14base、w14view；讀 W13 留下的 w13stack、w13combos。 */
(function () {
  if (window.__skn) return; window.__skn = 1;
  var ME = document.currentScript && document.currentScript.src || location.href, ROOT = ME.replace(/[?#].*$/, '').replace(/[^/]*$/, ''), SITE = ROOT.replace(/engine\/$/, '');
  var VER = (ME.split('v=')[1] || '1');
  var D = null, NAMES = {}, ONE = {}, CARDS = [], EX = [], W13 = null;
  /* 上週玩法積木的顏色（沿用 W13 玩法卡，橘與綠略加深讓小字清楚） */
  var K13 = { scene: '#2f6fb0', char: '#7a4fb0', rule: '#a85a12', end: '#1f7552' };
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* 12 款主題色與底紋（沿用 W13 玩法卡） */
  var TH = { avg: ['#7a1f1f', '#fbf1e0', 'lines'], sim: ['#2f6b3c', '#f3f6e6', 'tile'], rhythm: ['#b81c63', '#fbeaf3', 'beat'], cards: ['#233a70', '#eef1fa', 'diam'], sneak: ['#37474f', '#eef1ef', 'grid'], walk: ['#1c6486', '#e8f5fb', 'route'], puzzle: ['#9a3a2c', '#fbf0e4', 'dots'], social: ['#1b6c5a', '#e8f6f1', 'wave'], towerdef: ['#7d3a22', '#f1eee8', 'grid'], roguelike: ['#5b39a3', '#f1ecfa', 'star'], tiles: ['#2a57b8', '#eaf0fc', 'blue'], runner: ['#a8320d', '#fff3c9', 'half'] };
  function pat(k, c) {
    var a = c + '1c', b = c + '26';
    return { lines: 'repeating-linear-gradient(115deg,' + a + ' 0 2px,transparent 2px 12px)', tile: 'radial-gradient(circle at 50% 100%,transparent 9px,' + b + ' 9px 11px,transparent 11px) 0 0/24px 14px', beat: 'repeating-linear-gradient(90deg,' + a + ' 0 3px,transparent 3px 18px)', diam: 'repeating-linear-gradient(45deg,' + a + ' 0 1.5px,transparent 1.5px 13px),repeating-linear-gradient(-45deg,' + a + ' 0 1.5px,transparent 1.5px 13px)', grid: 'linear-gradient(' + a + ' 1px,transparent 1px) 0 0/18px 18px,linear-gradient(90deg,' + a + ' 1px,transparent 1px) 0 0/18px 18px', route: 'radial-gradient(circle,' + b + ' 2px,transparent 2.5px) 0 0/22px 16px', dots: 'radial-gradient(circle,' + b + ' 1.6px,transparent 2px) 0 0/14px 14px', wave: 'radial-gradient(circle at 50% 0,transparent 8px,' + b + ' 8px 10px,transparent 10px) 0 0/22px 14px', star: 'radial-gradient(' + b + ' 1.5px,transparent 2px) 0 0/26px 26px,radial-gradient(' + b + ' 1px,transparent 1.5px) 13px 9px/26px 26px', blue: 'linear-gradient(' + b + ' 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,' + b + ' 1px,transparent 1px) 0 0/24px 24px,linear-gradient(' + a + ' 1px,transparent 1px) 0 0/6px 6px', half: 'radial-gradient(circle,' + b + ' 3px,transparent 3.5px) 0 0/14px 14px' }[k];
  }
  function theme(el, id) { var t = TH[id] || ['#6a4a2a', '#f6f1e8', 'dots']; el.style.setProperty('--g', t[0]); el.style.setProperty('--tint', t[1]); el.style.setProperty('--pat', pat(t[2], t[0])); }

  var LIGHT = '--ink:#2b2a28;--sub:#524b40;--card:#fffdf7;--head:color-mix(in srgb,var(--g) 80%,#000);--base:var(--tint);--line:#c9b996;--warnbg:#fff1cf;--warnink:#5a3a05;';
  var DARK = '--ink:#eef0f2;--sub:#c4ccd2;--card:#1f282e;--head:color-mix(in srgb,var(--g) 30%,#fff);--base:#151c21;--line:#4d5b64;--warnbg:#3d3012;--warnink:#ffe3a1;';
  var CSS = '.sknp{' + LIGHT + 'display:grid;grid-template-columns:minmax(0,212px) minmax(0,1fr);gap:16px;margin:12px 0;align-items:start;font-family:system-ui,"Noto Sans TC",sans-serif;color:var(--ink);text-align:left;border-radius:16px;padding:16px;border:2px solid var(--g);background:var(--pat),var(--base);max-width:100%}'
    + '@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .sknp{' + DARK + 'background:var(--base)}}:root[data-theme="dark"] .sknp{' + DARK + 'background:var(--base)}'
    + '.sknp,.sknp *{box-sizing:border-box;min-width:0}'
    + '@media(max-width:560px){.sknp{grid-template-columns:minmax(0,1fr);padding:12px}.sknp .ph{margin:0 auto}}'
    + '.sknp [hidden]{display:none!important}'
    + '.sknp .ph{position:relative;width:212px;aspect-ratio:390/700;border-radius:20px;border:6px solid #2d2823;overflow:hidden;background:#2d2823;isolation:isolate}'
    + '.sknp .ph video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:filter .3s}'
    + '.sknp .ph .ly{position:absolute;inset:0;pointer-events:none}'
    + '.sknp .ph .ui{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:36px 12px 26px;gap:6px;pointer-events:none}'
    + '.sknp .pt{background:var(--tb,#fffdf7);color:var(--tf,#2b2a28);border:2px solid var(--bd,#6a5a45);border-radius:9px;padding:5px 9px;font-size:15px;font-weight:700;line-height:1.35;text-align:center;max-width:100%;animation:sknin .45s cubic-bezier(.2,1.5,.4,1) both}'
    + '.sknp .pc{margin-top:auto;width:96px;height:128px;animation:sknin .45s cubic-bezier(.2,1.5,.4,1) both;filter:drop-shadow(0 4px 6px rgba(0,0,0,.4))}.sknp .pc svg{width:100%;height:100%;display:block}'
    + '.sknp .pbs{display:flex;flex-direction:column;gap:7px;width:100%;margin-top:8px}.sknp .pc+.pbs{margin-top:8px}.sknp .pgap{margin-top:auto}'
    + '.sknp .pb{background:var(--bb,#fffdf7);color:var(--bf,#2b2a28);border:2px solid var(--bd,#6a5a45);border-radius:9px;padding:6px 8px;font-size:13px;font-weight:700;text-align:center;animation:sknin .45s cubic-bezier(.2,1.5,.4,1) both}'
    + '.sknp .ptag{background:#fffdf7;color:#2b2a28;border:1.5px dashed #6a5a45;border-radius:8px;padding:3px 7px;font-size:11.5px;line-height:1.35;max-width:100%}.sknp .ptag span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}'
    + '.sknp .sy{position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:5;background:rgba(40,30,20,.88);color:#fff;font-size:11.5px;font-weight:700;padding:3px 10px;border-radius:999px;white-space:nowrap;pointer-events:none}'
    + '.sknp h4{margin:0 0 6px;font-size:16px;font-weight:700;color:var(--head);line-height:1.4}.sknp h5{margin:14px 0 6px;font-size:14px;font-weight:700;color:var(--head)}'
    + '.sknp ol.how3{margin:4px 0 10px;padding-left:20px;font-size:13.5px;line-height:1.6}.sknp ol.how3 li{margin:1px 0;color:var(--ink)}'
    + '.sknp button{font-family:system-ui,"Noto Sans TC",sans-serif;cursor:pointer;margin:0;letter-spacing:normal;box-shadow:none;text-transform:none}.sknp button:focus-visible,.sknp input:focus-visible,.sknp textarea:focus-visible,.sknp select:focus-visible{outline:3px solid #1a6fe0;outline-offset:2px}'
    + '.sknp .rnd{border:2px dashed var(--g);border-radius:14px;background:var(--card);padding:10px;margin:0 0 6px}'
    + '.sknp .dice{display:block;width:100%;padding:13px 12px;border-radius:12px;border:0;background:var(--g);color:#fff;font-weight:800;font-size:18px;box-shadow:0 5px 0 color-mix(in srgb,var(--g) 55%,#000)}.sknp .dice:active{transform:translateY(3px);box-shadow:0 2px 0 color-mix(in srgb,var(--g) 55%,#000)}'
    + '.sknp .nums{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:11px;font-size:13.5px;color:var(--ink)}.sknp .nums button{min-width:48px;min-height:34px;border-radius:999px;border:2px solid var(--line);background:var(--card);color:var(--ink);font-weight:700;font-size:14px;padding:4px 10px}.sknp .nums button[aria-pressed="true"]{background:var(--g);border-color:var(--g);color:#fff}'
    + '.sknp .res{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:9px;font-size:14px;line-height:1.5;color:var(--ink)}.sknp .res span{flex:1 1 160px;overflow-wrap:anywhere}.sknp .again{min-height:36px;padding:6px 14px;border-radius:999px;border:2px solid var(--g);background:var(--card);color:var(--ink);font-weight:700;font-size:13.5px}'
    + '.sknp .msg{margin:8px 0 0;font-size:13px;color:var(--warnink);background:var(--warnbg);border-radius:8px;padding:6px 10px}'
    + '.sknp .tower{display:flex;flex-direction:column-reverse;gap:7px;margin:12px 0 8px;padding-top:4px}'
    + '.sknp .slab{position:relative;display:flex;align-items:center;gap:8px;border-radius:7px;padding:8px 8px 8px 10px;color:#fff;background:var(--c);font-size:14px;font-weight:700;box-shadow:inset 0 -4px 0 rgba(0,0,0,.18)}'
    + '.sknp .slab:before{content:"";position:absolute;top:-5px;left:14px;width:16px;height:6px;border-radius:4px 4px 0 0;background:var(--c);box-shadow:26px 0 0 var(--c),52px 0 0 var(--c),78px 0 0 var(--c)}'
    + '.sknp .slab.fall{animation:sknin .5s cubic-bezier(.2,1.5,.4,1) both}.sknp .slab.lk{outline:3px solid #f2b705;outline-offset:0}'
    + '.sknp .slab .tx{flex:1;overflow-wrap:anywhere;line-height:1.4;color:#fff}.sknp .slab small{display:block;font-weight:400;font-size:12px;color:#fff}'
    + '.sknp .slab button{flex:0 0 auto;min-width:36px;min-height:36px;border-radius:9px;border:1.5px solid #fff;background:rgba(0,0,0,.28);color:#fff;font-size:14px;font-weight:700;padding:2px 7px}.sknp .slab .lock[aria-pressed="true"]{background:#ffe08a;border-color:#ffe08a;color:#3a2800}'
    + '.sknp .slab.old{min-height:44px}.sknp .div13{text-align:center;font-size:13px;font-weight:800;color:var(--head);border-bottom:2px dashed var(--g);padding:4px 0 3px;margin:2px 0}'
    + '.sknp .pchip{font-weight:600;font-size:13px;border:2px solid var(--c);color:var(--ink);background:var(--card);border-radius:8px;padding:5px 10px;min-height:36px;max-width:100%;overflow-wrap:anywhere}.sknp .pchip[aria-pressed="true"]{background:var(--c);color:#fff}.sknp .pchip[aria-pressed="true"]:before{content:"✓ "}.sknp .p13{margin-top:6px}.sknp .redo{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:600;color:var(--ink);min-height:36px;cursor:pointer}.sknp .redo input{width:20px;height:20px;margin:0;flex:0 0 auto}'
    + '.sknp .phw{width:212px}.sknp .vnote{margin:6px 0 0;font-size:12.5px;line-height:1.5;color:var(--ink);font-weight:600;text-align:center}@media(max-width:560px){.sknp .phw{margin:0 auto}}'
    + '.sknp .views{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}.sknp .views button{flex:1 1 auto;min-height:38px;border-radius:999px;border:2px solid var(--g);background:var(--card);color:var(--ink);font-weight:700;font-size:13px;padding:5px 10px}.sknp .views button[aria-pressed="true"]{background:var(--g);color:#fff}'
    + '.sknp .ph .ui>*{flex-shrink:0}.sknp .ph .ui{overflow:hidden}.sknp .ui.mix{gap:4px;padding-bottom:12px}.sknp .ui.mix .pc{width:60px;height:80px}.sknp .ui.mix .pt{font-size:13px;padding:3px 8px}.sknp .ui.mix .pbs{gap:4px;margin-top:0}.sknp .ui.mix .pb{padding:3px 6px;font-size:12px}'
    + '.sknp .w{width:100%;background:#fffdf7;border:2px solid var(--c);border-radius:9px;padding:4px 7px;font-size:11.5px;line-height:1.35;box-shadow:0 3px 10px rgba(0,0,0,.28);animation:sknin .45s cubic-bezier(.2,1.5,.4,1) both;color:#2b2a28}.sknp .w b{color:var(--c);font-weight:700}.sknp .w .r{display:flex;gap:5px;align-items:center;justify-content:space-between}'
    + '.sknp .w .bt{flex:1;text-align:center;border-radius:6px;padding:2px 4px;background:var(--c);color:#fff;font-size:11px}.sknp .w .bt.off{background:#d8d2c8;color:#4d4842}'
    + '.sknp .w .bar2{height:6px;border-radius:9px;background:#e6ddcc;overflow:hidden;margin-top:3px}.sknp .w .bar2 i{display:block;height:100%;background:var(--c);animation:sknt 6s linear infinite;transform-origin:left}@keyframes sknt{to{transform:scaleX(0)}}'
    + '.sknp .w .dots{display:flex;align-items:center;gap:3px;margin-top:3px}.sknp .w .dots i{width:10px;height:10px;border-radius:50%;background:#d8cdb9}.sknp .w .dots i.n{background:var(--c)}.sknp .w .dots s{flex:1;height:2px;background:#d8cdb9}'
    + '.sknp .w .blink{animation:sknb 1.8s steps(1) infinite}@keyframes sknb{50%{opacity:.6}}.sknp .w .pop{display:inline-block;font-weight:800;color:var(--c)}'
    + '.sknp .grp{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 9px}.sknp .grp .gl{flex:0 0 100%;font-size:12.5px;font-weight:700;color:var(--sub)}'
    + '.sknp .chip{font-weight:600;font-size:13.5px;border:2px solid var(--c);color:var(--ink);background:var(--card);border-radius:999px;padding:6px 12px;min-height:36px;max-width:100%;overflow-wrap:anywhere;text-align:left;line-height:1.35}.sknp .chip[aria-pressed="true"]{background:var(--c);color:#fff}.sknp .chip[aria-pressed="true"]:before{content:"✓ "}'
    + '.sknp .mw{display:inline-flex;align-items:center;gap:3px;max-width:100%}.sknp .mw .chip{flex:0 1 auto}.sknp .del{flex:0 0 auto;min-height:36px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:12px;padding:4px 9px}.sknp .del.sure{background:#9d1c14;border-color:#9d1c14;color:#fff;font-weight:700}'
    + '.sknp .mk{display:block;width:100%;padding:10px 12px;border-radius:12px;border:2px dashed var(--g);background:var(--card);color:var(--ink);font-weight:800;font-size:15px}'
    + '.sknp .form{margin-top:8px;border:1px solid var(--line);border-radius:12px;background:var(--card);padding:10px 12px}.sknp .form label{display:block;margin:0 0 8px;font-size:13px;font-weight:600;color:var(--ink)}'
    + '.sknp .form input[type=text],.sknp .form select,.sknp .form textarea{display:block;width:100%;margin-top:3px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;font:16px/1.5 system-ui,"Noto Sans TC",sans-serif;color:var(--ink);background:var(--card)}.sknp .form ::placeholder{color:var(--sub);opacity:1}'
    + '.sknp .form .cols{display:flex;flex-wrap:wrap;gap:6px 18px}.sknp .form .cols label{display:flex;align-items:center;gap:7px;margin:0 0 8px}.sknp .form input[type=color]{width:46px;height:34px;padding:2px;border:1px solid var(--line);border-radius:8px;background:var(--card);cursor:pointer}.sknp .form input[type=checkbox]{width:20px;height:20px;margin:0}'
    + '.sknp .add{display:block;width:100%;padding:11px;border-radius:10px;border:0;background:var(--g);color:#fff;font-weight:700;font-size:15px}'
    + '.sknp .exrow{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 8px;max-width:100%;scroll-snap-type:x proximity}.sknp .ex{flex:0 0 168px;margin:0;scroll-snap-align:start;display:flex;flex-direction:column;gap:6px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px}.sknp .ex img{width:100%;height:190px;object-fit:contain;border-radius:8px;background:#2d2823}.sknp .ex figcaption{flex:1;display:flex;flex-direction:column;gap:3px;font-size:12px;line-height:1.45;color:var(--sub);overflow-wrap:anywhere}.sknp .ex figcaption b{font-size:13.5px;color:var(--ink)}.sknp .use{min-height:36px;border-radius:9px;border:0;background:var(--g);color:#fff;font-weight:700;font-size:13px;padding:6px 8px}'
    + '.sknp .tabs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}.sknp .tabs button{flex:1 1 auto;min-height:40px;border-radius:10px;border:2px solid var(--g);background:var(--card);color:var(--ink);font-weight:700;font-size:13px;padding:6px 10px;line-height:1.35}.sknp .tabs button[aria-selected="true"]{background:var(--g);color:#fff}'
    + '.sknp .tip{margin:0;padding:9px 12px 0;font-size:13px;line-height:1.55;color:var(--ink);font-weight:600}'
    + '.sknp .cmd{background:var(--card);border:2px solid var(--g);border-radius:12px;overflow:hidden;margin:0 0 10px}.sknp .cmd .hd{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;background:var(--g);color:#fff;padding:7px 12px;font-weight:700;font-size:14px}.sknp .cmd .hd span{font-weight:400;font-size:12.5px;color:#fff}'
    + '.sknp .cmd pre{margin:0;padding:10px 12px;font:13px/1.65 ui-monospace,Consolas,"Noto Sans TC",monospace;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;color:var(--ink);background:var(--card);border:0;border-radius:0;overflow:visible;max-height:none}.sknp .cmd .ft{border-top:2px dashed var(--line);padding:9px 12px}'
    + '.sknp .vslot{border:2px dashed var(--line);border-radius:12px;padding:10px 12px;margin:0 0 8px;font-size:13px;line-height:1.55;color:var(--ink);background:var(--card)}.sknp .vslot b{display:block;margin-bottom:6px}.sknp .vslot video{display:block;width:100%;max-width:100%;height:auto;aspect-ratio:16/9;border-radius:8px;background:#000}.sknp .vslot small{display:block;margin-top:4px;font-size:12px;color:var(--sub)}.sknp details.fallback{margin:0 0 10px}.sknp details.fallback summary{cursor:pointer;font-weight:700;font-size:14px;min-height:40px;display:flex;align-items:center;color:var(--ink)}.sknp details.fallback .tip{padding:0 0 8px}'
    + '.sknp .cp{width:100%;font-weight:700;font-size:15px;border:0;border-radius:9px;padding:12px;background:var(--g);color:#fff}.sknp .cp:disabled{cursor:default;background:#5f6368;color:#fff}'
    + '.sknp .where{margin:0;font-size:13.5px;line-height:1.55;color:var(--ink);font-weight:600}.sknp .note{font-size:12.5px;color:var(--sub);margin:6px 0 0;line-height:1.5}'
    + '.sknp .fig{grid-column:1/-1;margin:0;font-size:12.5px;line-height:1.5;color:var(--sub);border-top:1px solid var(--line);padding-top:8px}'
    + '@keyframes sknin{from{translate:0 -26px;scale:.86;opacity:0}}'
    + '@media(prefers-reduced-motion:reduce){.sknp *{animation:none!important;transition:none!important}}';

  /* 角色示意（一般人物，不畫特定神明） */
  var CH = {
    chibi: '<svg viewBox="0 0 96 128" aria-hidden="true"><g stroke="#3a2a20" stroke-width="3" stroke-linejoin="round"><path d="M30 86q18-10 36 0l6 30q-24 8-48 0z" fill="#c8563f"/><path d="M36 116v9h9v-8M51 117v8h9v-9" fill="#3a2a20"/><circle cx="48" cy="48" r="38" fill="#ffdfc0"/><path d="M11 42Q14 8 48 9q34-1 37 33Q66 38 58 24 44 42 11 42z" fill="#3a2a20"/></g><circle cx="33" cy="56" r="6" fill="#2a1c14"/><circle cx="63" cy="56" r="6" fill="#2a1c14"/><circle cx="35" cy="54" r="2" fill="#fff"/><circle cx="65" cy="54" r="2" fill="#fff"/><circle cx="23" cy="68" r="5" fill="#f4a09a"/><circle cx="73" cy="68" r="5" fill="#f4a09a"/><path d="M42 69q6 6 12 0" fill="none" stroke="#3a2a20" stroke-width="3" stroke-linecap="round"/></svg>',
    shadow: '<svg viewBox="0 0 96 128" aria-hidden="true"><g fill="#1e1a24" stroke="#ffd27a" stroke-width="3" stroke-linejoin="round"><path d="M18 24h60l-9-8q-3-12-21-12T27 16z"/><circle cx="48" cy="40" r="16"/><path d="M34 54q14 8 28 0l14 20 9-30 5 2-6 40-12 4 6 34H18l8-36-12 18-8-6 14-32z"/></g></svg>',
    puppet: '<svg viewBox="0 0 96 128" aria-hidden="true"><g stroke="#2a1a10" stroke-width="2" stroke-linejoin="round"><path d="M34 58L6 72l4 28 22-10-4 36h40l-4-36 22 10 4-28-28-14z" fill="#a8322a"/><path d="M6 72l4 28 8-4-4-28zM90 72l-4 28-8-4 4-28z" fill="#27456e"/><path d="M34 58l14 26 14-26" fill="none" stroke="#d4a23a" stroke-width="5"/><path d="M29 116h38" stroke="#d4a23a" stroke-width="5"/><circle cx="48" cy="96" r="7" fill="#27456e" stroke="#d4a23a"/><circle cx="10" cy="103" r="6" fill="#f0c9a4"/><circle cx="86" cy="103" r="6" fill="#f0c9a4"/><ellipse cx="48" cy="38" rx="18" ry="22" fill="#f0c9a4"/><path d="M28 26q2-20 20-20t20 20q-20-7-40 0z" fill="#27456e"/><path d="M28 26q20-7 40 0" fill="none" stroke="#d4a23a" stroke-width="4"/><circle cx="48" cy="10" r="5" fill="#d4a23a"/><path d="M28 24l-14 6 14 3zM68 24l14 6-14 3z" fill="#27456e"/></g><path d="M36 33q4-3 9 0M51 33q5-3 9 0" stroke="#2a1a10" stroke-width="2" fill="none"/><circle cx="41" cy="39" r="2.2" fill="#2a1a10"/><circle cx="55" cy="39" r="2.2" fill="#2a1a10"/><path d="M43 50q5 3 10 0" stroke="#8c2b22" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>'
  };

  /* ---------- 本機紀錄 ---------- */
  function rd(k) { try { var o = JSON.parse(localStorage.getItem(k) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function wr(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); return true; } catch (e) { return false; } }
  var HEX = /^#[0-9a-f]{6}$/i, MEM = null;
  function str(v, n) { return typeof v === 'string' ? v.slice(0, n) : ''; }
  function catOf(k) { return D.cats.filter(function (c) { return c.k === k; })[0] || D.cats[D.cats.length - 1]; }
  function store() { if (!MEM) MEM = rd('w14mine'); return MEM; }
  function lum(h) { var n = parseInt(h.slice(1), 16), f = function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(n >> 16) + .7152 * f((n >> 8) & 255) + .0722 * f(n & 255); }
  function fg(h) { var l = lum(h); return (l + .05) / .05 > 1.05 / (l + .05) ? '#000000' : '#ffffff'; }
  /* 自訂積木 → 跟內建同一種形狀。指令與示意都在這裡組。 */
  function toBlock(r, home) {
    var t = str(r.t, 20).trim() || '我的積木', k = catOf(r.k).k, look = str(r.look, 120).replace(/\s+/g, ' ').trim(), c1 = HEX.test(r.c1) ? r.c1 : '', c2 = HEX.test(r.c2) ? r.c2 : '';
    var col = [c1 ? '主色 ' + c1 : '', c2 ? '背景色 ' + c2 : ''].filter(Boolean).join('、');
    var body = [look.replace(/[。；;]+$/, ''), col].filter(Boolean).join('；');
    var ov = {};
    if (c1) { ov.frame = 'box-shadow:inset 0 0 0 6px ' + c1; if (k === '配色' || k === '按鈕／介面') ov.vars = '--tb:' + c1 + ';--tf:' + fg(c1) + ';--bb:' + c1 + ';--bf:' + fg(c1) + ';--bd:' + c1; }
    if (c2) ov.tint = 'background:' + c2 + ';opacity:.45';
    return { id: 'm:' + r.u, u: String(r.u), home: home, mine: true, t: t, k: k, look: look, ov: ov,
      cmd: '自訂外觀「' + t + '」（' + k + '）' + (body ? '：' + body : ''),
      claude: '自訂外觀「' + t + '」（' + k + '）' + (body ? '：' + body : ''),
      see: '畫面上看得出「' + t + '」的樣子' + (look ? '：' + look.replace(/[。；;]+$/, '') : '') + (col ? '（' + col + '）' : '') };
  }
  function mineList() { var o = store(), out = []; Object.keys(o).forEach(function (g) { if (Array.isArray(o[g])) o[g].forEach(function (r) { if (r && r.u) out.push(toBlock(r, g)); }); }); return out.sort(function (a, b) { return a.u < b.u ? -1 : 1; }); }
  function builtins() { return D.blocks.map(function (b) { return { id: 'b:' + b.t, t: b.t, k: b.k, cmd: b.cmd, claude: b.claude || b.cmd, see: b.see, ov: b.ov || {} }; }); }
  function all() { return builtins().concat(mineList()); }
  function mark(id, L, lv) { var m = rd('w14skin'); if (!m[id]) m[id] = {}; L.forEach(function (b) { var n = b.t; if (!(Object.prototype.hasOwnProperty.call(m[id], n) && m[id][n] >= lv)) m[id][n] = lv; }); wr('w14skin', m); }
  function comboLog(id, L, how) { if (!L.length) return; var o = rd('w14combos'); var k = id + ':' + L.map(function (b) { return b.t; }).sort().join('+'); if (!o[k]) o[k] = {}; o[k][how] = (o[k][how] || 0) + 1; o[k].mine = L.some(function (b) { return b.mine; }) ? 1 : 0; wr('w14combos', o); }

  function dot(t) { return String(t || '').replace(/。$/, '') + '。'; }
  function sees(L) { return '\n\n每項做完要看得到：\n' + L.map(function (b, i) { return (i + 1) + '. ' + dot(b.see); }).join('\n'); }
  function items(L, f) { return L.map(function (b, i) { return (i + 1) + '.【' + b.t + '】' + dot(b[f]); }).join('\n'); }
  /* 上週的玩法：寫進指令當背景；勾了「一起貼玩法指令」就把上週的 cmd 放在最前面 */
  function names13(W) { return W.map(function (b) { return b.t; }).join('、'); }
  function before(W, redo) {
    if (!W.length) return '';
    if (!redo) return '這個遊戲上週已經加了這些玩法：' + names13(W) + '，請保留它們，不要改規則、數字、文字、資料和函式；這次只改外觀：\n';
    return '上週沒做完的玩法，請先照下面做（一塊一塊加，每加完一塊先停下來告訴我改了什麼）：\n' + W.map(function (b, i) { return (i + 1) + '.【' + b.t + '】' + dot(b.cmd) + '（做完要看得到：' + String(b.see).replace(/。$/, '') + '）'; }).join('\n')
      + '\n\n上面的玩法（' + names13(W) + '）做好後請保留它們；接下來不要改規則、數字、文字、資料和函式，只改外觀：\n';
  }
  /* 三份指令都由同一疊積木組出來；固定句放在 skin_data.json，改 json 就會換 */
  var CMDS = {
    a: function (L, id, W, redo) { return before(W, redo) + D.head + '\n' + items(L, 'cmd') + sees(L); },
    claude: function (L, id, W) {
      var name = NAMES[id] || id, one = ONE[id] || '', raw = String(D.CLAUDE_HEAD || '') + String(D.CLAUDE_TAIL || '');
      function fill(t) { return String(t || '').split('{game}').join(name).split('{oneLine}').join(one); }
      return [fill(D.CLAUDE_HEAD), raw.indexOf('{game}') < 0 ? '遊戲：' + name + (one ? '（' + one + '）' : '') : '', W.length ? '上週的玩法有：' + names13(W) + '（截圖裡已經有的對應元素請保留）：\n' + W.map(function (b) { return '- ' + b.t + '：' + dot(b.see); }).join('\n') : '', '換皮積木（照順序套用；同一類有兩塊時，以後面那塊為準）：', items(L, 'claude'), fill(D.CLAUDE_TAIL)].filter(Boolean).join('\n');
    },
    png: function (L, id, W, redo) { return before(W, redo) + D.pngHead + '\n' + items(L, 'cmd') + '\n\n每項做完要看得到：和附圖一致（顏色和樣式以附圖為準）。'; }
  };
  var TABS = [
    { k: 'claude', hd: '① 給 Claude 的指令', btn: '① 複製給 Claude 的指令', how: 'claude', tip: '先把現在的遊戲截圖 1–3 張貼到 claude.ai 新對話（先接好 Figma 連接器），再貼這份指令。跳出核准視窗按「允許一次」。看完 Figma，回同一個對話只提 1 個細部修改，再把畫面匯出成 PNG。', done: '已複製，貼到 Claude', slot: '示範片一：AI Studio 截圖貼給 Claude → 辨識 → 在 Figma 生成與細修', clip: 'w14_demo_claude' },
    { k: 'png', hd: '② 給 AI Studio 的指令（附上 PNG）', btn: '② 複製給 AI Studio 的指令', how: 'png', tip: '回到你 W13 的 AI Studio 專案，附上 Figma 匯出的 PNG，再貼這份指令。改完玩一局，和改之前的截圖比。', done: '已複製，附上 PNG 一起貼', slot: '示範片二：Figma 匯出 PNG → 回 AI Studio 附圖修改 → 比前後', clip: 'w14_demo_png' },
    { k: 'a', hd: '退路：不附圖的換皮指令', btn: '複製換皮指令（退路）', how: 'copy', tip: '只有 Claude 和 Figma 兩條都走不通時才用：貼到你 W13 的 AI Studio 專案，並在助教對話裡說卡在哪。', done: '已複製，貼到 AI Studio' }
  ];

  /* ---------- 看哪一層 ---------- */
  var VIEWS = [{ k: 'both', t: '兩種一起看', n: '現在看的是：玩法積木＋換皮積木一起（示意）。' }, { k: 'play', t: '只看玩法積木', n: '現在看的是：只有上週的玩法積木，沒有套換皮。' }, { k: 'skin', t: '只看換皮積木', n: '現在看的是：只有這週的換皮積木。' }];
  var VIEWMEM = '';
  function getView() { var v = VIEWMEM; try { v = localStorage.getItem('w14view') || v; } catch (e) {} return v === 'play' || v === 'skin' ? v : 'both'; }
  function setView(v) { VIEWMEM = v; try { localStorage.setItem('w14view', v); } catch (e) {} sync13(); }
  /* 玩法積木的手機示意（W13 玩法卡同一套畫法） */
  function W(c, h) { return '<div class="w" style="--c:' + c + '">' + h + '</div>'; }
  function play(b) {
    var v = b.v || {}, c = K13[v.k] || K13.rule, t = esc(v.t || b.t);
    switch (v.y) {
      case 'timer': return W(c, '<div class="r"><b>剩 26 秒</b><span class="blink">時間到就自動選</span></div><div class="bar2"><i></i></div>');
      case 'cost': return W(c, '<div class="r"><span class="bt">選這個　付體力 2</span></div><div class="r" style="margin-top:4px"><span class="bt off">選那個　體力不夠</span></div>');
      case 'path': return W(c, '<div class="r"><span class="bt">硬拚（快）</span><span class="bt" style="--c:#1f7552">先問長輩（慢但安全）</span></div>');
      case 'secret': return W(c, '<b class="blink">隱藏結局 開了</b><br>你連續做對了兩件小事');
      case 'turns': return W(c, '<div class="r"><b>換你了</b><span>甲 3　乙 2</span></div>');
      case 'best': return W(c, '<b>上次最好：86</b>');
      case 'item': return W(c, '<div class="r"><span class="bt">香包</span><span class="bt">油燈</span><span class="bt off">用過了</span></div>');
      case 'retry': return W(c, '<b>輸了，改一件事再來</b><div class="r" style="margin-top:3px"><span class="bt">換路</span><span class="bt">換人</span><span class="bt">換時間</span></div>');
      case 'scene': { var d = ''; for (var i = 0; i < (v.n || 3); i++) d += '<i></i><s></s>'; return W(c, '<b>' + t + '</b><div class="dots">' + d + '<i class="n"></i></div>'); }
      case 'char': return W(c, '<b>＋ ' + t + '</b><br>' + esc(v.s || ''));
      case 'line': return W(c, '<div class="r"><span>' + t + '</span><b class="pop">' + esc(v.s || '12') + '</b></div>');
      case 'ending': return W(c, '<b>新結局：' + t + '</b><br>' + esc(v.s || '條件符合才會出現'));
      case 'tag': return W(c, '小上帝 剋 魁星 <span class="bt" style="flex:none;padding:1px 6px">原著</span> <span class="bt" style="flex:none;padding:1px 6px;--c:#a85a12">我的想像</span>');
      case 'button': return W(c, '<div class="r"><span class="bt">' + t + '</span></div>' + (v.s ? esc(v.s) : ''));
      case 'plus': return W(c, '<div class="r"><span>' + t + '</span><b class="pop">' + esc(v.s) + '</b></div>');
      case 'event': return W(c, '<b>' + t + '</b><div class="r" style="margin-top:3px"><span class="bt">' + esc(v.a) + '</span><span class="bt">' + esc(v.b) + '</span></div>');
      case 'combine': return W(c, '<div class="r"><span class="bt">線索甲</span>＋<span class="bt">線索乙</span>＝<b class="blink">新線索</b></div>');
      case 'warn': return W('#b03030', '<b>放不下：</b>' + t);
    }
    return W(c, '<b>' + t + '</b>');
  }

  /* ---------- 手機示意 ---------- */
  var fonts = {};
  function font(f) { if (!f || fonts[f]) return; fonts[f] = 1; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + f + '&display=swap'; document.head.appendChild(l); }
  function look(L) {
    /* 同一類以後疊的為準；再依疊的順序合在一起 */
    var win = {}; L.forEach(function (b, i) { if (Object.keys(b.ov).length) win[b.mine && b.k === '其他' ? b.id : b.k] = i; });
    var o = {}, filt = [];
    Object.keys(win).map(function (k) { return win[k]; }).sort(function (a, b) { return a - b; }).forEach(function (i) { var v = L[i].ov; Object.keys(v).forEach(function (p) { if (p === 'filter' || p === 'bgfilter') filt.push(v[p]); else o[p] = v[p]; }); });
    o.f = filt.join(' ');
    return o;
  }
  function paintPhone(el, id, L, P13, view) {
    if (view === 'play') L = []; if (view === 'skin') P13 = [];
    var max = L.length ? 2 : 4, shown = P13.slice(-max), z = { t: '', m: '', b: '' };
    shown.forEach(function (b) { z[(b.v && b.v.z) || 'm'] += play(b); });
    if (P13.length > shown.length) z.t = '<div class="ptag"><span>玩法積木還有 ' + (P13.length - shown.length) + ' 塊，看積木塔</span></div>' + z.t;
    var o = look(L), v = el.querySelector('.ph video'), box = el.querySelector('.skov');
    font(o.gf); v.style.filter = o.f || '';
    var name = (NAMES[id] || id).split('・').pop(), tags = L.filter(function (b) { return b.mine; }).slice(-2);
    var st = function (s) { return s ? ' style="' + esc(s) + '"' : ''; };
    var h = (o.tint ? '<div class="ly tint"' + st(o.tint) + '></div>' : '') + (o.bg ? '<div class="ly bg"' + st(o.bg) + '></div>' : '') + (o.frame ? '<div class="ly frame"' + st(o.frame) + '></div>' : '');
    var ui = '';
    if (o.vars || o.title) ui += '<div class="pt"' + st(o.title) + '>' + esc(name) + '</div>';
    tags.forEach(function (b) { ui += '<div class="ptag"><span>我的：' + esc(b.t) + (b.look ? '（' + esc(b.look) + '）' : '') + '</span></div>'; });
    ui += z.t; if (shown.length) ui += '<div class="pgap"></div>'; ui += z.m;
    if (o.char && CH[o.char]) ui += '<div class="pc" data-ch="' + esc(o.char) + '">' + CH[o.char] + '</div>';
    if (o.vars || o.btn || o.radius !== undefined) {
      var base = (o.btn || '') + (o.radius !== undefined ? ';border-radius:' + o.radius : '') + (o.title && o.title.indexOf('font-family') >= 0 ? ';' + (o.title.match(/font-family:[^;]+/) || [''])[0] : '');
      ui += (o.char ? '' : '<div class="pgap"></div>') + z.b + '<div class="pbs"><div class="pb"' + st(base + (o.btn1 ? ';' + o.btn1 : '')) + '>開始遊戲</div><div class="pb"' + st(base) + '>怎麼玩</div></div>';
    } else if (z.b) ui += '<div class="pgap"></div>' + z.b;
    box.setAttribute('style', o.vars || '');
    box.innerHTML = h + (ui ? '<div class="ui' + (shown.length && L.length ? ' mix' : '') + '">' + ui + '</div>' : '');
  }

  /* ---------- 卡片 ---------- */
  var uidn = 0;
  function formHTML() {
    var n = ++uidn;
    return '<div class="form" id="sknf' + n + '" hidden><label>名稱<input type="text" class="f-t" maxlength="20" placeholder="例如：老戲院看板"></label>'
      + '<label>類別<select class="f-k">' + D.cats.map(function (c) { return '<option>' + esc(c.k) + '</option>'; }).join('') + '</select></label>'
      + '<label>想要的樣子（一句話）<textarea class="f-look" rows="2" maxlength="120" placeholder="例如：像舊戲院的看板"></textarea></label>'
      + '<div class="cols"><label><input type="checkbox" class="f-on1">用主色<input type="color" class="f-c1" value="#a8322a" aria-label="主色"></label><label><input type="checkbox" class="f-on2">用背景色<input type="color" class="f-c2" value="#f4e6c8" aria-label="背景色"></label></div>'
      + '<button type="button" class="add">做成積木</button><p class="msg f-msg" role="status" hidden></p></div>';
  }
  function cmdHTML(sn, t) {
    var v = t.clip ? '<video controls playsinline preload="none" poster="' + esc(SITE + 'clips/' + t.clip + '.jpg?v=202612061040') + '" src="' + esc(SITE + 'clips/' + t.clip + '.mp4?v=202612061040') + '"></video><small>真實操作畫面，沒有聲音；手機看不清楚可按全螢幕。</small>' : '';
    return (t.slot ? '<div class="vslot" data-vslot="' + t.k + '"><b>' + t.slot + '</b>' + v + '</div>' : '') + '<div class="cmd" id="skp' + sn + t.k + '" data-panel="' + t.k + '"><div class="hd">' + t.hd + '<span class="nb"></span></div><p class="tip">' + t.tip + '</p><pre></pre><div class="ft"><button type="button" class="cp" data-cp="' + t.k + '">' + t.btn + '</button></div></div>';
  }
  function build(el, id) {
    var name = NAMES[id] || id, sn = ++uidn;
    el.className = 'skn sknp'; theme(el, id); el.setAttribute('data-i18n-off', '1');
    el.innerHTML = '<div class="phw"><div class="ph"><video muted loop playsinline autoplay preload="none" poster="' + esc(SITE + 'clips/' + id + '.jpg') + '" src="' + esc(SITE + 'clips/' + id + '.mp4') + '"></video><div class="ly skov"></div><span class="sy">示意畫面・遊戲本身不會變</span></div><p class="vnote" role="status"></p></div>'
      + '<div class="sd"><h4>幫「' + esc(name) + '」換皮</h4><ol class="how3"><li>點換皮積木（或按「🎲 隨機組一組」）</li><li>把現在的遊戲截圖給 Claude，按「①」貼指令，在 Figma 細修後匯出 PNG</li><li>回你 W13 的 AI Studio 專案附上 PNG，按「②」貼指令，做完玩一局</li></ol>'
      + '<div class="rnd"><button type="button" class="dice">🎲 隨機組一組</button><div class="nums" role="group" aria-label="抽幾塊"><span>抽幾塊</span>' + [2, 3, 5].map(function (n) { return '<button type="button" data-n="' + n + '" aria-pressed="' + (n === 3) + '">' + n + ' 塊</button>'; }).join('') + '</div><div class="res" aria-live="polite" hidden><span></span><button type="button" class="again">再抽一組</button></div><p class="msg r-msg" role="status" hidden></p></div>'
      + '<div class="views" role="group" aria-label="積木塔和示意要看哪一種">' + VIEWS.map(function (v) { return '<button type="button" data-view="' + v.k + '" aria-pressed="false">' + v.t + '</button>'; }).join('') + '</div>'
      + '<div class="tower" aria-label="積木塔"></div><p class="msg many" role="status" hidden>一次改太多，AI Studio 比較容易跑掉；建議 3 塊左右。</p><p class="note">按 🔒 鎖住喜歡的那塊，再抽時會留著；按 ✕ 拿掉。同一類疊兩塊時，示意畫面看到的是比較晚疊的那一塊。</p>'
      + '<div class="w13" hidden><h5>上週的玩法積木（W13）</h5><p class="msg none13" role="status" hidden>這台電腦找不到你上週的積木，下面點一下你上週疊的那幾塊</p><p class="note src13"></p><div class="grp p13" role="group" aria-label="上週的玩法積木"></div><label class="redo" hidden><input type="checkbox" class="f-redo">上週沒做完？一起貼玩法指令</label></div>'
      + '<div class="exs" hidden><h5>看範例（左右滑）</h5><div class="exrow"></div></div>'
      + '<h5>換皮積木（想疊幾塊都可以）</h5><div class="chips"></div><button type="button" class="mk" aria-expanded="false">＋ 自己做一塊</button>' + formHTML()
      + '<h5>指令卡（照 ①、② 的順序做）</h5>'
      + '<p class="note always">指令永遠包含：換皮；上週玩法只當背景，勾『一起貼玩法指令』才會附上。</p>'
      + cmdHTML(sn, TABS[0]) + cmdHTML(sn, TABS[1])
      + '<details class="fallback"><summary>卡住時的退路</summary><p class="tip">Claude 免費版跳出「訊息上限」：照畫面寫的重設時間回來接著做。Figma 寫入失敗（常見於非教育版帳號，老師還沒實測過）：在 Figma 自己照積木改 1–2 處，再匯出 PNG。</p>' + cmdHTML(sn, TABS[2]) + '</details>'
      + '<p class="where">貼在你 W13 那個 AI Studio 專案（左側 My apps 找到它），不要按 New app，免費帳號的專案數有上限。</p></div>';
    el.querySelector('.mk').setAttribute('aria-controls', el.querySelector('.form').id);

    var P = [], locked = {}, N = 3;
    function $(s) { return el.querySelector(s); }
    function has(b) { return P.indexOf(b.id) >= 0; }
    function pile() { var m = {}; all().forEach(function (b) { m[b.id] = b; }); P = P.filter(function (k) { return m[k]; }); return P.map(function (k) { return m[k]; }); }
    /* ---- 上週（W13）的玩法積木 ---- */
    var last13 = '';
    function pool13() { var g = W13 && W13.games && W13.games[id], seen = {}; if (!g) return []; return (g.blocks || []).concat(W13.general || []).filter(function (b) { if (seen[' ' + b.t]) return false; seen[' ' + b.t] = 1; return true; }); }
    function valid13(n) { var P13 = pool13(), out = []; (Array.isArray(n) ? n : []).forEach(function (t) { var b = P13.filter(function (x) { return x.t === t; })[0]; if (b && out.indexOf(b) < 0) out.push(b); }); return out; }
    /* 來源順序：這台電腦的 w13stack → w13combos 裡這一款最後記下的組合 → 沒有 */
    function auto13() {
      var L = valid13(rd('w13stack')[id]); if (L.length) return { src: 'stack', L: L };
      var keys = Object.keys(rd('w13combos')).filter(function (k) { return k.indexOf(id + ':') === 0; });
      for (var i = keys.length - 1; i >= 0; i--) { L = valid13(keys[i].slice(id.length + 1).split('+')); if (L.length) return { src: 'combo', L: L }; }
      return { src: '', L: [] };
    }
    /* 自己勾過就用自己勾的；之後 W13 那邊又改了，改回自動帶入 */
    function base13() {
      var a = auto13(), sig = a.L.map(function (b) { return b.t; }).join('+'), m = rd('w14base')[id];
      if (m && Array.isArray(m.n) && m.from === sig) return { src: 'pick', L: valid13(m.n), sig: sig };
      return { src: a.src, L: a.L, sig: sig };
    }
    function key13(b) { return b.src + '|' + b.L.map(function (x) { return x.t; }).join('+'); }
    function toggle13(t) {
      var b = base13(), n = b.L.map(function (x) { return x.t; }), i = n.indexOf(t); if (i >= 0) n.splice(i, 1); else n.push(t);
      var o = rd('w14base'); o[id] = { n: n, from: b.sig }; if (!wr('w14base', o)) say('.r-msg', '這台裝置不讓網頁存資料，重新整理後勾選會不見。');
      render();
      var x = [].filter.call(el.querySelectorAll('.pchip'), function (q) { return q.dataset.p === t; })[0]; if (x) x.focus({ preventScroll: true });
    }
    function paint13(b) {
      var P13 = pool13(), on = b.L.map(function (x) { return x.t; });
      $('.w13').hidden = !P13.length;
      $('.p13').innerHTML = P13.map(function (x) { return '<button type="button" class="pchip" data-p="' + esc(x.t) + '" title="' + esc(x.see) + '" style="--c:' + (K13[x.v && x.v.k] || K13.rule) + '" aria-pressed="' + (on.indexOf(x.t) >= 0) + '">' + esc(x.t) + '</button>'; }).join('');
      $('.none13').hidden = !(b.src === '' && !on.length);
      $('.src13').textContent = b.src === 'stack' ? '已帶入你上週在這台電腦疊的積木；不對的話，點下面改。' : b.src === 'combo' ? '帶入的是這台電腦記到的上週組合；不對的話，點下面改。' : b.src === 'pick' ? '現在用的是你自己勾的這幾塊。' : '';
      $('.redo').hidden = !on.length; if (!on.length) $('.f-redo').checked = false;
    }
    function chips() {
      var A = all(), h = '';
      function chip(b) { return '<button type="button" class="chip" data-id="' + esc(b.id) + '" style="--c:' + catOf(b.k).c + '" aria-pressed="false">' + esc(b.t) + (b.mine ? '（' + esc(b.k) + '）' : '') + '</button>'; }
      D.cats.forEach(function (c) { var L = A.filter(function (b) { return !b.mine && b.k === c.k; }); if (L.length) h += '<div class="grp" role="group" aria-label="' + esc(c.k) + '"><span class="gl">' + esc(c.k) + '</span>' + L.map(chip).join('') + '</div>'; });
      var M = A.filter(function (b) { return b.mine; });
      if (M.length) h += '<div class="grp mine" role="group" aria-label="我的積木"><span class="gl">我的（每一款都能用）</span>' + M.map(function (b) { return '<span class="mw">' + chip(b) + '<button type="button" class="del" data-del="' + esc(b.u) + '" aria-label="刪掉我的積木 ' + esc(b.t) + '">刪除</button></span>'; }).join('') + '</div>';
      $('.chips').innerHTML = h;
    }
    function render(fresh) {
      var L = pile(), B13 = base13(), view = getView(); last13 = key13(B13) + view; paint13(B13);
      [].forEach.call(el.querySelectorAll('[data-view]'), function (x) { x.setAttribute('aria-pressed', x.dataset.view === view ? 'true' : 'false'); });
      $('.vnote').textContent = VIEWS.filter(function (v) { return v.k === view; })[0].n;
      [].forEach.call(el.querySelectorAll('.chip'), function (x) { x.setAttribute('aria-pressed', P.indexOf(x.dataset.id) >= 0 ? 'true' : 'false'); });
      paintPhone(el, id, L, B13.L, view);
      var f = 0;
      $('.tower').innerHTML = '<div class="slab base" style="--c:#5a3f24"><span class="tx">底：' + esc(name) + '</span></div>' + (view === 'skin' ? [] : B13.L).map(function (b) { return '<div class="slab old" style="--c:' + (K13[b.v && b.v.k] || K13.rule) + '"><span class="tx">＋ ' + esc(b.t) + '<small>玩法積木・上週｜' + esc(b.see) + '</small></span></div>'; }).join('') + (view === 'both' ? '<div class="div13">這週換皮 ↑</div>' : '') + (view === 'play' ? [] : L).map(function (b) {
        var isNew = fresh && fresh.indexOf(b.id) >= 0, lk = !!locked[b.id];
        return '<div class="slab' + (isNew ? ' fall' : '') + (lk ? ' lk' : '') + '" data-id="' + esc(b.id) + '" style="--c:' + catOf(b.k).c + (isNew ? ';animation-delay:' + (f++ * .13).toFixed(2) + 's' : '') + '"><span class="tx">＋ ' + (b.mine ? '我的・' : '') + esc(b.t) + '<small>' + esc(b.k) + '｜' + esc(b.see) + '</small></span><button type="button" class="lock" data-lock="' + esc(b.id) + '" aria-pressed="' + lk + '" aria-label="' + (lk ? '解開' : '鎖住這塊') + '：' + esc(b.t) + '" title="' + (lk ? '已鎖住，再抽會保留' : '鎖住這塊') + '">' + (lk ? '🔒' : '🔓') + '</button><button type="button" class="rm" data-rm="' + esc(b.id) + '" aria-label="拿掉：' + esc(b.t) + '">✕</button></div>';
      }).join('');
      $('.many').hidden = L.length <= 5;
      TABS.forEach(function (t) {
        var p = $('[data-panel="' + t.k + '"]');
        p.querySelector('pre').textContent = L.length ? CMDS[t.k](L, id, B13.L, $('.f-redo').checked) : '先在上面點一塊換皮積木，或按「🎲 隨機組一組」，指令會出現在這裡。';
        p.querySelector('.nb').textContent = '換了 ' + L.length + ' 塊';
        p.querySelector('.cp').disabled = !L.length;
      });
    }
    function examples() {
      var box = $('.exs'), row = $('.exrow'), short = function (g) { return (NAMES[g] || g || '').split('・')[0]; };
      var list = EX.filter(function (x) { return x && typeof x.img === 'string' && Array.isArray(x.blocks); });
      list = list.filter(function (x) { return x.game === id; }).concat(list.filter(function (x) { return x.game !== id; }));
      list.forEach(function (x) {
        var src; try { src = new URL(x.img, ROOT); } catch (e) { return; } if (!/^(https?|file):$/.test(src.protocol)) return;
        var names = x.blocks.filter(function (n) { return builtins().some(function (b) { return b.t === n; }); }); if (!names.length) return;
        var f = document.createElement('figure'); f.className = 'ex'; f.hidden = true;
        var im = document.createElement('img'); im.alt = String(x.title || '換皮範例');
        var cap = document.createElement('figcaption');
        [['b', x.title || '換皮範例'], ['span', (x.game ? '用「' + short(x.game) + '」做的｜' : '') + names.join('＋')], ['span', x.note || '']].forEach(function (p) { if (!p[1]) return; var n = document.createElement(p[0]); n.textContent = String(p[1]); cap.appendChild(n); });
        var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'use'; bt.textContent = '套用這組積木'; bt.__names = names;
        f.appendChild(im); f.appendChild(cap); f.appendChild(bt); row.appendChild(f);
        im.onload = function () { f.hidden = false; box.hidden = false; };
        im.onerror = function () { if (f.parentNode) f.parentNode.removeChild(f); };
        im.src = src.href;
      });
    }
    function use(names) {
      var A = builtins(), keep = pile().filter(function (b) { return locked[b.id]; }).map(function (b) { return b.id; }), got = [];
      names.forEach(function (n) { var b = A.filter(function (x) { return x.t === n; })[0]; if (b && keep.indexOf(b.id) < 0 && got.indexOf(b.id) < 0) got.push(b.id); });
      P = keep.concat(got); hideRes(); render(got); mark(id, pile(), 1);
      $('.tower').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    function say(s, t) { var m = $(s); m.textContent = t || ''; m.hidden = !t; }
    function hideRes() { $('.res').hidden = true; say('.r-msg', ''); }
    function roll() {
      var A = all(), byId = {}; A.forEach(function (b) { byId[b.id] = b; });
      var L = pile(), keep = L.filter(function (b) { return locked[b.id]; }), old = L.map(function (b) { return b.id; });
      if (keep.length >= N) { $('.res').hidden = true; say('.r-msg', '已經鎖住 ' + keep.length + ' 塊了；把「抽幾塊」調大，或解開一塊再抽。'); return; }
      var out = keep.slice(), got = [];
      while (out.length < N) {
        var rest = A.filter(function (b) { return out.every(function (x) { return x.id !== b.id; }); }); if (!rest.length) break;
        var diff = rest.filter(function (b) { return out.every(function (x) { return x.k !== b.k; }); }); var pool = diff.length ? diff : rest;
        var neu = pool.filter(function (b) { return old.indexOf(b.id) < 0; }); if (neu.length) pool = neu;
        var p = pool[Math.floor(Math.random() * pool.length)]; out.push(p); got.push(p.id);
      }
      P = out.map(function (b) { return b.id; }); render(got); say('.r-msg', '');
      $('.res span').textContent = '這組是：' + out.map(function (b) { return b.t; }).join('＋'); $('.res').hidden = false;
      mark(id, out, 1); comboLog(id, out, 'dice');
    }
    function make() {
      var t = $('.f-t').value.trim(), lk = $('.f-look').value.trim(), on1 = $('.f-on1').checked, on2 = $('.f-on2').checked;
      if (!lk && !on1 && !on2) { say('.f-msg', '寫一句想要的樣子，或勾一個顏色，再按一次。'); return; }
      MEM = null; var o = store(); if (!Array.isArray(o[id])) o[id] = [];
      var u = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      var r = { u: u, t: t || ('我的積木 ' + (mineList().length + 1)), k: $('.f-k').value, look: lk, c1: on1 ? $('.f-c1').value : '', c2: on2 ? $('.f-c2').value : '' };
      o[id].push(r); var ok = wr('w14mine', o);
      CARDS.forEach(function (c) { c.refresh(); });
      P.push('m:' + u); hideRes(); render(['m:' + u]); mark(id, [toBlock(r, id)], 1);
      $('.f-t').value = ''; $('.f-look').value = ''; $('.f-on1').checked = false; $('.f-on2').checked = false;
      say('.f-msg', ok ? '做好了，已經疊到上面的積木塔。' : '已經疊上去了；這台裝置不讓網頁存資料，重新整理後會不見。');
    }
    function del(btn) {
      if (!btn.classList.contains('sure')) { btn.classList.add('sure'); btn.textContent = '再按一次刪掉'; setTimeout(function () { btn.classList.remove('sure'); btn.textContent = '刪除'; }, 3500); return; }
      if (!MEM) MEM = rd('w14mine'); var o = store(), u = btn.dataset.del;
      Object.keys(o).forEach(function (g) { if (Array.isArray(o[g])) { o[g] = o[g].filter(function (r) { return r && String(r.u) !== u; }); if (!o[g].length) delete o[g]; } });
      wr('w14mine', o); delete locked['m:' + u]; hideRes();
      CARDS.forEach(function (c) { c.drop('m:' + u); });
    }
    function copy(btn) {
      var L = pile(); if (!L.length) return; var T = TABS.filter(function (x) { return x.k === btn.dataset.cp; })[0], B13 = base13(); if (key13(B13) + getView() !== last13) render();
      var t = CMDS[T.k](L, id, B13.L, $('.f-redo').checked);
      mark(id, L, 2); comboLog(id, L, T.how);
      function done(m) { btn.textContent = m; clearTimeout(btn.__t); btn.__t = setTimeout(function () { btn.textContent = T.btn; }, 2400); }
      function fb() { var a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); done(ok ? T.done : '沒複製成功，請長按上面的指令全選複製'); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { done(T.done); }, fb); else fb();
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !el.contains(b)) return;
      if (getView() === 'play' && (b.classList.contains('chip') || b.classList.contains('dice') || b.classList.contains('again') || b.classList.contains('use') || b.classList.contains('add'))) setView('both');
      if (b.classList.contains('chip')) { var k = b.dataset.id, i = P.indexOf(k); hideRes(); if (i >= 0) { P.splice(i, 1); delete locked[k]; render(); } else { P.push(k); mark(id, pile().filter(function (x) { return x.id === k; }), 1); render([k]); } return; }
      if (b.dataset.lock) { var q = b.dataset.lock; if (locked[q]) delete locked[q]; else locked[q] = 1; say('.r-msg', ''); render(); var nb = [].filter.call(el.querySelectorAll('.lock'), function (x) { return x.dataset.lock === q; })[0]; if (nb) nb.focus({ preventScroll: true }); return; }
      if (b.dataset.rm) { var r = P.indexOf(b.dataset.rm); if (r >= 0) P.splice(r, 1); delete locked[b.dataset.rm]; hideRes(); render(); return; }
      if (b.dataset.n) { N = +b.dataset.n; [].forEach.call(el.querySelectorAll('.nums button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); say('.r-msg', ''); return; }
      if (b.classList.contains('dice') || b.classList.contains('again')) { roll(); return; }
      if (b.classList.contains('mk')) { var fm = $('.form'); fm.hidden = !fm.hidden; b.setAttribute('aria-expanded', String(!fm.hidden)); say('.f-msg', ''); return; }
      if (b.classList.contains('add')) { make(); return; }
      if (b.dataset.del) { del(b); return; }
      if (b.dataset.view) { setView(b.dataset.view); return; }
      if (b.classList.contains('pchip')) { if (getView() === 'skin') setView('both'); toggle13(b.dataset.p); return; }
      if (b.dataset.tab) { [].forEach.call(el.querySelectorAll('[data-tab]'), function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); }); [].forEach.call(el.querySelectorAll('[data-panel]'), function (x) { x.hidden = x.dataset.panel !== b.dataset.tab; }); return; }
      if (b.classList.contains('use')) { use(b.__names); return; }
      if (b.classList.contains('cp')) copy(b);
    });
    el.addEventListener('input', function (e) { var c = e.target.classList; if (c.contains('f-c1')) $('.f-on1').checked = true; if (c.contains('f-c2')) $('.f-on2').checked = true; });
    el.addEventListener('change', function (e) { if (e.target.classList.contains('f-redo')) render(); });
    var card = { el: el, sync: function () { if (key13(base13()) + getView() !== last13) render(); }, refresh: function () { chips(); render(); }, drop: function (k) { var i = P.indexOf(k); if (i >= 0) P.splice(i, 1); delete locked[k]; $('.res').hidden = true; chips(); render(); } };
    CARDS.push(card); chips(); render(); examples();
  }
  function mount(el) { if (el.__skn || !TH[el.dataset.g]) return; el.__skn = 1; build(el, el.dataset.g); }
  function sync13() { CARDS.forEach(function (c) { c.sync(); }); }
  window.addEventListener('storage', function (e) { if (e.key === 'w14mine') { MEM = null; CARDS.forEach(function (c) { c.refresh(); }); } else if (e.key === null || /^(w13stack|w13combos|w14base|w14view)$/.test(e.key)) sync13(); });
  window.addEventListener('focus', sync13); window.addEventListener('pageshow', sync13);
  /* 玩法卡和換皮卡放在同一頁時，點完玩法積木馬上跟上 */
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.stk,.stkm')) { setTimeout(sync13, 0); setTimeout(sync13, 800); } }, true);
  function get(f) { return fetch(ROOT + f + '?v=' + VER).then(function (r) { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); }); }
  function boot() {
    var st = document.createElement('style'); st.id = 'skn-css'; st.textContent = CSS; document.head.appendChild(st);
    var els = [].slice.call(document.querySelectorAll('.skn'));
    els.forEach(function (e) { if (!e.childNodes.length) e.innerHTML = '<p class="note">換皮卡載入中……超過 15 秒沒出現，請重新整理頁面。</p>'; });
    Promise.all([get('skin_data.json'), get('stack_data.json').catch(function () { return null; }), get('skin_examples.json').catch(function () { return []; })]).then(function (j) {
      D = j[0]; EX = Array.isArray(j[2]) ? j[2] : []; if (j[1] && j[1].games) Object.keys(j[1].games).forEach(function (k) { NAMES[k] = j[1].games[k].name; ONE[k] = j[1].games[k].oneLine || ''; });
      W13 = j[1];
      els.forEach(function (e) { if (!NAMES[e.dataset.g] && e.dataset.name) NAMES[e.dataset.g] = e.dataset.name; });
      if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { mount(x.target); io.unobserve(x.target); } }); }, { rootMargin: '300px' }); els.forEach(function (e) { io.observe(e); }); }
      else els.forEach(mount);
      function vis() { els.forEach(function (e) { if (e.offsetParent !== null) mount(e); }); }
      vis(); setTimeout(vis, 1500);
      document.addEventListener('change', function (ev) { if (ev.target && ev.target.id === 'gsel') setTimeout(vis, 60); });
    }).catch(function (err) { console.warn('skin', err); els.forEach(function (e) { e.textContent = '換皮卡沒有載入成功，請重新整理頁面。'; }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
