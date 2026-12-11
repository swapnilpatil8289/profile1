(function () {
  'use strict';
  var STOP = 'a an the is are was were be been do does did of in on at to for from with and or but not what which who whom how why when where can could would should about tell me you your his her he she it its this that these those i my we our us please any have has had'.split(' ');
  var OK_LINK = /^(#[a-z0-9-]+|https:\/\/github\.com\/swapnilpatil8289\/[A-Za-z0-9_.\/-]*)$/;
  var docs = [], df = {};

  function stem(w) { return w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w; }
  function toks(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9+#]+/g, ' ').split(' ').filter(function (w) { return w && STOP.indexOf(w) === -1; }).map(stem);
  }
  function build() {
    if (docs.length) return;
    var all = (window.KB || []).concat(window.KB_WIKI || []);
    all.forEach(function (d) {
      var head = toks(d.t + ' ' + (d.k || '')), body = toks(d.x), seen = {};
      docs.push({ d: d, head: head, body: body });
      head.concat(body).forEach(function (w) { if (!seen[w]) { seen[w] = 1; df[w] = (df[w] || 0) + 1; } });
    });
  }
  function score(q, doc) {
    var s = 0, n = docs.length;
    q.forEach(function (w) {
      var idf = Math.log(1 + n / (df[w] || 1)), h = doc.head.indexOf(w) !== -1 ? 3 : 0, b = 0;
      doc.body.forEach(function (x) { if (x === w) b++; });
      s += idf * (h + Math.min(b, 3));
    });
    return s;
  }
  function answer(text) {
    var t = text.toLowerCase().trim();
    if (/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/.test(t)) return { x: 'Hello! Ask me about Swapnil\u2019s experience, skills, certifications, or the learning guides.' };
    if (/^(thanks|thank you|ty)\b/.test(t)) return { x: 'You\u2019re welcome! Anything else you\u2019d like to know?' };
    build();
    var q = toks(text);
    if (!q.length) return { x: 'Try asking about skills, experience, certifications, education, or a topic from the guides.' };
    var ranked = docs.map(function (doc) { return { doc: doc, s: score(q, doc) }; }).sort(function (a, b) { return b.s - a.s; });
    if (!ranked.length || ranked[0].s < 2) return { x: 'I could not find that on this site or in the guides. Try asking about skills, experience, certifications, or how to get in touch.', u: '#contact', l: 'Contact Swapnil' };
    var top = ranked[0].doc.d, out = { x: top.x.length > 480 ? top.x.slice(0, 477) + '...' : top.x, u: top.u, l: top.u && top.u.charAt(0) === '#' ? 'Jump to section' : 'Open source page' };
    var next = ranked[1];
    if (next && next.s >= ranked[0].s * 0.7 && next.doc.d.t !== top.t) out.more = next.doc.d;
    return out;
  }

  var panel = document.getElementById('chat'), fab = document.getElementById('chat-open'), log = document.getElementById('chat-log'),
      input = document.getElementById('chat-q'), sugg = document.getElementById('chat-sugg');
  if (!panel) return;

  function add(cls, text) { var p = document.createElement('p'); p.className = 'msg ' + cls; p.textContent = text; log.appendChild(p); return p; }
  function link(parent, u, label) {
    if (!u || !OK_LINK.test(u)) return;
    var a = document.createElement('a'); a.href = u; a.textContent = label;
    if (u.charAt(0) !== '#') { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    else { a.addEventListener('click', function () { close(); }); }
    parent.appendChild(document.createElement('br')); parent.appendChild(a);
  }
  function ask(text) {
    text = String(text || '').trim().slice(0, 200);
    if (!text) return;
    add('me', text);
    var r = answer(text), el = add('bot', r.x);
    link(el, r.u, r.l);
    if (r.more) { var m = document.createElement('span'); m.className = 'rel'; m.textContent = 'Related: ' + r.more.t; el.appendChild(document.createElement('br')); el.appendChild(m); link(el, r.more.u, 'Open'); }
    log.scrollTop = log.scrollHeight;
  }
  function open() {
    panel.hidden = false; fab.setAttribute('aria-expanded', 'true');
    if (!log.childNodes.length) add('bot', 'Hi! I can answer questions about Swapnil\u2019s work, skills and certifications, and search his Beginner and Advanced learning-guide wikis.');
    input.focus();
  }
  function close() { panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); fab.focus(); }

  ['What does Swapnil do?', 'Ansible experience', 'Which certifications?', 'How can I contact him?'].forEach(function (q) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = q;
    b.addEventListener('click', function () { ask(q); }); sugg.appendChild(b);
  });
  fab.addEventListener('click', function () { if (panel.hidden) open(); else close(); });
  document.getElementById('chat-close').addEventListener('click', close);
  document.getElementById('chat-send').addEventListener('click', function () { ask(input.value); input.value = ''; input.focus(); });
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { ask(input.value); input.value = ''; } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(); });
})();
