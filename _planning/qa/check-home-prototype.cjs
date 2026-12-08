const assert = require('node:assert/strict');
const { readFile, readdir } = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('../../studio/node_modules/playwright');

const output = path.join(__dirname, 'prototype-site');
const origin = 'https://chen-lou-preview.test';
const widths = [1440, 1280, 841, 840, 768, 390, 320];
const media = { colorScheme: 'dark', reducedMotion: 'reduce' };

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
    const context = await browser.newContext(media);
    const page = await context.newPage();
    const failures = [];
    page.on('pageerror', (error) => failures.push(error.message));
    page.on('requestfailed', (request) => failures.push(request.url()));
    page.on('response', (response) => { if (response.status() >= 400) failures.push(response.url()); });
    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      assert.equal(url.origin, origin);
      const file = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
      await route.fulfill({ path: path.join(output, file) });
    });

    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(origin);
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light', 'First visit defaults to light on a dark OS');
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('h1').innerText(), 'About');
    assert.equal(await page.locator('.news-item').count(), 11);
    assert.equal(await page.locator('.news-item time').count(), 11);
    assert.equal(await page.locator('.author__office').innerText(), 'Office 03-02a');
    assert.equal(await page.locator('.title-underline, .masthead__brand-zh, .author__zh').count(), 0);
    const json = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    assert.equal(json.name, 'Chen Lou');
    assert.ok(!Object.hasOwn(json, 'alternateName'));

    await page.keyboard.press('Tab');
    assert.ok(await page.locator('.skip-link').evaluate(el => el === document.activeElement));
    await page.keyboard.press('Enter');
    assert.ok(await page.locator('#content').evaluate(el => el === document.activeElement));
    const research = page.locator('.masthead__nav').getByRole('link', { name: 'Research', exact: true });
    await research.focus();
    await page.keyboard.press('Tab');
    assert.ok(await page.locator('.masthead__dropdown a[href="/research/#themes"]').evaluate(el => el === document.activeElement));
    assert.ok(await page.locator('.masthead__dropdown a[href="/research/#publications"]').isVisible());
    await page.reload();

    for (const theme of ['light', 'dark']) {
      if (theme === 'dark') {
        await page.locator('[data-fab="theme"]').click();
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.reload();
      }
      assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
      for (const width of widths) {
        await page.setViewportSize({ width, height: width >= 768 ? 960 : 844 });
        const metrics = await page.evaluate(() => {
          const style = (selector) => getComputedStyle(document.querySelector(selector));
          const portrait = document.querySelector('.author__avatar img');
          const rect = portrait.getBoundingClientRect();
          const brand = document.querySelector('.masthead__brand').getBoundingClientRect();
          const nav = document.querySelector('.masthead__nav').getBoundingClientRect();
          return {
            overflow: document.documentElement.scrollWidth > innerWidth,
            desktopNavFits: getComputedStyle(document.querySelector('.masthead__nav')).display === 'none' || (nav.left > brand.right && nav.right <= innerWidth),
            bg: style('body').backgroundColor,
            text: style('body').color,
            label: style('.news-item__date').color,
            headers: [style('.masthead').backgroundColor, style('.site-footer').backgroundColor],
            headerPosition: style('.masthead').position,
            portraitSize: [rect.width, rect.height],
            portraitStyle: [style('.author__avatar img').borderWidth, style('.author__avatar img').borderRadius, style('.author__avatar img').boxShadow],
            naturalPortraitSize: [portrait.naturalWidth, portrait.naturalHeight],
            firstNews: document.querySelector('.news-item__title').getBoundingClientRect().width,
          };
        });
        assert.ok(!metrics.overflow, theme + ' ' + width + ' px overflow');
        assert.ok(metrics.desktopNavFits);
        const bg = theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(21, 21, 21)';
        assert.equal(metrics.bg, bg);
        assert.deepEqual(metrics.headers, [bg, bg]);
        assert.equal(metrics.headerPosition, 'relative');
        assert.ok(contrast(metrics.text, bg) > 7);
        assert.ok(contrast(metrics.label, bg) >= 4.5);
        assert.deepEqual(metrics.naturalPortraitSize, [600, 750]);
        assert.deepEqual(metrics.portraitStyle, ['0px', '0px', 'none']);
        assert.deepEqual(metrics.portraitSize, width > 840 ? [200, 250] : [104, 130]);
        assert.ok(metrics.firstNews > 240);
        if ([1440, 390].includes(width)) {
          const device = width === 1440 ? 'desktop' : 'mobile';
          await page.screenshot({ path: path.join(__dirname, 'home-' + theme + '-' + device + '.png'), fullPage: true });
        }
      }
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('[data-fab="theme"]').click();
    await page.evaluate(() => window.scrollTo(0, 0));
    const menu = page.locator('#mobileNavToggle');
    await menu.click();
    await page.locator('#mobileNav').getByRole('button', { name: 'Research', exact: true }).click();
    await page.screenshot({ path: path.join(__dirname, 'home-mobile-menu.png') });
    await page.keyboard.press('Escape');
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');
    assert.ok(await menu.evaluate(el => el === document.activeElement));
    await page.locator('.author__connect').click();
    assert.ok(await page.locator('#authorUrls').getByRole('link', { name: 'ORCID' }).isVisible());
    await page.locator('.author__connect').click();
    assert.ok(await page.locator('#authorUrls').isHidden());

    await page.locator('.news-more summary').click();
    const firstImage = page.locator('.news-item__img').first();
    await firstImage.click();
    assert.ok(await page.locator('#lightbox[open] img').evaluate(el => el.complete && el.naturalWidth > 0 && el.alt.length > 0));
    await page.keyboard.press('Escape');
    await page.locator('#lightbox').waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement.matches('[data-zoom]'));
    const search = page.locator('[data-fab="search"]');
    await search.click();
    await page.locator('#searchInput').fill('Influencer');
    await page.locator('#searchResults li').first().waitFor();
    await page.locator('#searchInput').press('Enter');
    assert.ok(await page.locator('#searchDialog[open]').isVisible());
    await page.screenshot({ path: path.join(__dirname, 'home-mobile-search.png') });
    await page.keyboard.press('Escape');
    await page.locator('#searchDialog').waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement.matches('[data-fab="search"]'));

    await page.locator('[data-fab="lang"]').click();
    assert.equal(await page.locator('h1').innerText(), '简介');
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    assert.match(await page.locator('.page__content > p').first().innerText(), /I am an Associate Professor/);
    await page.goto(origin);
    assert.equal(await page.locator('h1').innerText(), '简介');
    await page.goto(origin + '/?lang=en');
    assert.equal(await page.locator('h1').innerText(), 'About');
    const top = page.locator('[data-fab="top"]');
    assert.ok(await top.isHidden());
    await search.scrollIntoViewIfNeeded();
    await top.click();
    await page.waitForFunction(() => window.scrollY === 0);
    assert.ok(await page.locator('.masthead__brand').evaluate(el => el === document.activeElement));

    const routes = ['cv', 'research', 'teaching', 'grants-awards', 'team', 'engagement', 'miscellaneous'];
    const baseline = path.join(__dirname, 'baseline-site');
    const normalize = text => text.replace(/\?v=\d+/g, '').replace(/\s+/g, ' ');
    for (const route of [...routes.map(item => item + '/index.html'), '404.html']) {
      const html = await readFile(path.join(output, route), 'utf8');
      const original = await readFile(path.join(baseline, route), 'utf8');
      assert.equal(normalize(html.match(/<article[\s\S]+?<\/article>/)[0]), normalize(original.match(/<article[\s\S]+?<\/article>/)[0]));
      assert.ok(!html.includes('data-prototype-home'));
    }
    for (const anchor of ['themes', 'publications', 'courses', 'supervision', 'grants', 'awards', 'media', 'talks']) {
      const route = await page.locator('a[href$="#' + anchor + '"]').first().getAttribute('href');
      const html = await readFile(path.join(output, route.split('#')[0], 'index.html'), 'utf8');
      assert.ok(html.includes('id="' + anchor + '"'), anchor + ' route target');
    }
    const files = await readdir(output);
    assert.ok(!files.some(filename => /studio|planning|secret/.test(filename)));
    assert.equal(JSON.parse(await readFile(path.join(output, 'search.json'), 'utf8')).filter(row => row.type === 'News').length, 11);
    assert.deepEqual(failures, []);
    console.log('Homepage checks passed in both themes at ' + widths.join(', ') + ' px. Verified interactions, contrast, content, routes, anchors, output exclusions and browser requests.');
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
