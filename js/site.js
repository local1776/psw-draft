// LIUNA Pacific Southwest concept site (from the LIUNA concept site): header, menus, search, photo slider, videos, gallery. No framework.
// The slider, the photo dock, the rotating line and the search tab work as on www.local1776.org.
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement, mm = function (q) { return !!(window.matchMedia && matchMedia(q).matches); };

  // ---------------------------------------------------------------- Español: the menus, footer and home page
  var langB = $('[data-lang]');
  function setLang(sp) {
    $$('[data-es]').forEach(function (el) {
      if (el.getAttribute('data-en') === null) el.setAttribute('data-en', el.innerHTML);
      el.innerHTML = sp ? el.getAttribute('data-es') : el.getAttribute('data-en');
    });
    root.lang = sp ? 'es' : 'en'; root.classList.toggle('is-es', sp);
    if (langB) { $('.lang-x', langB).textContent = sp ? 'EN' : 'ES'; $('.lang-l', langB).textContent = sp ? 'English' : 'Español'; langB.title = sp ? 'English' : 'Español'; }
  }
  var sp = false; try { sp = localStorage.getItem('liuna-lang') === 'es'; } catch (e) {}
  if (sp) setLang(true);
  if (langB) langB.addEventListener('click', function () { sp = !sp; setLang(sp); try { localStorage.setItem('liuna-lang', sp ? 'es' : 'en'); } catch (e) {} measure && measure(); });

  // ---------------------------------------------------------------- home photo slider + the dock
  var measure = null, hero = $('.hero .slides');
  if (hero) {
    var srcs = JSON.parse(hero.dataset.slides || '[]');
    if (mm('(max-width: 640px)')) srcs = srcs.map(function (s) { return s.replace('/slides/', '/slides/m/'); });
    var imgs = [$('img', hero)], cur = 0, timer = null, ctl = $('.hero-ctl'), PAUSE = ctl.innerHTML;
    var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>';
    var get = function (k) { if (!imgs[k]) { var im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = srcs[k]; hero.appendChild(im); imgs[k] = im; } return imgs[k]; };
    var show = function (k) {
      var next = get(k), go = function () { imgs[cur].classList.remove('on'); next.classList.add('on'); cur = k; get((k + 1) % srcs.length); };
      if (next.complete && next.naturalWidth) go(); else next.onload = go;
    };
    var stop = function () { clearInterval(timer); timer = null; ctl.innerHTML = PLAY; ctl.title = 'Play'; ctl.setAttribute('aria-label', 'Play the photos'); };
    var play = function () { stop(); timer = setInterval(function () { show((cur + 1) % srcs.length); }, 6000); ctl.innerHTML = PAUSE; ctl.title = 'Pause'; ctl.setAttribute('aria-label', 'Pause the photos'); };
    if (srcs.length > 1) { get(1); if (mm('(prefers-reduced-motion: reduce)')) stop(); else play(); ctl.addEventListener('click', function () { if (timer) stop(); else play(); }); } else ctl.hidden = true;
    var mast = $('.mast'), bar = $('.nav'), strip = $('.strip'), heroBox = $('.hero'), sheet = $('.over-photo');
    if (sheet) {
      var headH = 0, h = function (el) { return el.getBoundingClientRect().height; };
      var follow = function () { root.classList.toggle('free', sheet.getBoundingClientRect().top <= headH); };
      measure = function () {
        var m = h(mast), n = h(bar), s = h(strip); headH = m + n + s;
        root.style.setProperty('--mast-h', m + 'px'); root.style.setProperty('--nav-h', n + 'px'); root.style.setProperty('--strip-h', s + 'px'); root.style.setProperty('--hero-h', h(heroBox) + 'px');
        follow();
      };
      root.classList.add('dock'); measure();
      window.addEventListener('scroll', follow, { passive: true });
      if (window.ResizeObserver) { var ro = new ResizeObserver(measure); [mast, bar, strip, heroBox].forEach(function (el) { ro.observe(el); }); }
      window.addEventListener('resize', measure);
    }
  }

  // ---------------------------------------------------------------- menus: a panel grows out of the bar under its own word
  var nav = $('.nav'), row = $('.nav-row'), openKey = '';
  var touch = function () { return mm('(hover: none)') || mm('(max-width: 900px)'); };
  function closeMenu() { openKey = ''; $$('.nv-wrap.open').forEach(function (w) { w.classList.remove('open'); $('.nv', w).setAttribute('aria-expanded', 'false'); }); }
  function openMenu(w) {
    closeMenu(); hideFind(false);
    var a = $('.nv', w), d = $('.drop', w); openKey = a.dataset.menu;
    w.classList.add('open'); a.setAttribute('aria-expanded', 'true');
    var r = a.getBoundingClientRect(), n = nav.getBoundingClientRect(), vw = root.clientWidth;
    d.style.top = Math.floor(n.bottom) - 1 + 'px';
    if (vw <= 640) { d.style.left = '0px'; d.style.width = vw + 'px'; } else { d.style.width = ''; d.style.left = Math.max(8, Math.min(r.left - 14, vw - d.offsetWidth - 8)) + 'px'; }
    d.style.maxHeight = Math.max(160, window.innerHeight - n.bottom - 12) + 'px';
  }
  $$('.nv-wrap').forEach(function (w) {
    var a = $('.nv', w), t = 0;
    w.addEventListener('mouseenter', function () { if (touch()) return; clearTimeout(t); openMenu(w); });
    w.addEventListener('mouseleave', function () { if (touch()) return; t = setTimeout(function () { if (w.classList.contains('open')) closeMenu(); }, 140); });
    a.addEventListener('click', function (e) { if (!touch()) return; e.preventDefault(); if (w.classList.contains('open')) closeMenu(); else openMenu(w); });
    a.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); openMenu(w); $('.drop a', w).focus(); } });
    w.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); a.focus(); } });
    w.addEventListener('focusout', function (e) { if (!touch() && e.relatedTarget && !w.contains(e.relatedTarget)) closeMenu(); });
  });
  document.addEventListener('click', function (e) { if (openKey && !e.target.closest('.nv-wrap')) closeMenu(); });
  window.addEventListener('scroll', function () { if (openKey) closeMenu(); }, { passive: true });
  if (row) row.addEventListener('scroll', function () { if (openKey) closeMenu(); fade(); }, { passive: true });
  // phones: the menu slides sideways; a soft edge shows there is more, and the current page is brought into view
  function fade() { if (!row) return; nav.classList.toggle('more-r', row.scrollLeft + row.clientWidth < row.scrollWidth - 4); nav.classList.toggle('more-l', row.scrollLeft > 4); }
  var here = $('.nv[aria-current]'); if (here && row && row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, here.offsetLeft - 24);
  fade(); window.addEventListener('resize', fade);

  // ---------------------------------------------------------------- the rotating line
  var hl = $('.hline');
  if (hl) fetch('/data/header-line.json').then(function (r) { return r.json(); }).then(function (items) {
    var a = $('.hl-item', hl), k = $('.hl-k', hl), t = $('.hl-t', hl), pb = $('.hl-p', hl), i = 0, hover = false, held = mm('(prefers-reduced-motion: reduce)'), last = Date.now();
    var PA = pb.innerHTML, PL = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>';
    var setP = function () { pb.innerHTML = held ? PL : PA; pb.title = held ? 'Play' : 'Pause'; pb.setAttribute('aria-label', pb.title); };
    var put = function () { var it = items[i]; k.textContent = it.k; if (it.d) { var d = document.createElement('span'); d.className = 'hl-d'; d.textContent = it.d; k.appendChild(d); } t.textContent = it.t; a.href = it.u; };
    var step = function (n) { a.classList.add('out'); k.classList.add('out'); last = Date.now(); setTimeout(function () { i = (i + n + items.length) % items.length; put(); a.classList.remove('out'); k.classList.remove('out'); }, 250); };
    put(); setP(); hl.hidden = false; if (measure) measure();
    setInterval(function () { var e = document.activeElement; if (!held && !hover && !document.hidden && finder.hidden && !(e && /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)) && Date.now() - last > 7900) step(1); }, 500);
    hl.addEventListener('mouseenter', function () { hover = true; }); hl.addEventListener('mouseleave', function () { hover = false; });
    $$('[data-go]', hl).forEach(function (b) { b.addEventListener('click', function () { step(+b.dataset.go); }); });
    pb.addEventListener('click', function () { held = !held; setP(); });
  }).catch(function () {});

  // ---------------------------------------------------------------- site search: a folder tab under the magnifying glass
  var finder = $('#find'), openB = $('.nav-find'), input = $('input', finder), outB = $('.find-out', finder), IDX = null, curR = -1, tm = 0;
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var LABEL = { p: 'Pages', l: 'Locals', f: 'Facilities' };
  function load() { return IDX ? Promise.resolve() : fetch('/data/search.json').then(function (r) { return r.json(); }).then(function (d) { IDX = d.map(function (e) { return { e: e, T: ' ' + norm(e.t) + ' ', D: ' ' + norm(e.d + ' ' + (e.x || '')) + ' ' }; }); }); }
  function render() {
    var q = norm(input.value); curR = -1;
    if (!q || !IDX) { outB.innerHTML = ''; return; }
    var words = q.split(' '), num = /^(local )?(\d+[a-z]?)$/.exec(q);
    var list = IDX.map(function (o) {
      var s = 0, ok = words.every(function (w) { var v = o.T.indexOf(' ' + w) >= 0 ? 10 : o.D.indexOf(' ' + w) >= 0 ? 3 : 0; s += v; return v; });
      if (num && o.e.k === 'l') { var mine = norm(o.e.t).replace('local ', ''); if (mine === num[2]) { s += 100; ok = true; } else if (mine.indexOf(num[2]) !== 0) ok = false; }
      return { e: o.e, s: ok ? s + (o.e.k === 'p' ? 2 : 0) : 0 };
    }).filter(function (r) { return r.s; }).sort(function (a, b) { return b.s - a.s; });
    if (!list.length) { outB.innerHTML = '<p class="find-none">Nothing found for &ldquo;' + esc(input.value) + '&rdquo;.</p>'; return; }
    var by = {}, order = [];
    list.forEach(function (r) { var k = r.e.k; if (!by[k]) { by[k] = []; order.push(k); } if (by[k].length < 6) by[k].push(r.e); });
    outB.innerHTML = order.map(function (k) { return '<div class="find-g">' + LABEL[k] + '</div>' + by[k].map(function (e) { return '<a class="find-r" href="' + esc(e.u) + '"><b>' + esc(e.t) + '</b><span>' + esc(e.d) + '</span></a>'; }).join(''); }).join('');
  }
  function place() {
    var n = nav.getBoundingClientRect(), g = openB.getBoundingClientRect(), vw = root.clientWidth;
    finder.style.top = Math.floor(n.bottom) - 2 + 'px';
    if (vw <= 640) { finder.style.left = '0px'; finder.style.width = vw + 'px'; return; }
    var links = $$('.nv', nav), end = links[links.length - 1].getBoundingClientRect().right, w = Math.min(520, Math.max(360, g.right - end - 24));
    finder.style.left = Math.max(8, g.right - w) + 'px'; finder.style.width = w + 'px';
  }
  function showFind() { closeMenu(); finder.hidden = false; openB.setAttribute('aria-expanded', 'true'); place(); input.focus(); input.select(); load().then(render); }
  function hideFind(back) { if (!finder || finder.hidden) return; finder.hidden = true; openB.setAttribute('aria-expanded', 'false'); if (back) openB.focus(); }
  openB.addEventListener('click', function () { if (finder.hidden) showFind(); else hideFind(true); });
  $('.find-x', finder).addEventListener('click', function () { hideFind(true); });
  input.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(render, 80); });
  finder.addEventListener('keydown', function (e) {
    var rows = $$('.find-r', outB);
    if (e.key === 'Escape') { hideFind(true); return; }
    if (e.key === 'Enter') { var a = rows[Math.max(0, curR)]; if (a) { e.preventDefault(); a.click(); } return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' || !rows.length) return;
    e.preventDefault(); curR = (curR + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
    rows.forEach(function (a, i) { a.classList.toggle('on', i === curR); }); rows[curR].scrollIntoView({ block: 'nearest' });
  });
  outB.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.pathname === location.pathname) hideFind(false); });
  document.addEventListener('click', function (e) { if (!finder.hidden && !finder.contains(e.target) && !openB.contains(e.target)) hideFind(false); });
  document.addEventListener('keydown', function (e) { if (e.key === '/' && finder.hidden && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '')) { e.preventDefault(); showFind(); } });
  ['scroll', 'resize'].forEach(function (v) { window.addEventListener(v, function () { if (!finder.hidden) place(); }, { passive: true }); });

  // ---------------------------------------------------------------- videos: YouTube loads only when someone presses play
  $$('.vid[data-yt] button').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.closest('.vid'), i = document.createElement('iframe');
      i.src = 'https://www.youtube-nocookie.com/embed/' + f.dataset.yt + '?autoplay=1&rel=0'; i.title = b.getAttribute('aria-label').replace('Play: ', '');
      i.allow = 'autoplay; encrypted-media; picture-in-picture'; i.allowFullscreen = true; f.replaceChild(i, b);
    });
  });
  // the home page's small finder: a ZIP, a postal code or a local's number, answered on Find a Local
  var mini = $('[data-mini]');
  if (mini) mini.addEventListener('submit', function (e) {
    e.preventDefault(); var v = $('input', mini).value.trim().toUpperCase().replace(/^LOCAL\s*/, ''); if (!v) { $('input', mini).focus(); return; }
    location.href = '/map#' + (/^\d{5}$/.test(v) ? 'zip-' + v : 'local-' + v);
  });

  // ---------------------------------------------------------------- gallery: a photo opens large; arrows, Esc, and a tap outside close it
  var gal = $$('[data-gal]');
  if (gal.length) {
    var box = document.createElement('div'), gi = 0;
    box.className = 'lightbox'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Photo');
    var bt = function (c, l, svg) { return '<button type="button" class="lb-b ' + c + '" aria-label="' + l + '" title="' + l + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + svg + '</svg></button>'; };
    box.innerHTML = '<img alt="">' + bt('lb-x', 'Close', '<path d="M6 6l12 12M18 6 6 18"/>') + bt('lb-p', 'Previous', '<path d="m15 6-6 6 6 6"/>') + bt('lb-n', 'Next', '<path d="m9 6 6 6-6 6"/>') + '<span class="lb-c"></span>';
    document.body.appendChild(box);
    var lbShow = function (i) { gi = (i + gal.length) % gal.length; $('img', box).src = gal[gi].href; $('img', box).alt = $('img', gal[gi]).alt; $('.lb-c', box).textContent = (gi + 1) + ' of ' + gal.length; box.hidden = false; $('.lb-x', box).focus(); };
    var lbHide = function () { box.hidden = true; gal[gi].focus(); };
    gal.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); lbShow(i); }); });
    box.addEventListener('click', function (e) { if (e.target.closest('.lb-p')) lbShow(gi - 1); else if (e.target.closest('.lb-n')) lbShow(gi + 1); else if (e.target.closest('.lb-x') || e.target === box) lbHide(); });
    document.addEventListener('keydown', function (e) { if (box.hidden) return; if (e.key === 'Escape') lbHide(); if (e.key === 'ArrowLeft') lbShow(gi - 1); if (e.key === 'ArrowRight') lbShow(gi + 1); });
  }
  // ---------------------------------------------------------------- resources: the filter box narrows the lists as you type
  var rf = $('[data-rfind]');
  if (rf) {
    var rrows = $$('.res-list li'), groups = $$('.res-g'), cnt = $('.rf-n'), none = $('.rf-none');
    rf.addEventListener('input', function () {
      var q = norm(rf.value), n = 0;
      rrows.forEach(function (li) { var ok = !q || norm(li.textContent + ' ' + (li.closest('.res-g').dataset.k || '')).indexOf(q) >= 0; li.hidden = !ok; if (ok) n++; });
      groups.forEach(function (g) { g.hidden = !$$('li', g).some(function (li) { return !li.hidden; }); });
      cnt.textContent = n + (n === 1 ? ' link' : ' links'); none.hidden = n > 0;
    });
  }
})();
