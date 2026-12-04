// Locals and Facilities — the LIUNA concept site's Find a Local map (the Agencies map of www.local1776.org), narrowed to the
// Pacific Southwest Region (Arizona, California, Hawaii, New Mexico), with the region's facilities as a second kind of pin.
// Choose a state or province: the map zooms into it, its locals become pins and are listed under the map. Inside it you can
// zoom further (+/−, double-click, pinch, Ctrl/⌘ + scroll) and drag; major highways show first, then smaller roads and more
// towns. A pin or a row opens the local's card. Search: state, ZIP / postal code (the nearest locals), or local number.
(function () {
  'use strict';
  var atlas = document.querySelector('[data-atlas]'), dataEl = document.getElementById('map-data');
  if (!atlas || !dataEl) return;
  var DATA = JSON.parse(dataEl.textContent), PL = {}, BY = {}, KIND = '';
  DATA.places.forEach(function (p) { PL[p.code] = p; });
  // every site: a local (kd "l") or a facility (kd "f", with its type). KIND = the "Show" choice ('' = everything)
  var ALL = DATA.sites, LOC = ALL.filter(function (x) { return x.kd === 'l'; });
  var fit = function (l) { return !KIND || (KIND === 'l' ? l.kd === 'l' : l.type === KIND); };
  var regroup = function () { DATA.places.forEach(function (p) { BY[p.code] = []; }); ALL.filter(fit).forEach(function (l) { BY[l.st].push(l); }); };
  regroup();
  var nameOf = function (l) { return l.kd === 'l' ? 'Local ' + l.n + (l.nc ? ' (New Concept)' : '') : l.name; };
  var slug = function (t) { return t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  var panel = document.getElementById('panel'), PANEL_START = panel.innerHTML, form = document.getElementById('fl'), flMsg = form.querySelector('.fl-msg');
  var svg = atlas.querySelector('svg.usmap'), pinsG = svg.querySelector('.pins'), card = atlas.querySelector('.site-card'), mapBox = atlas.querySelector('.map-box');
  var siteList = atlas.querySelector('.site-list'), tip = atlas.querySelector('.map-tip'), zmTitle = atlas.querySelector('.zm-title'), allTab = atlas.querySelector('[data-all]'), zmCtl = atlas.querySelector('.zm-ctl');
  var NS = 'http://www.w3.org/2000/svg', HOME = svg.getAttribute('viewBox').split(/\s+/).map(Number);
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var I = function (d, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var ICON = {
    dir: I('<path d="M7 20v-6a5 5 0 0 1 5-5h8"/><path d="m16 5 4 4-4 4"/>', 2.1), close: I('<path d="M6 6l12 12M18 6 6 18"/>', 2.2),
    phone: I('<path d="M5 4h4l1.6 4.4-2.2 1.5a12 12 0 0 0 5.700 5.700l1.500-2.200L20 15v4a1.600 1.600 0 0 1-1.700 1.600A15.600 15.600 0 0 1 3.400 5.700 1.600 1.600 0 0 1 5 4z"/>'),
    mail: I('<rect x="3" y="5" width="18" height="14" rx="1.500"/><path d="m3.500 7 8.500 6 8.500-6"/>'),
    globe: I('<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.400 2.400 3.600 5.200 3.600 8.500s-1.200 6.100-3.600 8.500c-2.400-2.400-3.600-5.200-3.600-8.500s1.200-6.100 3.600-8.500z"/>', 1.8)
  };
  var ib = function (href, icon, word) { return '<a class="btn alt sm icon" href="' + esc(href) + '"' + (/^http/.test(href) ? ' target="_blank" rel="noopener"' : '') + ' title="' + word + '" aria-label="' + word + '"><span class="ico">' + ICON[icon] + '</span></a>'; };
  var isPO = function (l) { return /^PO Box/i.test(l.a[0] || ''); };
  var streetOf = function (l) { return l.a.filter(function (x) { return !/^PO Box/i.test(x); }); };
  var cityOf = function (l) { return l.c + ', ' + l.st + ' ' + l.p; };
  var dirUrl = function (l) { return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(streetOf(l)[0] + ', ' + cityOf(l)); };
  var telUrl = function (t) { return 'tel:+1' + t.replace(/\D/g, ''); };
  var host = function (u) { return u.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/.*$/, '').toLowerCase(); };
  var PIN = 'M0,0 C-1.6,-5 -8,-8.6 -8,-14.6 A8,8 0 1,1 8,-14.6 C8,-8.6 1.6,-5 0,0Z';
  var mk = function (tag, attrs, parent) { var el = document.createElementNS(NS, tag); for (var k in attrs) el.setAttribute(k, attrs[k]); if (parent) parent.appendChild(el); return el; };
  var count = function (list) {
    var a = list.filter(function (l) { return l.kd === 'l'; }).length, b = list.length - a;
    return [a ? a + (a === 1 ? ' Local' : ' Locals') : '', b ? b + (b === 1 ? ' Facility' : ' Facilities') : ''].filter(Boolean).join(' · ') || 'None Shown';
  };
  var kLabel = function () { return KIND ? form.kind.options[form.kind.selectedIndex].text : 'Locals and Facilities'; };

  var current = null, vb = HOME.slice(), stateVB = null, anim = null, openSite = -1, cache = {};
  var defs = mk('defs', {}), clip = mk('clipPath', { id: 'sel-clip' }, defs); svg.insertBefore(defs, svg.firstChild);
  var waterG = mk('g', { 'class': 'water' }), roadsG = mk('g', { 'class': 'roads', 'clip-path': 'url(#sel-clip)' }), labelsG = mk('g', { 'class': 'labels' }), selLine = null, hereG = mk('g', { 'class': 'here' });
  [waterG, roadsG, labelsG, hereG].forEach(function (g) { svg.insertBefore(g, pinsG); });

  // ---------- longitude / latitude -> the map (Albers; Alaska and Hawaii in their insets)
  var rad = Math.PI / 180;
  var conic = function (rot, cLng, cLat, p1, p2, k, tx, ty) {
    var s0 = Math.sin(p1 * rad), n = (s0 + Math.sin(p2 * rad)) / 2, c = 1 + s0 * (2 * n - s0), r0 = Math.sqrt(c) / n;
    var raw = function (lam, phi) { var r = Math.sqrt(c - 2 * n * Math.sin(phi)) / n; return [r * Math.sin(lam * n), r0 - r * Math.cos(lam * n)]; }, q = raw(cLng * rad, cLat * rad);
    return function (lng, lat) { var lam = (lng + rot) * rad; if (lam > Math.PI) lam -= 2 * Math.PI; var v = raw(lam, lat * rad); return [tx + k * (v[0] - q[0]), ty - k * (v[1] - q[1])]; };
  };
  var pMain = conic(96, -0.6, 38.7, 29.5, 45.5, 1300, 487.5, 305), pAK = conic(154, -2, 58.5, 55, 65, 455, 88.4, 566.3), pHI = conic(157, -3, 19.9, 8, 18, 1300, 221, 580.6);
  var HI_SHIFT = [-352, -196];   // = tools/make-data.mjs: Hawaii is drawn west of California
  var project = function (lng, lat) { if (lat < 23 && lng < -154) { var h = pHI(lng, lat); return [h[0] + HI_SHIFT[0], h[1] + HI_SHIFT[1]]; } return (lat > 50 && lng < -141 ? pAK : pMain)(lng, lat); };
  var miles = function (a, b) { var x = Math.sin((b[0] - a[0]) * rad / 2), y = Math.sin((b[1] - a[1]) * rad / 2); x = x * x + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * y * y; return 7917.5 * Math.asin(Math.sqrt(x)); };
  var nearest = function (lat, lng, n) { return ALL.filter(fit).map(function (l) { return { l: l, mi: miles([lat, lng], [l.lat, l.lng]) }; }).sort(function (a, b) { return a.mi - b.mi; }).slice(0, n); };

  // ---------- view box, zoom levels and everything that keeps a constant on-screen size
  var pxPerUnit = function () { return (svg.getBoundingClientRect().width || 800) / vb[2]; };
  var setVB = function (v) { vb = v; svg.setAttribute('viewBox', v.map(function (n) { return Math.round(n * 1000) / 1000; }).join(' ')); redraw(); };
  var zoomLevel = function () { return stateVB ? stateVB[2] / vb[2] : 0; };
  var redraw = function () {
    var k = 1 / pxPerUnit(), z = zoomLevel(), w = svg.getBoundingClientRect().width || 800;
    svg.classList.toggle('z2', z >= 1.8); svg.classList.toggle('z3', z >= 3.2); svg.classList.toggle('z5', z >= 5);
    if (z >= 1.8 || (current && current.mi)) roadsG.removeAttribute('clip-path'); else roadsG.setAttribute('clip-path', 'url(#sel-clip)');
    var q = (w < 520 ? 0.78 : 1) * (current && current.sites.length > 14 && z < 2.4 ? 0.8 : 1);
    svg.querySelectorAll('.scl').forEach(function (g) { g.setAttribute('transform', 'translate(' + g.getAttribute('data-x') + ',' + g.getAttribute('data-y') + ') scale(' + (g.classList.contains('pin') ? k * q : k) + ')'); });
    place(q);
  };
  // ---------- no overlapping names: every town takes a free spot beside its dot, or waits until zooming in makes room
  var ctx = document.createElement('canvas').getContext('2d'), SANS = getComputedStyle(document.body).fontFamily;
  var place = function (q) {
    if (!current || !labelsG.childNodes.length) return;
    var R = svg.getBoundingClientRect(), W = R.width, H = R.height, kx = W / vb[2], ky = H / vb[3], taken = [], pinBoxes = [];
    var shown = function (g) { return getComputedStyle(g).display !== 'none'; };
    var at = function (g) { return [(g.getAttribute('data-x') - vb[0]) * kx, (g.getAttribute('data-y') - vb[1]) * ky]; };
    var near = function (p) { return p[0] > -90 && p[0] < W + 90 && p[1] > -30 && p[1] < H + 30; };
    var hits = function (b, list, m) { return list.some(function (c) { return b[0] < c[2] + m && b[2] > c[0] - m && b[1] < c[3] + m && b[3] > c[1] - m; }); };
    if (!zmCtl.hidden) { var r = zmCtl.getBoundingClientRect(); taken.push([r.left - R.left, r.top - R.top, r.right - R.left, r.bottom - R.top]); }
    pinsG.querySelectorAll('.pin').forEach(function (g) { var p = at(g); if (near(p)) pinBoxes.push([p[0] - 7 * q, p[1] - 21 * q, p[0] + 7 * q, p[1]]); });
    labelsG.querySelectorAll('.shield').forEach(function (g) {
      g.style.visibility = ''; var p = at(g); if (!near(p) || !shown(g)) return;
      var w = g.classList.contains('sh3') ? 13.5 : 11, b = [p[0] - w, p[1] - 11, p[0] + w, p[1] + 13];
      if (hits(b, taken, 1) || hits(b, pinBoxes, -2)) { g.style.visibility = 'hidden'; return; }
      taken.push(b);
    });
    var list = [];
    labelsG.querySelectorAll('.city').forEach(function (g) {
      var p = at(g); if (!near(p) || !shown(g)) return;
      if (p[0] < 0 || p[0] > W || p[1] < 0 || p[1] > H) { g.style.visibility = 'hidden'; return; }
      list.push({ g: g, p: p, i: list.length, tier: g.classList.contains('t1') ? 0 : g.classList.contains('t2') ? 1 : 2, out: g.classList.contains('out') ? 1 : 0 });
    });
    list.sort(function (a, b) { return a.tier - b.tier || a.out - b.out || a.i - b.i; });
    list.forEach(function (c) {
      var t = c.g.lastChild, w = t.__w;
      if (!w) { ctx.font = (c.tier ? '500 11px ' : '700 12px ') + SANS; w = t.__w = ctx.measureText(t.textContent).width + 1; }
      var x = c.p[0], y = c.p[1], dot = [x - 3, y - 3, x + 3, y + 3];
      var spots = [['start', 5, 4], ['end', -5, 4], ['middle', 0, -7], ['middle', 0, 15], ['start', 4, -5], ['start', 4, 13], ['end', -4, -5], ['end', -4, 13], ['middle', 0, -19], ['middle', 0, 26], ['start', 14, 4], ['end', -14, 4]].map(function (o) {
        var l = x + o[1] - (o[0] === 'end' ? w : o[0] === 'middle' ? w / 2 : 0), b = [l, y + o[2] - 10, l + w, y + o[2] + 3];
        return { o: o, b: b, was: t.__o === o.join(), inside: b[0] >= 1 && b[2] <= W - 1 && b[1] >= 1 && b[3] <= H - 1 };
      }).filter(function (s) { return s.inside && !hits(s.b, taken, 1); }).sort(function (a, b) { return b.was - a.was; });
      spots.forEach(function (s) { s.pins = pinBoxes.filter(function (p) { return hits(s.b, [p], 0); }).length; });
      var best = spots.filter(function (s) { return !s.pins; })[0];
      c.g.style.visibility = best && !hits(dot, taken, 0) ? '' : 'hidden';
      if (c.g.style.visibility) return;
      t.__o = best.o.join(); t.setAttribute('text-anchor', best.o[0]); t.setAttribute('x', best.o[1]); t.setAttribute('y', best.o[2]);
      taken.push(best.b, dot);
    });
  };
  var animateTo = function (target, done) {
    cancelAnimationFrame(anim);
    var from = vb.slice(), t0 = null, quick = document.hidden || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (quick) { setVB(target); if (done) done(); return; }
    var step = function (ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / 600), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      setVB(from.map(function (f, i) { return f + (target[i] - f) * e; }));
      if (p < 1) anim = requestAnimationFrame(step); else if (done) done();
    };
    anim = requestAnimationFrame(step);
  };
  var fitBox = function (b) {
    var w = b[2] - b[0], h = b[3] - b[1], pad = Math.max(w, h) * 0.1 + 4; w += pad * 2; h += pad * 2;
    var aspect = HOME[2] / HOME[3]; if (w / h > aspect) h = w / aspect; else w = h * aspect;
    return [(b[0] + b[2]) / 2 - w / 2, (b[1] + b[3]) / 2 - h / 2, w, h];
  };
  var clampVB = function (v) {
    var s = stateVB, w = Math.max(Math.min(4, s[2]), Math.min(s[2], v[2])), h = w * HOME[3] / HOME[2];
    return [Math.max(s[0], Math.min(s[0] + s[2] - w, v[0])), Math.max(s[1], Math.min(s[1] + s[3] - h, v[1])), w, h];
  };
  var zoomAt = function (f, cx, cy, animate) {
    if (!stateVB) return;
    var t = clampVB([cx - (cx - vb[0]) / f, cy - (cy - vb[1]) / f, vb[2] / f, vb[3] / f]);
    if (animate) animateTo(t); else setVB(t);
  };
  var toMap = function (x, y) { var r = svg.getBoundingClientRect(); return [vb[0] + (x - r.left) / r.width * vb[2], vb[1] + (y - r.top) / r.height * vb[3]]; };

  // ---------- roads, lakes, towns and interstate shields for the chosen place (/map/<CODE>.json)
  // the detailed shorelines replace the light outlines while a place is open
  var swapped = [];
  var lightShapes = function () { swapped.forEach(function (s) { s[0].setAttribute('d', s[1]); }); swapped = []; };
  var drawLayer = function (code, L) {
    if (!L || !current || current.code !== code) return;
    lightShapes();
    if (L.h) {
      Object.keys(L.h).forEach(function (c) { var p = svg.querySelector('path[data-place="' + c + '"]'); if (p && L.h[c]) { swapped.push([p, p.getAttribute('d')]); p.setAttribute('d', L.h[c]); } });
      if (L.h[code]) { if (selLine) selLine.firstChild.setAttribute('d', L.h[code]); clip.firstChild.setAttribute('d', L.h[code]); }
    }
    roadsG.innerHTML = ''; labelsG.innerHTML = ''; waterG.innerHTML = '';
    if (L.w) mk('path', { d: L.w, 'class': 'lake' }, waterG);
    [['st', 'st-hwy'], ['us', 'us-hwy'], ['i', 'inter']].forEach(function (c) { if (L[c[0]]) mk('path', { d: L[c[0]], 'class': 'rd ' + c[1] }, roadsG); });
    L.cities.forEach(function (c) {
      var g = mk('g', { 'class': 'scl city ' + (c[3] <= 5 ? 't1' : c[3] <= 7 ? 't2' : 't3') + (c[4] ? ' out' : ''), 'data-x': c[0], 'data-y': c[1] }, labelsG);
      mk('circle', { r: 2.6 }, g); mk('text', { x: 5, y: 4 }, g).textContent = c[2];
    });
    L.shields.forEach(function (s) {
      var big = s[2].length >= 3, w = big ? 13.5 : 11, g = mk('g', { 'class': 'scl shield ' + (big ? 'sh3' : 'sh2') + (s[3] ? ' out' : ''), 'data-x': s[0], 'data-y': s[1] }, labelsG);
      var crown = 'M' + (-w) + ',-9 C' + (-w * .6) + ',-11.5 ' + (-w * .25) + ',-11.5 0,-9.2 C' + (w * .25) + ',-11.5 ' + (w * .6) + ',-11.5 ' + w + ',-9';
      mk('path', { 'class': 'sh-body', d: crown + ' L' + w + ',-1 C' + w + ',6 ' + (w * .55) + ',10 0,13 C' + (-w * .55) + ',10 ' + (-w) + ',6 ' + (-w) + ',-1 Z' }, g);
      mk('path', { 'class': 'sh-band', d: crown + ' L' + w + ',-4.2 L' + (-w) + ',-4.2 Z' }, g);
      mk('text', { x: 0, y: 6.2 }, g).textContent = s[2];
    });
    redraw();
  };
  var loadLayer = function (code) {
    if (cache[code]) { drawLayer(code, cache[code]); return; }
    fetch('/geo/' + code + '.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (L) { if (L) { cache[code] = L; drawLayer(code, L); } }).catch(function () {});
  };

  // ---------- pins
  var drawPins = function (u) {
    pinsG.innerHTML = ''; hereG.innerHTML = '';
    if (u.here) { var h = mk('g', { 'class': 'scl', 'data-x': u.here[0], 'data-y': u.here[1] }, hereG); mk('circle', { r: 9, 'class': 'h-o' }, h); mk('circle', { r: 3.5, 'class': 'h-i' }, h); }
    // north to south, so a nearer pin is drawn over the one behind it
    u.sites.map(function (l, i) { return [l, i]; }).sort(function (a, b) { return a[0].y - b[0].y; }).forEach(function (p) {
      var l = p[0], g = mk('g', { 'class': 'scl pin' + (l.kd === 'l' ? '' : ' fac'), 'data-site': p[1], 'data-x': l.x, 'data-y': l.y, tabindex: '0', role: 'button', 'aria-label': nameOf(l) + ', ' + l.c }, pinsG);
      if (l.k) g = mk('g', { transform: 'translate(' + l.k * 12 + ',0)' }, g);   // locals in one building stand side by side
      mk('circle', { 'class': 'hit', cx: 0, cy: -13, r: 14 }, g); mk('path', { d: PIN }, g); mk('circle', { 'class': 'dot', cx: 0, cy: -14.6, r: 3.1 }, g);
    });
    redraw();
  };

  // ---------- the local's card
  var closeCard = function () {
    card.hidden = true; openSite = -1; mapBox.classList.remove('has-card');
    pinsG.querySelectorAll('.pin').forEach(function (p) { p.classList.remove('sel'); });
    siteList.querySelectorAll('li').forEach(function (li) { li.classList.remove('sel'); });
  };
  var officers = function (l) {
    var m = {}; l.off.forEach(function (o) { (m[o[0]] = m[o[0]] || []).push(o[1]); });
    var names = Object.keys(m); if (!names.length) return '';
    return '<dl class="sc-off">' + names.map(function (n) { return '<div><dt>' + m[n].map(esc).join('<br>') + '</dt><dd>' + esc(n) + '</dd></div>'; }).join('') + '</dl>';
  };
  var openCard = function (i, fromList) {
    var l = current && current.sites[i]; if (!l) return;
    openSite = i;
    card.innerHTML = '<button type="button" class="btn alt sm icon sc-close" title="Close" aria-label="Close"><span class="ico">' + ICON.close + '</span></button>' +
      '<div class="kick">' + esc(l.kd === 'l' ? 'Local Union · ' + PL[l.st].name : l.type) + '</div><h3 id="site-card-title"' + (nameOf(l).length > 26 ? ' class="long"' : '') + '>' + esc(nameOf(l)) + '</h3>' + (l.j || l.desc ? '<p class="sc-j">' + esc(l.j || l.desc) + '</p>' : '') + officers(l) +
      '<p class="sc-addr">' + l.a.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '<span>' + esc(cityOf(l)) + '</span></p>' +
      '<dl class="sc-k">' + (l.t ? '<div><dt>Phone</dt><dd><a href="' + telUrl(l.t) + '">' + esc(l.t) + '</a></dd></div>' : '') + (l.f ? '<div><dt>Fax</dt><dd>' + esc(l.f) + '</dd></div>' : '') +
      (l.e ? '<div><dt>Email</dt><dd><a href="mailto:' + esc(l.e) + '">' + esc(l.e) + '</a></dd></div>' : '') + (l.w ? '<div><dt>Web</dt><dd><a href="' + esc(l.w) + '" target="_blank" rel="noopener">' + esc(host(l.w)) + '</a></dd></div>' : '') +
      (l.yr ? '<div><dt>Chartered</dt><dd>' + esc(l.yr) + '</dd></div>' : '') + '</dl>' +
      '<div class="sc-acts">' + (streetOf(l).length && !isPO(l) ? ib(dirUrl(l), 'dir', 'Directions') : '') + (l.t ? ib(telUrl(l.t), 'phone', 'Call') : '') + (l.e ? ib('mailto:' + l.e, 'mail', 'Email') : '') + (l.w ? ib(l.w, 'globe', 'Website') : '') + '</div>';
    card.hidden = false; mapBox.classList.add('has-card');
    var pin = pinsG.querySelector('.pin[data-site="' + i + '"]');
    pinsG.querySelectorAll('.pin').forEach(function (p) { p.classList.toggle('sel', p === pin); });
    if (pin) pinsG.appendChild(pin);
    siteList.querySelectorAll('li').forEach(function (li) { li.classList.toggle('sel', +li.dataset.site === i); });
    tip.hidden = true;
    if (fromList && (l.x < vb[0] || l.x > vb[0] + vb[2] || l.y < vb[1] || l.y > vb[1] + vb[3])) setVB(clampVB([l.x - vb[2] / 2, l.y - vb[3] / 2, vb[2], vb[3]]));
    placeCard(pin);
    if (fromList || window.innerWidth <= 640) (window.innerWidth <= 640 ? card : mapBox).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  var placeCard = function (pin) {
    if (card.hidden) return;
    if (window.innerWidth <= 640 || !pin) { card.style.left = ''; card.style.top = ''; return; }
    var box = mapBox.getBoundingClientRect(), pr = pin.getBoundingClientRect(), cw = card.offsetWidth, ch = card.offsetHeight;
    var x = pr.right - box.left + 12, y = pr.top - box.top + pr.height / 2 - ch / 2;
    if (x + cw > box.width - 8) x = pr.left - box.left - cw - 12;
    card.style.left = Math.max(8, Math.min(box.width - cw - 8, x)) + 'px'; card.style.top = Math.max(8, Math.min(box.height - ch - 8, y)) + 'px';
  };

  // ---------- the panel and the list under the map
  var row = function (l, i) {
    var mi = current.mi ? '<em>' + (current.mi[i] < 1 ? 'Under 1 mile' : Math.round(current.mi[i]) + (Math.round(current.mi[i]) === 1 ? ' mile' : ' miles')) + '</em>' : '';
    return '<li data-site="' + i + '"' + (l.kd === 'l' ? '' : ' class="fac"') + '><button type="button" class="site-pick" data-site="' + i + '"><b><span class="nm">' + esc(nameOf(l)) + '</span>' + mi + '</b>' + (l.kd === 'l' ? (l.j ? '<span class="j">' + esc(l.j) + '</span>' : '') : '<span class="j">' + esc(l.type) + '</span>') + '<span>' + esc(l.a[0] || '') + '</span><span>' + esc(cityOf(l)) + '</span></button><span class="go">' +
      (streetOf(l).length && !isPO(l) ? ib(dirUrl(l), 'dir', 'Directions') : '<span class="btn sm"></span>') + (l.t ? ib(telUrl(l.t), 'phone', 'Call') : '<span class="btn sm"></span>') + (l.w ? ib(l.w, 'globe', 'Website') : '<span class="btn sm"></span>') + '</span></li>';
  };
  var render = function (u) {
    var towns = {}, first = 9999; u.sites.forEach(function (l) { towns[l.c] = 1; if (+l.yr < first) first = +l.yr; });
    siteList.innerHTML = '<div class="card"><h3>' + esc(u.listTitle) + '</h3><ul>' + u.sites.map(row).join('') + '</ul></div>'; siteList.hidden = false;
    panel.innerHTML = '<div class="kick">' + esc(u.kick) + '</div><h2' + (u.title.length > 20 ? ' class="long"' : '') + '>' + esc(u.title) + '</h2>' + (u.mi
      ? '<p class="pan-p">' + esc(u.note) + '</p>'
      : (function () { var a = u.sites.filter(function (l) { return l.kd === 'l'; }).length, b = u.sites.length - a, c = Object.keys(towns).length;
        return '<div class="tiles"><div class="tile"><b>' + a + '</b><span>' + (a === 1 ? 'Local' : 'Locals') + '</span></div><div class="tile"><b>' + b + '</b><span>' + (b === 1 ? 'Facility' : 'Facilities') + '</span></div><div class="tile"><b>' + c + '</b><span>' + (c === 1 ? 'City' : 'Cities') + '</span></div></div>'; })()) +
      '<p class="pan-note">' + (window.innerWidth <= 640 ? 'Tap' : 'Click') + ' a pin or a row for the people and how to reach them.</p>';
  };
  var show = function (u, hash) {
    current = u; closeCard(); say(''); render(u);
    var code = u.code;
    atlas.querySelectorAll('[data-place]').forEach(function (el) {
      var on = el.getAttribute('data-place') === code;
      if (el.tagName === 'A') { if (on) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current'); } else el.classList.toggle('sel', on);
    });
    if (selLine) { selLine.remove(); selLine = null; }
    lightShapes();
    var shape = svg.querySelector('path[data-place="' + code + '"]');
    svg.insertBefore(shape, waterG);
    selLine = mk('g', { 'class': 'sel-line' }); clip.innerHTML = '';
    mk('path', { d: shape.getAttribute('d') }, selLine); mk('path', { d: shape.getAttribute('d') }, clip);
    svg.insertBefore(selLine, labelsG);
    [roadsG, labelsG, pinsG, waterG, hereG].forEach(function (g) { g.innerHTML = ''; });
    stateVB = fitBox(u.box);
    svg.classList.add('zoomed'); mapBox.classList.add('zoomed'); svg.classList.toggle('inset', code === 'AK' || code === 'HI');
    animateTo(stateVB, function () { if (current !== u) return; drawPins(u); loadLayer(code); if (u.then) u.then(); });
    zmTitle.textContent = u.bar; zmTitle.classList.toggle('long', u.bar.length > 30); allTab.removeAttribute('aria-current'); zmCtl.hidden = false;
    var tb = atlas.querySelector('.unit-tabs'), on = atlas.querySelector('.unit-tabs a[aria-current]'); if (tb && on && tb.scrollWidth > tb.clientWidth) tb.scrollLeft = on.offsetLeft - tb.clientWidth / 2 + 21;   // phone: the code strip slides to the chosen one
    form.place.value = code;
    if (history.replaceState) history.replaceState(null, '', '#' + hash);
  };
  var union = function (b, pts) { b = b.slice(); pts.forEach(function (p) { b = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])]; }); return b; };
  var select = function (code, then) {
    var p = PL[code]; if (!p) return;
    if (BY[code].length) { show({ code: code, sites: BY[code], box: p.box, kick: 'Pacific Southwest Region', title: p.name, bar: p.name + ' · ' + count(BY[code]), listTitle: (KIND ? kLabel() : 'Everything') + ' in ' + p.name, then: then }, code); return; }
    // a place with no local of its own: the nearest ones
    var c = [(p.box[0] + p.box[2]) / 2, (p.box[1] + p.box[3]) / 2];
    var near = ALL.filter(fit).filter(function (l) { return l.st !== 'HI'; }).map(function (l) { return { l: l, d: Math.hypot(l.x - c[0], l.y - c[1]) }; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 6);
    show({ code: code, sites: near.map(function (n) { return n.l; }), box: union(p.box, near.slice(0, 3).map(function (n) { return [n.l.x, n.l.y]; })), mi: near.map(function (n) { return n.d * 3.045; }), kick: 'Pacific Southwest Region', title: p.name, bar: p.name + ' · Nearest', note: 'None of these ' + kLabel().toLowerCase() + ' are in ' + p.name + '. These are the nearest, measured from its center.', listTitle: 'Nearest to ' + p.name }, code);
  };
  var showAll = function () {
    closeCard(); say(''); [roadsG, labelsG, pinsG, waterG, hereG].forEach(function (g) { g.innerHTML = ''; });
    if (selLine) { selLine.remove(); selLine = null; }
    lightShapes();
    current = null; stateVB = null;
    svg.classList.remove('zoomed', 'z2', 'z3', 'z5', 'inset'); mapBox.classList.remove('zoomed');
    atlas.querySelectorAll('[data-place]').forEach(function (el) { el.classList.remove('sel'); if (el.tagName === 'A') el.removeAttribute('aria-current'); });
    animateTo(HOME); panel.innerHTML = PANEL_START; siteList.hidden = true; siteList.innerHTML = ''; tip.hidden = true;
    zmTitle.textContent = 'All Four States'; allTab.setAttribute('aria-current', 'true'); zmCtl.hidden = true; form.reset(); form.kind.value = KIND;
    if (history.replaceState) history.replaceState(null, '', location.pathname);
  };

  // ---------- search: ZIP / postal code and local number
  var say = function (t) { flMsg.textContent = t; flMsg.hidden = !t; };
  var ZIPS = {};
  var findZip = function (v) {
    v = v.toUpperCase().replace(/[^A-Z0-9]/g, ''); var ca = false, key = v.slice(0, 5), away = function () { say('ZIP code ' + key + ' is not in Arizona, California, Hawaii or New Mexico.'); };
    if (!/^\d{5}$/.test(key)) { say('Enter a five-digit ZIP code.'); return; }
    if (!/^(8[5-8]|9[0-6])/.test(key)) { away(); return; }
    var get = ZIPS[key[0]] ? Promise.resolve(ZIPS[key[0]]) : fetch('/data/zip/' + key[0] + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); });
    get.then(function (z) {
      ZIPS[key[0]] = z; var ll = z[key]; if (!ll) { away(); return; }
      var near = nearest(ll[0], ll[1], 6), xy = project(ll[1], ll[0]), code = near[0].l.st, pt = svg.createSVGPoint(); pt.x = xy[0]; pt.y = xy[1];
      svg.querySelectorAll('path[data-place]').forEach(function (p) { try { if (p.isPointInFill(pt)) code = p.getAttribute('data-place'); } catch (e) {} });
      var same = near.filter(function (n) { return Math.hypot(n.l.x - xy[0], n.l.y - xy[1]) < 400; }).slice(0, 3).map(function (n) { return [n.l.x, n.l.y]; });
      var b = union([xy[0], xy[1], xy[0], xy[1]], same), m = Math.max(10 - (b[2] - b[0]), 0) / 2; b = [b[0] - m, b[1] - m, b[2] + m, b[3] + m];
      show({ code: code, sites: near.map(function (n) { return n.l; }), mi: near.map(function (n) { return n.mi; }), here: xy, box: b, kick: PL[code].name, title: 'Near ' + key, bar: 'Near ' + key + ' · ' + PL[code].name, note: 'The six ' + kLabel().toLowerCase() + ' closest to ZIP code ' + key + '. Some locals cover one trade or one employer, so call first.', listTitle: 'Nearest to ' + key }, 'zip-' + key);
      form.zip.value = key;
    }).catch(function () { say('That code was not found.'); });
  };
  var findNum = function (v) {
    v = v.toUpperCase().replace(/^LOCAL\s*/, '').replace(/[^A-Z0-9]/g, ''); if (!v) { say('Enter a local’s number.'); return; }
    var l = LOC.filter(function (x) { return x.n.toUpperCase() === v; })[0] || LOC.filter(function (x) { return x.n.toUpperCase().replace(/[A-Z]+$/, '') === v; })[0];
    if (!l && (DATA.also || []).indexOf(v) >= 0) { var c = document.getElementById('local-' + v); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); c.classList.add('flash'); setTimeout(function () { c.classList.remove('flash'); }, 1600); } say('Local ' + v + ' is in the region but based outside these four states: see Also in the Region.'); form.num.value = v; return; }
    if (!l) { say('Local ' + v + ' is not in the Pacific Southwest Region directory.'); return; }
    openSiteOf(l);
    form.num.value = v;
  };
  // open one site's card: its state, zoomed in on it (a local's number, a search result, a facility's "On the Map" button)
  var openSiteOf = function (l) {
    if (!fit(l)) { KIND = ''; form.kind.value = ''; regroup(); }
    select(l.st, function () {
      var i = current.sites.indexOf(l); setVB(clampVB([l.x - stateVB[2] / 4, l.y - stateVB[3] / 4, stateVB[2] / 2, stateVB[3] / 2])); openCard(i, false);
      if (history.replaceState) history.replaceState(null, '', l.kd === 'l' ? '#local-' + l.n : '#site-' + slug(l.name));
    });
  };
  form.kind.addEventListener('change', function () {
    KIND = form.kind.value; regroup();
    if (current && !current.mi) select(current.code); else if (current) showAll();
  });
  form.place.addEventListener('change', function () { var v = form.place.value; form.zip.value = form.num.value = ''; if (v) { select(v); toMapTop(); } else showAll(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  [['zip', findZip], ['num', findNum]].forEach(function (f) {
    var go = function () { var v = form[f[0]].value.trim(); if (!v) { form[f[0]].focus(); return; } form[f[0] === 'zip' ? 'num' : 'zip'].value = ''; f[1](v); form[f[0]].blur(); toMapTop(); };
    form[f[0]].addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    form.querySelector('[data-go="' + f[0] + '"]').addEventListener('click', go);
  });
  var toMapTop = function () { if (window.innerWidth <= 900) atlas.querySelector('.zm-bar').scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  // ---------- pointer: drag to move, two fingers to pinch, taps still work
  var pointers = {}, drag = null, moved = false;
  svg.addEventListener('pointerdown', function (e) {
    if (!stateVB) return; pointers[e.pointerId] = [e.clientX, e.clientY]; var ids = Object.keys(pointers);
    if (ids.length === 1) { drag = { x: e.clientX, y: e.clientY, vb: vb.slice() }; moved = false; }
    else if (ids.length === 2) { var a = pointers[ids[0]], b = pointers[ids[1]]; drag = { pinch: Math.hypot(a[0] - b[0], a[1] - b[1]), vb: vb.slice(), mid: toMap((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; moved = true; }
  });
  svg.addEventListener('pointermove', function (e) {
    if (!drag || !pointers[e.pointerId]) return; pointers[e.pointerId] = [e.clientX, e.clientY]; var ids = Object.keys(pointers), r = svg.getBoundingClientRect();
    if (drag.pinch && ids.length === 2) { var a = pointers[ids[0]], b = pointers[ids[1]], f = Math.hypot(a[0] - b[0], a[1] - b[1]) / drag.pinch, m = drag.mid; setVB(clampVB([m[0] - (m[0] - drag.vb[0]) / f, m[1] - (m[1] - drag.vb[1]) / f, drag.vb[2] / f, drag.vb[3] / f])); }
    else if (!drag.pinch) {
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!moved && Math.hypot(dx, dy) < 5) return;
      if (!moved) { moved = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} }
      setVB(clampVB([drag.vb[0] - dx / r.width * drag.vb[2], drag.vb[1] - dy / r.height * drag.vb[3], drag.vb[2], drag.vb[3]]));
      if (!card.hidden) placeCard(pinsG.querySelector('.pin.sel'));
    }
  });
  var lift = function (e) { delete pointers[e.pointerId]; if (!Object.keys(pointers).length || (drag && drag.pinch)) drag = null; };
  svg.addEventListener('pointerup', lift); svg.addEventListener('pointercancel', lift);
  svg.addEventListener('wheel', function (e) { if (!stateVB || !(e.ctrlKey || e.metaKey)) return; e.preventDefault(); var p = toMap(e.clientX, e.clientY); zoomAt(Math.exp(-e.deltaY * 0.0025), p[0], p[1], false); if (!card.hidden) placeCard(pinsG.querySelector('.pin.sel')); }, { passive: false });
  svg.addEventListener('dblclick', function (e) { if (!stateVB) return; e.preventDefault(); var p = toMap(e.clientX, e.clientY); zoomAt(e.shiftKey ? 0.5 : 2, p[0], p[1], true); });

  // ---------- clicks and keys
  atlas.addEventListener('click', function (e) {
    if (moved) { moved = false; if (e.target.closest('svg.usmap')) return; }
    if (e.target.closest('[data-all]')) { e.preventDefault(); if (current) showAll(); return; }
    if (e.target.closest('.zm-in')) { zoomAt(1.8, vb[0] + vb[2] / 2, vb[1] + vb[3] / 2, true); closeCard(); return; }
    if (e.target.closest('.zm-out')) { zoomAt(1 / 1.8, vb[0] + vb[2] / 2, vb[1] + vb[3] / 2, true); closeCard(); return; }
    if (e.target.closest('.sc-close')) { closeCard(); return; }
    if (e.target.closest('.site-card') || e.target.closest('.atlas-panel')) return;
    var pin = e.target.closest('.pin'); if (pin) { openCard(+pin.dataset.site, false); return; }
    var pick = e.target.closest('.site-pick'); if (pick) { openCard(+pick.dataset.site, true); return; }
    var hit = e.target.closest('[data-hit]'); if (hit) { select(hit.getAttribute('data-hit')); return; }
    var t = e.target.closest('[data-place]');
    if (t) {
      e.preventDefault(); form.zip.value = form.num.value = '';
      if (current && t.getAttribute('data-place') === current.code && t.tagName !== 'A') { closeCard(); return; }
      select(t.getAttribute('data-place')); return;
    }
    if (e.target.closest('.map-box')) { if (!card.hidden) closeCard(); else if (current && (e.target === svg || e.target === mapBox)) showAll(); }
  });
  atlas.addEventListener('keydown', function (e) {
    if (/^(INPUT|SELECT)$/.test(e.target.tagName)) return;
    if ((e.key === '+' || e.key === '=') && stateVB) { zoomAt(1.8, vb[0] + vb[2] / 2, vb[1] + vb[3] / 2, true); return; }
    if (e.key === '-' && stateVB) { zoomAt(1 / 1.8, vb[0] + vb[2] / 2, vb[1] + vb[3] / 2, true); return; }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var pin = e.target.closest('.pin'); if (pin) { e.preventDefault(); openCard(+pin.dataset.site, false); return; }
    var t = e.target.closest('svg [data-place]'); if (t) { e.preventDefault(); select(t.getAttribute('data-place')); }
  });
  // ---------- hover: a row lights its pin; a pin lights its row and shows its name; a state shows its name and count
  var hover = function (i, on, raise) {
    var pin = pinsG.querySelector('.pin[data-site="' + i + '"]'), li = siteList.querySelector('li[data-site="' + i + '"]');
    if (pin) { pin.classList.toggle('hov', on); if (on && raise && !pin.classList.contains('sel')) pinsG.appendChild(pin); }
    if (li) li.classList.toggle('hov', on);
  };
  var putTip = function (html, e) {
    var r = mapBox.getBoundingClientRect(); tip.innerHTML = html; tip.hidden = false;
    var x = e.clientX - r.left + 14, y = e.clientY - r.top + 14;
    if (x + tip.offsetWidth > r.width - 6) x = e.clientX - r.left - tip.offsetWidth - 10;
    if (y + tip.offsetHeight > r.height - 6) y = e.clientY - r.top - tip.offsetHeight - 10;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  };
  svg.addEventListener('mouseover', function (e) { var p = e.target.closest('.pin'); if (p) hover(p.dataset.site, true); });
  svg.addEventListener('mouseout', function (e) { var p = e.target.closest('.pin'); if (p) hover(p.dataset.site, false); tip.hidden = true; });
  svg.addEventListener('mousemove', function (e) {
    if (drag || (window.matchMedia && matchMedia('(hover: none)').matches)) { tip.hidden = true; return; }
    var p = e.target.closest('.pin');
    if (p) { if (card.hidden) { var l = current.sites[+p.dataset.site]; putTip('<b>' + esc(nameOf(l)) + '</b> ' + esc(l.c), e); } return; }
    var s = e.target.closest('[data-place]');
    if (s && !current) { var c = s.getAttribute('data-place'), n = BY[c].length; putTip('<b>' + esc(PL[c].name) + '</b> ' + count(BY[c]), e); }
  });
  siteList.addEventListener('mouseover', function (e) { var li = e.target.closest('li[data-site]'); if (li) hover(li.dataset.site, true, true); });
  siteList.addEventListener('mouseout', function (e) { var li = e.target.closest('li[data-site]'); if (li) hover(li.dataset.site, false); });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape' || !document.getElementById('find').hidden) return; if (!card.hidden) closeCard(); else if (current) showAll(); });
  window.addEventListener('resize', function () { redraw(); if (openSite >= 0) placeCard(pinsG.querySelector('.pin.sel')); });
  var fromHash = function () { var h = decodeURIComponent(location.hash.slice(1)); if (!h) return; if (/^zip-/i.test(h)) findZip(h.slice(4)); else if (/^local-/i.test(h)) findNum(h.slice(6)); else if (/^site-/i.test(h)) { var s = ALL.filter(function (x) { return x.kd === 'f' && slug(x.name) === h.slice(5).toLowerCase(); })[0]; if (s) openSiteOf(s); } else select(h.toUpperCase()); };
  fromHash(); window.addEventListener('hashchange', fromHash);
})();
