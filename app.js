/* Humans After Automation — vanilla JS, no dependencies. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var showTier = null; // set below once the tiers are wired up
  var tierNames = { 1: 'Reframing the Narrative', 2: 'Untangling Worth from Work', 3: 'Rebuilding Our Social Muscle', 4: 'Living After Automation' };

  /* ---------- Tiers ---------- */
  var root = document.querySelector('[data-tiers]');
  if (root) {
    var steps = Array.prototype.slice.call(root.querySelectorAll('.step'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('.panel'));
    var label = root.querySelector('[data-progress-label]');
    var fill = root.querySelector('[data-progress-fill]');
    var prev = root.querySelector('[data-prev]');
    var next = root.querySelector('[data-next]');
    var copyBtn = root.querySelector('[data-copy]');
    var copyLabel = root.querySelector('[data-copy-label]');
    var copyStatus = root.querySelector('[data-copy-status]');
    var total = panels.length;
    var current = 1;
    var visited = {};

    var show = function (n, opts) {
      opts = opts || {};
      n = Math.max(1, Math.min(total, n));
      current = n;
      visited[n] = true;
      panels.forEach(function (p) { p.hidden = Number(p.getAttribute('data-tier')) !== n; });
      steps.forEach(function (s) {
        var i = Number(s.getAttribute('data-step'));
        if (i === n) { s.setAttribute('aria-current', 'step'); } else { s.removeAttribute('aria-current'); }
        s.classList.toggle('visited', !!visited[i]);
      });
      label.textContent = 'Tier ' + n + ' of ' + total;
      fill.style.width = (n / total * 100) + '%';
      prev.disabled = n === 1;
      next.disabled = n === total;
      next.textContent = n === total ? 'You made it ✓' : 'Next tier →';
      copyLabel.textContent = 'Copy link to Tier ' + n;
      copyStatus.textContent = '';
      if (opts.focus) { steps[n - 1].focus(); }
      if (opts.updateHash && history.replaceState) { history.replaceState(null, '', '#tier-' + n); }
    };

    showTier = show;

    var tierUrl = function () { return location.href.split('#')[0] + '#tier-' + current; };
    var fallbackCopy = function (text) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    };
    copyBtn.addEventListener('click', function () {
      var text = tierUrl();
      var done = function (ok) { copyStatus.textContent = ok ? '✓ Link copied' : 'Press Ctrl+C to copy: ' + text; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else { done(fallbackCopy(text)); }
    });

    steps.forEach(function (s) {
      s.addEventListener('click', function () { show(Number(s.getAttribute('data-step')), { updateHash: true }); });
      s.addEventListener('keydown', function (e) {
        var i = Number(s.getAttribute('data-step'));
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show(i + 1, { focus: true, updateHash: true }); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show(i - 1, { focus: true, updateHash: true }); }
        if (e.key === 'Home') { e.preventDefault(); show(1, { focus: true, updateHash: true }); }
        if (e.key === 'End') { e.preventDefault(); show(total, { focus: true, updateHash: true }); }
      });
    });
    prev.addEventListener('click', function () { show(current - 1, { updateHash: true }); });
    next.addEventListener('click', function () { show(current + 1, { updateHash: true }); });

    var fromHash = function () {
      var m = /^#tier-(\d)$/.exec(location.hash);
      if (m) { show(Number(m[1])); return true; }
      return false;
    };
    window.addEventListener('hashchange', fromHash);
    if (fromHash()) {
      var t = document.getElementById('tiers');
      if (t && t.scrollIntoView) { setTimeout(function () { t.scrollIntoView(); }, 50); }
    } else { show(1); }
  }

  /* ---------- Reframe toggle ---------- */
  var rf = document.querySelector('[data-reframe]');
  if (rf) {
    var btns = Array.prototype.slice.call(rf.querySelectorAll('[data-view-btn]'));
    var note = rf.querySelector('[data-reframe-note]');
    var notes = {
      old: "You're reading the Old Story. Notice how it feels in your body.",
      'new': "You're reading the Human Story. Notice what softens."
    };
    var setView = function (v) {
      rf.setAttribute('data-view', v);
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-view-btn') === v)); });
      note.textContent = notes[v];
      // restart the gentle fade on the visible lines
      var lines = rf.querySelectorAll('.line');
      lines.forEach(function (l) { l.style.animation = 'none'; void l.offsetWidth; l.style.animation = ''; });
    };
    btns.forEach(function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-view-btn')); }); });
  }

  /* ---------- Checklist (stored only in this browser) ---------- */
  var boxes = Array.prototype.slice.call(document.querySelectorAll('[data-check]'));
  var count = document.querySelector('[data-count]');
  var KEY = 'haa-steps-v1';
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  var update = function () {
    var n = boxes.filter(function (b) { return b.checked; }).length;
    if (count) { count.textContent = n + ' of ' + boxes.length + ' started' + (n === boxes.length ? ' — lovely work.' : ''); }
  };
  boxes.forEach(function (b) {
    b.checked = !!saved[b.getAttribute('data-check')];
    b.addEventListener('change', function () {
      saved[b.getAttribute('data-check')] = b.checked;
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* storage unavailable: fine */ }
      update();
    });
  });
  update();

  /* ---------- Jump to a tier (shared by the check-in and the search answers) ---------- */
  var goTier = function (n) {
    if (showTier) { showTier(n, { updateHash: true }); }
    var t = document.getElementById('tiers');
    if (t) { t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
    var st = document.querySelector('.step[data-step="' + n + '"]');
    if (st) { setTimeout(function () { st.focus({ preventScroll: true }); }, reduce ? 0 : 600); }
  };
  window.HAA = window.HAA || {};
  window.HAA.goTier = goTier;

  /* ---------- Check-in ---------- */
  var ci = document.querySelector('[data-checkin]');
  if (ci) {
    var choices = Array.prototype.slice.call(ci.querySelectorAll('.choice'));
    var refl = document.querySelector('[data-reflection]');
    var reflText = refl.querySelector('[data-reflection-text]');
    var go = refl.querySelector('[data-goto]');
    var target = 1;
    choices.forEach(function (c) {
      c.addEventListener('click', function () {
        choices.forEach(function (o) { o.setAttribute('aria-pressed', String(o === c)); });
        target = Number(c.getAttribute('data-tier'));
        reflText.textContent = c.getAttribute('data-text');
        go.textContent = 'Go to Tier ' + target + ': ' + tierNames[target] + ' →';
        refl.hidden = false;
      });
    });
    go.addEventListener('click', function () { goTier(target); });
  }

  /* ---------- Week slider ---------- */
  var wk = document.querySelector('[data-week]');
  if (wk) {
    var range = wk.querySelector('[data-range]');
    var out = wk.querySelector('[data-out]');
    var bar = wk.querySelector('[data-bar]');
    var take = wk.querySelector('[data-takeaway]');
    var presets = Array.prototype.slice.call(wk.querySelectorAll('.preset'));
    var base = { sleep: 56, work: 48, chores: 20, people: 44 };
    var names = { sleep: 'sleep', work: 'work and commute', chores: 'chores and admin', people: 'time for people and life' };
    var order = ['sleep', 'work', 'chores', 'people'];
    var takeaways = function (h, work, people) {
      if (h === 0) { return 'This is a typical week today: work takes the biggest slice of our waking hours, and people get whatever is left.'; }
      if (h < 5) { return h + ' hours back is a slow dinner with friends, or a proper Sunday lie-in without watching the clock.'; }
      if (h < 10) { return h + ' hours back is a regular shared meal, a long phone call to someone you miss, and a little more rest.'; }
      if (h < 15) { return h + ' hours back is a four-day-week feeling: a free afternoon to help a neighbour, join a class, or simply rest.'; }
      if (h < 20) { return h + ' hours back is about two free afternoons a week: time to cook for others, learn something for joy, and be properly present.'; }
      if (h < 25) { return h + ' hours back is half a working week returned: a standing community day, caring for family, and time left over for rest.'; }
      if (h < 30) { return h + ' hours back means work shrinks to about ' + work + ' hours: room for caregiving, creativity, learning and plenty of company.'; }
      return 'With 30 hours back, work is about ' + work + ' hours a week, close to the fifteen-hour week Keynes imagined in 1930. That leaves ' + people + ' hours for people and life.';
    };
    var pcts = function (hours) {
      // largest-remainder rounding so percentages always add up to 100
      var exact = order.map(function (k) { return hours[k] / 168 * 100; });
      var floors = exact.map(Math.floor);
      var left = 100 - floors.reduce(function (a, b) { return a + b; }, 0);
      exact.map(function (v, i) { return { i: i, r: v - Math.floor(v) }; })
        .sort(function (a, b) { return b.r - a.r; })
        .slice(0, left).forEach(function (o) { floors[o.i] += 1; });
      return floors;
    };
    var renderWeek = function (h) {
      var hours = { sleep: base.sleep, work: base.work - h, chores: base.chores, people: base.people + h };
      var p = pcts(hours);
      out.textContent = h;
      range.style.setProperty('--pct', (h / 30 * 100) + '%');
      range.setAttribute('aria-valuetext', h + ' hours back each week');
      var label = 'A 168-hour week: ';
      order.forEach(function (k, i) {
        var seg = bar.querySelector('[data-seg="' + k + '"]');
        seg.style.flexBasis = (hours[k] / 168 * 100) + '%';
        seg.classList.toggle('narrow', hours[k] / 168 < 0.085);
        seg.querySelector('.seg-pill').textContent = hours[k] + 'h';
        var leg = wk.querySelector('[data-leg="' + k + '"]');
        leg.querySelector('[data-h]').textContent = hours[k] + 'h';
        leg.querySelector('[data-p]').textContent = p[i] + '%';
        label += names[k] + ' ' + hours[k] + ' hours' + (i < 3 ? ', ' : '.');
      });
      bar.setAttribute('aria-label', label);
      take.textContent = takeaways(h, hours.work, hours.people);
      presets.forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-preset')) === h)); });
    };
    range.addEventListener('input', function () { renderWeek(Number(range.value)); });
    presets.forEach(function (b) {
      b.addEventListener('click', function () { range.value = b.getAttribute('data-preset'); renderWeek(Number(range.value)); });
    });
    renderWeek(Number(range.value));
  }

  /* ---------- Evening / Daylight mode ---------- */
  var tbtn = document.querySelector('[data-theme-toggle]');
  if (tbtn) {
    var tlabel = tbtn.querySelector('[data-theme-label]');
    var meta = document.querySelector('meta[name="theme-color"]');
    var root2 = document.documentElement;
    var applyTheme = function (t, store) {
      root2.setAttribute('data-theme', t);
      tlabel.textContent = t === 'evening' ? 'Daylight' : 'Evening';
      if (meta) { meta.setAttribute('content', t === 'evening' ? '#151A33' : '#FBF5E9'); }
      if (store) { try { localStorage.setItem('haa-theme', t); } catch (e) { /* fine */ } }
    };
    applyTheme(root2.getAttribute('data-theme') === 'evening' ? 'evening' : 'daylight', false);
    tbtn.addEventListener('click', function () {
      applyTheme(root2.getAttribute('data-theme') === 'evening' ? 'daylight' : 'evening', true);
    });
    var mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
    if (mq && mq.addEventListener) {
      mq.addEventListener('change', function (e) {
        var stored = null; try { stored = localStorage.getItem('haa-theme'); } catch (x) { /* fine */ }
        if (!stored) { applyTheme(e.matches ? 'evening' : 'daylight', false); }
      });
    }
  }

  /* ---------- Gentle reveal ---------- */
  var items = document.querySelectorAll('.section-head, .rcard, .breath-list li, .checks li, .faq details');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }
})();
