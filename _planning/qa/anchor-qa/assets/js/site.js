/* Theme, language, navigation, search, media and publication filters. */
(function () {
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const zh = () => root.dataset.lang === 'zh';
  const localized = (english, chinese) => zh() ? chinese : english;
  const remember = (key, value) => { try { localStorage.setItem(key, value); } catch (error) {} };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const themeButton = $('[data-fab="theme"]');
  const langButton = $('[data-fab="lang"]');
  const menuButton = $('#mobileNavToggle');
  const menu = $('#mobileNav');
  const drawerButton = $('[data-fab="drawer"]');
  const drawer = $('.fab-drawer');
  const tools = $('#siteToolPanel');
  const searchButton = $('[data-fab="search"]');
  const searchDialog = $('#searchDialog');
  const input = $('#searchInput');
  const results = $('#searchResults');
  const searchStatus = $('.search-dialog__status');
  const publicationsInput = $('#pubFilter');
  const lightbox = $('#lightbox');
  let searchIndex;
  let searchIndexPromise;
  let searchTrigger;
  let imageTrigger;
  let introTimer;

  const moon = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
  const sun = '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';

  function syncTheme() {
    if (!themeButton) return;
    const dark = root.dataset.theme === 'dark';
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.setAttribute('aria-label', dark ? localized('Switch to light mode', '切换至浅色模式') : localized('Switch to dark mode', '切换至深色模式'));
    $('svg', themeButton).innerHTML = dark ? sun : moon;
  }

  function syncDrawerLabel() {
    if (!drawerButton) return;
    const open = drawerButton.getAttribute('aria-expanded') === 'true';
    drawerButton.setAttribute('aria-label', open ? localized('Hide site tools', '收起网站工具') : localized('Show site tools', '展开网站工具'));
  }

  function setDrawer(open) {
    clearTimeout(introTimer);
    if (!drawerButton || !tools) return;
    drawer.classList.toggle('is-open', open);
    drawerButton.setAttribute('aria-expanded', String(open));
    tools.inert = !open;
    syncDrawerLabel();
  }

  function setLanguage(language) {
    root.dataset.lang = language;
    root.lang = language === 'zh' ? 'zh-Hans' : 'en';
    remember('cl_lang', language);
    $$('[data-label-zh], [data-aria-zh]').forEach(element => {
      const english = element.dataset.labelEn || element.dataset.ariaEn || element.getAttribute('aria-label');
      if (!element.dataset.labelEn && english) element.dataset.labelEn = english;
      element.setAttribute('aria-label', localized(english, element.dataset.labelZh || element.dataset.ariaZh));
    });
    $$('[data-placeholder-zh]').forEach(element => {
      if (!element.dataset.placeholderEn) element.dataset.placeholderEn = element.placeholder;
      element.placeholder = localized(element.dataset.placeholderEn, element.dataset.placeholderZh);
    });
    if (langButton) {
      $('[data-lang-label]', langButton).textContent = localized('中', 'EN');
      langButton.setAttribute('aria-label', localized('Switch to Chinese', '切换至英文'));
    }
    syncTheme();
    syncDrawerLabel();
    if (searchDialog?.open && searchIndex) runSearch();
  }

  themeButton?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    remember('cl_theme', root.dataset.theme);
    syncTheme();
  });
  langButton?.addEventListener('click', () => setLanguage(localized('zh', 'en')));
  setLanguage(zh() ? 'zh' : 'en');

  if (drawerButton && drawer) {
    drawerButton.addEventListener('click', () => setDrawer(!drawer.classList.contains('is-open')));
    drawer.addEventListener('focusin', () => clearTimeout(introTimer));
    drawer.addEventListener('pointerdown', () => clearTimeout(introTimer));
    document.addEventListener('pointerdown', event => {
      if (!drawer.contains(event.target) && !searchDialog?.open && !event.target.closest('[data-fab="top"]')) setDrawer(false);
    });
    let showIntro = false;
    try {
      showIntro = !sessionStorage.getItem('cl_tools_intro');
      sessionStorage.setItem('cl_tools_intro', 'seen');
    } catch (error) {}
    if (showIntro && !reducedMotion.matches) {
      setDrawer(true);
      introTimer = setTimeout(() => setDrawer(false), 1250);
    }
  }

  if (menuButton && menu) {
    menuButton.addEventListener('click', () => {
      setDrawer(false);
      menu.showModal();
      menuButton.setAttribute('aria-expanded', 'true');
    });
    $('.mobile-nav__close', menu)?.addEventListener('click', () => menu.close());
    $$('a', menu).forEach(link => link.addEventListener('click', () => menu.close()));
    menu.addEventListener('close', () => {
      menuButton.setAttribute('aria-expanded', 'false');
      if (menuButton.getClientRects().length) menuButton.focus({ preventScroll: true });
    });
    matchMedia('(max-width: 1000px)').addEventListener('change', event => {
      if (!event.matches && menu.open) menu.close();
    });
  }

  const contact = $('.author__connect');
  const authorLinks = $('#authorUrls');
  contact?.addEventListener('click', () => {
    const open = authorLinks.classList.toggle('is-expanded');
    contact.setAttribute('aria-expanded', String(open));
  });

  const topButton = $('[data-fab="top"]');
  if (topButton) {
    const syncTop = () => { topButton.hidden = window.scrollY < 400; };
    window.addEventListener('scroll', syncTop, { passive: true });
    syncTop();
    topButton.addEventListener('click', () => {
      const brand = $('.masthead__brand');
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      brand?.focus({ preventScroll: true });
    });
  }

  const normalize = value => String(value || '').normalize('NFKC').toLowerCase();
  const terms = value => normalize(value).trim().split(/\s+/).filter(Boolean);
  const typeLabels = { News: '新闻', Publication: '学术成果', Media: '媒体报道', Talk: '讲座', Course: '课程', Grant: '科研项目', Award: '荣誉', Page: '页面' };

  function runSearch() {
    if (!searchIndex) return;
    const query = terms(input.value);
    results.replaceChildren();
    if (!query.length) {
      searchStatus.textContent = '';
      return;
    }
    const hits = searchIndex.filter(record => {
      const haystack = normalize([record.title, record.title_zh, record.text, record.text_zh].join(' '));
      return query.every(term => haystack.includes(term));
    }).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    searchStatus.textContent = hits.length ? localized(hits.length + (hits.length === 1 ? ' result' : ' results'), hits.length + ' 条结果') : localized('No results', '未找到结果');
    results.replaceChildren(...hits.slice(0, 40).map(hit => {
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.href = hit.url;
      const category = document.createElement('span');
      category.className = 'search-dialog__type';
      category.textContent = localized(hit.type, typeLabels[hit.type] || hit.type) + (hit.date ? ' · ' + hit.date : '');
      const title = document.createElement('span');
      title.lang = zh() && hit.title_zh ? 'zh-Hans' : hit.lang || 'en';
      title.textContent = localized(hit.title, hit.title_zh || hit.title);
      link.append(category, title);
      row.append(link);
      return row;
    }));
  }

  function openSearch(trigger) {
    if (!searchDialog || $('dialog[open]')) return;
    searchTrigger = trigger;
    searchDialog.showModal();
    input.select();
    if (searchIndex) { runSearch(); return; }
    searchStatus.textContent = localized('Loading search…', '正在加载搜索…');
    searchIndexPromise ||= fetch(searchButton.dataset.index).then(response => {
      if (!response.ok) throw new Error('Search index unavailable');
      return response.json();
    }).then(index => {
      searchIndex = index;
      runSearch();
    }).catch(() => {
      searchIndexPromise = undefined;
      searchStatus.textContent = localized('Site search is temporarily unavailable.', '搜索暂不可用。');
    });
  }

  if (searchDialog) {
    searchButton?.addEventListener('click', () => openSearch(searchButton));
    input?.addEventListener('input', runSearch);
    $('.dialog-close', searchDialog)?.addEventListener('click', () => searchDialog.close());
    $('form', searchDialog)?.addEventListener('submit', event => event.preventDefault());
    searchDialog.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); searchDialog.close(); }
    });
    searchDialog.addEventListener('close', () => {
      const target = searchTrigger && searchTrigger !== document.body ? searchTrigger : drawerButton;
      if (target?.getClientRects().length) target.focus({ preventScroll: true });
    });
  }

  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || $('dialog[open]')) return;
    if (event.key === 'Escape' && drawer?.classList.contains('is-open')) {
      setDrawer(false);
      drawerButton.focus();
    }
    const editing = event.target.closest('input, textarea, [contenteditable]');
    if ((event.key === '/' && !editing) || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k')) {
      event.preventDefault();
      openSearch(document.activeElement);
    }
  });

  if (lightbox) {
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-zoom]');
      if (!button || lightbox.open) return;
      imageTrigger = button;
      const image = $('img', lightbox);
      image.src = button.dataset.zoom;
      image.alt = $('img', button)?.alt || '';
      $('figcaption', lightbox).textContent = localized(button.dataset.caption, button.dataset.captionZh || button.dataset.caption) || '';
      lightbox.showModal();
    });
    $('.dialog-close', lightbox)?.addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('close', () => imageTrigger?.focus({ preventScroll: true }));
  }

  [searchDialog, lightbox].filter(Boolean).forEach(dialog => {
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  });

  $$('.media-embed').forEach(details => {
    const frame = $('iframe[data-src]', details);
    details.addEventListener('toggle', () => {
      if (!details.open || !frame) return;
      if (!frame.hasAttribute('src')) frame.src = frame.dataset.src;
    });
  });

  if (publicationsInput) {
    const tabs = $$('.pub-tabs button');
    const sections = $$('.pub-section');
    const count = $('.pub-count');
    const total = $$('.pub').length;
    let type = 'all';
    function filterPublications() {
      const query = terms(publicationsInput.value);
      let shown = 0;
      sections.forEach(section => {
        const matchesType = type === 'all' || type === section.dataset.type;
        let found = false;
        $$('.pub', section).forEach(entry => {
          entry.hidden = !matchesType || !query.every(term => normalize(entry.dataset.q).includes(term));
          if (!entry.hidden) { shown++; found = true; }
        });
        $$('.pub-year', section).forEach(heading => {
          heading.hidden = !heading.nextElementSibling || !$('.pub:not([hidden])', heading.nextElementSibling);
        });
        section.hidden = !found;
      });
      if (count) count.textContent = shown + ' / ' + total;
    }
    publicationsInput.addEventListener('input', filterPublications);
    tabs.forEach(tab => tab.addEventListener('click', () => {
      type = tab.dataset.type;
      tabs.forEach(item => item.setAttribute('aria-pressed', String(item === tab)));
      filterPublications();
    }));
    filterPublications();
  }
})();
