 
(function () {
  var items = window.ARTICLES || [];
  var state = { q: '', cat: 'all' };

  var CATS = {
    all: '全部', guide: '白金·全成就指南', walkthrough: '攻略', lore: '游戏考据',
    idea: '脑洞', review: '游戏评测及推荐', summary: '季度·年度总结'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function buildChips(hostId, map, key) {
    var host = document.getElementById(hostId);
    if (!host) return;
    Object.keys(map).forEach(function (k) {
      var c = document.createElement('div');
      c.className = 'chip' + (k === 'all' ? ' on' : '');
      c.textContent = map[k];
      c.dataset.v = k;
      host.appendChild(c);
    });
    host.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      host.querySelectorAll('.chip').forEach(function (n) { n.classList.remove('on'); });
      chip.classList.add('on');
      state[key] = chip.dataset.v;
      render();
    });
  }

  function cover(item) {
    return item.cover
      ? '<img src="' + esc(item.cover) + '" alt="" loading="lazy" onerror="this.remove()" />'
      : '<div class="ph">' + esc(item.title) + '</div>';
  }

  function render() {
    var host = document.getElementById('articles');
    var hint = document.getElementById('count-hint');
    var empty = document.getElementById('empty');
    if (!host) return;

    var q = state.q.trim().toLowerCase();
    var list = items.filter(function (a) {
      if (state.cat !== 'all' && a.category !== state.cat) return false;
      if (q) {
        var hay = (a.title + ' ' + a.excerpt + ' ' + (CATS[a.category] || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });

    host.innerHTML = '';
    if (empty) empty.hidden = list.length > 0;
    if (hint) hint.textContent = '显示 ' + list.length + ' / ' + items.length + ' 篇';

    var frag = document.createDocumentFragment();
    var lastYear = '';
    var grid = null;
    list.forEach(function (a) {
      var year = String(a.date).slice(0, 4);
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
      var el = document.createElement('a');
      el.className = 'post';
      el.href = a.href || 'article-template.html';
      el.innerHTML =
        '<div class="cover">' + cover(a) + '</div>' +
        '<div class="bd">' +
          '<h3>' + esc(a.title) + '</h3>' +
          '<div class="meta">' + esc(a.date) + ' · ' + esc(CATS[a.category] || a.category) + '</div>' +
          (a.excerpt ? '<p>' + esc(a.excerpt) + '</p>' : '') +
          '<div class="tags">' +
            '<span class="tag">' + esc(CATS[a.category] || a.category) + '</span>' +
          '</div>' +
        '</div>';
      grid.appendChild(el);
    });
    host.appendChild(frag);
  }

  function init() {
    buildChips('cat-chips', CATS, 'cat');
    var q = document.getElementById('q');
    if (q) {
      var timer = null;
      q.addEventListener('input', function () {
        clearTimeout(timer);
        timer = setTimeout(function () { state.q = q.value; render(); }, 120);
      });
    }
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
