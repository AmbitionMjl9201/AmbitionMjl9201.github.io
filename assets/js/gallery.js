 
(function () {
  function initGallery(g) {
    var track = g.querySelector('.track');
    var slides = g.querySelectorAll('.slide');
    if (!track || slides.length === 0) return;
    if (slides.length === 1) { g.classList.add('single'); return; }

    var idx = 0;
    var dots = document.createElement('div');
    dots.className = 'dots';
    slides.forEach(function (s, i) {
      var d = document.createElement('button');
      d.className = 'dot' + (i === 0 ? ' on' : '');
      d.setAttribute('aria-label', '第 ' + (i + 1) + ' 张');
      d.addEventListener('click', function () { go(i); });
      dots.appendChild(d);
    });
    g.appendChild(dots);

    var prev = document.createElement('button');
    prev.className = 'nav-btn prev'; prev.innerHTML = '‹'; prev.setAttribute('aria-label', '上一张');
    var next = document.createElement('button');
    next.className = 'nav-btn next'; next.innerHTML = '›'; next.setAttribute('aria-label', '下一张');
    g.appendChild(prev); g.appendChild(next);

    function go(i) {
      idx = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + (idx * 100) + '%)';
      g.querySelectorAll('.dot').forEach(function (d, di) { d.classList.toggle('on', di === idx); });
    }
    prev.addEventListener('click', function () { go(idx - 1); });
    next.addEventListener('click', function () { go(idx + 1); });

    g.tabIndex = 0;
    g.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(idx - 1);
      if (e.key === 'ArrowRight') go(idx + 1);
    });

    var startX = 0;
    g.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    g.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) { dx < 0 ? go(idx + 1) : go(idx - 1); }
    }, { passive: true });
  }

  function initAll() {
    document.querySelectorAll('.gallery').forEach(initGallery);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();
})();
