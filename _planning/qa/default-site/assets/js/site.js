/* Chen Lou site: theme, language, mobile menu, profile links, search, image viewer, publication filter. No dependencies. */
(function () {
  var root = document.documentElement;
  var prototypeHome = root.hasAttribute('data-prototype-home');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var zh = function () { return root.getAttribute('data-lang') === 'zh'; };
  var MOON = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
  var SUN = '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';

  /* theme */
  var themeBtn = $('[data-fab="theme"]');
  function syncTheme() {
    if (!themeBtn) return;
    var dark = root.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    themeBtn.setAttribute('aria-label', dark ? (zh() ? '切换到日间模式' : 'Switch to day mode') : (zh() ? '切换到夜间模式' : 'Switch to night mode'));
    $('svg', themeBtn).innerHTML = dark ? SUN : MOON;
  }
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next); store('cl_theme', next); syncTheme();
  });

  /* language: both languages are in the HTML; CSS shows one */
  var langBtn = $('[data-fab="lang"]');
  function setLang(l) {
    if (l === 'zh') { root.setAttribute('data-lang', 'zh'); } else { root.removeAttribute('data-lang'); }
    root.lang = l === 'zh' && !prototypeHome ? 'zh-Hans' : 'en';
    store('cl_lang', l);
    if (langBtn) {
      $('[data-lang-label]', langBtn).textContent = l === 'zh' ? 'EN' : '中';
      var langLabel = l === 'zh' ? 'Switch to English' : '切换到中文';
      if (prototypeHome) langLabel = l === 'zh' ? 'Switch to English interface' : 'Switch to Chinese interface';
      langBtn.setAttribute('aria-label', langLabel);
    }
    syncTheme();
  }
  if (langBtn) langBtn.addEventListener('click', function () { setLang(zh() ? 'en' : 'zh'); });
  setLang(zh() ? 'zh' : 'en');

  /* mobile menu */
  var toggle = $('#mobileNavToggle'), menu = $('#mobileNav');
  function setMenu(open) {
    menu.classList.toggle('is-active', open);
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () { setMenu(!menu.classList.contains('is-active')); });
    $$('button.mobile-nav__row', menu).forEach(function (b) {
      b.addEventListener('click', function () {
        var open = b.parentNode.classList.toggle('is-open');
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-active') && !$('dialog[open]')) { setMenu(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () {
      if (getComputedStyle(toggle).display === 'none') setMenu(false);
    });
  }

  /* profile links on phones and tablets ("Connect") */
  var connect = $('.author__connect'), urls = $('#authorUrls');
  if (connect && urls) connect.addEventListener('click', function () {
    var open = urls.classList.toggle('is-expanded');
    connect.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* back to top */
  var topBtn = $('[data-fab="top"]');
  if (topBtn) {
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0 });
      if (prototypeHome) $('.masthead__brand').focus({ preventScroll: true });
    });
    var onScroll = function () { topBtn.hidden = window.scrollY < 400; };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* site search over /search.json (substring match, so Chinese works too) */
  var dlg = $('#searchDialog'), sIn = $('#searchInput'), sRes = $('#searchResults'), sStat = $('.search-dialog__status');
  var sBtn = $('[data-fab="search"]'), index = null, searchTrigger = null;
  var norm = function (s) { return String(s || '').normalize('NFKC').toLowerCase(); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function runSearch() {
    if (!index) return;
    var toks = norm(sIn.value).trim().split(/\s+/).filter(Boolean);
    sRes.innerHTML = '';
    if (!toks.length) { sStat.textContent = ''; return; }
    var hits = index.filter(function (it) {
      var hay = norm(it.title + ' ' + it.text);
      return toks.every(function (t) { return hay.indexOf(t) > -1; });
    });
    hits.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    sStat.textContent = hits.length ? hits.length + (zh() ? ' 条结果' : ' results') : (zh() ? '没有结果' : 'No results');
    sRes.innerHTML = hits.slice(0, 40).map(function (h) {
      return '<li><a href="' + esc(h.url) + '"><span class="search-dialog__type">' + esc(h.type) + (h.date ? ' &middot; ' + esc(h.date) : '') + '</span>' + esc(h.title) + '</a></li>';
    }).join('');
  }
  function openSearch(trigger) {
    if (!dlg || dlg.open) return;
    searchTrigger = trigger;
    if (!index) fetch(sBtn.getAttribute('data-index') || '/search.json').then(function (r) {
      if (!r.ok) throw new Error('Search index unavailable');
      return r.json();
    }).then(function (d) {
      index = d;
      runSearch();
    }).catch(function () {
      sStat.textContent = zh() ? '暂时无法搜索' : 'Site search is temporarily unavailable.';
    });
    dlg.showModal(); sIn.focus(); sIn.select();
  }
  if (sBtn) sBtn.addEventListener('click', function () { openSearch(sBtn); });
  if (sIn) sIn.addEventListener('input', runSearch);
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (e.defaultPrevented || $('dialog[open]')) return;
    if ((e.key === '/' && tag !== 'input' && tag !== 'textarea') || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      openSearch(document.activeElement);
    }
  });
  if (dlg) {
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () {
      var target = searchTrigger && searchTrigger !== document.body ? searchTrigger : sBtn;
      if (target) target.focus();
    });
    if (prototypeHome) {
      $('.dialog-close', dlg).addEventListener('click', function () { dlg.close(); });
      $('form', dlg).addEventListener('submit', function (e) { e.preventDefault(); });
      dlg.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          dlg.close();
        }
      });
    }
  }

  /* image viewer for news photos and cuttings */
  var lb = $('#lightbox'), last = null;
  if (lb) {
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-zoom]'); if (!b) return;
      last = b;
      $('img', lb).src = b.getAttribute('data-zoom');
      $('img', lb).alt = $('img', b) ? $('img', b).alt : '';
      $('figcaption', lb).textContent = b.getAttribute('data-caption') || '';
      lb.showModal();
    });
    $('.dialog-close', lb).addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('close', function () { if (last) last.focus(); });
  }

  /* publication filter (Research page) */
  var pf = $('#pubFilter');
  if (pf) {
    var type = 'all', count = $('.pub-count'), tabs = $$('.pub-tabs button');
    var apply = function () {
      var toks = norm(pf.value).trim().split(/\s+/).filter(Boolean), shown = 0, total = 0;
      $$('.pub-section').forEach(function (sec) {
        var typeOk = type === 'all' || sec.getAttribute('data-type') === type, any = false;
        $$('.pub', sec).forEach(function (p) {
          total++;
          var ok = typeOk && toks.every(function (t) { return p.getAttribute('data-q').indexOf(t) > -1; });
          p.hidden = !ok; if (ok) { shown++; any = true; }
        });
        $$('.pub-year', sec).forEach(function (h) {
          var list = h.nextElementSibling;
          h.hidden = !(list && $$('.pub', list).some(function (p) { return !p.hidden; }));
        });
        sec.hidden = !any;
      });
      count.textContent = shown + ' / ' + total;
    };
    pf.addEventListener('input', apply);
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        type = t.getAttribute('data-type');
        tabs.forEach(function (x) { x.setAttribute('aria-pressed', x === t ? 'true' : 'false'); });
        apply();
      });
    });
    apply();
  }
})();
