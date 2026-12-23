/*
 * Live figures of the guide page (guide/index.html). Each figure redraws one SVG from its
 * controls; ISO 286 values and expansion coefficients come from engine.js.
 */
(function () {
  'use strict';
  const E = window.TCE, t = I18N.t;
  const $ = s => document.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const n1 = x => x.toFixed(1);
  const fx = (x, d) => { const s = Math.abs(x).toFixed(d); return (x < 0 && +s ? '−' : '') + s; };
  const signed = (x, d) => (x > 0 ? '+' : '') + fx(x, d);
  const gauss = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
  const rect = (x, y, w, h, c) => '<rect class="' + c + '" x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(Math.max(0, w)) + '" height="' + n1(Math.max(0, h)) + '"/>';
  const line = (x1, y1, x2, y2, c) => '<line class="' + c + '" x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '"/>';
  const text = (x, y, s, c, a) => '<text class="' + (c || 'g-t') + '" x="' + n1(x) + '" y="' + n1(y) + '" text-anchor="' + (a || 'middle') + '">' + s + '</text>';
  // dimension line with arrow heads
  function dim(x1, x2, y, label, c) {
    const s = x2 >= x1 ? 1 : -1, head = (x, d) => '<path class="' + c + '-f" d="M' + n1(x) + ' ' + y + 'l' + d * 7 + ' -3.2v6.4z"/>', tight = Math.abs(x2 - x1) < 22;
    return (tight ? line(x1 - 18 * s, y, x1, y, c) + line(x2, y, x2 + 18 * s, y, c) + head(x1, -s) + head(x2, s) : line(x1, y, x2, y, c) + head(x1, s) + head(x2, -s)) +
      text((x1 + x2) / 2, y - 9, label, c + '-t');
  }
  const ppm = p => (p >= 0.01 ? (p * 100).toFixed(1) + '%' : p * 1e6 >= 0.5 ? Math.round(p * 1e6) + ' ppm' : '< 1 ppm');
  const redraw = [];

  /* 1 · three blocks in a frame */
  (function () {
    const TOL = [0.10, 0.05, 0.10, 0.05], NOM = [40, 12, 15, 12.5], ZOOM = 12, S = 9.6, X0 = 34;
    const sumH = 0.30, rss = Math.sqrt(TOL.reduce((s, h) => s + h * h, 0));
    let dev = [0, 0, 0, 0], gaps = [], run = 0, auto = 0, due = null;   // due: gap of the assembly still being animated
    const gapOf = d => 0.5 + d[0] - d[1] - d[2] - d[3];
    const X = v => 60 + (v - 0.15) / 0.7 * 400;
    function draw(d) {
      // sizes at S px/mm; differences and the gap are enlarged by ZOOM (0.5 mm is drawn as 6)
      const w = [0, 1, 2, 3].map(i => (NOM[i] + (i ? 0 : 5.5) + d[i] * ZOOM) * S);
      let g = rect(X0 - 14, 116, w[0] + 28, 16, 'g-frame') + rect(X0 - 14, 40, 14, 76, 'g-frame') + rect(X0 + w[0], 40, 14, 76, 'g-frame'), x = X0;
      for (let i = 1; i < 4; i++) { g += rect(x, 56, w[i], 60, 'g-part p' + i) + text(x + w[i] / 2, 91, fx(NOM[i] + d[i], 2), 'g-num'); x += w[i]; }
      g += text(X0 + w[0] / 2, 128.5, fx(NOM[0] + d[0], 2), 'g-num');
      g += rect(x, 56, X0 + w[0] - x, 60, 'g-gap') + dim(x, X0 + w[0], 32, fx(gapOf(d), 2), 'g-res');
      // every gap so far, with the two predicted ranges
      const bins = {};
      gaps.slice(-600).forEach(v => { const b = Math.round(v / 0.01), k = bins[b] = (bins[b] || 0) + 1; g += '<circle class="g-dot" cx="' + n1(X(b * 0.01)) + '" cy="' + n1(236 - Math.min(17, k) * 4.2) + '" r="2"/>'; });
      g += line(X(0.15), 238, X(0.85), 238, 'g-axis');
      [0.2, 0.35, 0.5, 0.65, 0.8].forEach(v => { g += line(X(v), 238, X(v), 242, 'g-axis') + text(X(v), 254, fx(v, 2), 'g-tick'); });
      const br = (h, y, c, s) => line(X(0.5 - h), y, X(0.5 + h), y, c) + line(X(0.5 - h), y - 4, X(0.5 - h), y + 4, c) + line(X(0.5 + h), y - 4, X(0.5 + h), y + 4, c) + text(X(0.5), y - 5, s, c + '-t');
      g += br(rss, 276, 'g-rss', 'RSS') + br(sumH, 298, 'g-wc', t('Worst case'));
      $('#fig-chain').innerHTML = g;
      $('#out-chain').textContent = gaps.length ? t('Gap {v} mm, {n} built', { v: fx(gaps[gaps.length - 1], 2), n: gaps.length }) : t('Gap {v} mm as drawn', { v: '0.50' });
    }
    const make = () => TOL.map(h => h / 3 * gauss());
    function build(n) {
      cancelAnimationFrame(run);
      if (due != null) gaps.push(due);
      for (let i = 1; i < n; i++) gaps.push(gapOf(make()));
      const a = dev, b = make(), t0 = performance.now();
      dev = b; due = gapOf(b);
      if (calm) { gaps.push(due); due = null; draw(b); return; }
      const step = now => {
        const p = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - p, 3);
        if (p === 1) { gaps.push(due); due = null; draw(b); return; }
        draw(a.map((v, i) => v + (b[i] - v) * e));
        run = requestAnimationFrame(step);
      };
      run = requestAnimationFrame(step);
    }
    const stop = () => { clearInterval(auto); auto = 0; };
    $('#chain-one').addEventListener('click', () => { stop(); build(1); });
    $('#chain-many').addEventListener('click', () => { stop(); build(50); });
    $('#chain-reset').addEventListener('click', () => { stop(); cancelAnimationFrame(run); gaps = []; due = null; dev = [0, 0, 0, 0]; draw(dev); });
    redraw.push(() => draw(dev));
    // builds a few on its own when it first comes into view
    if (!calm) new IntersectionObserver((es, ob) => {
      if (!es[0].isIntersecting) return;
      ob.disconnect();
      let k = 0;
      auto = setInterval(() => { if (++k > 6) stop(); else build(1); }, 1100);
    }, { threshold: 0.6 }).observe($('#fig-chain'));
  })();

  /* 2 · worst case, RSS and simulation for n equal parts of ±0.1 */
  (function () {
    let dist = 'normal';
    function draw() {
      const n = +$('#meth-n').value, h = 0.1, wc = n * h, rss = h * Math.sqrt(n), N = 30000, B = 61;
      const span = wc * 1.12, counts = new Array(B).fill(0), X = v => 20 + (v + span) / (2 * span) * 480;
      let out = 0;
      for (let i = 0; i < N; i++) {
        let s = 0;
        for (let j = 0; j < n; j++) s += dist === 'normal' ? h / 3 * gauss() : h * (2 * Math.random() - 1);
        if (Math.abs(s) > rss) out++;
        const b = Math.floor((s + span) / (2 * span) * B);
        if (b >= 0 && b < B) counts[b]++;
      }
      const max = Math.max.apply(null, counts), bw = 480 / B;
      let g = '';
      counts.forEach((c, b) => { if (c) { const mid = -span + (b + 0.5) / B * 2 * span; g += rect(20 + b * bw + 0.6, 190 - c / max * 160, bw - 1.2, c / max * 160, Math.abs(mid) > rss ? 'g-bar out' : 'g-bar'); } });
      g += line(20, 190, 500, 190, 'g-axis');
      const br = (v, y, c, s) => line(X(-v), y, X(v), y, c) + line(X(-v), y - 5, X(-v), y + 5, c) + line(X(v), y - 5, X(v), y + 5, c) + text(260, y - 6, s, c + '-t');
      g += br(rss, 222, 'g-rss', 'RSS ±' + fx(rss, 2)) + br(wc, 256, 'g-wc', t('Worst case') + ' ±' + fx(wc, 2));
      $('#fig-methods').innerHTML = g;
      $('#meth-nv').textContent = n;
      $('#out-methods').textContent = t('RSS is {q} of worst case. Outside the RSS range: {p}', { q: Math.round(rss / wc * 100) + '%', p: (out / N * 100).toFixed(1) + '%' });
      document.querySelectorAll('[data-dist]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dist === dist)));
    }
    $('#meth-n').addEventListener('input', draw);
    document.querySelectorAll('[data-dist]').forEach(b => b.addEventListener('click', () => { dist = b.dataset.dist; draw(); }));
    redraw.push(draw);
  })();

  /* 3 · tolerance zones of a fit */
  (function () {
    function draw() {
      const D = +$('#fit-d').value, code = $('#fit-code').value, H = E.iso286('H7', D), S = E.iso286(code, D);
      const um = x => Math.round(x * 10000) / 10, hi = um(H.up), lo = um(H.lo), su = um(S.up), sl = um(S.lo);
      const top = Math.max(hi, su), bot = Math.min(lo, sl, 0), k = 170 / Math.max(1, top - bot), Y = v => 40 + (top - v) * k;
      let g = line(30, Y(0), 490, Y(0), 'g-zero') + text(34, Y(0) - 6, 'Ø' + D, 'g-tick', 'start');
      const zone = (x, a, b, c, s) => rect(x, Y(a), 110, Math.max(2, (a - b) * k), c) + text(x + 55, (Y(a) + Y(b)) / 2 + 5, s, 'g-zone-t') +
        text(x + 118, Y(a) + 4, signed(a, a % 1 ? 1 : 0), 'g-tick', 'start') + text(x + 118, Y(b) + (Math.abs(Y(a) - Y(b)) < 14 ? 14 : 4), signed(b, b % 1 ? 1 : 0), 'g-tick', 'start');
      g += zone(110, hi, lo, 'g-hole', 'H7') + zone(310, su, sl, 'g-shaft', code);
      g += text(165, 26, t('Hole'), 'g-t') + text(365, 26, t('Shaft'), 'g-t');
      $('#fig-fits').innerHTML = g;
      $('#fit-dv').textContent = D + ' mm';
      const cmin = lo - su, cmax = hi - sl;
      $('#out-fits').textContent = cmin >= 0 ? t('Clearance fit: {a} to {b} µm of play', { a: fx(cmin, 0), b: fx(cmax, 0) })
        : cmax <= 0 ? t('Interference fit: {a} to {b} µm too big', { a: fx(-cmax, 0), b: fx(-cmin, 0) })
        : t('Transition fit: from {a} µm too big to {b} µm of play', { a: fx(-cmin, 0), b: fx(cmax, 0) });
    }
    ['#fit-d', '#fit-code'].forEach(s => $(s).addEventListener('input', draw));
    redraw.push(draw);
  })();

  /* 4 · steel part in an aluminium housing */
  (function () {
    const al = E.MATERIALS.find(m => m.id === 'al').alpha * 1e-6, st = E.MATERIALS.find(m => m.id === 'steel').alpha * 1e-6;
    function draw() {
      const T = +$('#temp-t').value, dT = T - 20, h = 100 * al * dT, p = 99.8 * st * dT, gap = 0.2 + h - p, Z = 170;
      const wh = 380 + h * Z, wp = wh - gap * Z, x = 260 - wh / 2, tone = Math.max(-1, Math.min(1, dT / 100));
      const heat = 'color-mix(in oklab, ' + (tone > 0 ? 'var(--heat) ' : 'var(--accent) ') + Math.round(Math.abs(tone) * 45) + '%, ';
      let g = '<g style="--tint-h:' + heat + 'var(--g-al));--tint-p:' + heat + 'var(--g-st))">' + rect(x - 22, 150, wh + 44, 24, 'g-tint-h') + rect(x - 22, 60, 22, 90, 'g-tint-h') + rect(x + wh, 60, 22, 90, 'g-tint-h');
      g += rect(x, 76, wp, 74, 'g-tint-p') + '</g>' + rect(x + wp, 76, gap * Z, 74, 'g-gap');
      g += text(x + wp / 2, 118, t('Steel part'), 'g-num') + text(x + wh / 2, 167, t('Aluminium housing'), 'g-num') + dim(x + wp, x + wh, 48, fx(gap, 3), 'g-res');
      g += text(60, 212, t('housing {v}', { v: signed(h, 3) }), 'g-tick', 'start') + text(460, 212, t('part {v}', { v: signed(p, 3) }), 'g-tick', 'end');
      $('#fig-temp').innerHTML = g;
      $('#temp-tv').textContent = fx(T, 0) + ' °C';
      $('#out-temp').textContent = t('Gap at {T}: {v} mm', { T: fx(T, 0) + ' °C', v: fx(gap, 3) });
    }
    $('#temp-t').addEventListener('input', draw);
    redraw.push(draw);
  })();

  /* 5 · tilt at the end of a lever */
  (function () {
    function draw() {
      const a = +$('#tilt-a').value, L = +$('#tilt-l').value, len = 40 + L * 0.72, show = a * 9, y = 168;
      const tipX = 200 + Math.sin(show * Math.PI / 180) * len, tipY = y - Math.cos(show * Math.PI / 180) * len;
      let g = rect(70, y, 260, 16, 'g-frame') + line(200, y, 200, Math.min(y - len, tipY) - 14, 'g-zero');
      g += '<g transform="rotate(' + show.toFixed(2) + ' 200 ' + y + ')">' + rect(180, y - 14, 40, 14, 'g-part p1') + rect(192, y - len, 16, len - 14, 'g-part p1') + '</g>';
      g += dim(200, tipX, Math.max(18, tipY - 10), fx(L * Math.tan(a * Math.PI / 180), 3), 'g-res');
      $('#fig-tilt').innerHTML = g;
      $('#tilt-av').textContent = a.toFixed(2) + '°';
      $('#tilt-lv').textContent = L + ' mm';
      $('#out-tilt').textContent = t('Shift at the tip: {v} mm', { v: fx(L * Math.tan(a * Math.PI / 180), 3) });
    }
    ['#tilt-a', '#tilt-l'].forEach(s => $(s).addEventListener('input', draw));
    redraw.push(draw);
  })();

  /* 6 · spread, shift and Cpk against limits of ±1 */
  (function () {
    // upper tail of the normal distribution (Numerical Recipes erfc, relative error below 1.2e-7)
    function tail(z) {
      const x = Math.abs(z) / Math.SQRT2, k = 1 / (1 + 0.5 * x);
      const c = [-1.26551223, 1.00002368, 0.37409196, 0.09678418, -0.18628806, 0.27886807, -1.13520398, 1.48851587, -0.82215223, 0.17087277];
      const e = k * Math.exp(-x * x + c.reduceRight((s, v) => s * k + v, 0));
      return z >= 0 ? e / 2 : 1 - e / 2;
    }
    function draw() {
      const sd = +$('#cpk-s').value, m = +$('#cpk-m').value, X = v => 260 + v * 130, f = v => Math.exp(-(v - m) * (v - m) / (2 * sd * sd)) * 0.15 / sd;
      const area = (a, b, c) => { let d = 'M' + n1(X(a)) + ' 200'; for (let i = 0; i <= 60; i++) { const v = a + (b - a) * i / 60; d += 'L' + n1(X(v)) + ' ' + n1(200 - f(v) * 105); } return '<path class="' + c + '" d="' + d + 'L' + n1(X(b)) + ' 200Z"/>'; };
      let g = area(-1.85, -1, 'g-area out') + area(-1, 1, 'g-area') + area(1, 1.85, 'g-area out') + line(20, 200, 500, 200, 'g-axis');
      [[-1, 'LSL'], [1, 'USL']].forEach(([v, s]) => { g += line(X(v), 24, X(v), 200, 'g-lim') + text(X(v), 18, s, 'g-lim-t'); });
      const near = m >= 0 ? 1 : -1;
      g += line(X(m), 30, X(m), 200, 'g-mean') + dim(X(m), X(m + near * 3 * sd), 222, '', 'g-wc') + text(X(m + near * 1.5 * sd), 242, '3σ', 'g-wc-t');
      $('#fig-cpk').innerHTML = g;
      const cpk = (1 - Math.abs(m)) / (3 * sd), p = tail((1 - m) / sd) + tail((1 + m) / sd);
      $('#cpk-sv').textContent = sd.toFixed(2) + ' mm';
      $('#cpk-mv').textContent = signed(m, 2) + ' mm';
      $('#out-cpk').textContent = t('Cpk {c}, {p} outside the limits', { c: cpk.toFixed(2), p: ppm(p) });
    }
    ['#cpk-s', '#cpk-m'].forEach(s => $(s).addEventListener('input', draw));
    redraw.push(draw);
  })();

  /* page: language, theme */
  const sel = $('#langSelect');
  sel.innerHTML = I18N.LANGS.map(l => '<option value="' + l.code + '" lang="' + l.code + '">' + l.name + '</option>').join('');
  sel.value = I18N.lang();
  sel.addEventListener('change', () => I18N.goToLang(sel.value));
  $('#btnTheme').addEventListener('click', () => {
    const th = document.documentElement.dataset.theme, dark = th ? th === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('ehcrea.theme', dark ? 'light' : 'dark'); } catch (e) { /* storage unavailable */ }
  });
  I18N.apply();
  redraw.forEach(f => f());
})();
