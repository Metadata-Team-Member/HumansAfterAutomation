/* Humans After Automation — guided question search. Vanilla JS, no network requests.
   Data comes from knowledge.js (window.HAA_QA). Results appear as you type: the best answer
   in full, plus a few related questions you can open with the mouse, touch or arrow keys. */
(function () {
  'use strict';
  var QA = Array.isArray(window.HAA_QA) ? window.HAA_QA : [];
  var form = document.querySelector('[data-ask-form]');
  if (!form || !QA.length) { return; }

  var input = form.querySelector('[data-ask-input]');
  var clearBtn = form.querySelector('[data-ask-clear]');
  var results = document.querySelector('[data-ask-results]');
  var status = document.querySelector('[data-ask-status]');
  var starters = document.querySelector('[data-starters]');
  var browseBtn = document.querySelector('[data-browse]');
  var byId = {};
  QA.forEach(function (e) { byId[e.id] = e; });

  var TIERS = { 1: ['○', 'Reframing the Narrative'], 2: ['□', 'Untangling Worth from Work'], 3: ['△', 'Rebuilding Our Social Muscle'], 4: ['◇', 'Living After Automation'] };
  var LABEL = { purpose: 'Meaning without a job', why40: 'Why we work so much', money: 'Is money real?', lazy: 'Won\u2019t we get lazy?', fear: 'My fear about AI', bills: 'Rent and bills', community: 'Loneliness and community' };
  var STARTERS = ['purpose', 'why40', 'money', 'lazy', 'fear', 'bills'];
  var MIN_SCORE = 2.6;
  var MAX_RELATED = 3;

  /* ---------- text helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  var STOP = {};
  ('a an the and or but of to in on at for from by with without into is are was were be been being am do does did ' +
   'how what why when where which who whom can could should would will shall may might must i me my mine we us our you your ' +
   'it its this that these those there here then than so if as about really just really also get got make made tell please ' +
   'really really like want need know think feel going').split(/\s+/).forEach(function (w) { if (w) { STOP[w] = true; } });
  var SYN = { ai: 'artificial intelligence automation', robots: 'automation jobs', robot: 'automation jobs', ubi: 'universal basic income',
    broke: 'bills money', scared: 'fear anxiety afraid', afraid: 'fear anxiety', worried: 'fear anxiety', worry: 'fear anxiety', afford: 'bills money', kids: 'children', mum: 'family', mom: 'family', alone: 'lonely loneliness' };

  function stem(w) {
    if (w.length > 5 && /ies$/.test(w)) { return w.slice(0, -3) + 'y'; }
    if (w.length > 5 && /ing$/.test(w)) { return w.slice(0, -3); }
    if (w.length > 5 && /ed$/.test(w)) { return w.slice(0, -2); }
    if (w.length > 4 && /(ch|sh|x|ss)es$/.test(w)) { return w.slice(0, -2); }
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) { return w.slice(0, -1); }
    return w;
  }
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[\u2018\u2019']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function tokens(s, keepStop) {
    return norm(s).split(' ').filter(function (w) { return w && (keepStop || !STOP[w]); }).map(stem);
  }
  function unique(a) { var seen = {}, out = []; a.forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } }); return out; }

  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) { return max + 1; }
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) { prev[j] = j; }
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      var rowMin = i;
      for (j = 1; j <= b.length; j++) {
        var c = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + c);
        if (cur[j] < rowMin) { rowMin = cur[j]; }
      }
      if (rowMin > max) { return max + 1; }
      prev = cur;
    }
    return prev[b.length];
  }
  // How alike a typed word and an indexed word are (0..1). A typed prefix counts, since people are mid-word.
  function sim(q, w, isLast) {
    if (q === w) { return 1; }
    if (q.length >= 3 && w.indexOf(q) === 0) {
      if (q.length / w.length >= 0.6) { return 0.85; }
      return isLast ? 0.7 : 0;
    }
    if (w.length >= 4 && q.length >= 4 && q.indexOf(w) === 0) { return 0.7; }
    if (q.length >= 5 && w.length >= 5 && lev(q, w, 1) <= 1) { return 0.7; }
    return 0;
  }

  /* ---------- index ---------- */
  var INDEX = QA.map(function (e) {
    var names = e.minds.map(function (m) { return m.who + ' ' + m.work; }).join(' ');
    var body = e.lead + ' ' + e.minds.map(function (m) { return m.idea; }).join(' ');
    return {
      e: e,
      fields: [
        { w: 5, t: unique(tokens(e.q)) },
        { w: 4, t: unique(tokens(e.tags)) },
        { w: 4, t: unique(tokens(names, true)) },
        { w: 1.2, t: unique(tokens(body)) },
        { w: 0.6, t: unique(tokens(e.try)) }
      ],
      qNorm: norm(e.q)
    };
  });

  function expand(query) {
    var extra = [];
    norm(query).split(' ').forEach(function (w) { if (SYN[w]) { extra.push(SYN[w]); } });
    return query + ' ' + extra.join(' ');
  }

  function score(entry, qToks, qNorm) {
    var total = 0, matched = 0;
    qToks.forEach(function (q, qi) {
      var best = 0;
      entry.fields.forEach(function (f) {
        for (var i = 0; i < f.t.length; i++) {
          var s = sim(q, f.t[i], qi === qToks.length - 1) * f.w;
          if (s > best) { best = s; }
        }
      });
      if (best > 0) { matched++; }
      total += best;
    });
    if (qNorm.length >= 4 && entry.qNorm.indexOf(qNorm) >= 0) { total += 6; }
    if (qToks.indexOf(entry.e.id) >= 0) { total += 3; }
    return total * (0.5 + 0.5 * (matched / qToks.length));
  }

  function rank(query) {
    var qNorm = norm(query);
    var qToks = unique(tokens(expand(query)));
    if (!qToks.length) { qToks = unique(tokens(query, true)); }
    if (!qToks.length) { return []; }
    return INDEX.map(function (x) { return { e: x.e, s: score(x, qToks, qNorm) }; })
      .filter(function (r) { return r.s > 0; })
      .sort(function (a, b) { return b.s - a.s; });
  }

  /* ---------- rendering ---------- */
  var related = [];
  var active = -1;

  function mind(m) {
    var html = '<li class="mind"><p class="mind-who"><strong>' + esc(m.who) + '</strong><span class="mind-work">' + esc(m.work) + '</span></p>' +
      '<p class="mind-idea">' + esc(m.idea) + '</p>';
    if (m.quote) { html += '<blockquote class="mind-quote"><span aria-hidden="true">“</span>' + esc(m.quote) + '<span aria-hidden="true">”</span></blockquote>'; }
    html += '<a class="mind-link" href="' + esc(m.url) + '" target="_blank" rel="noopener">' + esc(m.link) + ' <span aria-hidden="true">↗</span><span class="sr-only">(opens in a new tab)</span></a></li>';
    return html;
  }

  function card(e) {
    var t = TIERS[e.tier];
    var html = '<article class="qa-card" aria-labelledby="qa-h">' +
      '<p class="qa-tier"><span aria-hidden="true">' + t[0] + '</span> Tier ' + e.tier + ' · ' + esc(t[1]) + '</p>' +
      '<h3 id="qa-h" tabindex="-1">' + esc(e.q) + '</h3>' +
      '<p class="qa-lead">' + esc(e.lead) + '</p>' +
      '<h4 class="qa-sub">Voices who explored this</h4><ul class="minds">' + e.minds.map(mind).join('') + '</ul>' +
      '<aside class="try"><p class="try-h"><span aria-hidden="true">✎</span> Try this</p><p>' + esc(e.try) +
        (e.tryLink ? ' <a href="' + esc(e.tryLink.url) + '" target="_blank" rel="noopener">' + esc(e.tryLink.text) + ' <span aria-hidden="true">↗</span><span class="sr-only">(opens in a new tab)</span></a>' : '') + '</p></aside>';
    if (e.help) {
      html += '<p class="qa-help"><span aria-hidden="true">♡</span> ' + esc(e.help.text) + ' <a href="' + esc(e.help.url) + '" target="_blank" rel="noopener">' + esc(e.help.link) + ' <span aria-hidden="true">↗</span><span class="sr-only">(opens in a new tab)</span></a></p>';
    }
    html += '<div class="qa-actions"><button type="button" class="btn btn-primary" data-tier-jump="' + e.tier + '">Explore Tier ' + e.tier + ': ' + esc(t[1]) + ' <span aria-hidden="true">→</span></button>' +
      (e.jump ? '<a class="btn btn-quiet" href="#' + esc(e.jump) + '">See the steps for this week</a>' : '') + '</div></article>';
    return html;
  }

  function relatedList(items) {
    if (!items.length) { return ''; }
    return '<div class="related"><h4 class="qa-sub" id="rel-h">You might also wonder</h4>' +
      '<ul class="related-list" role="listbox" aria-labelledby="rel-h" data-related>' +
      items.map(function (e, i) {
        return '<li role="option" id="rel-' + i + '" class="rel" data-id="' + esc(e.id) + '" aria-selected="false"><span class="rel-mark" aria-hidden="true">?</span><span class="rel-q">' + esc(e.q) + '</span><span class="rel-go" aria-hidden="true">→</span></li>';
      }).join('') + '</ul></div>';
  }

  function chips(ids) {
    return ids.map(function (id) { var e = byId[id]; return e ? '<li><button type="button" class="starter" data-ask-id="' + e.id + '" title="' + esc(e.q) + '" aria-pressed="false"><span class="starter-q" aria-hidden="true">?</span>' + esc(LABEL[e.id] || e.q) + '</button></li>' : ''; }).join('');
  }

  function say(text) {
    if (status) { status.textContent = text; }
    var wrap = document.querySelector('.ask-wrap');
    if (wrap) { wrap.classList.toggle('has-results', !!results.innerHTML); }
  }

  function setActive(i) {
    active = i;
    var opts = results.querySelectorAll('.rel');
    for (var k = 0; k < opts.length; k++) {
      var on = k === i;
      opts[k].classList.toggle('active', on);
      opts[k].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    if (i >= 0) { input.setAttribute('aria-activedescendant', 'rel-' + i); } else { input.removeAttribute('aria-activedescendant'); }
  }

  function markStarters(id) {
    var btns = starters.querySelectorAll('.starter');
    for (var i = 0; i < btns.length; i++) { btns[i].setAttribute('aria-pressed', String(btns[i].getAttribute('data-ask-id') === id)); }
  }

  function show(entry, others, label) {
    results.innerHTML = card(entry) + relatedList(others);
    related = others;
    setActive(-1);
    input.setAttribute('aria-expanded', others.length ? 'true' : 'false');
    markStarters(entry.id);
    say(label + ' ' + entry.q + (others.length ? '. ' + others.length + ' related questions below.' : ''));
  }

  function noMatch(q) {
    related = [];
    results.innerHTML = '<div class="nomatch"><p class="nomatch-lead">We couldn’t find a close match for “' + esc(q) + '”. That’s okay, here are a few good places to begin:</p>' +
      '<ul class="starters">' + chips(['purpose', 'money', 'lazy', 'community']) + '</ul>' +
      '<p class="nomatch-tip">You could also try a single word such as <em>purpose</em>, <em>bills</em>, <em>loneliness</em> or a thinker’s name like <em>Keynes</em>.</p>' +
      '<button type="button" class="btn btn-quiet" data-browse-inline>Browse all questions</button></div>';
    input.setAttribute('aria-expanded', 'false');
    markStarters('');
    say('No close match. Suggested questions are listed below.');
  }

  function browseAll() {
    var html = '<div class="browse"><h3>All questions</h3>';
    [1, 2, 3, 4].forEach(function (n) {
      var items = QA.filter(function (e) { return e.tier === n; });
      if (!items.length) { return; }
      html += '<section class="browse-group"><h4><span aria-hidden="true">' + TIERS[n][0] + '</span> Tier ' + n + ' · ' + esc(TIERS[n][1]) + '</h4><ul>' +
        items.map(function (e) { return '<li><button type="button" class="browse-item" data-ask-id="' + e.id + '">' + esc(e.q) + '</button></li>'; }).join('') + '</ul></section>';
    });
    results.innerHTML = html + '</div>';
    related = [];
    input.setAttribute('aria-expanded', 'false');
    markStarters('');
    say('Showing all ' + QA.length + ' questions.');
  }

  function syncClear() { clearBtn.hidden = !input.value; }

  function run(query) {
    query = String(query || '').trim();
    if (!query) { reset(false); return; }
    if (/^(help|all|browse|\?)$/i.test(query)) { browseAll(); return; }
    var ranked = rank(query);
    if (!ranked.length || ranked[0].s < MIN_SCORE) { noMatch(query); return; }
    var others = ranked.slice(1).filter(function (r) { return r.s >= ranked[0].s * 0.3 && r.s >= MIN_SCORE * 0.75; })
      .slice(0, MAX_RELATED).map(function (r) { return r.e; });
    show(ranked[0].e, others, 'Best match:');
  }

  function openEntry(id, focusHeading) {
    var e = byId[id];
    if (!e) { return; }
    input.value = e.q;
    syncClear();
    var others = QA.filter(function (x) { return x.id !== id && x.tier === e.tier; }).slice(0, MAX_RELATED);
    show(e, others, 'Showing:');
    if (focusHeading) {
      var h = results.querySelector('#qa-h');
      if (h) { try { h.focus({ preventScroll: true }); } catch (x) { h.focus(); } }
    }
    var top = results.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.6) { results.scrollIntoView({ block: 'start' }); }
  }

  function reset(focus) {
    input.value = '';
    syncClear();
    results.innerHTML = '';
    related = [];
    setActive(-1);
    input.setAttribute('aria-expanded', 'false');
    markStarters('');
    say('');
    if (focus) { input.focus(); }
  }

  /* ---------- events ---------- */
  starters.innerHTML = chips(STARTERS);
  var timer = null;
  input.addEventListener('input', function () {
    syncClear();
    clearTimeout(timer);
    timer = setTimeout(function () { run(input.value); }, 120);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearTimeout(timer);
    if (active >= 0 && related[active]) { openEntry(related[active].id, true); return; }
    run(input.value);
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' && related.length) { e.preventDefault(); setActive(active + 1 >= related.length ? -1 : active + 1); }
    else if (e.key === 'ArrowUp' && related.length) { e.preventDefault(); setActive(active - 1 < -1 ? related.length - 1 : active - 1); }
    else if (e.key === 'Escape') { e.preventDefault(); reset(true); }
  });
  clearBtn.addEventListener('click', function () { reset(true); });
  if (browseBtn) { browseBtn.addEventListener('click', function () { input.value = ''; syncClear(); browseAll(); }); }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) { return; }
    var s = t.closest('[data-ask-id]');
    if (s) { openEntry(s.getAttribute('data-ask-id'), false); return; }
    var rel = t.closest('.rel');
    if (rel) { openEntry(rel.getAttribute('data-id'), true); return; }
    if (t.closest('[data-browse-inline]')) { browseAll(); return; }
    var j = t.closest('[data-tier-jump]');
    if (j && window.HAA && window.HAA.goTier) { window.HAA.goTier(Number(j.getAttribute('data-tier-jump'))); }
  });

  // Escape anywhere inside the search section returns to the empty state.
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') { return; }
    var sec = document.getElementById('ask');
    if (sec && sec.contains(document.activeElement) && (input.value || results.innerHTML)) { e.preventDefault(); reset(true); }
  });

  // Press "/" anywhere to jump to the search box.
  document.addEventListener('keydown', function (e) {
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      input.focus();
      input.select();
      var wrap = document.getElementById('ask');
      if (wrap && wrap.scrollIntoView) { wrap.scrollIntoView({ block: 'start' }); }
    }
  });

  window.HAA = window.HAA || {};
  window.HAA.search = { rank: rank, run: run };
  syncClear();
})();
