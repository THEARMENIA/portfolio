/* TNBNU Media loader: the sail mark draws itself while the page or a video loads. */
(function () {
  var C = 3078.76; // circumference of r=490
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var uid = 0;

  function mark(cls) {
    var n = ++uid;
    return '<svg class="tl-mark ' + (cls || '') + '" viewBox="-10 -10 1020 1020" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="tlr' + n + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#ece8e1"/><stop offset="1" stop-color="#8a8178"/></linearGradient>' +
      '<linearGradient id="tls' + n + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#ece8e1"/><stop offset="1" stop-color="#b3aba1"/></linearGradient>' +
      '<linearGradient id="tlb' + n + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b3aba1"/></linearGradient>' +
      '</defs>' +
      '<circle class="tl-track" cx="500" cy="500" r="490"/>' +
      '<circle class="tl-ring" cx="500" cy="500" r="490" stroke="url(#tlr' + n + ')" transform="rotate(-90 500 500)"/>' +
      '<path class="tl-blade" fill="url(#tlb' + n + ')" d="M954 317 L100 268 C76 266 62 276 62 289 C62 302 76 310 100 311 Z"/>' +
      '<path class="tl-s1" fill="url(#tls' + n + ')" d="M265 354 C320 352 365 362 395 385 C470 450 500 560 490 700 C480 820 440 910 402 975 Z"/>' +
      '<path class="tl-s2" fill="url(#tls' + n + ')" d="M844 350 L408 975 C470 860 515 730 506 560 C503 500 480 460 476 425 C472 392 480 372 510 362 C600 352 720 350 844 350 Z"/>' +
      '</svg>';
  }

  var css =
    '.tl-mark{display:block;overflow:visible}' +
    '.tl-track{fill:none;stroke:rgba(236,232,225,.12);stroke-width:8}' +
    '.tl-ring{fill:none;stroke-width:10;stroke-linecap:round;stroke-dasharray:' + C + ';stroke-dashoffset:' + C + ';transition:stroke-dashoffset .35s cubic-bezier(.3,.7,.3,1)}' +
    '.tl-blade{transform-origin:62px 290px;transform:scaleX(0);transition:transform .9s cubic-bezier(.2,.8,.2,1) .15s}' +
    '.tl-s1,.tl-s2{transform-origin:400px 975px;transform:translateY(60px) scale(.6);opacity:0;transition:transform 1s cubic-bezier(.2,.8,.2,1),opacity .8s}' +
    '.tl-s1{transition-delay:.35s}.tl-s2{transition-delay:.5s}' +
    '.tl-go .tl-blade{transform:scaleX(1)}' +
    '.tl-go .tl-s1{transform:none;opacity:1}.tl-go .tl-s2{transform:none;opacity:1}' +
    '#tl-intro{position:fixed;inset:0;z-index:9999;background:#0e0e0f;display:grid;place-items:center;transition:opacity .7s ease,visibility .7s}' +
    '#tl-intro .tl-box{display:grid;justify-items:center;gap:26px}' +
    '#tl-intro .tl-mark{width:clamp(96px,16vw,150px);height:auto;transition:transform .9s cubic-bezier(.6,0,.2,1)}' +
    '#tl-intro .tl-word{font:800 13px/1 Manrope,system-ui,sans-serif;letter-spacing:.42em;padding-left:.42em;color:#ece8e1;opacity:0;transform:translateY(8px);transition:opacity .8s .7s,transform .8s .7s}' +
    '#tl-intro .tl-pct{font:300 12px/1 Manrope,system-ui,sans-serif;letter-spacing:.2em;color:#8a8178;font-variant-numeric:tabular-nums;opacity:0;transition:opacity .6s .9s}' +
    '#tl-intro.tl-go .tl-word{opacity:1;transform:none}#tl-intro.tl-go .tl-pct{opacity:1}' +
    '#tl-intro.tl-done{opacity:0;visibility:hidden}#tl-intro.tl-done .tl-mark{transform:scale(1.25)}' +
    'html.tl-lock,html.tl-lock body{overflow:hidden}' +
    '.tl-mini{position:absolute;inset:0;z-index:2;display:grid;place-items:center;background:#0e0e0f;transition:opacity .6s ease,visibility .6s;pointer-events:none}' +
    '.tl-mini .tl-mark{width:clamp(56px,14%,92px);height:auto}' +
    '.tl-mini.tl-done{opacity:0;visibility:hidden}' +
    '@media(prefers-reduced-motion:reduce){.tl-blade,.tl-s1,.tl-s2,.tl-ring,#tl-intro .tl-mark{transition:none!important}}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* A loader that creeps toward 90% until done() is called, then completes. */
  function runner(root, pctEl) {
    var ring = root.querySelector('.tl-ring'), p = 0, t, finished = false;
    function set(v) {
      p = v;
      ring.style.strokeDashoffset = String(C * (1 - p));
      if (pctEl) pctEl.textContent = Math.round(p * 100) + '%';
    }
    function tick() {
      if (finished) return;
      set(p + (0.9 - p) * 0.06);
      t = setTimeout(tick, 60);
    }
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('tl-go'); tick(); }); });
    return {
      done: function (cb) {
        if (finished) return;
        finished = true; clearTimeout(t); set(1);
        setTimeout(cb, reduce ? 0 : 450);
      }
    };
  }

  /* ---------- Page intro, once per visit ---------- */
  var seen = false;
  try { seen = sessionStorage.getItem('tnbnu-intro') === '1'; } catch (e) {}
  if (!seen) {
    try { sessionStorage.setItem('tnbnu-intro', '1'); } catch (e) {}
    var ov = document.createElement('div');
    ov.id = 'tl-intro';
    ov.setAttribute('role', 'status');
    ov.setAttribute('aria-label', 'Loading TNBNU Media');
    ov.innerHTML = '<div class="tl-box">' + mark() + '<span class="tl-word">TNBNU MEDIA</span><span class="tl-pct">0%</span></div>';
    document.documentElement.classList.add('tl-lock');
    document.documentElement.appendChild(ov);
    var r = runner(ov, ov.querySelector('.tl-pct'));
    var start = Date.now(), MIN = reduce ? 0 : 1600, MAX = 6000, closed = false;
    function finish() {
      if (closed) return; closed = true;
      setTimeout(function () {
        r.done(function () {
          ov.classList.add('tl-done');
          document.documentElement.classList.remove('tl-lock');
          setTimeout(function () { ov.remove(); }, 900);
        });
      }, Math.max(0, MIN - (Date.now() - start)));
    }
    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish);
    setTimeout(finish, MAX);
  }

  /* ---------- Video loader for every Drive player ---------- */
  function isVideo(src) { return /drive\.google\.com\/file\/d\/[^/]+\/preview/.test(src || ''); }
  function guard(f) {
    if (f.__tl) return; f.__tl = true;
    var box = f.parentElement;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    var cur = null;
    function start() {
      if (!isVideo(f.getAttribute('src'))) return;
      if (cur) cur.el.remove();
      var el = document.createElement('div');
      el.className = 'tl-mini';
      el.innerHTML = mark();
      box.appendChild(el);
      var r = runner(el), me = { el: el, r: r };
      cur = me;
      var t0 = Date.now();
      me.end = function () {
        setTimeout(function () {
          r.done(function () { el.classList.add('tl-done'); setTimeout(function () { el.remove(); if (cur === me) cur = null; }, 700); });
        }, Math.max(0, (reduce ? 0 : 900) - (Date.now() - t0)));
      };
      setTimeout(me.end, 15000);
    }
    f.addEventListener('load', function () { if (cur && isVideo(f.getAttribute('src'))) cur.end(); });
    new MutationObserver(function () { start(); }).observe(f, { attributes: true, attributeFilter: ['src'] });
    start();
  }
  function scan() { document.querySelectorAll('iframe').forEach(guard); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
})();
