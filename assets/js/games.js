 
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var games = [];
  var filterState = { q: '', year: 'all', platform: 'all', full: false };
  var bound = false;

  var CATS = {
    'visual-novel': ['视觉小说'], 'strategy': ['大战略'], 'fps': ['射击'],
    'action': ['动作/魂类'], 'sim': ['模拟经营'], 'sports': ['体育竞速'],
    'narrative': ['叙事冒险'], 'rhythm': ['音游'], 'indie': ['独立/小品']
  };

  function css(name) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name);
    return (v || '').trim() || '#1e7a57';
  }
  function palette() {
    return {
      a: css('--accent'),
      a2: css('--accent-bright'),
      a3: css('--accent-strong'),
      ink: css('--ink'),
      muted: css('--ink-3'),
      line: css('--line'),
      bg: css('--bg')
    };
  }
  function catName(key) { return (CATS[key] || [key])[0]; }

   
  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) if (attrs.hasOwnProperty(k)) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function txt(parent, x, y, s, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    a.fill = a.fill || css('--ink-3');
    a['font-size'] = a['font-size'] || 11;
    if (!a['text-anchor']) a['text-anchor'] = 'middle';
    var t = el('text', a, parent);
    t.textContent = s;
    return t;
  }
  function fmt(n) { return (n == null ? '—' : Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clear(id) { var n = document.getElementById(id); if (n) n.innerHTML = ''; }

   
  function yearChart() {
    clear('chart-year');
    var host = document.getElementById('chart-year');
    if (!host || !games.length) return;
    var C = palette();
    var W = 900, H = 300, m = { l: 46, r: 58, t: 18, b: 34 };
    var byYear = {};
    games.forEach(function (g) {
      byYear[g.year] = byYear[g.year] || { count: 0, hours: 0 };
      byYear[g.year].count++; byYear[g.year].hours += g.hours || 0;
    });
    var years = Object.keys(byYear).map(Number).sort(function (a, b) { return a - b; });
    var maxC = Math.max.apply(null, years.map(function (y) { return byYear[y].count; }));
    var maxH = Math.max.apply(null, years.map(function (y) { return byYear[y].hours; }));

    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: 'auto' }, host);
    var defs = el('defs', {}, svg);
    var grad = el('linearGradient', { id: 'yrGrad', x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
    el('stop', { offset: '0%', 'stop-color': C.a }, grad);
    el('stop', { offset: '100%', 'stop-color': C.a2, 'stop-opacity': '.4' }, grad);

    var plotW = W - m.l - m.r, plotH = H - m.t - m.b, step = plotW / years.length;
    for (var i = 0; i <= 4; i++) {
      var gy = m.t + plotH - plotH * i / 4;
      el('line', { x1: m.l, y1: gy, x2: W - m.r, y2: gy, stroke: C.line, 'stroke-dasharray': i ? '3 5' : '0' }, svg);
      txt(svg, m.l - 10, gy + 4, Math.round(maxC * i / 4), { 'text-anchor': 'end' });
      txt(svg, W - m.r + 10, gy + 4, fmt(maxH * i / 4), { 'text-anchor': 'start', fill: C.a2 });
    }
    var barW = Math.min(46, step * 0.5), linePts = [];
    years.forEach(function (yr, idx) {
      var cx = m.l + step * (idx + 0.5), d = byYear[yr], h = plotH * d.count / maxC;
      var rect = el('rect', { x: cx - barW / 2, y: m.t + plotH - h, width: barW, height: h, rx: 6, fill: 'url(#yrGrad)' }, svg);
      var t = el('title', {}, rect); t.textContent = yr + ' 年：' + d.count + ' 条，' + fmt(d.hours) + ' 小时';
      txt(svg, cx, m.t + plotH - h - 8, d.count, { fill: C.ink });
      txt(svg, cx, H - 12, yr);
      linePts.push([cx, m.t + plotH - plotH * d.hours / maxH]);
    });
    if (linePts.length) {
      el('path', { d: linePts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' '), fill: 'none', stroke: C.a2, 'stroke-width': 2.4 }, svg);
      linePts.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 4, fill: C.bg, stroke: C.a2, 'stroke-width': 2 }, svg); });
    }
  }

   
  function donutArc(cx, cy, R, r, a0, a1) {
    var large = (a1 - a0) > Math.PI ? 1 : 0;
    return ['M', cx + R * Math.cos(a0), cy + R * Math.sin(a0),
      'A', R, R, 0, large, 1, cx + R * Math.cos(a1), cy + R * Math.sin(a1),
      'L', cx + r * Math.cos(a1), cy + r * Math.sin(a1),
      'A', r, r, 0, large, 0, cx + r * Math.cos(a0), cy + r * Math.sin(a0), 'Z'].join(' ');
  }

  function categoryChart() {
    clear('chart-category');
    var host = document.getElementById('chart-category');
    if (!host || !games.length) return;
    var C = palette();
    var COLORS = ['#1e7a57', '#3b9b7c', '#4a7fb5', '#8a6db8', '#c07a3e', '#b0553b', '#2f9aa0', '#b56a8a', '#7a8b6f'];
    var tally = {};
    games.forEach(function (g) { tally[g.category] = (tally[g.category] || 0) + 1; });
    var entries = Object.keys(tally).map(function (k) { return [k, tally[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    var total = games.length;

    var W = 360, H = 300, cx = 180, cy = 132, R = 100, r = 62;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: 'auto', role: 'img' }, host);

    var a0 = -Math.PI / 2;
    entries.forEach(function (e, i) {
      var frac = e[1] / total;
      var a1 = a0 + frac * Math.PI * 2;
      var seg = el('path', {
        d: donutArc(cx, cy, R, r, a0, a1),
        fill: COLORS[i % COLORS.length], 'fill-opacity': '.9',
        stroke: C.bg, 'stroke-width': 1.5, style: 'cursor:pointer'
      }, svg);
      var t = el('title', {}, seg);
      t.textContent = catName(e[0]) + '：' + e[1] + ' 条（' + Math.round(frac * 100) + '%）';

      seg.addEventListener('mouseenter', function () {
        seg.setAttribute('d', donutArc(cx, cy, R + 7, r + 7, a0, a1));
        seg.setAttribute('fill-opacity', '1');
        num.textContent = e[1];
        sub.textContent = catName(e[0]) + ' · ' + Math.round(frac * 100) + '%';
      });
      seg.addEventListener('mouseleave', function () {
        seg.setAttribute('d', donutArc(cx, cy, R, r, a0, a1));
        seg.setAttribute('fill-opacity', '.9');
        num.textContent = total;
        sub.textContent = '条记录';
      });
      a0 = a1;
    });

    var num = txt(svg, cx, cy - 2, total, { fill: C.ink, 'font-size': 26 });
    var sub = txt(svg, cx, cy + 20, '条记录', { 'font-size': 11 });
    num.style.pointerEvents = 'none';
    sub.style.pointerEvents = 'none';

    var wrap = document.createElement('div');
    wrap.className = 'legend'; wrap.style.marginTop = '6px';
    entries.forEach(function (e, i) {
      var s = document.createElement('span');
      s.innerHTML = '<i style="background:' + COLORS[i % COLORS.length] + '"></i>' + catName(e[0]) + ' ' + e[1];
      wrap.appendChild(s);
    });
    host.appendChild(wrap);
  }

   
  function completionChart() {
    clear('chart-completion');
    var host = document.getElementById('chart-completion');
    if (!host) return;
    var C = palette();
    var by = {};
    games.forEach(function (g) {
      if (!g.achTotal) return;
      by[g.year] = by[g.year] || { all: 0, full: 0 };
      by[g.year].all++; if (g.achGot >= g.achTotal) by[g.year].full++;
    });
    var years = Object.keys(by).map(Number).sort(function (a, b) { return a - b; });
    var W = 420, H = 300, m = { l: 40, r: 18, t: 22, b: 34 };
    var plotW = W - m.l - m.r, plotH = H - m.t - m.b;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: 'auto' }, host);
    for (var i = 0; i <= 4; i++) {
      var gy = m.t + plotH - plotH * i / 4;
      el('line', { x1: m.l, y1: gy, x2: W - m.r, y2: gy, stroke: C.line, 'stroke-dasharray': i ? '3 5' : '0' }, svg);
      txt(svg, m.l - 8, gy + 4, (i * 25) + '%', { 'text-anchor': 'end' });
    }
    var step = plotW / Math.max(1, years.length - 1);
    var pts = years.map(function (yr, i) {
      var pct = by[yr].full / by[yr].all * 100;
      return [m.l + (years.length === 1 ? plotW / 2 : step * i), m.t + plotH - plotH * pct / 100, pct, yr];
    });
    if (pts.length > 1) {
      el('path', { d: pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' '), fill: 'none', stroke: C.a, 'stroke-width': 2.6 }, svg);
    }
    pts.forEach(function (p) {
      el('circle', { cx: p[0], cy: p[1], r: 4.5, fill: C.bg, stroke: C.a, 'stroke-width': 2 }, svg);
      txt(svg, p[0], p[1] - 12, Math.round(p[2]) + '%', { fill: C.ink });
      txt(svg, p[0], H - 12, p[3]);
    });
  }

   
  function topChart() {
    clear('chart-top');
    var host = document.getElementById('chart-top');
    if (!host) return;
    var C = palette();
    var byName = {};
    games.forEach(function (g) {
      if (!g.hours) return;
      var k = g.cn;
      if (!byName[k] || byName[k].hours < g.hours) byName[k] = g;
    });
    var list = Object.keys(byName).map(function (k) { return byName[k]; })
      .sort(function (a, b) { return b.hours - a.hours; }).slice(0, 12);
    var W = 900, rowH = 34, m = { l: 250, r: 70, t: 12, b: 16 };
    var H = list.length * rowH + m.t + m.b, plotW = W - m.l - m.r, max = list[0] ? list[0].hours : 1;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: 'auto' }, host);
    list.forEach(function (g, i) {
      var y = m.t + i * rowH, w = plotW * g.hours / max;
      var name = g.cn.length > 16 ? g.cn.slice(0, 15) + '…' : g.cn;
      txt(svg, m.l - 12, y + rowH / 2 + 4, name, { 'text-anchor': 'end', fill: C.ink, 'font-size': 12.5 });
      var bar = el('rect', { x: m.l, y: y + 8, width: Math.max(3, w), height: rowH - 16, rx: 5, fill: i < 3 ? C.a : C.a2, 'fill-opacity': i < 3 ? 1 : 0.45 }, svg);
      var t = el('title', {}, bar); t.textContent = g.cn + '：' + g.hours + ' 小时（' + g.year + '）';
      txt(svg, m.l + w + 10, y + rowH / 2 + 4, g.hours + 'h', { 'text-anchor': 'start', fill: C.a3, 'font-size': 12 });
    });
  }

   
  function heatChart() {
    clear('chart-heat');
    var host = document.getElementById('chart-heat');
    if (!host) return;
    var C = palette();
    var cells = {};
    games.forEach(function (g) {
      var mm = parseInt(String(g.date).split('-')[0], 10);
      if (!mm || !g.year) return;
      var k = g.year + '-' + mm; cells[k] = (cells[k] || 0) + 1;
    });
    var years = [];
    games.forEach(function (g) { if (years.indexOf(g.year) === -1) years.push(g.year); });
    years.sort(function (a, b) { return a - b; });

    var cw = 58, ch = 30, pad = 6, m = { l: 52, t: 26 };
    var W = m.l + 12 * cw, H = m.t + years.length * ch + 18;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: 'auto' }, host);
    for (var mo = 1; mo <= 12; mo++) txt(svg, m.l + (mo - 1) * cw + cw / 2, 14, mo + '月', { 'font-size': 10.5 });
    years.forEach(function (yr, ri) {
      var y = m.t + ri * ch;
      txt(svg, m.l - 12, y + ch / 2 + 4, yr, { 'text-anchor': 'end', fill: C.ink, 'font-size': 11.5 });
      for (var mo2 = 1; mo2 <= 12; mo2++) {
        var c = cells[yr + '-' + mo2] || 0;
        var fill = c === 0 ? C.line : (c >= 4 ? C.a3 : (c >= 2 ? C.a : C.a2));
        var op = c === 0 ? 0.5 : (c >= 4 ? 0.95 : (c >= 2 ? 0.7 : 0.4));
        var rect = el('rect', { x: m.l + (mo2 - 1) * cw + pad / 2, y: y + pad / 2, width: cw - pad, height: ch - pad, rx: 5, fill: fill, 'fill-opacity': op }, svg);
        var t = el('title', {}, rect); t.textContent = yr + ' 年 ' + mo2 + ' 月：' + c + ' 条';
        if (c) txt(svg, m.l + (mo2 - 1) * cw + cw / 2, y + ch / 2 + 4, c, { fill: c >= 2 ? '#0a1510' : C.ink });
      }
    });
  }

   
  function renderChips() {
    var years = [];
    games.forEach(function (g) { if (years.indexOf(g.year) === -1) years.push(g.year); });
    years.sort(function (a, b) { return b - a; });
    var host = document.getElementById('year-chips');
    if (!host || host.dataset.built) return;
    host.dataset.built = '1';
    var all = document.createElement('div'); all.className = 'chip on'; all.textContent = '全部'; all.dataset.year = 'all';
    host.appendChild(all);
    years.forEach(function (y) {
      var c = document.createElement('div'); c.className = 'chip'; c.textContent = y; c.dataset.year = String(y);
      host.appendChild(c);
    });
    host.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip'); if (!chip) return;
      host.querySelectorAll('.chip').forEach(function (n) { n.classList.remove('on'); });
      chip.classList.add('on');
      filterState.year = chip.dataset.year === 'all' ? 'all' : Number(chip.dataset.year);
      renderGrid();
    });
  }

   
  var PLATFORMS = {
    all: { label: '全部', color: '' },
    steam: { label: 'Steam', color: '#1b2838' },
    xbox: { label: 'Xbox', color: '#107c10' },
    ps: { label: 'PS', color: '#0070d1' },
    switch: { label: 'Switch', color: '#e60012' }
  };
  var PICO = {
    steam: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z"/></svg>',
    xbox: '<svg viewBox="0 0 24 24" fill="currentColor"><mask id="xbx"><rect width="24" height="24" fill="#fff"/><path d="M5.5 5.5l13 13M18.5 5.5l-13 13" stroke="#000" stroke-width="4.2" stroke-linecap="round"/></mask><circle cx="12" cy="12" r="11" mask="url(#xbx)"/></svg>',
    ps: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8.984 2.596v17.547l3.915 1.261V6.688c0-.69.304-1.151.794-.991.636.18.76.814.76 1.505v5.875c2.441 1.193 4.362-.002 4.362-3.152 0-3.237-1.126-4.675-4.438-5.827-1.307-.448-3.728-1.186-5.39-1.502zm4.656 16.241l6.296-2.275c.715-.258.826-.625.246-.818-.586-.192-1.637-.139-2.357.123l-4.205 1.5V14.98l.24-.085s1.201-.42 2.913-.615c1.696-.18 3.785.03 5.437.661 1.848.601 2.04 1.472 1.576 2.072-.465.6-1.622 1.036-1.622 1.036l-8.544 3.107V18.86zM1.807 18.6c-1.9-.545-2.214-1.668-1.352-2.32.801-.586 2.16-1.052 2.16-1.052l5.615-2.013v2.313L4.205 17c-.705.271-.825.632-.239.826.586.195 1.637.15 2.343-.12L8.247 17v2.074c-.12.03-.256.044-.39.073-1.939.331-3.996.196-6.038-.479z"/></svg>',
    switch: '<svg viewBox="0 0 24 24" fill="none"><rect x="2.5" y="2" width="8.5" height="20" rx="3" stroke="currentColor" stroke-width="1.5"/><circle cx="6.75" cy="8" r="2" fill="currentColor"/><mask id="nsm"><rect width="24" height="24" fill="#fff"/><circle cx="17.25" cy="13.5" r="2" fill="#000"/></mask><rect x="13" y="2" width="8.5" height="20" rx="3" fill="currentColor" mask="url(#nsm)"/></svg>'
  };

  function renderPlatformChips() {
    var host = document.getElementById('platform-chips');
    if (!host || host.dataset.built) return;
    host.dataset.built = '1';
    Object.keys(PLATFORMS).forEach(function (k) {
      var p = PLATFORMS[k];
      var c = document.createElement('div');
      c.className = 'chip platform-chip' + (k === 'all' ? ' on' : '');
      c.dataset.platform = k;
      if (k !== 'all') {
        c.style.setProperty('--pc', p.color);
        c.innerHTML = '<span class="pico">' + (PICO[k] || '') + '</span>' + p.label;
      } else {
        c.textContent = p.label;
      }
      host.appendChild(c);
    });
    host.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip'); if (!chip) return;
      host.querySelectorAll('.chip').forEach(function (n) { n.classList.remove('on'); });
      chip.classList.add('on');
      filterState.platform = chip.dataset.platform === 'all' ? 'all' : chip.dataset.platform;
      renderGrid();
    });
  }

  function noteHTML(g) {
    if (!g.note) return '';
    if (g.link) {
      
      var parts = g.note.split(' / ');
      var label = parts.shift();
      var rest = parts.join(' / ');
      return '<div class="note">' +
        '<a href="' + esc(g.link) + '" target="_blank" rel="noopener">' + esc(label) + '</a>' +
        (rest ? '<span> ' + esc(rest) + '</span>' : '') +
        '</div>';
    }
    return '<div class="note">' + esc(g.note) + '</div>';
  }

  function cardHTML(g) {
    var pct = g.achTotal ? Math.round(g.achGot / g.achTotal * 100) : 0;
    var isFull = g.achTotal && g.achGot >= g.achTotal;
    var cover = g.cover
      ? '<img src="' + esc(g.cover) + '" alt="" loading="lazy" data-fallback="' + esc(g.coverFallback || '') + '" onerror="if(this.dataset.fallback){this.src=this.dataset.fallback;this.dataset.fallback=\'\'}else{this.remove()}">'
      : '<div class="ph">' + esc(g.cn) + '</div>';
    return '<div class="game">' +
        '<div class="cover">' + cover + '</div>' +
        '<div class="bd">' +
          '<div class="name">' + esc(g.cn) + '</div>' +
          (g.en ? '<div class="en">' + esc(g.en) + '</div>' : '') +
          (g.sub ? '<div class="sub">' + esc(g.sub) + '</div>' : '') +
          '<div class="meta">' +
            '<span>' + esc(g.platform) + '</span>' +
            (g.hours ? '<span>' + g.hours + 'h</span>' : '') +
            (g.achTotal ? '<span class="' + (isFull ? 'full' : '') + '">' + g.achGot + '/' + g.achTotal + '</span>' : '') +
            '<span>' + g.year + '.' + esc(g.date).replace(/-/g, '.') + '</span>' +
          '</div>' +
          (g.note ? noteHTML(g) : '') +
          (g.achTotal ? '<div class="bar"><i style="width:' + pct + '%"></i></div>' : '') +
        '</div>' +
      '</div>';
  }

  function renderGrid() {
    var host = document.getElementById('grid'); if (!host) return;
    var q = filterState.q.trim().toLowerCase();
    var list = games.filter(function (g) {
      if (filterState.year !== 'all' && g.year !== filterState.year) return false;
      if (filterState.platform !== 'all' && g.platformKey !== filterState.platform) return false;
      if (filterState.full && !(g.achTotal && g.achGot >= g.achTotal)) return false;
      if (q) { var hay = (g.cn + ' ' + g.en + ' ' + (g.alias || '') + ' ' + g.note).toLowerCase(); if (hay.indexOf(q) === -1) return false; }
      return true;
    }).sort(function (a, b) {
      if (a.year !== b.year) return b.year - a.year;
      return String(b.date).localeCompare(String(a.date));
    });

    host.innerHTML = '';
    var empty = document.getElementById('empty'); if (empty) empty.hidden = list.length > 0;

    
    var groups = [];
    list.forEach(function (g) {
      var mm = String(g.date).split('-')[0] || '00';
      var key = g.year + '-' + mm;
      var last = groups[groups.length - 1];
      if (!last || last.key !== key) {
        last = { key: key, year: g.year, month: mm, items: [] };
        groups.push(last);
      }
      last.items.push(g);
    });

    var frag = document.createDocumentFragment();
    groups.forEach(function (grp) {
      var h = document.createElement('div');
      h.className = 'group-head';
      h.textContent = grp.year + ' · ' + grp.month + ' 月（' + grp.items.length + '）';
      frag.appendChild(h);
      var grid = document.createElement('div');
      grid.className = 'game-grid';
      grid.innerHTML = grp.items.map(cardHTML).join('');
      frag.appendChild(grid);
    });
    host.appendChild(frag);

    var hint = document.getElementById('count-hint'); if (hint) hint.textContent = '显示 ' + list.length + ' / ' + games.length + ' 条';
  }

  function kpis() {
    var hours = 0, full = 0, withAch = 0;
    games.forEach(function (g) {
      hours += g.hours || 0;
      if (g.achTotal) { withAch++; if (g.achGot >= g.achTotal) full++; }
    });
    var map = {
      hours: [fmt(hours), 'h'], count: [fmt(games.length), ''],
      fullRate: [(withAch ? Math.round(full / withAch * 100) : 0) + '%', ''],
      perGame: [(games.length ? Math.round(hours / games.length) : 0) + 'h', '']
    };
    document.querySelectorAll('[data-kpi]').forEach(function (n) {
      var c = map[n.getAttribute('data-kpi')]; if (c) n.innerHTML = c[0] + '<small>' + c[1] + '</small>';
    });
  }

  function drawAll() {
    kpis();
    yearChart(); categoryChart(); completionChart(); topChart(); heatChart();
  }

  function init() {
    var loader = window.GAMES_DATA
      ? Promise.resolve(window.GAMES_DATA)
      : fetch('assets/data/games.json').then(function (r) { return r.json(); });
    loader.then(function (data) {
        games = data.games || [];
        drawAll();
        renderChips();
        renderPlatformChips();
        renderGrid();

        var q = document.getElementById('q');
        if (q) {
          var timer = null;
          q.addEventListener('input', function () {
            clearTimeout(timer); timer = setTimeout(function () { filterState.q = q.value; renderGrid(); }, 120);
          });
        }
        var only = document.getElementById('only-full');
        if (only) {
          var toggle = function () {
            filterState.full = !filterState.full;
            only.classList.toggle('on', filterState.full);
            renderGrid();
          };
          only.addEventListener('click', toggle);
          only.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
        }

        if (!bound) {
          bound = true;
          document.addEventListener('themechange', function () { if (games.length) { drawAll(); renderGrid(); } });
        }
      })
      .catch(function () {
        var host = document.getElementById('grid');
        if (host) host.innerHTML = '<div class="empty">数据加载失败：请确认 assets/data/games.json 存在，且通过 http(s) 打开页面（file:// 会被浏览器安全策略拦住）。</div>';
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
