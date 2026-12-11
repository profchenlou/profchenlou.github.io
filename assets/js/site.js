/* Theme, language, navigation, search, media and publication filters. */
(function () {
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const zh = () => root.dataset.lang === 'zh';
  const localized = (english, chinese) => zh() ? chinese : english;
  const remember = (key, value) => { try { localStorage.setItem(key, value); } catch (error) {} };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const englishTitle = document.title;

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
  let appearanceTransition;
  let revealPublication;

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
    if (root.dataset.titleZh) document.title = localized(englishTitle, root.dataset.titleZh);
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
    // Image descriptions and frame titles: data-alt-zh / data-title-zh, English kept when absent.
    $$('[data-alt-zh]').forEach(element => {
      if (element.dataset.altEn == null) element.dataset.altEn = element.alt;
      element.alt = localized(element.dataset.altEn, element.dataset.altZh);
    });
    $$('[data-title-zh]').forEach(element => {
      if (element.dataset.titleEn == null) element.dataset.titleEn = element.title;
      element.title = localized(element.dataset.titleEn, element.dataset.titleZh);
    });
    if (langButton) {
      $('[data-lang-label]', langButton).textContent = localized('中', 'EN');
      langButton.setAttribute('aria-label', localized('Switch to Chinese', '切换至英文'));
    }
    syncTheme();
    syncDrawerLabel();
    if (searchDialog?.open && searchIndex) runSearch();
  }

  function animateAppearance(update) {
    if (reducedMotion.matches || !document.startViewTransition) {
      update();
      return;
    }
    appearanceTransition?.skipTransition();
    appearanceTransition = document.startViewTransition(update);
  }

  themeButton?.addEventListener('click', () => animateAppearance(() => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    remember('cl_theme', root.dataset.theme);
    syncTheme();
  }));
  langButton?.addEventListener('click', () => animateAppearance(() => setLanguage(localized('zh', 'en'))));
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
    matchMedia('(max-width: 1180px)').addEventListener('change', event => {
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
    const syncTopButton = () => {
      const visible = window.scrollY > 200;
      topButton.classList.toggle('is-visible', visible);
      topButton.inert = !visible;
    };
    // Scroll events alone miss Chrome's restored scroll positions (back/forward cache, reload, #links),
    // so also watch the header leaving the screen and re-check whenever the page is shown again.
    window.addEventListener('scroll', syncTopButton, { passive: true });
    window.addEventListener('pageshow', syncTopButton);
    window.addEventListener('load', syncTopButton);
    window.addEventListener('hashchange', syncTopButton);
    if ('IntersectionObserver' in window && $('.masthead')) new IntersectionObserver(syncTopButton).observe($('.masthead'));
    syncTopButton();
    topButton.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      $('.masthead__brand')?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    });
  }

  const masthead = $('.masthead');
  const desktopNav = $('.masthead__nav');
  if (masthead && desktopNav) {
    const items = $$('.masthead__item', desktopNav);
    const desktop = matchMedia('(min-width: 1181px)');
    let activeBranch = null;
    let closeBranchTimer;

    function setBranch(branch) {
      clearTimeout(closeBranchTimer);
      if (branch === activeBranch) return;
      if (activeBranch) {
        activeBranch.classList.remove('branch-open');
        $('.masthead__branch-toggle', activeBranch).setAttribute('aria-expanded', 'false');
        $('.masthead__dropdown', activeBranch).inert = true;
      }
      activeBranch = branch;
      let height = 0;
      if (branch) {
        const submenu = $('.masthead__dropdown', branch);
        branch.classList.add('branch-open');
        $('.masthead__branch-toggle', branch).setAttribute('aria-expanded', 'true');
        submenu.inert = false;
        height = submenu.offsetHeight;
      }
      masthead.style.setProperty('--branch-height', height + 'px');
    }

    items.forEach(item => {
      const branchButton = $('.masthead__branch-toggle', item);
      item.addEventListener('pointerenter', event => {
        if (desktop.matches && event.pointerType === 'mouse') setBranch(branchButton ? item : null);
      });
      branchButton?.addEventListener('click', event => {
        const open = activeBranch === item;
        if (open && event.detail === 0) {
          $('.masthead__dropdown a', item)?.focus();
        } else {
          setBranch(open ? null : item);
        }
      });
    });

    desktopNav.addEventListener('focusin', event => {
      if (!desktop.matches || !event.target.matches('.masthead__link')) return;
      setBranch(event.target.closest('.has-dropdown'));
    });
    desktopNav.addEventListener('focusout', event => {
      if (!desktopNav.contains(event.relatedTarget) && !masthead.matches(':hover')) setBranch(null);
    });
    masthead.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse' || desktopNav.contains(document.activeElement)) return;
      closeBranchTimer = setTimeout(() => setBranch(null), 85);
    });
    masthead.addEventListener('pointerenter', () => clearTimeout(closeBranchTimer));
    document.addEventListener('pointerdown', event => {
      if (activeBranch && !masthead.contains(event.target)) setBranch(null);
    });
    desktopNav.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !activeBranch) return;
      event.preventDefault();
      const opener = $('.masthead__branch-toggle', activeBranch);
      setBranch(null);
      opener?.focus();
    });
    desktop.addEventListener('change', () => setBranch(null));
  }

  const normalize = value => String(value || '').normalize('NFKD').toLowerCase()
    .replace(/\p{M}/gu, '')
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
  const terms = value => normalize(value).split(' ').filter(Boolean);
  const typeLabels = {
    News: '新闻', Publication: '学术成果', Media: '媒体报道', Talk: '讲座',
    Course: '课程', Grant: '科研项目', Award: '荣誉', Page: '页面',
    Student: '学生', Service: '学术服务', CV: '简历'
  };

  function prepareSearch(records) {
    return records.filter(record => record.url && record.title).map(record => {
      const titles = [normalize(record.title), normalize(record.title_zh)].filter(Boolean);
      const body = normalize([record.text, record.text_zh, record.summary, record.summary_zh, record.date, record.type, typeLabels[record.type]].join(' '));
      return { record, titles, searchable: [...titles, body].join(' ') };
    });
  }

  function resultRow(hit) {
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
    const excerpt = localized(hit.summary, hit.summary_zh || hit.summary);
    if (excerpt) {
      const snippet = document.createElement('span');
      snippet.className = 'search-dialog__snippet';
      snippet.textContent = excerpt;
      link.append(snippet);
    }
    row.append(link);
    return row;
  }

  function runSearch() {
    if (!searchIndex) return;
    const query = normalize(input.value);
    if (!query) {
      results.replaceChildren();
      searchStatus.textContent = '';
      return;
    }
    const tokens = terms(query);
    const hits = searchIndex.flatMap(({ record, titles, searchable }) => {
      if (!tokens.every(token => searchable.includes(token))) return [];
      let score = tokens.filter(token => titles.some(title => title.includes(token))).length * 2;
      if (titles.some(title => title.includes(query))) score += 8;
      if (titles.includes(query)) score += 16;
      return [{ record, score }];
    }).sort((a, b) => b.score - a.score || String(b.record.date || '').localeCompare(String(a.record.date || '')));
    searchStatus.textContent = hits.length ? localized(hits.length + (hits.length === 1 ? ' result' : ' results'), hits.length + ' 条结果') : localized('No results', '未找到结果');
    results.replaceChildren(...hits.map(hit => resultRow(hit.record)));
    results.scrollTop = 0;
  }

  function openSearch(trigger) {
    if (!searchDialog || $('dialog[open]')) return;
    searchTrigger = trigger;
    searchDialog.showModal();
    input.select();
    if (searchIndex) { runSearch(); return; }
    const offline = $('#offline-search-index');
    if (offline) {
      searchIndex = prepareSearch(JSON.parse(offline.textContent));
      runSearch();
      return;
    }
    searchStatus.textContent = localized('Loading search…', '正在加载搜索…');
    searchIndexPromise ||= fetch(searchButton.dataset.index).then(response => {
      if (!response.ok) throw new Error('Search index unavailable');
      return response.json();
    }).then(index => {
      searchIndex = prepareSearch(index);
      runSearch();
    }).catch(() => {
      searchIndexPromise = undefined;
      searchStatus.textContent = localized('Site search is temporarily unavailable.', '搜索暂不可用。');
    });
  }

  if (searchDialog) {
    searchButton?.addEventListener('click', () => openSearch(searchButton));
    input?.addEventListener('input', runSearch);
    results.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const samePage = link.origin === location.origin && link.pathname === location.pathname && link.search === location.search;
      if (samePage && link.hash) {
        const target = document.getElementById(link.hash.slice(1));
        if (target) {
          if (target.matches('.pub') && target.hidden) revealPublication?.();
          target.closest('details:not([open])')?.setAttribute('open', '');
          target.setAttribute('tabindex', '-1');
          searchTrigger = target;
        }
      }
      searchDialog.close();
    });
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

  function revealLinkedDetails() {
    const fragment = location.hash.slice(1);
    if (!fragment) return;
    const target = document.getElementById(fragment);
    const details = target?.closest('details:not([open])');
    if (details) {
      details.open = true;
      target.scrollIntoView();
    }
  }

  window.addEventListener('hashchange', revealLinkedDetails);
  revealLinkedDetails();

  if (publicationsInput) {
    const tabs = $$('.pub-tabs button');
    const sections = $$('.pub-section');
    const count = $('.pub-count');
    const total = $$('.pub').length;
    const topicButtons = $$('.pub-topic-filter button');
    let type = 'all';
    let topic = 'all';
    function filterPublications() {
      const query = terms(publicationsInput.value);
      let shown = 0;
      sections.forEach(section => {
        const matchesType = type === 'all' || type === section.dataset.type;
        let found = false;
        $$('.pub', section).forEach(entry => {
          const matchesTopic = topic === 'all' || (entry.dataset.topics || '').split(' ').includes(topic);
          entry.hidden = !matchesType || !matchesTopic || !query.every(term => normalize(entry.dataset.q).includes(term));
          if (!entry.hidden) { shown++; found = true; }
        });
        $$('.pub-year', section).forEach(heading => {
          heading.hidden = !heading.nextElementSibling || !$('.pub:not([hidden])', heading.nextElementSibling);
        });
        section.hidden = !found;
      });
      if (count) count.textContent = shown + ' / ' + total;
    }
    revealPublication = () => {
      publicationsInput.value = '';
      topicButtons.find(button => button.dataset.topic === 'all')?.click();
      tabs.find(tab => tab.dataset.type === 'all')?.click();
    };
    publicationsInput.addEventListener('input', filterPublications);
    tabs.forEach(tab => tab.addEventListener('click', () => {
      type = tab.dataset.type;
      tabs.forEach(item => item.setAttribute('aria-pressed', String(item === tab)));
      filterPublications();
    }));
    topicButtons.forEach(button => button.addEventListener('click', () => {
      topic = button.dataset.topic;
      topicButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      filterPublications();
    }));
    filterPublications();
  }

  // Figure carousels on publication cards: previous / next / pause; advances by itself unless the
  // visitor prefers reduced motion, is pointing at it, or has focus inside it.
  $$('[data-carousel]').forEach(carousel => {
    const slides = $$('.pub__figure', carousel);
    if (slides.length < 2) return;
    const pause = $('[data-carousel-pause]', carousel);
    let at = 0;
    let paused = reducedMotion.matches;
    let held = false;
    const show = index => {
      at = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => { slide.hidden = i !== at; });
      $$('[data-carousel-at]', carousel).forEach(counter => { counter.textContent = at + 1; });
    };
    const syncPause = () => {
      pause.setAttribute('aria-pressed', String(paused));
      pause.querySelector('.t-en').textContent = paused ? 'Play' : 'Pause';
      pause.querySelector('.t-zh').textContent = paused ? '播放' : '暂停';
    };
    $('[data-carousel-prev]', carousel).addEventListener('click', () => show(at - 1));
    $('[data-carousel-next]', carousel).addEventListener('click', () => show(at + 1));
    pause.addEventListener('click', () => { paused = !paused; syncPause(); });
    carousel.addEventListener('pointerenter', () => { held = true; });
    carousel.addEventListener('pointerleave', () => { held = false; });
    carousel.addEventListener('focusin', () => { held = true; });
    carousel.addEventListener('focusout', () => { held = carousel.matches(':hover'); });
    setInterval(() => { if (!paused && !held && !document.hidden && !carousel.closest('[hidden]')) show(at + 1); }, 6500);
    syncPause();
  });
})();
