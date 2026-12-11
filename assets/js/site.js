 
(function () {
  var DOC = document;

  var PAGES = [
    { href: 'index.html', label: '首页', key: 'index' },
    { href: 'about.html', label: '关于', key: 'about' },
    { href: 'diary.html', label: '日记', key: 'diary' },
    { href: 'article.html', label: '文章', key: 'article' },
    { href: 'works.html', label: '动态', key: 'works' },
    { href: 'games.html', label: '游戏', key: 'games' },
    { href: 'friends.html', label: '友链', key: 'friends' }
  ];

  var I = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 6v12h2V6H7Zm11 12V6l-8.5 6L18 18Z"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 6v12h2V6h-2ZM6 6v12l8.5-6L6 6Z"/></svg>'
  };

  function el(tag, cls, html) {
    var n = DOC.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function currentKey() {
    var p = location.pathname;
    if (/\/diary\//.test(p)) return 'diary';
    if (/\/articles\//.test(p)) return 'article';
    var base = p.split('/').pop() || 'index.html';
    if (base === '' || base === 'index.html') return 'index';
    if (base === 'work.html') return 'works';
    return base.replace(/\.html$/, '');
  }
  function basePrefix() {
    var p = location.pathname;
    return (/\/diary\//.test(p) || /\/articles\//.test(p)) ? '../' : '';
  }
  function dispatchTheme() {
    try { DOC.dispatchEvent(new CustomEvent('themechange')); } catch (e) {}
  }

   
  function themeIcon() {
    return DOC.documentElement.getAttribute('data-theme') === 'dark' ? I.sun : I.moon;
  }
  function setTheme(next) {
    DOC.documentElement.setAttribute('data-theme', next);
    var b = DOC.getElementById('theme-toggle');
    if (b) b.innerHTML = themeIcon();
    dispatchTheme();
  }
  function toggleTheme() {
    var cur = DOC.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    var next = cur === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('site:theme', next); } catch (e) {}
    setTheme(next);
  }

   
  function buildHeader() {
    var key = currentKey();
    var base = basePrefix();
    var header = el('header', 'site');
    var wrap = el('div', 'wrap nav');

    var brand = el('a', 'brand', '<span class="mark">L</span>吾之野望<span class="sub">4MB1T10NX</span>');
    brand.href = base + 'index.html';
    wrap.appendChild(brand);

    var links = el('nav', 'nav-links');
    PAGES.forEach(function (p) {
      var a = el('a', p.key === key ? 'active' : '', p.label);
      a.href = base + p.href;
      links.appendChild(a);
    });
    wrap.appendChild(links);

    var themeBtn = el('button', 'icon-btn', themeIcon());
    themeBtn.id = 'theme-toggle';
    themeBtn.setAttribute('aria-label', '切换浅色/深色');
    themeBtn.title = '切换浅色/深色';
    themeBtn.addEventListener('click', toggleTheme);
    wrap.appendChild(themeBtn);

    var menuBtn = el('button', 'menu-btn', I.menu);
    menuBtn.setAttribute('aria-label', '菜单');
    menuBtn.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      menuBtn.innerHTML = open ? I.close : I.menu;
    });
    wrap.appendChild(menuBtn);

    header.appendChild(wrap);
    DOC.body.insertBefore(header, DOC.body.firstChild);
  }

   
  function buildFooter() {
    var f = el('footer', 'site');
    var wrap = el('div', 'wrap row');
    wrap.innerHTML =
      '<span>© <span id="year">' + new Date().getFullYear() + '</span> 吾之野望 · 4mb1t10nX</span>' +
      '<span class="sep">·</span>' +
      '<a href="https://github.com/AmbitionMjl9201" target="_blank" rel="noopener">GitHub</a>' +
      '<a href="https://space.bilibili.com/233399930" target="_blank" rel="noopener">bilibili</a>' +
      '<a href="https://www.zhihu.com/people/ambitionmjl9201" target="_blank" rel="noopener">Zhihu</a>' +
      '<a href="https://www.xiaoheihe.cn/app/user/profile/13422773" target="_blank" rel="noopener">HeyBox</a>' +
      '<a href="https://steamcommunity.com/id/AmbitionMjl9201/" target="_blank" rel="noopener">Steam</a>' +
      '<span class="sep">·</span>' +
      '<span style="opacity:.65">AmbitionMjl9201</span>';
    f.appendChild(wrap);
    DOC.body.appendChild(f);
  }

   
  function buildVersionSwitch() {
    var a = el('a', 'version-switch', '<span class="dot"></span>旧站存档');
    a.href = basePrefix() + 'classic/';
    a.target = '_blank';
    a.rel = 'noopener';
    a.title = '在新标签打开旧版网站';
    DOC.body.appendChild(a);
  }

   
  function buildMusicPlayer() {
    var STORE_KEY = 'site:music';
    var s = DOC.createElement('script');
    s.src = basePrefix() + 'assets/data/music-data.js';
    s.onload = function () {
      var tracks = window.MUSIC;
      if (!Array.isArray(tracks) || !tracks.length) return;

      var idx = 0, resumeTime = 0, pos = 0;
      try {
        var raw = localStorage.getItem(STORE_KEY);
        if (raw) {
          var st = JSON.parse(raw);
          if (typeof st.index === 'number') idx = st.index;
          if (st && typeof st.time === 'number') resumeTime = st.time;
        }
      } catch (e) {}
      pos = resumeTime;

      var audio = new Audio();
      audio.preload = 'metadata';

      var box = el('div', 'music-player hidden');
      var btnPrev = el('button', 'btn', I.prev);
      var btnPlay = el('button', 'btn play', I.play);
      var btnNext = el('button', 'btn', I.next);
      var info = el('div', 'info', '<span class="t"></span><span class="a"></span>');
      var tEl = info.querySelector('.t');
      var aEl = info.querySelector('.a');
      box.appendChild(btnPrev); box.appendChild(btnPlay); box.appendChild(btnNext); box.appendChild(info);

      function save() {
        try { localStorage.setItem(STORE_KEY, JSON.stringify({ index: idx, time: pos })); } catch (e) {}
      }
      function load(i) {
        idx = (i + tracks.length) % tracks.length;
        var t = tracks[idx];
        audio.src = /^https?:\/\//i.test(t.src) ? t.src : (basePrefix() + t.src);
        tEl.textContent = t.title || '未命名';
        aEl.textContent = t.artist || '';
      }
      function setPlaying(p) {
        btnPlay.classList.toggle('play', !p);
        btnPlay.innerHTML = p ? I.pause : I.play;
      }
      btnPlay.addEventListener('click', function () {
        if (!audio.src) load(0);
        if (audio.paused) audio.play(); else audio.pause();
      });
      audio.addEventListener('play', function () { setPlaying(true); });
      audio.addEventListener('pause', function () { setPlaying(false); pos = audio.currentTime; save(); });
      audio.addEventListener('timeupdate', function () { pos = audio.currentTime; });
      audio.addEventListener('ended', function () { load(idx + 1); audio.play(); });
      btnPrev.addEventListener('click', function () { load(idx - 1); audio.play(); });
      btnNext.addEventListener('click', function () { load(idx + 1); audio.play(); });
      window.addEventListener('beforeunload', save);

      load(idx);
      if (resumeTime > 0) {
        var seekOnce = function () {
          try { audio.currentTime = resumeTime; pos = resumeTime; } catch (e) {}
          audio.removeEventListener('loadedmetadata', seekOnce);
        };
        audio.addEventListener('loadedmetadata', seekOnce);
        if (audio.readyState >= 1) seekOnce();
      }
      box.classList.remove('hidden');
      DOC.body.appendChild(box);
    };
    s.onerror = function () {};
    DOC.head.appendChild(s);
  }

  function setupCopyGuard() {
    var SEL = 'article.article, .resume, #work-detail, .work-post';
    var toast = el('div', 'copy-guard-toast', '禁止复制 · 内容已受保护');
    DOC.body.appendChild(toast);
    var hasProtected = DOC.querySelector(SEL);

    var timer = null;
    function showToast() {
      toast.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(function () { toast.classList.remove('show'); }, 1800);
    }
    function inGuard(node) {
      return node && node.closest ? node.closest(SEL) : null;
    }

    ['copy', 'cut', 'contextmenu', 'selectstart', 'dragstart'].forEach(function (ev) {
      DOC.addEventListener(ev, function (e) {
        if (!inGuard(e.target)) return;
        e.preventDefault();
        showToast();
      });
    });

    DOC.addEventListener('keydown', function (e) {
      if (!(e.ctrlKey || e.metaKey)) return;
      var k = (e.key || '').toLowerCase();
      if (k !== 'c' && k !== 'x' && k !== 'a') return;
      if (!hasProtected) return;
      e.preventDefault();
      showToast();
    });
  }

  function setupCursorTrail() {
    var down = false, last = 0;
    DOC.addEventListener('mousedown', function () { down = true; });
    DOC.addEventListener('mouseup', function () { down = false; });
    DOC.addEventListener('mousemove', function (e) {
      if (!down) return;
      var now = Date.now();
      if (now - last < 25) return;
      last = now;
      var d = DOC.createElement('span');
      d.className = 'cursor-dot';
      d.style.left = e.clientX + 'px';
      d.style.top = e.clientY + 'px';
      DOC.body.appendChild(d);
      setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 650);
    });
  }

  function setupClickRipple() {
    DOC.addEventListener('pointerdown', function (e) {
      var r = DOC.createElement('span');
      r.className = 'click-ripple';
      r.style.left = e.clientX + 'px';
      r.style.top = e.clientY + 'px';
      DOC.body.appendChild(r);
      setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 550);
    });
  }

  function init() {
    buildHeader();
    buildFooter();
    buildVersionSwitch();
    buildMusicPlayer();
    setupCopyGuard();
    setupClickRipple();
    setupCursorTrail();

    
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function () {
        var manual = null;
        try { manual = localStorage.getItem('site:theme'); } catch (e) {}
        if (!manual) setTheme(mq.matches ? 'dark' : 'light');
      };
      if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange);
      else if (typeof mq.addListener === 'function') mq.addListener(onChange);
    }
  }

  if (DOC.readyState === 'loading') DOC.addEventListener('DOMContentLoaded', init);
  else init();
})();
