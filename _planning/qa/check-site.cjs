const assert = require('node:assert/strict');
const { readFile, readdir } = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('../../studio/node_modules/playwright');

const output = path.join(__dirname, 'site');
const origin = 'https://chen-lou-local.test';
const sizes = [1920, 1440, 1280, 1024, 1001, 768, 390, 320];
const routes = ['', 'cv/', 'research/', 'teaching/', 'grants-awards/', 'team/', 'engagement/', 'miscellaneous/', '404.html'];
const snapshots = new Map([['', 'home'], ['research/', 'research'], ['teaching/', 'teaching'], ['cv/', 'cv'], ['team/', 'team'], ['miscellaneous/', 'misc']]);

function contrast(a, b) {
  const luminance = (rgb) => rgb.match(/\d+/g).map(Number).map(n => n / 255)
    .map(n => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
    .reduce((sum, n, i) => sum + n * [0.2126, 0.7152, 0.0722][i], 0);
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

async function run() {
  const browser = await chromium.launch(process.env.PREVIEW_SINGLE_PROCESS ? { args: ['--single-process'] } : {});
  try {
    const context = await browser.newContext({ colorScheme: 'dark', reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const index = JSON.parse(await readFile(path.join(output, 'search.json'), 'utf8'));
    const totalPublications = index.filter(row => row.type === 'Publication').length;
    const failures = [];
    const embeds = [];
    page.on('pageerror', error => failures.push(error.message));
    page.on('requestfailed', request => { if (!request.url().startsWith('https://www.youtube-nocookie.com/embed/')) failures.push(request.url()); });
    page.on('response', response => { if (response.status() >= 400) failures.push(response.url()); });
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.hostname === 'www.youtube-nocookie.com') {
        embeds.push(url.pathname);
        return route.fulfill({ contentType: 'text/html', body: '<p>Video endpoint intercepted for local QA.</p>' });
      }
      assert.equal(url.origin, origin);
      const file = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
      await route.fulfill({ path: path.join(output, file) });
    });

    await page.goto(origin);
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    for (const theme of ['light', 'dark']) {
      await page.evaluate(value => localStorage.setItem('cl_theme', value), theme);
      for (const route of routes) {
        await page.goto(origin + '/' + route);
        await page.evaluate(() => document.fonts.ready);
        assert.equal(await page.locator('h1').count(), 1, route);
        assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
        for (const width of sizes) {
          await page.setViewportSize({ width, height: width >= 768 ? 960 : 844 });
          await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          const m = await page.evaluate(() => {
            const style = selector => getComputedStyle(document.querySelector(selector));
            const brand = document.querySelector('.masthead__brand').getBoundingClientRect();
            const nav = document.querySelector('.masthead__nav').getBoundingClientRect();
            return {
              overflow: document.documentElement.scrollWidth > innerWidth,
              navigationFits: style('.masthead__nav').display === 'none' || (nav.left > brand.right && nav.right <= innerWidth),
              canvas: style('body').backgroundColor,
              text: style('body').color,
              muted: style('.author__office address').color,
              accent: style('.author__urls a').color,
              footer: style('.site-footer').backgroundColor,
              footerInk: style('.site-footer').color,
              headerBorder: style('.masthead').borderBottomWidth,
              sidebar: style('.sidebar').position,
              footerFits: document.querySelector('.footer-inner').scrollWidth <= document.querySelector('.footer-inner').clientWidth,
              buttonSize: document.querySelector('.fab--toggle').getBoundingClientRect().width,
              portraitWidth: document.querySelector('.author__avatar img').getBoundingClientRect().width,
              jakarta: Array.from(document.fonts).some(font => font.family.includes('Plus Jakarta Sans') && font.status === 'loaded'),
            };
          });
          const label = theme + ' /' + route + ' at ' + width + 'px';
          assert.ok(!m.overflow && m.navigationFits, label + ' fits the viewport');
          assert.equal(m.headerBorder, '0px', label);
          assert.ok(m.jakarta, label + ' loads the local Jakarta font');
          assert.ok(contrast(m.text, m.canvas) >= 10 && contrast(m.muted, m.canvas) >= 7, label);
          assert.ok(contrast(m.accent, m.canvas) >= 4.5 && contrast(m.footer, m.footerInk) >= 10, label);
          assert.equal(m.footer, theme === 'light' ? 'rgb(16, 17, 22)' : 'rgb(29, 30, 32)');
          if (theme === 'dark') assert.equal(m.canvas, 'rgb(16, 16, 16)');
          assert.equal(m.sidebar, width <= 1000 ? 'static' : 'sticky', label);
          assert.equal(m.portraitWidth, width <= 1000 ? 48 : 168, label);
          assert.ok(m.footerFits, label + ' footer fits one line');
          assert.equal(m.buttonSize, 53, label);
          if (snapshots.has(route) && [1440, 390].includes(width) && (theme === 'light' || route === '' || route === 'research/')) {
            const device = width === 1440 ? 'desktop' : 'mobile';
            const screenshotPath = path.join(__dirname, 'site-' + snapshots.get(route) + '-' + theme + '-' + device + '.png');
            if (route === '') {
              await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
              const contentHeight = await page.locator('footer').evaluate(footer => Math.ceil(footer.getBoundingClientRect().bottom + scrollY));
              await page.screenshot({ path: screenshotPath, fullPage: true, clip: { x: 0, y: 0, width, height: contentHeight } });
            } else {
              await page.screenshot({ path: screenshotPath });
            }
          }
        }
      }
    }

    await page.evaluate(() => localStorage.setItem('cl_theme', 'light'));
    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto(origin);
    const headerLink = page.locator('.masthead__nav').getByRole('link', { name: 'Research', exact: true });
    const closedMain = (await page.locator('#main').boundingBox()).y;
    assert.match(await page.locator('footer time').getAttribute('datetime'), /^\d{4}-\d{2}-\d{2}$/);
    await headerLink.hover();
    await page.waitForFunction(y => document.querySelector('#main').getBoundingClientRect().top > y + 50, closedMain);
    assert.equal(await page.locator('.masthead__branch-toggle[aria-expanded=true]').count(), 1);
    await page.mouse.move(2, 280);
    await page.waitForFunction(y => Math.abs(document.querySelector('#main').getBoundingClientRect().top - y) < 1, closedMain);
    await headerLink.focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.waitForFunction(() => document.activeElement.getAttribute('href') === '/research/#themes');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.masthead__branch-toggle[aria-expanded=true]').count(), 0);
    const bodyLink = page.locator('.home-research-link a');
    assert.equal(await bodyLink.evaluate(link => getComputedStyle(link).textDecorationLine), 'none');
    await bodyLink.hover();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.home-research-link a')).backgroundSize === '100% 1px');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(origin);
    assert.equal(await page.locator('.news-item').count(), 11);
    assert.ok(await page.locator('#news-11').isVisible());
    assert.equal(await page.locator('.news-more').count(), 0);
    assert.match(await page.locator('.author__office').textContent(), /31 Nanyang Link, #03-02a, Wee Kim Wee School of Communication and Information, Nanyang Technological University, Singapore 637718/);
    const topLink = page.getByRole('link', { name: 'Back to top', exact: true });
    assert.ok(await topLink.isVisible());
    assert.equal((await topLink.innerText()).trim(), 'Back to top');
    const menuButton = page.locator('#mobileNavToggle');
    await menuButton.click();
    const menu = page.locator('#mobileNav');
    await menu.getByText('Research', { exact: true }).click();
    assert.ok(await menu.getByRole('link', { name: 'Publications' }).isVisible());
    assert.equal(await menu.locator('.mobile-nav__item').count(), 7);
    await page.screenshot({ path: path.join(__dirname, 'site-mobile-menu.png') });
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement.id === 'mobileNavToggle');
    await page.locator('.author__connect').click();
    assert.ok(await page.locator('#authorUrls a[href^="mailto:"]').isVisible());
    await page.locator('.author__connect').click();
    assert.ok(await page.locator('#authorUrls').isHidden());

    const drawer = page.locator('[data-fab="drawer"]');
    assert.equal(await drawer.getAttribute('aria-expanded'), 'false');
    await drawer.click();
    assert.equal(await drawer.getAttribute('aria-expanded'), 'true');
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.fab-panel')).opacity === '1');
    await page.screenshot({ path: path.join(__dirname, 'site-mobile-tools.png') });
    const search = page.locator('[data-fab="search"]');
    await search.click();
    await page.locator('#searchInput').fill('influencer');
    await page.locator('#searchResults li').first().waitFor();
    const hitCount = await page.locator('#searchResults li').count();
    assert.ok(hitCount > 40 && (await page.locator('.search-dialog__status').innerText()).startsWith(String(hitCount)));
    await page.locator('#searchInput').fill('Xuan Zhou');
    assert.ok(await page.locator('#searchResults').getByRole('link', { name: /Student.*Xuan Zhou/ }).isVisible());
    await page.locator('#searchInput').fill('10.4324/9781003507291-13');
    await page.locator('#searchResults').getByRole('link', { name: /Follower.*influencer relationships/ }).waitFor();
    const pubPath = await page.locator('#searchResults a').first().getAttribute('href');
    assert.ok(pubPath.startsWith('/research/#pub-chapter-'));
    await page.screenshot({ path: path.join(__dirname, 'site-search-mobile.png') });
    await page.locator('#searchInput').press('Enter');
    assert.ok(await page.locator('#searchDialog[open]').isVisible());
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.activeElement.matches('[data-fab="search"]'));

    await page.locator('[data-fab="lang"]').click();
    assert.equal(await page.locator('h1').innerText(), '简介');
    assert.equal(await page.locator('html').getAttribute('lang'), 'zh-Hans');
    assert.match(await page.locator('.page__content > p:visible').first().innerText(), /副教授/);
    await page.screenshot({ path: path.join(__dirname, 'site-home-chinese-mobile.png') });
    await page.locator('[data-fab="theme"]').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.goto(origin + '/research/');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    assert.equal(await page.locator('h1').innerText(), '研究');
    assert.match(await page.locator('#pubFilter').getAttribute('placeholder'), /筛选/);
    await page.goto(origin + '/research/?lang=en');
    assert.equal(await page.locator('h1').innerText(), 'Research');
    assert.equal(await page.locator('#publications').innerText(), 'Publications');
    assert.equal(await page.locator('#publications > .publication-summary').count(), 0);
    assert.equal(await page.locator('.publication-summary__value').count(), await page.locator('.pub-section').count());
    assert.equal(await page.locator('.pub').count(), totalPublications);
    assert.equal(await page.locator('.pub-filter svg').count(), 1);
    assert.equal(await page.locator('#pubFilter').evaluate(input => getComputedStyle(input).borderTopWidth), '0px');
    assert.equal(await page.locator('#pubs-year, #cites-year').count(), 0);
    assert.ok(await page.locator('#research-citations-chart .chart__line').isVisible());
    await page.locator('.research-citations > summary').click();
    assert.ok(await page.locator('#research-citations-chart').isHidden());
    await page.locator('.research-citations > summary').click();
    await page.goto(origin + pubPath);
    assert.ok(await page.locator(':target.pub').isVisible());
    assert.ok(await page.locator('.author__connect').isVisible());
    await page.locator('.pub-tabs [data-type=thesis]').click();
    assert.equal(await page.locator('.pub-count').innerText(), '1 / ' + totalPublications);
    await page.locator('#pubFilter').fill('unmatchable-keyword-qa');
    assert.equal(await page.locator('.pub-count').innerText(), '0 / ' + totalPublications);
    await page.locator('#pubFilter').fill('');
    await page.locator('.pub-tabs [data-type=all]').click();
    assert.equal(await page.locator('.pub-count').innerText(), totalPublications + ' / ' + totalPublications);
    await page.evaluate(() => window.scrollTo(0, 30));
    const top = page.locator('[data-fab="top"]');
    await top.waitFor();
    const topBounds = await top.boundingBox();
    const drawerBounds = await drawer.boundingBox();
    assert.ok(topBounds.y + topBounds.height < drawerBounds.y, 'Top control sits above the drawer');
    await top.click();
    await page.waitForFunction(() => window.scrollY === 0);
    assert.ok(await top.isVisible());

    await page.goto(origin);
    await page.locator('.news-item__img').first().click();
    await page.waitForFunction(() => document.querySelector('#lightbox img').naturalWidth > 0);
    await page.keyboard.press('Escape');
    await page.locator('#lightbox').waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement.matches('[data-zoom]'));

    await page.goto(origin + '/engagement/');
    assert.equal(await page.locator('.media-item').count(), 30);
    assert.equal(await page.locator('.media-embed iframe[src]').count(), 5);
    await page.locator('.media-embed').first().scrollIntoViewIfNeeded();
    await page.frameLocator('.media-embed iframe').first().getByText('Video endpoint intercepted for local QA.').waitFor();
    assert.ok(embeds.includes('/embed/bg6bwNO5Hqg'));

    await page.goto(origin + '/teaching/');
    assert.equal(await page.locator('.course-list li').count(), 11);
    assert.doesNotMatch(await page.locator('#content').innerText(), /AY20\d\d|Semester \d/);
    await page.goto(origin + '/team/');
    const pictures = page.locator('.team-person__image');
    assert.equal(await pictures.count(), 4);
    const first = await pictures.nth(0).boundingBox();
    const second = await pictures.nth(1).boundingBox();
    assert.ok(first.height === 160 && second.height === 160 && second.x > first.x && second.y === first.y);
    for (const picture of await pictures.all()) {
      await picture.scrollIntoViewIfNeeded();
      await page.waitForFunction(image => image.naturalWidth > 0, await picture.elementHandle());
    }

    for (const route of routes) {
      const html = await readFile(path.join(output, route.endsWith('.html') ? route : route + 'index.html'), 'utf8');
      assert.doesNotMatch(html, /陈楼|(?:#|Room\s+)03-13\b|alternateName|loading="lazy"/i);
      assert.doesNotThrow(() => JSON.parse(html.match(/<script type="application\/ld\+json">\s*(.*?)\s*<\/script>/s)[1]));
    }
    assert.equal(index.filter(row => row.type === 'Course').length, 11);
    assert.ok(index.some(row => row.type === 'Service'));
    assert.ok(index.some(row => row.type === 'CV'));
    assert.ok(index.every(row => typeof row.url === 'string' && row.url.length));
    const pagesByPath = new Map(await Promise.all(routes.map(async route => {
      const file = route.endsWith('.html') ? route : route + 'index.html';
      return ['/' + route, await readFile(path.join(output, file), 'utf8')];
    })));
    for (const item of index) {
      const url = new URL(item.url, origin);
      const html = pagesByPath.get(url.pathname);
      assert.ok(html && (!url.hash || html.includes('id="' + url.hash.slice(1) + '"')), item.url);
    }
    const outputFiles = await readdir(output);
    assert.ok(!outputFiles.some(name => /studio|planning|secret/.test(name)));

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(() => sessionStorage.removeItem('cl_tools_intro'));
    await page.goto(origin);
    await page.waitForFunction(() => document.querySelector('[data-fab="drawer"]').getAttribute('aria-expanded') === 'true');
    await page.waitForFunction(() => document.querySelector('[data-fab="drawer"]').getAttribute('aria-expanded') === 'false');
    await page.goto(origin + '/cv/');
    assert.equal(await drawer.getAttribute('aria-expanded'), 'false');
    await page.locator('.author__connect').click();
    await page.locator('.author__connect').click();
    await drawer.click();
    await page.locator('[data-fab="theme"]').click();
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
    await page.locator('[data-fab="lang"]').click();
    await page.waitForFunction(() => document.documentElement.lang === 'zh-Hans');
    await page.locator('#mobileNavToggle').click();
    await page.locator('.mobile-nav__close').click();
    await page.locator('#mobileNav').waitFor({ state: 'hidden' });
    assert.deepEqual(failures, []);
    console.log('Verified nine routes at eight viewport widths in both themes, with screenshot inspection outputs and interactive checks.');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
