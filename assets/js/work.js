 
(function () {
  var id = new URLSearchParams(location.search).get('id');
  var work = (window.WORKS || []).filter(function (w) { return w.id === id; })[0];
  var host = document.getElementById('work-detail');
  if (!host) return;

  var WCATS = { pc: '电脑', life: '生活', model: '模型', '3d': '3D' };

  function mentions(s) {
    return esc(s).replace(/@([A-Za-z0-9_]+)/g, '<span class="mention">@$1</span>');
  }

  function descHTML(s) {
    return mentions(s).split(/\n{2,}/).map(function (p) {
      return '<p>' + p.replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  if (!work) {
    host.innerHTML = '<div class="empty">没有找到这条动态。</div>';
    return;
  }

  var slides = (work.images || []).map(function (im) {
    var ratio = im.ratio || '16-9';
    var parts = ratio.split('-');
    var style = 'aspect-ratio:' + parts[0] + '/' + parts[1];
    var img = im.src
      ? '<img src="' + esc(im.src) + '" alt="" onerror="this.remove()" />'
      : '<div class="art-svg" style="' + style + '" data-text="' + esc(im.caption || '图片') + '"></div>';
    var cap = im.caption ? '<figcaption>' + esc(im.caption) + '</figcaption>' : '';
    return '<div class="slide"><figure>' + img + cap + '</figure></div>';
  }).join('');

  var links = '<a href="' + esc(work.record || '#') + '" target="_blank" rel="noopener">图文记录 →</a>';
  if (work.project) links += '<a href="' + esc(work.project) + '" target="_blank" rel="noopener">工程文件 →</a>';

  host.innerHTML =
    '<article class="work-post">' +
      '<div class="gallery"><div class="viewport"><div class="track">' + slides + '</div></div></div>' +
      '<div class="bd">' +
        '<h2>' + mentions(work.title) + '</h2>' +
        '<div class="meta">' + esc(work.date) + ' · ' + esc(WCATS[work.category] || work.category) + '</div>' +
        descHTML(work.desc) +
        '<div class="links">' + links + '</div>' +
      '</div>' +
    '</article>';
})();
