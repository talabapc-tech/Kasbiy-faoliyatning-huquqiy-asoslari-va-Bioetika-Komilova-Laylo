/* Kasbiy faoliyatning huquqiy asoslari va Bioetika RTR — iOS uslubidagi SPA (oflayn işlaydi) */
(function () {
  'use strict';
  var P = window.HUQ, B = P.blocks;
  var view = document.getElementById('view');
  var nav = document.getElementById('nav');
  var navBack = document.getElementById('navBack');
  var navTitle = document.getElementById('navTitle');
  var navRight = document.getElementById('navRight');

  /* ---------- Yordamçilar ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function ic(id, cls) { return '<svg' + (cls ? ' class="' + cls + '"' : '') + '><use href="#i-' + id + '"/></svg>'; }
  var LS = 'huq1:';
  function get(k, d) { try { var v = localStorage.getItem(LS + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(a) { var s = {}; return a.filter(function (x) { return s[x] ? false : (s[x] = 1); }); }
  function posterSrc(f) { return 'assets/plakatlar/' + f + '.jpg?v=5'; }

  /* ---------- Holat ---------- */
  var dir = get('dir', 'd');
  if (!P.directions[dir]) dir = 'd';
  function D() { return P.directions[dir]; }
  function topics() {
    return D().topics.map(function (t, i) {
      var c = t[2], first = B[c[0]];
      var posters = [];
      c.forEach(function (id) { (B[id].posters || []).forEach(function (p) { if (!posters.some(function (q) { return q[0] === p[0]; })) posters.push(p); }); });
      return { n: i + 1, title: t[0], type: t[1] === 'A' ? 'Amaliy' : 'Nazariy', blocks: c, color: first.color, short: c.map(function (id) { return B[id].short; }).join(' · '), posters: posters };
    });
  }
  function isRead(t) { var r = get('read', {}); return t.blocks.every(function (id) { return r[id]; }); }
  function setRead(t, v) { var r = get('read', {}); t.blocks.forEach(function (id) { if (v) r[id] = 1; else delete r[id]; }); put('read', r); }
  function scoreKey(t) { return dir + ':' + t.blocks.join('+'); }
  function getScore(t) { return get('score', {})[scoreKey(t)]; }
  function setScore(t, p) { var s = get('score', {}); var k = scoreKey(t); if (s[k] == null || p > s[k]) s[k] = p; put('score', s); }

  /* ---------- Mavzu fayllarini yuklaş (file:// da ham işlaydi) ---------- */
  var loading = {};
  function loadBlock(id) {
    window.HUQ_T = window.HUQ_T || {};
    if (window.HUQ_T[id]) return Promise.resolve(window.HUQ_T[id]);
    if (loading[id]) return loading[id];
    loading[id] = new Promise(function (res) {
      var s = document.createElement('script');
      s.src = 'assets/topics/' + id + '.js?v=5';
      s.onload = function () { res(window.HUQ_T[id] || null); };
      s.onerror = function () { delete loading[id]; res(null); };
      document.head.appendChild(s);
    });
    return loading[id];
  }
  function loadMany(ids) { return Promise.all(ids.map(loadBlock)); }

  /* ---------- Mavzu (yorug'/qorong'i) va matn o'lchami ---------- */
  function applyTheme() { document.documentElement.setAttribute('data-theme', get('theme', 'auto')); }
  applyTheme();
  var FS_MAP = { sm: 0.9, md: 1, lg: 1.12, xl: 1.24 };
  function applyFs() { document.documentElement.style.setProperty('--fs', String(FS_MAP[get('fs', 'md')] || 1)); }
  applyFs();

  /* ---------- Alifbo almashtirish (Yangi ↔ An'anaviy eski lotin) ---------- */
  function toOldUz(s) {
    if (!s) return s;
    return s.replace(/[şçöğŞÇÖĞ]/g, function (ch, idx, str) {
      if (ch === 'ş') return 'sh';
      if (ch === 'ç') return 'ch';
      if (ch === 'ö') return 'oʻ';
      if (ch === 'ğ') return 'gʻ';
      if (ch === 'Ö') return 'Oʻ';
      if (ch === 'Ğ') return 'Gʻ';
      var prev = idx > 0 ? str.charAt(idx - 1) : '';
      var next = idx + 1 < str.length ? str.charAt(idx + 1) : '';
      var up = function (c) { return /[A-ZÖĞŞÇ]/.test(c); };
      var lo = function (c) { return /[a-zöğşç]/.test(c); };
      var caps = up(next) || (up(prev) && !lo(next));
      if (ch === 'Ş') return caps ? 'SH' : 'Sh';
      if (ch === 'Ç') return caps ? 'CH' : 'Ch';
      return ch;
    });
  }
  var alphaBusy = false;
  function hasNoConv(node) {
    var p = node && node.nodeType === 1 ? node : node && node.parentNode;
    while (p && p.nodeType === 1) {
      if (p.hasAttribute('data-no-conv') || p.tagName === 'SCRIPT' || p.tagName === 'STYLE') return true;
      p = p.parentNode;
    }
    return false;
  }
  function convertTree(root) {
    if (!root || get('alpha', 'new') !== 'old' || alphaBusy) return;
    alphaBusy = true;
    try {
      if (root.nodeType === 3) {
        if (!hasNoConv(root)) { var nv = toOldUz(root.nodeValue); if (nv !== root.nodeValue) root.nodeValue = nv; }
      } else if (root.nodeType === 1) {
        var walk = function (el) {
          if (el.nodeType === 3) {
            var nv = toOldUz(el.nodeValue); if (nv !== el.nodeValue) el.nodeValue = nv;
            return;
          }
          if (el.nodeType !== 1 || el.hasAttribute('data-no-conv') || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
          ['placeholder', 'aria-label', 'title'].forEach(function (at) {
            var v = el.getAttribute(at);
            if (v) { var nv = toOldUz(v); if (nv !== v) el.setAttribute(at, nv); }
          });
          for (var c = el.firstChild; c; c = c.nextSibling) walk(c);
        };
        walk(root);
      }
    } finally { alphaBusy = false; }
  }
  var origDocTitle = document.title;
  $$('#tabbar a span, [data-uz-t]').forEach(function (el) { el.setAttribute('data-uz', el.textContent); });
  $$('#tabbar a[title]').forEach(function (el) { el.setAttribute('data-uz-ti', el.getAttribute('title') || ''); });
  $$('#viewerClose, #sbTog').forEach(function (el) { el.setAttribute('data-uz-al', el.getAttribute('aria-label') || ''); });
  function syncStaticAlpha() {
    var old = get('alpha', 'new') === 'old';
    document.title = old ? toOldUz(origDocTitle) : origDocTitle;
    $$('#tabbar a span, [data-uz-t]').forEach(function (el) { var orig = el.getAttribute('data-uz'); if (orig != null) el.textContent = old ? toOldUz(orig) : orig; });
    $$('#tabbar a[data-uz-ti]').forEach(function (el) { var orig = el.getAttribute('data-uz-ti'); if (orig) el.setAttribute('title', old ? toOldUz(orig) : orig); });
    $$('#viewerClose, #sbTog').forEach(function (el) { var orig = el.getAttribute('data-uz-al'); if (orig) { var v = old ? toOldUz(orig) : orig; el.setAttribute('aria-label', v); if (el.id === 'sbTog') el.setAttribute('title', v); } });
  }
  function applySb() {
    var mini = !!get('sbMini', false);
    document.documentElement.setAttribute('data-sb', mini ? 'mini' : 'full');
    var btn = $('#sbTog');
    if (btn) {
      var lbl = mini ? 'Menyuni oçiş' : 'Menyuni yiğiş';
      btn.setAttribute('data-uz-al', lbl);
      var v = get('alpha', 'new') === 'old' ? toOldUz(lbl) : lbl;
      btn.setAttribute('aria-label', v); btn.setAttribute('title', v);
    }
  }
  var sbTog = $('#sbTog');
  if (sbTog) sbTog.onclick = function () { put('sbMini', !get('sbMini', false)); applySb(); };
  applySb();
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(function (muts) {
      if (get('alpha', 'new') !== 'old' || alphaBusy) return;
      muts.forEach(function (m) {
        if (m.type === 'characterData') convertTree(m.target);
        else if (m.addedNodes) { for (var i = 0; i < m.addedNodes.length; i++) convertTree(m.addedNodes[i]); }
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  syncStaticAlpha();

  /* ---------- Navigatsiya ---------- */
  function setNav(o) {
    o = o || {};
    navBack.hidden = !o.back;
    if (o.back) { navBack.href = o.back; $('span', navBack).textContent = o.backLabel || 'Orqaga'; }
    navTitle.textContent = o.title || '';
    navRight.innerHTML = o.right || '';
  }
  function onScroll() { nav.classList.toggle('solid', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true });
  function setTab(name) { $$('.tabbar a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-tab') === name); }); }

  var lastDepth = 0;
  function route() {
    var h = (location.hash || '#/').slice(2).split('/');
    var depth = h[0] === 't' || h[0] === 'final' ? 1 : 0;
    view.classList.remove('anim', 'anim-back');
    void view.offsetWidth;
    if (depth !== lastDepth) view.classList.add(depth > lastDepth ? 'anim' : 'anim-back');
    lastDepth = depth;
    window.scrollTo(0, 0);
    closeViewer();
    closeSheet();
    if (h[0] === 't') return renderTopic(+h[1], h[2] || 'lec');
    if (h[0] === 'tests') return renderTests();
    if (h[0] === 'final') return renderFinal();
    if (h[0] === 'glossary') return renderGlossary();
    if (h[0] === 'profile') return renderProfile();
    if (h[0] === 'settings') return renderSettings();
    renderHome();
  }
  window.addEventListener('hashchange', route);

  /* ======================================================
     BOŞ SAHIFA
     ====================================================== */
  function dirSeg(cls) {
    return '<div class="seg ' + (cls || '') + '" role="group" aria-label="Yönaliş">' + Object.keys(P.directions).map(function (k) {
      return '<button data-dir="' + k + '" aria-pressed="' + (k === dir) + '">' + esc(P.directions[k].name) + '</button>';
    }).join('') + '</div>';
  }
  function bindDirSeg(el, rerender) {
    $$('[data-dir]', el).forEach(function (b) {
      b.onclick = function () { dir = b.getAttribute('data-dir'); put('dir', dir); rerender(); };
    });
  }

  function renderHome() {
    setTab('home'); setNav({ title: 'Mavzular' });
    var M = P.module, d = D(), ts = topics();
    var readN = ts.filter(isRead).length;
    var next = ts.filter(function (t) { return !isRead(t); })[0];
    var pct = Math.round(readN / ts.length * 100);
    var html = '';
    html += '<div class="eyebrow">' + esc(M.year) + '</div><div class="large-title">Mavzular</div>';
    html += '<div class="hero" id="hero" role="button" tabindex="0"><small>Raqamli taʼlim resursi</small><h1>' + esc(M.title) + '</h1>' +
      '<p>' + esc(M.author) + ' · ' + esc(M.org) + '</p>' +
      '<div class="chips"><span class="chip">' + esc(d.code) + ' – ' + esc(d.name) + '</span><span class="chip">' + esc(M.semester) + '</span><span class="chip">' + d.hours.jami + ' soat</span></div></div>';
    html += dirSeg('big');
    html += '<div class="stats" style="margin-top:12px">' +
      stat(d.hours.jami, 'Jami soat', '') + stat(d.hours.nazariy, 'Nazariy', 'c-blue') + stat(d.hours.amaliy, 'Amaliy', 'c-orange') + stat(d.hours.mustaqil, 'Mustaqil iş', 'c-green') + '</div>';
    html += '<div class="section-h">Özlaştiriş</div><div class="group"><a class="row" style="--inset:16px" href="#/t/' + (next ? next.n : 1) + '">' +
      '<div class="ring sm c-green" style="--p:' + pct + '"><b>' + pct + '%</b></div>' +
      '<div class="grow"><div class="t"><b>' + readN + ' / ' + ts.length + '</b> mavzu örganildi</div><div class="s">' + (next ? 'Davom ettiriş: ' + next.n + '-mavzu' : 'Barça mavzular örganildi ✓') + '</div></div>' + ic('chev', 'chev') + '</a></div>';
    html += '<div class="section-h">' + esc(d.name) + ' (' + esc(d.groups) + ') · ' + ts.length + ' mavzu</div><div class="group"><div class="sec-grid">' + ts.map(topicRow).join('') + '</div></div>';
    html += '<div class="footer">' + esc(M.author) + ' · ' + esc(M.org) + '<br>' + esc(M.region) + ', ' + esc(M.year) + '</div>';
    view.innerHTML = html;
    bindDirSeg(view, renderHome);
    var hero = $('#hero');
    hero.onclick = aboutSheet;
    hero.onkeydown = function (e) { if (e.key === 'Enter') aboutSheet(); };
  }
  function stat(v, l, c) { return '<div class="stat ' + c + '"><b>' + v + '</b><span>' + l + '</span></div>'; }
  function topicRow(t) {
    var done = isRead(t);
    return '<a class="row c-' + t.color + '" href="#/t/' + t.n + '">' +
      '<div class="ic">' + t.n + '</div>' +
      '<div class="grow"><div class="t">' + esc(t.title) + '</div><div class="s"><span class="tag ' + t.type.toLowerCase() + '">' + t.type + '</span>2 soat' + (t.posters.length ? ' · ' + t.posters.length + ' plakat' : '') + '</div></div>' +
      (done ? '<span class="done-dot">' + ic('check') + '</span>' : ic('chev', 'chev')) + '</a>';
  }

  function aboutSheet() {
    var M = P.module;
    openSheet('<div class="large-title" style="font-size:26px;margin-top:4px">Resurs haqida</div>' +
      '<div class="group">' +
      kv('Fan', M.title) + kv('Muallif', M.author) + kv('Muassasa', M.org) + kv('Hudud', M.region) + kv('Öquv yili', M.year) +
      kv('Yönalişlar', Object.keys(P.directions).map(function (k) { return P.directions[k].code + ' – ' + P.directions[k].name; }).join('; ')) + '</div>' +
      '<p class="section-f">Resurs internetsiz işlaydi: papkani kompyuter yoki telefonga köçirib, index.html faylini brauzerda oçing. Natijalar şu qurilmada saqlanadi.</p>' +
      '<div class="btn-row"><button class="btn gray" data-close>Yopiş</button></div>');
  }
  function kv(k, v) { return '<div class="row" style="--inset:16px;cursor:default"><div class="grow"><div class="s" style="margin:0 0 2px">' + esc(k) + '</div><div class="t">' + esc(v) + '</div></div></div>'; }

  /* ======================================================
     MAVZU SAHIFASI
     ====================================================== */
  var TABS = [['lec', 'Maʼruza'], ['pos', 'Plakat'], ['test', 'Test'], ['glo', 'Luğat'], ['rev', 'Savol'], ['prac', 'Maşq']];

  function renderTopic(n, tab) {
    var ts = topics(), t = ts[n - 1];
    if (!t) { location.hash = '#/'; return; }
    setTab('home');
    setNav({ back: '#/', backLabel: 'Mavzular', title: n + '-mavzu' });
    var hasPrac = t.blocks.some(function (id) { return (B[id].interactive || []).length; });
    view.innerHTML = '<div class="c-' + t.color + '">' +
      '<div class="title-block"><div class="code">' + n + '-mavzu · <span class="tag ' + t.type.toLowerCase() + '">' + t.type + '</span> · 2 soat</div><h1>' + esc(t.title) + '</h1></div>' +
      '<div class="seg-sticky"><div class="seg" id="tseg"></div></div>' +
      '<div id="tabc"><div class="spinner"></div></div>' +
      '<div class="section-h">Boşqa mavzular</div><div class="group">' +
      (n > 1 ? pagerRow(ts[n - 2], 'Oldingi') : '') + (n < ts.length ? pagerRow(ts[n], 'Keyingi') : '') + '</div></div>';

    loadMany(t.blocks).then(function (ds) {
      ds = ds.filter(Boolean);
      var hasCases = ds.some(function (x) { return x.cases && x.cases.length; });
      var tabs = TABS.filter(function (x) { return x[0] !== 'prac' || hasPrac || hasCases; });
      if (!tabs.some(function (x) { return x[0] === tab; })) tab = 'lec';
      var seg = $('#tseg');
      seg.innerHTML = tabs.map(function (x) { return '<button data-tab="' + x[0] + '" aria-pressed="' + (x[0] === tab) + '">' + x[1] + '</button>'; }).join('');
      function show(name) {
        tab = name;
        $$('button', seg).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tab') === name); });
        history.replaceState(null, '', '#/t/' + n + '/' + name);
        var el = $('#tabc');
        if (!ds.length) { el.innerHTML = '<div class="empty">Mavzu materiallari hali yuklanmagan.</div>'; return; }
        ({ lec: tabLecture, pos: tabPosters, test: tabTest, glo: tabGlossary, rev: tabReview, prac: tabPractice })[name](el, t, ds);
        var top = $('.seg-sticky').offsetTop - 48;
        if (window.scrollY > top) window.scrollTo(0, top);
      }
      $$('button', seg).forEach(function (b) { b.onclick = function () { show(b.getAttribute('data-tab')); }; });
      show(tab);
    });
  }
  function pagerRow(t, label) {
    return '<a class="row c-' + t.color + '" href="#/t/' + t.n + '"><div class="ic">' + t.n + '</div><div class="grow"><div class="s" style="margin:0">' + label + '</div><div class="t">' + esc(t.title) + '</div></div>' + ic('chev', 'chev') + '</a>';
  }
  function blockHead(ds, i, t) {
    return ds.length > 1 ? '<div class="block-sep">' + (i + 1) + '-qism · ' + esc(B[t.blocks[i]].short) + '</div>' : '';
  }

  /* ---- Ma'ruza ---- */
  function tabLecture(el, t, ds) {
    var html = '';
    ds.forEach(function (d, i) {
      html += blockHead(ds, i, t);
      html += '<div class="lec-meta">';
      html += '<div class="card"><h3>' + ic('spark') + 'Maşğulot maqsadi</h3><p>' + esc(d.goal) + '</p></div>';
      if (d.plan && d.plan.length) html += '<div class="card"><h3>' + ic('book') + 'Maʼruza rejasi</h3><ol>' + d.plan.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol></div>';
      if (d.know && d.know.length) html += '<div class="card"><h3>' + ic('check') + 'Öquvçi bilişi kerak</h3><ul>' + d.know.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>';
      if (d.keywords && d.keywords.length) html += '<div class="card"><h3>' + ic('abc') + 'Kalit sözlar</h3><div class="chips">' + d.keywords.map(function (k) { return '<span class="chip">' + esc(k) + '</span>'; }).join('') + '</div></div>';
      html += '</div>';
      (d.lecture || []).forEach(function (s) { html += '<article class="lec"><h2>' + esc(s.h) + '</h2>' + s.html + '</article>'; });
      if (d.selfwork) html += '<div class="card c-green"><h3>' + ic('doc') + 'Mustaqil iş</h3><p>' + esc(d.selfwork) + '</p></div>';
    });
    var done = isRead(t);
    html += '<div class="btn-row actions-bar"><button class="btn ' + (done ? 'gray' : 'green') + '" id="readBtn">' + (done ? '✓ Örganilgan (bekor qiliş)' : 'Öqib çiqdim ✓') + '</button>' +
      '<button class="btn tinted" id="toTest">Bilimni sinaş: test →</button></div>';
    el.innerHTML = html;
    $('#readBtn').onclick = function () { setRead(t, !isRead(t)); tabLecture(el, t, ds); };
    $('#toTest').onclick = function () { $('#tseg [data-tab="test"]').click(); };
  }

  /* ---- Plakatlar ---- */
  function tabPosters(el, t) {
    if (!t.posters.length) {
      el.innerHTML = '<div class="card"><h3>' + ic('img') + 'Plakat</h3><p class="muted">Bu mavzu uçun alohida plakat yöq.</p></div>';
      return;
    }
    el.innerHTML = '<div class="posters">' + t.posters.map(function (p, i) {
      return '<button class="poster" data-i="' + i + '"><img loading="lazy" src="' + posterSrc(p[0]) + '" alt="' + esc(p[1]) + '"><div>' + esc(p[1]) + '<small>Infografika-plakat · kattalaştiriş uçun bosing</small></div></button>';
    }).join('') + '</div><p class="section-f">Plakatlar — körgazmali öquv materiallari. Darsda proyektor orqali körsatiş yoki çop etiş mumkin.</p>';
    $$('.poster', el).forEach(function (b) { b.onclick = function () { var p = t.posters[+b.getAttribute('data-i')]; openViewer(posterSrc(p[0]), p[1]); }; });
  }

  /* ---- Test ---- */
  function prepQs(list, limit) {
    var qs = shuffle(list).slice(0, limit || list.length);
    return qs.map(function (q) {
      var order = shuffle(q.o.map(function (_, i) { return i; }));
      return { q: q.q, o: order.map(function (i) { return q.o[i]; }), a: order.indexOf(q.a), e: q.e || '' };
    });
  }
  function tabTest(el, t, ds) {
    var all = [];
    ds.forEach(function (d) { all = all.concat(d.tests || []); });
    if (!all.length) { el.innerHTML = '<div class="empty">Test savollari yöq.</div>'; return; }
    var best = getScore(t);
    el.innerHTML = '<div class="card" style="text-align:center"><h3 style="justify-content:center">' + ic('check') + 'Mavzu böyiça test</h3><p class="muted">' + all.length + ' ta savol · javob variantlari har safar aralaştiriladi</p>' +
      (best != null ? '<p>Eng yaxşi natija: <b>' + best + '%</b></p>' : '') + '<div class="btn-row"><button class="btn" id="startQ">Testni boşlaş</button></div></div>';
    $('#startQ').onclick = function () {
      runQuiz(el, function () { return prepQs(all); }, function (p) { setScore(t, p); });
    };
  }
  function grade(p) { return p >= 86 ? ['Aʼlo!', 'green'] : p >= 71 ? ['Yaxşi', 'blue'] : p >= 56 ? ['Qoniqarli', 'orange'] : ['Mavzuni yana takrorlang', 'red']; }
  function runQuiz(el, make, onDone) {
    var qs = make(), i = 0, right = 0, wrong = [];
    if (!qs || !qs.length) { el.innerHTML = '<div class="empty">Savollar topilmadi.</div>'; return; }
    function show() {
      if (i >= qs.length) return finish();
      var q = qs[i];
      el.innerHTML = '<div class="q-meta"><span>Savol ' + (i + 1) + ' / ' + qs.length + '</span><span>Töğri: ' + right + '</span></div>' +
        '<div class="q-progress"><i style="width:' + (i / qs.length * 100) + '%"></i></div>' +
        '<div class="q-text">' + esc(q.q) + '</div><div class="group">' +
        q.o.map(function (o, k) { return '<button class="opt" data-k="' + k + '"><span class="let">' + 'ABCD'[k] + '</span><span>' + esc(o) + '</span></button>'; }).join('') +
        '</div><div id="qnext"></div>';
      $$('.opt', el).forEach(function (b) {
        b.onclick = function () {
          var k = +b.getAttribute('data-k');
          var ok = k === q.a;
          if (ok) right++; else wrong.push(q);
          $$('.opt', el).forEach(function (x) {
            x.disabled = true; var kk = +x.getAttribute('data-k');
            if (kk === q.a) x.classList.add('ok'); else if (kk === k) x.classList.add('bad');
          });
          var fb = '';
          if (!ok && get('exWrong', true)) {
            fb = '<div class="explain bad"><b>✕ Notöğri. Töğri javob: ' + 'ABCD'[q.a] + ' — ' + esc(q.o[q.a]) + '</b>' + (q.e ? '<div style="margin-top:5px">' + esc(q.e) + '</div>' : '') + '</div>';
          } else if (ok && get('exRight', false) && q.e) {
            fb = '<div class="explain good"><b>✓ Töğri!</b><div style="margin-top:4px">' + esc(q.e) + '</div></div>';
          }
          $('#qnext', el).innerHTML = fb + '<div class="btn-row"><button class="btn">' + (i + 1 < qs.length ? 'Keyingi savol' : 'Natijani köriş') + '</button></div>';
          $('#qnext .btn', el).onclick = function () { i++; show(); };
        };
      });
    }
    function finish() {
      var p = Math.round(right / qs.length * 100), g = grade(p);
      if (onDone) onDone(p);
      el.innerHTML = '<div class="card result c-' + g[1] + '"><div class="ring" style="--p:' + p + '"><b>' + p + '%</b></div><h2>' + g[0] + '</h2><p>' + right + ' / ' + qs.length + ' ta töğri javob</p>' +
        '<div class="btn-row"><button class="btn" id="again">Qayta topşiriş</button></div></div>' +
        (wrong.length ? '<div class="section-h">Xatolar ustida işlaş</div><div class="group">' + wrong.map(function (q) {
          return '<div class="row" style="--inset:16px;cursor:default"><div class="grow"><div class="t">' + esc(q.q) + '</div><div class="s" style="color:var(--green)"><b>✓ ' + esc(q.o[q.a]) + '</b></div>' + (q.e ? '<div class="s" style="color:var(--label2);margin-top:4px">' + esc(q.e) + '</div>' : '') + '</div></div>';
        }).join('') + '</div>' : '');
      $('#again', el).onclick = function () { runQuiz(el, make, onDone); };
    }
    show();
  }

  /* ---- Lug'at (mavzu) — Yangi alifbo tartibi va 2 alifboli qidiruv ---- */
  function mergeGloss(ds) {
    var seen = {}, out = [];
    ds.forEach(function (d) { (d.glossary || []).forEach(function (g) { var k = g.t.toLowerCase(); if (!seen[k]) { seen[k] = 1; out.push(g); } }); });
    return out.sort(uzCmp);
  }
  var UZ = 'abcdefghijklmnopqrstuvwxyzöğşç';
  function uzBare(s) { return String(s).replace(/^[^A-Za-zÖĞŞÇöğşç0-9]+/, ''); }
  function uzKey(s) {
    var k = '', t = uzBare(s).toLowerCase();
    for (var i = 0; i < t.length; i++) { var p = UZ.indexOf(t[i]); k += p >= 0 ? String.fromCharCode(66 + p) : (/[\s-]/.test(t[i]) ? 'A' : ''); }
    return k;
  }
  function uzCmp(a, b) { var x = uzKey(a.t), y = uzKey(b.t); return x < y ? -1 : x > y ? 1 : 0; }
  function uzNorm(q) { return String(q || '').toLowerCase().replace(/o['‘ʻ’`]/g, 'ö').replace(/g['‘ʻ’`]/g, 'ğ').replace(/sh/g, 'ş').replace(/ch/g, 'ç'); }
  function termRow(g) { return '<div class="row term" style="--inset:16px;cursor:default"><div class="grow"><b>' + esc(g.t) + '</b><span>' + esc(g.d) + '</span>' + (g.src ? '<small class="src">' + esc(g.src) + '</small>' : '') + '</div></div>'; }
  function tabGlossary(el, t, ds) {
    var gl = mergeGloss(ds);
    el.innerHTML = '<div class="btn-row" style="margin:0 0 14px"><button class="btn tinted sm" id="fc">' + ic('flip') + 'Kartoçkalar rejimi</button></div><div class="group">' + gl.map(termRow).join('') + '</div>';
    $('#fc').onclick = function () { flashcards(el, gl, function () { tabGlossary(el, t, ds); }); };
  }
  function flashcards(el, list, back) {
    if (!list || !list.length) { el.innerHTML = '<div class="empty">Kartoçkalar topilmadi.</div>'; return; }
    var arr = shuffle(list), i = 0;
    function show() {
      var g = arr[i];
      el.innerHTML = '<div class="q-meta"><span>Kartoçka ' + (i + 1) + ' / ' + arr.length + '</span><span>Ağdariş uçun bosing</span></div>' +
        '<div class="flash" id="fl"><div class="flash-in"><div class="flash-face front">' + esc(g.t) + '<small>Taʼrifini eslang…</small></div><div class="flash-face back">' + esc(g.d) + '</div></div></div>' +
        '<div class="btn-row actions-bar"><button class="btn gray" id="pv"' + (i ? '' : ' disabled') + '>← Oldingi</button><button class="btn" id="nx">' + (i + 1 < arr.length ? 'Keyingi →' : 'Tugatiş') + '</button><button class="btn tinted" id="ex">Röyxatga qaytiş</button></div>';
      $('#fl', el).onclick = function () { this.classList.toggle('flipped'); };
      $('#pv', el).onclick = function () { i--; show(); };
      $('#nx', el).onclick = function () { if (i + 1 < arr.length) { i++; show(); } else back(); };
      $('#ex', el).onclick = back;
    }
    show();
  }

  /* ---- Savollar ---- */
  function tabReview(el, t, ds) {
    var html = '';
    ds.forEach(function (d, i) {
      html += blockHead(ds, i, t);
      html += '<div class="section-h">Nazorat savollari</div><div class="group">' + (d.review || []).map(function (q, k) {
        return '<div class="row" style="--inset:60px;cursor:default"><div class="ic" style="background:var(--fill);color:var(--label2);box-shadow:none">' + (k + 1) + '</div><div class="grow"><div class="t">' + esc(q) + '</div></div></div>';
      }).join('') + '</div>';
      if (d.selfwork) html += '<div class="section-h">Mustaqil iş topşiriği</div><div class="card">' + esc(d.selfwork) + '</div>';
    });
    el.innerHTML = html;
  }

  /* ---- Maşq: 4 ta huquq/bioetika interaktivi va vaziyatli masalalar ---- */
  function tabPractice(el, t, ds) {
    el.innerHTML = '';
    var shownW = {};
    t.blocks.forEach(function (id, i) {
      var d = ds[i] || {};
      (B[id].interactive || []).forEach(function (w) {
        if (shownW[w]) return;
        shownW[w] = 1;
        var box = document.createElement('div'); el.appendChild(box);
        WIDGETS[w](box);
      });
      if (d.cases && d.cases.length) {
        var box = document.createElement('div'); el.appendChild(box);
        casesWidget(box, d.cases);
      }
    });
    if (!el.innerHTML) el.innerHTML = '<div class="empty">Bu mavzuda maşq yöq.</div>';
  }

  function casesWidget(el, cases) {
    var html = '<div class="h2">Vaziyatli masalalar (Case-study)</div><p class="section-f" style="margin:-4px 4px 12px">Huquqiy yoki bioetik vaziyatni öqing va qonunçilikka eng mos qarorni tanlang.</p>';
    html += cases.map(function (c, ci) {
      return '<div class="card" data-c="' + ci + '"><h3>' + ic('scale') + esc(c.title) + '</h3><p>' + esc(c.situation) + '</p><p><b>' + esc(c.question) + '</b></p>' +
        c.options.map(function (o, k) { return '<button class="case-opt" data-k="' + k + '">' + esc(o) + '</button>'; }).join('') + '<div class="ex"></div></div>';
    }).join('');
    el.innerHTML = html;
    $$('[data-c]', el).forEach(function (card) {
      var c = cases[+card.getAttribute('data-c')];
      $$('.case-opt', card).forEach(function (b) {
        b.onclick = function () {
          if (card.classList.contains('answered')) return;
          card.classList.add('answered');
          var k = +b.getAttribute('data-k');
          $$('.case-opt', card).forEach(function (x) { var kk = +x.getAttribute('data-k'); if (kk === c.best) x.classList.add('ok'); else if (kk === k) x.classList.add('bad'); });
          $('.ex', card).innerHTML = '<div class="explain"><b>' + (k === c.best ? '✓ Töğri qaror. ' : 'Töğri javob belgilandi. ') + '</b>' + esc(c.explain) + '</div>';
        };
      });
    });
  }

  /* ---------- 1. Bioetikaning 4 tamoyili (Bochamp–Childress) ---------- */
  var BIO_P = [
    ['1', 'Avtonomiya (Autonomy)', 'Bemorning erkin tanlov huquqi', 'Bemor öz soğliği, taşxisi va davolaş usullari haqida töliq maʼlumot oliş hamda erkin, ongli rozilik beriş yoki muolajadan voz keçiş huquqiga ega.', 'Har qanday tibbiy aralaşuvdan oldin yozma xabardor rozilik (informed consent) olinadi.', 'blue'],
    ['2', 'Zarar yetkazmaslik (Non-maleficence)', 'Primum non nocere — avvalo zarar yetkazma', 'Tibbiyot xodimi bemorga jismoniy, ruhiy yoki axloqiy zarar yetkazadigan harakatlardan tiyilişi, xavfsizlik va antiseptika qoidalariga qatʼiy amal qilişi şart.', 'Dori dozasini va allergik anamnezni ikki marta tekşiriş — uşbu tamoyilning amaliy ifodasi.', 'teal'],
    ['3', 'Foyda keltiriş (Beneficence)', 'Bemor manfaati yölida faol harakat', 'Şifokor, farmatsevt va hamşira nafaqat zarardan saqlanişi, balki bemorning ahvolini yaxşilaş, oğriqni kamaytiriş va hayot sifatini oşiriş uçun faol çoralar körişi kerak.', 'Profilaktik emlaş, bemorga töğri parvariş va dori qöllaş tartibini tuşuntiriş.', 'green'],
    ['4', 'Adolat (Justice)', 'Tibbiy yordamdan teng foydalaniş', 'Barça bemorlarga millati, jinsi, yoşi, ijtimoiy mavqei yoki moddiy ahvolidan qatʼi nazar teng va sifatli tibbiy yordam körsatilişi lozim.', 'Şoşilinç yordam navbati taniş-bilişlikka emas, balki klinik oğirlik darajasiga (triaj) köra belgilanadi.', 'indigo']
  ];
  function bioethicsWidget(el) {
    el.innerHTML = '<div class="h2">Bioetikaning 4 asosiy tamoyili (Bochamp–Childress)</div>' +
      '<p class="section-f" style="margin:-4px 4px 12px">Har bir tamoyilni bosib, mazmuni va tibbiy amaliyotdagi qöllanilişini köring.</p>' +
      '<div class="group steps">' + BIO_P.map(function (s, i) {
        return '<div class="stepc c-' + s[5] + '" data-i="' + i + '"><div class="L">' + s[0] + '</div><div class="grow"><b>' + esc(s[1]) + '</b><div class="d">' + esc(s[2]) + '</div><div class="more">' + esc(s[3]) + '<span class="say">' + esc(s[4]) + '</span></div></div>' + ic('chev', 'chev') + '</div>';
      }).join('') + '</div><div class="btn-row"><button class="btn tinted" id="bioAll">Barçasini oçiş</button></div>';
    $$('.stepc', el).forEach(function (s) { s.onclick = function () { s.classList.toggle('open'); }; });
    $('#bioAll', el).onclick = function () { $$('.stepc', el).forEach(function (s) { s.classList.add('open'); }); };
  }

  /* ---------- 2. Mehnat şartnomasi va sinov muddati tekşirgiçi ---------- */
  var CATS = {
    regular:  { name: 'Oddiy tibbiyot xodimi (hamşira, feldşer, farmatsevt)', prob: '3 oygaça belgilanişi mumkin', notice: '14 kalendar kun (xodim taşabbusi bilan)', note: 'ÖzR Mehnat kodeksi 129-moddaga köra umumiy dastlabki sinov muddati 3 oydan oşmasligi kerak. Vaqtinça mehnatga qobiliyatsizlik davri sinov muddatiga kirmaydi.' },
    manager:  { name: 'Taşkilot rahbari, boş şifokor, boş hisobçi', prob: '6 oygaça belgilanişi mumkin', notice: '2 oy (rahbar) / 1 oy (örinbosar va boş hisobçi)', note: 'Mehnat kodeksi 129-modda 2-qism: taşkilot rahbarlari, ularning örinbosarlari, boş buxgalterlar va filial rahbarlari uçun sinov muddati 6 oygaça uzaytirilişi mumkin.' },
    pregnant: { name: 'Homilador ayol yoki 3 yoşgaça bolasi bor ayol', prob: 'Sinov muddati BELGILANMAYDI', notice: '14 kalendar kun (xodim taşabbusi)', note: 'Mehnat kodeksi 129-modda 3-qism: homilador ayollar hamda 3 yoşga tölmagan bolasi bor ayollarni işga qabul qilişda dastlabki sinov belgilanişi qatʼiyan taqiqlanadi.' },
    grad:     { name: 'Texnikum / OTM bitiruvçisi (birinçi marta, 3 yil içida)', prob: 'Sinov muddati BELGILANMAYDI', notice: '14 kalendar kun', note: 'Taʼlim taşkilotini tamomlagan kundan eʼtiboran 3 yil içida birinçi marta öz mutaxassisligi böyiça işga kirayotgan bitiruvçilarga dastlabki sinov belgilanmaydi.' },
    minor:    { name: '18 yoşga tölmagan xodim', prob: 'Sinov muddati BELGILANMAYDI', notice: '14 kalendar kun', note: '18 yoşga tölmagan şaxslarga dastlabki sinov belgilanmaydi, şuningdek ular uçun qisqartirilgan iş vaqti (16–18 yoş: 36 soat/hafta) va 30 kunlik taʼtil kafolatlanadi.' },
    short:    { name: '6 oygaça muddatli mehnat şartnomasi', prob: 'Sinov muddati BELGILANMAYDI', notice: '14 kalendar kun (yoki muddat tugaşi bilan)', note: '6 oygaça muddatga tuzilgan mehnat şartnomalarida dastlabki sinov belgilanişi mumkin emas (MK 129-modda).' }
  };
  function contractWidget(el) {
    el.innerHTML = '<div class="h2">Mehnat şartnomasi va sinov muddati tekşirgiçi</div>' +
      '<div class="card"><p class="muted" style="font-size:14.5px">ÖzR Mehnat kodeksi (129 va 160-moddalar) asosida xodim toifasini tanlang:</p>' +
      '<div class="calc-grid"><div class="calc-field"><label for="catSel">Xodim toifasi</label><select class="calc-select" id="catSel">' +
      Object.keys(CATS).map(function (k) { return '<option value="' + k + '">' + esc(CATS[k].name) + '</option>'; }).join('') +
      '</select></div></div><div class="calc-result" id="catOut"></div></div>';
    function upd() {
      var c = CATS[$('#catSel', el).value];
      $('#catOut', el).innerHTML = '<h4>' + esc(c.name) + '</h4>' +
        '<p><b>Dastlabki sinov muddati:</b> ' + esc(c.prob) + '</p>' +
        '<p><b>Öz xohişi bilan böşaş ogohlantirişi:</b> ' + esc(c.notice) + '</p>' +
        '<p>' + esc(c.note) + '</p>';
    }
    $('#catSel', el).onchange = upd;
    upd();
  }

  /* ---------- 3. Tibbiyot xodimi iş vaqti va ta'til kalkulyatori ---------- */
  function worktimeWidget(el) {
    el.innerHTML = '<div class="h2">İş vaqti va mehnat taʼtili kalkulyatori</div>' +
      '<div class="card"><p class="muted" style="font-size:14.5px">Yangi Mehnat kodeksi böyiça tibbiyot va farmatsiya xodimining haftalik iş vaqti hamda yillik taʼtilini hisoblang:</p>' +
      '<div class="calc-grid">' +
      '<div class="calc-field"><label for="wtRole">Faoliyat turi</label><select class="calc-select" id="wtRole">' +
      '<option value="med">Tibbiyot xodimi (hamşira, feldşer, şifokor)</option>' +
      '<option value="harm">Noqulay / zararli şaroit (rentgen, yuqumli bölim)</option>' +
      '<option value="pharm">Farmatsevt / umumiy maʼmuriy xodim</option>' +
      '<option value="minor">18 yoşga tölmagan xodim</option>' +
      '</select></div>' +
      '<div class="calc-field"><label for="wtStaj">Bitta taşkilotdagi iş staji</label><select class="calc-select" id="wtStaj">' +
      '<option value="0">5 yilgaça (0 qöşimça kun)</option>' +
      '<option value="2">5–10 yil (+2 kalendar kun)</option>' +
      '<option value="4">10–15 yil (+4 kalendar kun)</option>' +
      '<option value="6">15–20 yil (+6 kalendar kun)</option>' +
      '<option value="8">20 yildan ortiq (+8 kalendar kun)</option>' +
      '</select></div></div><div class="calc-result" id="wtOut"></div></div>';
    function upd() {
      var role = $('#wtRole', el).value, staj = +$('#wtStaj', el).value;
      var hours = role === 'pharm' ? 40 : 36;
      var base = role === 'minor' ? 30 : 21;
      var extra = role === 'harm' ? 12 : (role === 'med' ? 6 : 0);
      var total = base + extra + staj;
      $('#wtOut', el).innerHTML = '<h4>Hisob-kitob natijasi</h4>' +
        '<p><b>Haftalik iş vaqti meʼyori:</b> ' + hours + ' soat' + (hours < 40 ? ' (qisqartirilgan iş vaqti — MK 183-modda)' : ' (normal iş vaqti — MK 182-modda)') + '</p>' +
        '<p><b>Yillik asosiy taʼtil:</b> ' + base + ' kalendar kun (MK 217-modda)</p>' +
        '<p><b>Kasbiy/şaroit qöşimça taʼtil (namunaviy):</b> +' + extra + ' kun</p>' +
        '<p><b>Staj uçun qöşimça taʼtil (MK 220-modda):</b> +' + staj + ' kun</p>' +
        '<p><b>Jami yillik mehnat taʼtili:</b> ' + total + ' kalendar kun</p>';
    }
    $('#wtRole', el).onchange = $('#wtStaj', el).onchange = upd;
    upd();
  }

  /* ---------- 4. Mehnat nizolari va intizomiy jazo algoritmi ---------- */
  var DISP = [
    ['1', 'Intizomiy jazo turlari (MK 312-modda)', 'Faqat 3 ta qonuniy çora mavjud', 'İş beruvçi faqat quyidagi jazolarni qöllaşi mumkin: 1) Hayfsan; 2) Örtaça oylik iş haqining 30% gaça (içki tartib qoidalarida közda tutilgan bölsa 50% gaça) jarima; 3) Mehnat şartnomasini bekor qiliş.', 'Qonunda nazarda tutilmagan boşqa jazo turlarini qöllaş taqiqlanadi.', 'red'],
    ['2', 'Jazo qöllaş muddatlari (MK 314-modda)', '1 oy va 6 oy qoidasi', 'Intizomiy jazo nojöya xatti-harakat aniqlangan kundan boşlab 1 oydan keçiktirmay (sodir etilgan kundan 6 oydan, taftiş natijasida 2 yildan keçiktirmay) qöllaniladi.', 'Jazo qöllaşdan oldin xodimdan albatta yozma tuşuntiriş xati talab qilinişi şart.', 'orange'],
    ['3', 'Mehnat nizolari komissiyasi (MNK)', 'Sudgaça hal qiliş bosqiçi', 'Xodim va iş beruvçi örtasidagi yakka mehnat nizosi avval taşkilotdagi MNKga (teng sonli xodim va iş beruvçi vakillaridan iborat) topşirilişi mumkin. Körib çiqiş muddati — 10 kun.', 'MNK qaroridan norozi taraf 10 kun içida sudga murojaat qiliş huquqiga ega.', 'indigo'],
    ['4', 'Sudga murojaat qiliş muddatlari (MK 560-modda)', '3 oy / 6 oy / muddatsiz', 'İşga tiklaş nizolari böyiça — buyruq nusxasi berilgan kundan 3 oy; boşqa mehnat nizolari böyiça — huquq buzilganini bilgan kundan 6 oy; xodim soğliğiga yetkazilgan zarar böyiça — muddat çeklanmaydi.', 'Xodimlar mehnat nizolari böyiça sudda davlat bojini tölaşdan ozod qilinadi.', 'blue']
  ];
  function disputeWidget(el) {
    el.innerHTML = '<div class="h2">Intizomiy jazo va mehnat nizosi algoritmi</div>' +
      '<p class="section-f" style="margin:-4px 4px 12px">Har bir bosqiçni bosib, ÖzR Mehnat kodeksi talablari va muddatlarini köring.</p>' +
      '<div class="group steps">' + DISP.map(function (s, i) {
        return '<div class="stepc c-' + s[5] + '" data-i="' + i + '"><div class="L">' + s[0] + '</div><div class="grow"><b>' + esc(s[1]) + '</b><div class="d">' + esc(s[2]) + '</div><div class="more">' + esc(s[3]) + '<span class="say">' + esc(s[4]) + '</span></div></div>' + ic('chev', 'chev') + '</div>';
      }).join('') + '</div><div class="btn-row"><button class="btn tinted" id="dpAll">Barçasini oçiş</button></div>';
    $$('.stepc', el).forEach(function (s) { s.onclick = function () { s.classList.toggle('open'); }; });
    $('#dpAll', el).onclick = function () { $$('.stepc', el).forEach(function (s) { s.classList.add('open'); }); };
  }

  var WIDGETS = { bioethics: bioethicsWidget, contract: contractWidget, worktime: worktimeWidget, dispute: disputeWidget };

  /* ======================================================
     TESTLAR
     ====================================================== */
  function renderTests() {
    setTab('tests'); setNav({ title: 'Testlar' });
    var ts = topics(), fb = get('final', {})[dir];
    view.innerHTML = '<div class="large-title">Testlar</div>' + dirSeg() +
      '<div class="card c-indigo" style="margin-top:12px"><h3>' + ic('shuffle') + 'Yakuniy test</h3><p class="muted">“' + esc(D().name) + '” yönalişining barça mavzularidan tasodifiy 30 ta savol.' + (fb != null ? ' Eng yaxşi natija: <b style="color:var(--label)">' + fb + '%</b>' : '') + '</p>' +
      '<div class="btn-row"><a class="btn" href="#/final">Boşlaş</a></div></div>' +
      '<div class="section-h">Mavzular böyiça</div><div class="group"><div class="sec-grid">' + ts.map(function (t) {
        var s = getScore(t);
        return '<a class="row c-' + t.color + '" href="#/t/' + t.n + '/test"><div class="ic">' + t.n + '</div><div class="grow"><div class="t">' + esc(t.title) + '</div></div>' +
          (s != null ? '<div class="ring sm c-' + grade(s)[1] + '" style="--p:' + s + '"><b>' + s + '</b></div>' : '<span class="val">—</span>') + ic('chev', 'chev') + '</a>';
      }).join('') + '</div></div>';
    bindDirSeg(view, renderTests);
  }
  function dirBlocks() { var ids = []; topics().forEach(function (t) { ids = ids.concat(t.blocks); }); return uniq(ids); }
  function renderFinal() {
    setTab('tests'); setNav({ back: '#/tests', backLabel: 'Testlar', title: 'Yakuniy test' });
    view.innerHTML = '<div class="title-block c-indigo"><div class="code">' + esc(D().name) + '</div><h1>Yakuniy test</h1></div><div id="fq"><div class="spinner"></div></div>';
    loadMany(dirBlocks()).then(function (ds) {
      var all = [];
      ds.filter(Boolean).forEach(function (d) { all = all.concat(d.tests || []); });
      var el = $('#fq');
      if (!el) return;
      if (!all.length) { el.innerHTML = '<div class="empty">Savollar topilmadi.</div>'; return; }
      runQuiz(el, function () { return prepQs(all, 30); }, function (p) { var f = get('final', {}); if (f[dir] == null || p > f[dir]) f[dir] = p; put('final', f); });
    });
  }

  /* ======================================================
     LUG'AT
     ====================================================== */
  function renderGlossary() {
    setTab('glossary'); setNav({ title: 'Luğat' });
    view.innerHTML = '<div class="large-title">Luğat</div>' + dirSeg() + '<div style="height:10px"></div><div id="gl"><div class="spinner"></div></div>';
    bindDirSeg(view, renderGlossary);
    var ts = topics();
    loadMany(dirBlocks()).then(function () {
      var el = $('#gl');
      if (!el) return;
      var seen = {}, list = [];
      ts.forEach(function (t) {
        t.blocks.forEach(function (id) {
          var d = window.HUQ_T[id];
          if (!d) return;
          (d.glossary || []).forEach(function (g) {
            var k = g.t.toLowerCase();
            if (!seen[k]) { seen[k] = 1; list.push({ t: g.t, d: g.d, src: t.n + '-mavzu' }); }
          });
        });
      });
      list.sort(uzCmp);
      function draw(q) {
        var raw = (q || '').trim().toLowerCase(), norm = uzNorm(raw);
        var f = list.filter(function (g) {
          if (!raw) return true;
          var hay = (g.t + ' ' + g.d).toLowerCase();
          return hay.indexOf(raw) >= 0 || uzNorm(hay).indexOf(norm) >= 0;
        });
        var out = '', L = '', buf = [];
        function flush() { if (buf.length) { out += '<div class="letter">' + esc(L) + '</div><div class="group">' + buf.join('') + '</div>'; buf = []; } }
        f.forEach(function (g) {
          var l = uzBare(g.t).charAt(0).toUpperCase();
          if (l !== L) { flush(); L = l; }
          buf.push(termRow(g));
        });
        flush();
        $('#glist', el).innerHTML = out || '<div class="empty">Heç narsa topilmadi.</div>';
        $('#gcount', el).textContent = f.length + ' ta atama';
      }
      el.innerHTML = '<label class="search">' + ic('search') + '<input id="gq" type="search" placeholder="Atamani qidiriş" autocomplete="off"></label>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin:0 4px 4px"><span class="muted" id="gcount" style="font-size:13px"></span><button class="btn tinted sm" id="gfc">' + ic('flip') + 'Kartoçkalar</button></div><div id="glist"></div>';
      $('#gq', el).oninput = function () { draw(this.value); };
      $('#gfc', el).onclick = function () { flashcards(el, list, renderGlossary); };
      draw('');
    });
  }

  /* ======================================================
     NATIJALAR
     ====================================================== */
  function renderProfile() {
    setTab('profile'); setNav({ title: 'Natijalar' });
    var ts = topics(), readN = ts.filter(isRead).length, pct = Math.round(readN / ts.length * 100);
    var sc = ts.map(getScore).filter(function (x) { return x != null; });
    var avg = sc.length ? Math.round(sc.reduce(function (a, b) { return a + b; }, 0) / sc.length) : null;
    var fb = get('final', {})[dir];
    view.innerHTML = '<div class="large-title">Natijalar</div>' + dirSeg() +
      '<div class="card" style="text-align:center;margin-top:12px;padding:22px 16px"><div class="ring c-green" style="--p:' + pct + '"><b>' + pct + '%</b></div><p style="margin:12px 0 0"><b>' + readN + ' / ' + ts.length + '</b> mavzu örganildi</p></div>' +
      '<div class="stats cols3">' + stat(sc.length + '/' + ts.length, 'Topşirilgan test', 'c-blue') + stat(avg != null ? avg + '%' : '—', 'Örtaça natija', 'c-orange') + stat(fb != null ? fb + '%' : '—', 'Yakuniy test', 'c-indigo') + '</div>' +
      '<div class="group" style="margin-top:12px"><a class="row c-blue" href="#/settings"><div class="ic">' + ic('gear') + '</div><div class="grow"><div class="t">Sozlamalar</div><div class="s">Alifbo, köriniş, matn ölçami, test izohlari</div></div>' + ic('chev', 'chev') + '</a></div>' +
      '<div class="section-h">Mavzular</div><div class="group"><div class="sec-grid">' + ts.map(function (t) {
        var s = getScore(t);
        return '<a class="row c-' + t.color + '" href="#/t/' + t.n + '"><div class="ic">' + t.n + '</div><div class="grow"><div class="t">' + esc(t.title) + '</div><div class="s">' + (isRead(t) ? '<span style="color:var(--green);font-weight:600">✓ Örganilgan</span>' : 'Örganilmagan') + ' · Test: ' + (s != null ? s + '%' : '—') + '</div></div>' + ic('chev', 'chev') + '</a>';
      }).join('') + '</div></div>' +
      '<p class="section-f">Natijalar faqat şu qurilmaning brauzerida saqlanadi.</p>';
    bindDirSeg(view, renderProfile);
  }

  /* ======================================================
     SOZLAMALAR
     ====================================================== */
  function radioRow(attr, val, title, sub, active) {
    return '<button class="row" style="--inset:16px" ' + attr + '="' + val + '"><div class="grow"><div class="t">' + title + '</div>' + (sub ? '<div class="s">' + sub + '</div>' : '') + '</div><span class="radio-dot' + (active ? ' on' : '') + '"></span></button>';
  }
  function switchRow(id, title, sub, on) {
    return '<button class="row" style="--inset:16px" id="' + id + '" role="switch" aria-checked="' + (!!on) + '"><div class="grow"><div class="t">' + title + '</div>' + (sub ? '<div class="s">' + sub + '</div>' : '') + '</div><span class="sw' + (on ? ' on' : '') + '"></span></button>';
  }
  function renderSettings() {
    setTab('settings'); setNav({ title: 'Sozlamalar' });
    var al = get('alpha', 'new'), th = get('theme', 'auto'), fs = get('fs', 'md');
    var exW = get('exWrong', true), exR = get('exRight', false);
    var isHttp = /^https?:$/.test(location.protocol);
    var M = P.module;
    view.innerHTML = '<div class="eyebrow">Öqiş qulayliklari</div><div class="large-title">Sozlamalar</div>' +
      '<div class="settings-grid"><div>' +
      '<div class="section-h">Alifbo (yozuv tizimi)</div><div class="group">' +
      radioRow('data-al', 'new', 'Yangi özbek lotin alifbosi', 'Standart · <span data-no-conv>ş, ç, ö, ğ</span>', al === 'new') +
      radioRow('data-al', 'old', 'Anʼanaviy (eski) lotin alifbosi', 'Öqişga qulay muqobil · <span data-no-conv>sh, ch, oʻ, gʻ</span>', al === 'old') +
      '</div><p class="section-f">Tanlangan alifbo barça maʼruza, test, luğat, maşq va menyularga darhol qöllaniladi.</p>' +
      '<div class="section-h">Köriniş (mavzu)</div><div class="group">' +
      radioRow('data-th', 'auto', 'Tizim böyiça', 'Qurilma sozlamasiga moslaşadi', th === 'auto') +
      radioRow('data-th', 'light', 'Yoruğ rejim', '', th === 'light') +
      radioRow('data-th', 'dark', 'Qoronği rejim', '', th === 'dark') +
      '</div>' +
      '<div class="section-h">Matn ölçami</div><div class="group"><div class="seg-fs">' +
      [['sm', 'Kiçik', '13px'], ['md', 'Oddiy', '15px'], ['lg', 'Katta', '17px'], ['xl', 'Juda katta', '18px']].map(function (x) {
        return '<button data-fs="' + x[0] + '" class="' + (fs === x[0] ? 'on' : '') + '" style="font-size:' + x[2] + '">' + x[1] + '</button>';
      }).join('') + '</div></div>' +
      '</div><div>' +
      '<div class="section-h">Test sozlamalari</div><div class="group">' +
      switchRow('swExW', 'Xato javobda izoh körsatiş', 'Notöğri javob bosilganda töğri javob va qisqa izoh çiqadi', exW) +
      switchRow('swExR', 'Töğri javobda ham izoh körsatiş', 'Bilimni mustahkamlaş uçun har savoldan keyin izoh çiqadi', exR) +
      '</div>' +
      (isHttp ? '<div class="section-h">Oflayn yuklab oliş</div><div class="group">' +
        '<a class="row c-blue" href="https://github.com/talabapc-tech/Kasbiy-faoliyatning-huquqiy-asoslari-va-Bioetika-Komilova-Laylo/archive/refs/heads/main.zip" target="_blank" rel="noopener"><div class="ic">' + ic('download') + '</div><div class="grow"><div class="t">Kompyuter uçun yuklab oliş (ZIP)</div><div class="s">Arxivni yeçib, index.html ni oçing — internetsiz işlaydi</div></div>' + ic('chev', 'chev') + '</a></div>' : '') +
      '<div class="section-h">Maʼlumotlar va zaxira</div><div class="group">' +
      '<button class="row c-blue" id="stExp"><div class="ic">' + ic('download') + '</div><div class="grow"><div class="t">Natijalarni zaxiralaş (JSON)</div><div class="s">Örganilgan mavzular va test natijalarini faylga saqlaş</div></div>' + ic('chev', 'chev') + '</button>' +
      '<button class="row c-teal" id="stImp"><div class="ic">' + ic('flip') + '</div><div class="grow"><div class="t">Zaxiradan tiklaş</div><div class="s">Avval saqlangan JSON faylni yuklaş</div></div>' + ic('chev', 'chev') + '</button>' +
      '<input type="file" id="stImpF" accept="application/json,.json" hidden>' +
      '<button class="row" style="--inset:16px" id="stRs"><div class="grow"><div class="t" style="color:var(--red);font-weight:600">Barça natijalarni tozalaş</div><div class="s">Örganilgan mavzular va test natijalari öçiriladi</div></div></button>' +
      '</div>' +
      '<div class="section-h">Ilova haqida</div><div class="group"><button class="row c-indigo" id="stAb"><div class="ic">' + ic('info') + '</div><div class="grow"><div class="t">Resurs haqida</div><div class="s">' + esc(M.author) + ' · ' + esc(M.org) + '</div></div>' + ic('chev', 'chev') + '</button></div>' +
      '</div></div>';
    $$('[data-al]', view).forEach(function (b) {
      b.onclick = function () { put('alpha', b.getAttribute('data-al')); syncStaticAlpha(); renderSettings(); };
    });
    $$('[data-th]', view).forEach(function (b) {
      b.onclick = function () { put('theme', b.getAttribute('data-th')); applyTheme(); renderSettings(); };
    });
    $$('[data-fs]', view).forEach(function (b) {
      b.onclick = function () { put('fs', b.getAttribute('data-fs')); applyFs(); renderSettings(); };
    });
    $('#swExW').onclick = function () { put('exWrong', !get('exWrong', true)); renderSettings(); };
    $('#swExR').onclick = function () { put('exRight', !get('exRight', false)); renderSettings(); };
    $('#stExp').onclick = function () {
      var snap = { app: 'huquq-bioetika-rtr', date: new Date().toISOString(), dir: dir, read: get('read', {}), score: get('score', {}), final: get('final', {}) };
      var blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'huquq-bioetika-natijalar.json';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 600);
    };
    $('#stImp').onclick = function () { $('#stImpF').click(); };
    $('#stImpF').onchange = function () {
      var f = this.files && this.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var d = JSON.parse(rd.result);
          if (!d || typeof d !== 'object') throw 0;
          if (d.read) put('read', d.read);
          if (d.score) put('score', d.score);
          if (d.final) put('final', d.final);
          openSheet('<div class="large-title" style="font-size:24px;margin-top:4px">Tiklandi</div><p class="muted">Natijalar zaxira faylidan muvaffaqiyatli tiklandi.</p><div class="btn-row"><button class="btn" data-close>Yaxşi</button></div>');
        } catch (e) {
          openSheet('<div class="large-title" style="font-size:24px;margin-top:4px">Xatolik</div><p class="muted">Fayl formati notöğri. Faqat şu ilovadan saqlangan JSON faylni tanlang.</p><div class="btn-row"><button class="btn gray" data-close>Yopiş</button></div>');
        }
      };
      rd.readAsText(f);
    };
    $('#stAb').onclick = aboutSheet;
    $('#stRs').onclick = function () {
      openSheet('<div class="large-title" style="font-size:24px;margin-top:4px">Natijalarni tozalaysizmi?</div><p class="muted">Barça örganilgan mavzular va test natijalari öçiriladi. Sozlamalar (alifbo, mavzu, matn ölçami) saqlanib qoladi.</p>' +
        '<div class="btn-row"><button class="btn gray" data-close>Bekor qiliş</button><button class="btn" style="background:var(--red)" id="rsOk">Tozalaş</button></div>');
      $('#rsOk').onclick = function () { put('read', {}); put('score', {}); put('final', {}); closeSheet(); renderSettings(); };
    };
  }

  /* ======================================================
     PLAKAT KO'RIŞ OYNASI va SHEET
     ====================================================== */
  var viewer = $('#viewer'), vScroll = $('#viewerScroll'), vImg = $('#viewerImg');
  function openViewer(src, title) {
    vImg.src = src; vImg.alt = title; $('#viewerTitle').textContent = title;
    convertTree($('#viewerTitle'));
    vScroll.classList.remove('zoomed'); viewer.hidden = false; document.body.style.overflow = 'hidden';
  }
  function closeViewer() { if (!viewer.hidden) { viewer.hidden = true; document.body.style.overflow = ''; vImg.removeAttribute('src'); } }
  vImg.onclick = function (e) {
    var zoom = !vScroll.classList.contains('zoomed');
    var rx = e.offsetX / vImg.clientWidth, ry = e.offsetY / vImg.clientHeight;
    vScroll.classList.toggle('zoomed', zoom);
    if (zoom) { vScroll.scrollLeft = rx * vImg.clientWidth - vScroll.clientWidth / 2; vScroll.scrollTop = ry * vImg.clientHeight - vScroll.clientHeight / 2; }
  };
  $('#viewerClose').onclick = closeViewer;

  var sheet = $('#sheet');
  function openSheet(html) { $('#sheetBody').innerHTML = html; sheet.hidden = false; }
  function closeSheet() { sheet.hidden = true; }
  sheet.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeSheet(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeViewer(); closeSheet(); } });

  route();
})();
