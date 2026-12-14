(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }

  // Scroll progress bar
  var bar = $('#progress'), queued = false;
  function prog() {
    queued = false;
    var h = root.scrollHeight - window.innerHeight;
    bar.style.setProperty('--p', h > 0 ? Math.min(1, window.scrollY / h).toFixed(4) : '0');
  }
  window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(prog); } }, { passive: true });
  prog();

  // 3D tilt and spotlight on cards
  var TILT = '.svc, .rings li, .certs a, .stats div, .ai-card';
  function enableTilt(el) {
    el.classList.add('tilt');
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', ((x - 0.5) * 10).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(2) + 'deg');
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    });
    el.addEventListener('pointerleave', function () { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  }

  // Scroll reveal (classes are added by script, so content stays visible without JS)
  var targets = $$('main section > h2, .svc, .rings li, .roles > li, .certs a, .stats div, .ai-card, .about > *, .timeline li, .mailer, .tools');
  function settle(el) {
    el.classList.remove('rv', 'in'); el.style.removeProperty('transition-delay');
    if (!reduce && fine && el.matches(TILT)) enableTilt(el);
  }
  if (reduce || !('IntersectionObserver' in window)) {
    if (!reduce && fine) targets.forEach(function (el) { if (el.matches(TILT)) enableTilt(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('rv'); });
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.style.setProperty('transition-delay', (n++ % 6) * 70 + 'ms');
        el.classList.add('in');
        io.unobserve(el);
        setTimeout(function () { settle(el); }, 1100);
      });
    }, { threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
  }


  // Radar chart built from the skill rings (single source of truth)
  var radar = $('#radar');
  if (radar) {
    var SHORT = { 'Git, GitHub, GitLab': 'Git / GitLab', 'Cloud (AWS, Azure)': 'Cloud', 'ERP (ERPNext, Frappe)': 'ERP', 'REST API development': 'REST APIs', 'Web technologies': 'Web', 'Internet of Things': 'IoT' };
    var NS = 'http://www.w3.org/2000/svg';
    var items = $$('#rings li').map(function (li) {
      var n = li.querySelector('span').textContent;
      return { n: n, s: SHORT[n] || n, v: Number(li.querySelector('.val').getAttribute('data-v')) || 0 };
    });
    var cx = 230, cy = 215, R = 140, N = items.length;
    var mk = function (name, attrs, parent) {
      var e = document.createElementNS(NS, name);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      (parent || radar).appendChild(e); return e;
    };
    var pt = function (i, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / N; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    var f1 = function (n) { return n.toFixed(1); };
    [25, 50, 75, 100].forEach(function (l) {
      mk('polygon', { 'class': 'rgrid', points: items.map(function (_, i) { var p = pt(i, R * l / 100); return f1(p[0]) + ',' + f1(p[1]); }).join(' ') });
    });
    items.forEach(function (it, i) {
      var p = pt(i, R), q = pt(i, R + 16);
      mk('line', { 'class': 'raxis', x1: cx, y1: cy, x2: f1(p[0]), y2: f1(p[1]) });
      var t = mk('text', { 'class': 'rlabel', x: f1(q[0]), y: f1(q[1] + (q[1] < cy - R / 2 ? -2 : q[1] > cy + R / 2 ? 12 : 4)), 'text-anchor': q[0] < cx - 12 ? 'end' : q[0] > cx + 12 ? 'start' : 'middle' });
      t.textContent = it.s;
    });
    var g = mk('g', { 'class': 'rdata' });
    mk('polygon', { points: items.map(function (it, i) { var p = pt(i, R * it.v / 100); return f1(p[0]) + ',' + f1(p[1]); }).join(' ') }, g);
    var avg = Math.round(items.reduce(function (a, b) { return a + b.v; }, 0) / N);
    var cn = mk('text', { 'class': 'rcn', x: cx, y: cy - 6 }); cn.textContent = 'Average';
    var cv2 = mk('text', { 'class': 'rcv', x: cx, y: cy + 22 }); cv2.textContent = avg + '%';
    var show = function (it) { cn.textContent = it ? it.s : 'Average'; cv2.textContent = (it ? it.v : avg) + '%'; };
    items.forEach(function (it, i) {
      var p = pt(i, R * it.v / 100);
      var d = mk('circle', { 'class': 'rdot', cx: f1(p[0]), cy: f1(p[1]), r: 5, tabindex: 0, 'aria-label': it.n + ' ' + it.v + ' percent' }, g);
      var tt = document.createElementNS(NS, 'title'); tt.textContent = it.n + ': ' + it.v + '%'; d.appendChild(tt);
      d.addEventListener('pointerenter', function () { show(it); });
      d.addEventListener('focus', function () { show(it); });
      d.addEventListener('pointerleave', function () { show(null); });
      d.addEventListener('blur', function () { show(null); });
    });
  }

  // Draw radar and career chart when scrolled into view
  [radar, $('#gantt')].forEach(function (el) {
    if (!el) return;
    if (reduce || !('IntersectionObserver' in window)) { el.classList.add('go'); return; }
    new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { el.classList.add('go'); ob.disconnect(); } }, { threshold: 0.25 }).observe(el);
  });

  // Typing headline
  var rot = $('#rotator');
  var words = ['automation that saves time', 'cloud and DevOps pipelines', 'REST APIs and IoT backends', 'tools people enjoy using'];
  if (rot) {
    if (reduce) { rot.textContent = words[0]; }
    else {
      var wi = 0, ci = words[0].length, del = true;
      (function step() {
        var w = words[wi], d = del ? 28 : 65;
        ci += del ? -1 : 1;
        rot.textContent = w.slice(0, ci) || '\u200b';
        if (!del && ci >= w.length) { del = true; d = 1800; }
        else if (del && ci <= 0) { del = false; wi = (wi + 1) % words.length; d = 350; }
        setTimeout(step, d);
      })();
    }
  }

  // Pipeline packets only when motion is allowed
  if (reduce) $$('.pkt, .pulse').forEach(function (n) { n.parentNode.removeChild(n); });

  // Interactive particle network behind the hero
  var cv = $('#net'), hero = $('#top'), art = $('.art');
  if (cv && cv.getContext && hero) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, P = [], mouse = { x: -999, y: -999 }, vis = true, col = '#2B4FE0', frame = 0;
    var size = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = W < 600 ? 26 : Math.min(70, Math.round(W / 16));
      P = [];
      for (var i = 0; i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.5) * 0.45 });
      if (reduce) draw(true);
    };
    var draw = function (still) {
      ctx.clearRect(0, 0, W, H);
      if (frame++ % 90 === 0) col = getComputedStyle(root).getPropertyValue('--accent').trim() || col;
      ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1;
      var i, j, p, q, dx, dy, d;
      for (i = 0; i < P.length; i++) {
        p = P[i];
        if (!still) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;
          dx = mouse.x - p.x; dy = mouse.y - p.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < 140 && d > 1) { p.x += dx / d * 0.6; p.y += dy / d * 0.6; }
        }
        ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 6.2832); ctx.fill();
        for (j = i + 1; j < P.length; j++) {
          q = P[j]; dx = p.x - q.x; dy = p.y - q.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < 115) { ctx.globalAlpha = (1 - d / 115) * 0.4; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        dx = mouse.x - p.x; dy = mouse.y - p.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < 150) { ctx.globalAlpha = (1 - d / 150) * 0.7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
    };
    size();
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 150); });
    if (!reduce) {
      if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(hero);
      (function loop() { if (vis && !document.hidden) draw(false); requestAnimationFrame(loop); })();
      if (fine) {
        hero.addEventListener('pointermove', function (e) {
          var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
          if (art) {
            art.style.setProperty('--ay', ((mouse.x / r.width - 0.5) * 10).toFixed(2) + 'deg');
            art.style.setProperty('--ax', ((0.5 - mouse.y / r.height) * 8).toFixed(2) + 'deg');
          }
        });
        hero.addEventListener('pointerleave', function () {
          mouse.x = -999; mouse.y = -999;
          if (art) { art.style.setProperty('--ax', '0deg'); art.style.setProperty('--ay', '0deg'); }
        });
      }
    }
  }
})();
