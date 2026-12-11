(function () {
  'use strict';
  var root = document.documentElement;
  var EMAIL = 'swapnilpatil8289@gmail.com';

  try { var s = localStorage.getItem('theme'); if (s === 'light' || s === 'dark') root.setAttribute('data-theme', s); } catch (e) {}
  document.getElementById('theme').addEventListener('click', function () {
    var cur = root.getAttribute('data-theme');
    var dark = cur ? cur === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    var next = dark ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Skill rings and counters animate when scrolled into view
  var rings = document.getElementById('rings');
  function fill() {
    rings.querySelectorAll('.val').forEach(function (c) {
      var v = Number(c.getAttribute('data-v')) || 0;
      c.setAttribute('stroke-dasharray', (v * 2.136).toFixed(1) + ' 214');
    });
  }
  function count() {
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var end = Number(el.getAttribute('data-count')) || 0, n = 0;
      if (reduce) { el.textContent = end; return; }
      var t = setInterval(function () { n++; el.textContent = n; if (n >= end) clearInterval(t); }, 90);
    });
  }
  function watch(el, fn) {
    if ('IntersectionObserver' in window && !reduce) {
      new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { fn(); ob.disconnect(); } }, { threshold: 0.25 }).observe(el);
    } else { fn(); }
  }
  watch(rings, fill);
  watch(document.querySelector('.stats'), count);

  // Experience filter
  var chips = document.querySelectorAll('.chip'), roles = document.querySelectorAll('#roles > li'), empty = document.getElementById('empty');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var t = c.getAttribute('data-tag'), n = 0;
      chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      roles.forEach(function (li) {
        var ok = t === 'all' || (li.getAttribute('data-tags') || '').split(' ').indexOf(t) !== -1;
        li.hidden = !ok; if (ok) n++;
      });
      empty.hidden = n !== 0;
    });
  });
  document.querySelectorAll('.role-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', open ? 'false' : 'true');
      b.nextElementSibling.hidden = open;
    });
  });

  // Contact: builds a mailto link from encoded text only
  var note = document.getElementById('note');
  function say(t) { note.textContent = t; setTimeout(function () { note.textContent = ''; }, 3000); }
  document.getElementById('send').addEventListener('click', function () {
    var name = document.getElementById('m-name').value.trim().slice(0, 80);
    var sub = document.getElementById('m-sub').value.trim().slice(0, 120) || 'Hello from your website';
    var msg = document.getElementById('m-msg').value.trim().slice(0, 1500);
    var body = (msg + (name ? '\n\n' + name : ''));
    window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(sub) + '&body=' + encodeURIComponent(body);
  });
  document.getElementById('copy').addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(EMAIL).then(function () { say('Copied'); }, function () { say('Copy failed'); });
    } else { say('Copy not supported'); }
  });
  // Neat fallback if an image file is missing
  var RAW = 'https://raw.githubusercontent.com/swapnilpatil8289/profile/main/';
  var PH = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="14" fill="#14213D"/><text x="50" y="62" font-family="Georgia,serif" font-size="36" font-weight="700" text-anchor="middle" fill="#F2B33D">SP</text></svg>');
  document.querySelectorAll('img').forEach(function (im) {
    function bad() {
      var st = im.getAttribute('data-fb') || '0', src = im.getAttribute('src') || '';
      if (st === '2') return;
      if (st === '0' && /^assets\//.test(src)) { im.setAttribute('data-fb', '1'); im.src = RAW + src; }
      else { im.setAttribute('data-fb', '2'); im.src = PH; }
    }
    im.addEventListener('error', bad);
    if (im.complete && im.naturalWidth === 0) bad();
  });
  document.getElementById('year').textContent = String(new Date().getFullYear());
})();
