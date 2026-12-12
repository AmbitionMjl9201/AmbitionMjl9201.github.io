 
(function () {
  var works = window.WORKS || [];
  var state = { cat: 'all' };
  var WCATS = { all: '全部', pc: '电脑', life: '生活', model: '模型', '3d': '3D' };

  function mentions(s) {
    return esc(s).replace(/@([A-Za-z0-9_]+)/g, '<span class="mention">@$1</span>');
  }

  function excerpt(s, n) {
    var t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    return t.length > n ? t.slice(0, n) + '…' : t;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function buildChips() {
    var host = document.getElementById('work-cats');
    if (!host) return;
    Object.keys(WCATS).forEach(function (k) {
      var c = document.createElement('div');
      c.className = 'chip' + (k === 'all' ? ' on' : '');
      c.textContent = WCATS[k];
      c.dataset.v = k;
      host.appendChild(c);
    });
    host.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      host.querySelectorAll('.chip').forEach(function (n) { n.classList.remove('on'); });
      chip.classList.add('on');
      state.cat = chip.dataset.v;
      render();
    });
  }

  function thumb(w) {
    var im = w.images && w.images[0];
    return (im && im.src)
      ? '<img src="' + esc(im.src) + '" alt="" loading="lazy" onerror="this.remove()" />'
      : '<div class="placeholder">' + esc(w.title) + '</div>';
  }

  function render() {
    var host = document.getElementById('works-list');
    if (!host) return;
    var list = works.filter(function (w) {
      return state.cat === 'all' || w.category === state.cat;
    }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });

    host.innerHTML = '';
    var frag = document.createDocumentFragment();
    var lastYear = '';
    var grid = null;
    list.forEach(function (w) {
      var year = String(w.date).slice(0, 4);
      if (year !== lastYear) {
        lastYear = year;
        var h = document.createElement('div');
        h.className = 'yhead';
        h.innerHTML = '<span class="yr">' + esc(year) + '</span><span class="line"></span>';
        frag.appendChild(h);
        grid = document.createElement('div');
        grid.className = 'ygroup-grid';
        frag.appendChild(grid);
      }
      var a = document.createElement('a');
      a.className = 'work';
      a.href = 'work.html?id=' + encodeURIComponent(w.id);
      a.innerHTML =
        '<div class="img">' + thumb(w) + '</div>' +
        '<div class="bd">' +
          '<h3>' + mentions(w.title) + '</h3>' +
          '<div class="meta">' + esc(w.date) + ' · ' + esc(WCATS[w.category] || w.category) + '</div>' +
          (w.desc ? '<p>' + mentions(excerpt(w.desc, 80)) + '</p>' : '') +
        '</div>';
      grid.appendChild(a);
    });
    host.appendChild(frag);
  }

  function init() {
    buildChips();
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
