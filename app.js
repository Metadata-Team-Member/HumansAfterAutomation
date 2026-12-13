/* Humans After Automation — vanilla JS, no dependencies. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Tiers ---------- */
  var root = document.querySelector('[data-tiers]');
  if (root) {
    var steps = Array.prototype.slice.call(root.querySelectorAll('.step'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('.panel'));
    var label = root.querySelector('[data-progress-label]');
    var fill = root.querySelector('[data-progress-fill]');
    var prev = root.querySelector('[data-prev]');
    var next = root.querySelector('[data-next]');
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
      if (opts.focus) { steps[n - 1].focus(); }
      if (opts.updateHash && history.replaceState) { history.replaceState(null, '', '#tier-' + n); }
    };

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
    if (!fromHash()) { show(1); }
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

  /* ---------- Gentle reveal ---------- */
  var items = document.querySelectorAll('.section-head, .rcard, .breath-list li, .checks li');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }
})();
