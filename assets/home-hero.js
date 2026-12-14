
(function () {
  var root = document.getElementById('bh');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var svg = $('#bh-graph'), live = $('#bh-live');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var steps = root.querySelectorAll('.bh-step');
  var el = {};
  ['w-send', 'w-dead', 'w-reply', 'w-idle', 'w-check', 'w-retry', 'break', 'lbl-sent', 'lbl-lost', 'main', 'branch', 'seg', 'known', 'seg-dup',
   'm1', 'm2', 'm3', 'last', 'lbl-fix', 'lbl-main', 'lbl-last', 'q', 'lbl-q', 'lbl-sha', 'dup', 'lbl-dup',
   'p-send', 'p-gap', 'p-reply', 'p-rec', 'pulse'].forEach(function (k) { el[k] = $('#bh-g-' + k); });


  const words = JSON.parse(root.querySelector('#bh-strings').textContent);
  const SAY=words.say, SEE=words.see;
  let absent=false;
  /* ---------- geometry: the graph is laid out in real pixels, on the same four columns as the steps ---------- */
  function set(node, attrs) { for (var k in attrs) node.setAttribute(k, attrs[k]); }
  function at(node, x, y) { node.setAttribute('transform', 'translate(' + x + ' ' + y + ')'); }
  var lastW = 0;
  function layout(force) {
    var W = Math.round(svg.getBoundingClientRect().width);
    if (!W || (W === lastW && force !== true)) return;
    lastW = W;
    var compact = W < 455;
    svg.classList.toggle('is-tiny', W < 365);
    var H = compact ? 150 : Math.round(Math.min(196, Math.max(162, 162 + (W - 600) * 0.2)));
    if (!compact && window.innerHeight <= 760) H = 142;
    var yF = Math.round(H * 0.4), yM = Math.round(H * 0.8);
    var rQ = compact ? 15 : 17, rD = compact ? 10 : 11, rN = 5.5, rK = 7;
    var c = [0.125, 0.375, 0.625, 0.875].map(function (f) { return Math.round(W * f * 2) / 2; });
    var yB = Math.round((yF - rQ) / 2);
    var x0 = Math.round(12 + (el['lbl-main'].getComputedTextLength() || 30) + 10);
    var bp = Math.max(x0 + 14, c[1] - (compact ? 64 : 104)), mid = (bp + c[1]) / 2;

    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.classList.toggle('is-compact', compact);
    set(el['lbl-fix'], { x: Math.max(81,Math.round(mid - 14)), y: Math.round((yF + yM) / 2) + 4 });
    set(el['lbl-main'], { x: 12, y: yM + 4 });
    set(el.main, { d: 'M' + x0 + ' ' + yM + 'H' + W });
    set(el.branch, { d: 'M' + bp + ' ' + yM + 'C' + mid + ' ' + yM + ' ' + mid + ' ' + yF + ' ' + c[1] + ' ' + yF });
    set(el.m1, { cx: bp, cy: yM });
    set(el.m2, { cx: Math.round(W * 0.5), cy: yM });
    set(el.m3, { cx: Math.round(W * 0.75), cy: yM });
    set(el.last, { cx: c[1], cy: yF });
    set(el['lbl-last'], { x: c[1] - 8, y: yF - 11, 'text-anchor':'end' });

    set(el['w-send'], { d: 'M' + c[1] + ' 0V' + (yF - rN - 3) });
    set(el['lbl-sent'], { x: c[1] - 8, y: yB + 4 });
    set(el['w-reply'], { d: 'M' + c[2] + ' ' + (yF - rK - 3) + 'V' + (yB + 6) });
    set(el['w-dead'], { d: 'M' + c[2] + ' ' + (yB - 6) + 'V0' });
    set(el['w-idle'], { d: 'M' + c[3] + ' 0V' + (yB + 6) });
    at(el['break'], c[2], yB);
    set(el['lbl-lost'], { x: c[2] + 10, y: yB + 4 });
    set(el['w-check'], { d: 'M' + c[3] + ' 0V' + yF + 'H' + (c[2] + rK + 3) });
    set(el['w-retry'], { d: 'M' + c[3] + ' 0V' + (yF - rD - 4) });

    set(el.seg, { d: 'M' + (c[1] + rN + 3) + ' ' + yF + 'H' + (c[2] - rQ - 4) });
    set(el.known, { d: 'M' + (c[1] + rN + 3) + ' ' + yF + 'H' + (c[2] - rK - 1) });
    set(el['seg-dup'], { d: 'M' + (c[2] + rQ + 4) + ' ' + yF + 'H' + (c[3] - rD - 4) });

    at(el.q, c[2], yF);
    [].forEach.call(el.q.querySelectorAll('circle'), function (n) { n.setAttribute('r', rQ); });
    el.q.querySelector('text').setAttribute('y', compact ? 5.7 : 6.4);
    set(el['lbl-q'], { x: c[2], y: yF + rQ + 16 });
    set(el['lbl-sha'], { x: c[2], y: yF + rK + 17 });
    at(el.dup, c[3], yF);
    el.dup.querySelector('circle').setAttribute('r', rD);
    set(el['lbl-dup'], { x: W-6, 'text-anchor':'end', y: yF + rQ + 16 });

    set(el['p-send'], { d: 'M' + c[1] + ' 0V' + yF });
    set(el['p-gap'], { d: 'M' + c[1] + ' ' + yF + 'H' + (c[2] - rQ) });
    set(el['p-reply'], { d: 'M' + c[2] + ' ' + (yF - rQ) + 'V' + yB });
    set(el['p-rec'], { d: 'M' + c[3] + ' 0V' + yF + 'H' + (c[2] + rQ) });
  }

  /* ---------- motion: one pulse that follows the request, and nothing else ---------- */
  var epoch = 0;
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function wait(ms, e) {
    return new Promise(function (done) { setTimeout(function () { done(e === epoch); }, reduce.matches ? 0 : ms); });
  }
  function hidePulse() { el.pulse.style.opacity = '0'; }
  function travel(path, o, e) {
    if (reduce.matches) return Promise.resolve(e === epoch);
    var len = path.getTotalLength(), from = o.from == null ? 0 : o.from, to = o.to == null ? 1 : o.to;
    el.pulse.style.color = 'var(--bh-' + o.color + ')';
    return new Promise(function (done) {
      var t0 = null;
      function frame(now) {
        if (e !== epoch) return done(false);
        if (t0 === null) t0 = now;
        var t = Math.min(1, (now - t0) / o.dur);
        var p = path.getPointAtLength(len * (from + (to - from) * ease(t)));
        at(el.pulse, p.x.toFixed(1), p.y.toFixed(1));
        el.pulse.style.opacity = o.fade ? (1 - t * t).toFixed(2) : '1';
        if (t < 1) return requestAnimationFrame(frame);
        if (!o.hold) hidePulse();
        done(true);
      }
      requestAnimationFrame(frame);
    });
  }
  function pop(node) {
    if (!node || reduce.matches) return;
    node.classList.remove('is-pop');
    void node.getBoundingClientRect();
    node.classList.add('is-pop');
    setTimeout(function () { node.classList.remove('is-pop'); }, 800);
  }
  function setState(s) {
    root.setAttribute('data-state', s);
    const key = s === 'checked' && absent ? 'missing' : s;
    root.dataset.outcome = key === 'missing' ? 'missing' : 'present';
    if (SAY[key]) live.textContent = SAY[key];
    if (SEE[key]) svg.setAttribute('aria-label', SEE[key]);
  }
  function focusTitle(name, wanted) {
    if (!wanted) return;
    var h = $('.bh-panel--' + name + ' .bh-panel-title');
    if (h) h.focus({ preventScroll: true });
  }

  /* The request passes the gates, the commit goes out, the reply is lost. Runs over a scene that is already complete. */
  async function intro() {
    var e = ++epoch;
    hidePulse();
    if (reduce.matches) return;
    pop(steps[0]);
    if (!await wait(260, e)) return;
    pop(steps[1]);
    if (!await wait(220, e)) return;
    if (!await travel(el['p-send'], { dur: 420, color: 'teal', hold: true }, e)) return;
    if (!await travel(el['p-gap'], { dur: 700, color: 'amber' }, e)) return;
    pop(el.q);
    if (!await wait(260, e)) return;
    if (!await travel(el['p-reply'], { dur: 700, color: 'amber', fade: true }, e)) return;
    pop(el['break']); pop(steps[2]);
    if (!await wait(280, e)) return;
    pop($('#bh-code'));
  }

  /* Check the state: read the repository first. The "?" resolves. No retry is ever sent. */
  async function check(refocus, alternate = false) {
    absent = alternate && !absent;
    var e = ++epoch;
    hidePulse();
    setState('checking');
    if (!await wait(180, e)) return;
    if (!await travel(el['p-rec'], { dur: 900, color: 'teal' }, e)) return;
    if (e !== epoch) return;
    setState('checked');
    if (!await wait(380, e)) return;
    focusTitle('checked', refocus);
    if (!await travel(el['p-rec'], { dur: 650, color: 'teal', from: 1, to: 0 }, e)) return;
    pop(steps[3]);
  }

  /* Retry now: nothing is sent either. The scene shows what a blind retry would risk. */
  var riskGuard = false;
  async function showRisk(refocus) {
    var e = ++epoch;
    hidePulse();
    // During the crossfade the new Check button can sit under the first tap.
    riskGuard = true;
    setTimeout(function () { if (epoch === e) riskGuard = false; }, 700);
    setState('risk');
    if (!await wait(320, e)) return;
    focusTitle('risk', refocus);
  }

  function reset(refocus) {
    absent = false; setState('unknown');
    focusTitle('ask', refocus);
    intro();
  }

  root.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act]');
    if (!b || !root.contains(b)) return;
    var s = root.getAttribute('data-state');
    if (b.dataset.act !== 'reset') {
      if (s === 'checking') return;
      if (s === 'risk' && (b.dataset.act !== 'check' || (riskGuard && ev.detail !== 0))) return;
    }
    var fromPanel = !!b.closest('.bh-panel');
    ({ other: () => check(true,true), check: check, retry: showRisk, reset: reset })[b.getAttribute('data-act')](fromPanel);
  });

  setState('unknown');
  window.addEventListener('resize', () => layout(true));
  layout(true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layout(true); });
  if ('ResizeObserver' in window) new ResizeObserver(function () { layout(); }).observe(svg);
  else window.addEventListener('resize', function () { layout(); });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { io.disconnect(); setTimeout(function () { if (root.getAttribute('data-state') === 'unknown') intro(); }, 350); }
    }, { threshold: 0.4 });
    io.observe(svg);
  } else { intro(); }
})();
