/**
 * Functional QA for Forma — runs against the preview server.
 * Usage: pnpm preview (in another terminal), then: pnpm qa
 */
import puppeteer from 'puppeteer-core';

const URL = process.env.FORMA_URL || 'http://127.0.0.1:4173/';
const CHROME = process.env.CHROME_PATH || '/data/user/0/ai.antigem/files/usr/bin/chromium-browser';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, cond, detail = '') => {
  results.push({ name, ok: Boolean(cond), detail });
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${cond ? '' : `  — ${detail}`}`);
};

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars'],
});
const errors = [];
const newPage = async (w, h, mobile = false) => {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(URL, { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(700);
  return page;
};

const activeSlide = (page) =>
  page.evaluate(() => [...document.querySelectorAll('.hero-slide')].findIndex((s) => s.classList.contains('is-active')));

// ------------------------------------------------------------------ desktop
{
  const page = await newPage(1440, 900);

  const init = await page.evaluate(() => ({
    slides: document.querySelectorAll('.hero-slide').length,
    cards: document.querySelectorAll('.product-card').length,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    badgeHidden: document.querySelector('#compare-badge').hidden,
    font: getComputedStyle(document.body).fontFamily,
  }));
  check('hero has five slides', init.slides === 5, String(init.slides));
  check('collection has 13 devices', init.cards === 13, String(init.cards));
  check('no horizontal overflow at 1440', init.overflow <= 0, `${init.overflow}px`);
  check('compare badge starts hidden', init.badgeHidden === true);

  // autoplay without any interaction
  await sleep(8600);
  const auto = await activeSlide(page);
  check('hero autoplays to slide 2', auto === 1, `active=${auto}`);

  // manual navigation
  await page.evaluate(() => document.querySelector('[data-hero-next]').click());
  await sleep(1450);
  check('next arrow advances hero', (await activeSlide(page)) === 2);
  await page.evaluate(() => document.querySelector('[data-hero-prev]').click());
  await sleep(1450);
  check('prev arrow rewinds hero', (await activeSlide(page)) === 1);

  // swatches: MacBook is active now
  await page.click('.hero-slide.is-active [data-finish="silver"]');
  await sleep(500);
  const mb = await page.evaluate(() => {
    const s = document.querySelector('.hero-slide.is-active');
    return { src: s.querySelector('[data-art-main]').currentSrc, alt: s.querySelector('.art--macbook').classList.contains('is-alt') };
  });
  check('MacBook swatch switches art', mb.src.includes('macbook-air-silver') && mb.alt, mb.src);

  // iPhone swatch
  await page.evaluate(() => document.querySelector('[data-hero-next]').click());
  await sleep(1450);
  await page.evaluate(() => document.querySelector('[data-hero-next]').click());
  await sleep(1450);
  await page.evaluate(() => document.querySelector('[data-hero-next]').click());
  await sleep(1450);
  await page.evaluate(() => document.querySelector('[data-hero-next]').click());
  await sleep(1450);
  check('looping next returns to iPhone', (await activeSlide(page)) === 0);
  await page.click('.hero-slide.is-active [data-finish="glacier"]');
  await sleep(500);
  const ip = await page.evaluate(() => document.querySelector('.hero-slide.is-active [data-art-main]').currentSrc);
  check('iPhone swatch switches art', ip.includes('iphone-pro-glacier'), ip);

  // studio dark swatch + watch black swatch
  await page.evaluate(() => document.querySelector('[data-hero-next]').click());
  await sleep(1450);
  await page.evaluate(() => document.querySelector('[data-hero-next]').click());
  await sleep(1450);
  await page.click('.hero-slide.is-active [data-finish="graphite"]');
  await sleep(350);
  check('Mac Studio dark finish toggles', await page.evaluate(() => document.querySelector('.art--studio').classList.contains('is-dark')));
  await page.evaluate(() => document.querySelector('[data-hero-next]').click());
  await sleep(1450);
  await page.click('.hero-slide.is-active [data-finish="black"]');
  await sleep(500);
  const wb = await page.evaluate(() => {
    const s = document.querySelector('.hero-slide.is-active');
    return { on: s.querySelector('[data-watch-bg].is-on')?.dataset.watchBg, pressed: s.querySelector('.swatch.is-active')?.dataset.finish };
  });
  check('Watch swatch switches to black render', wb.on === 'black' && wb.pressed === 'black', JSON.stringify(wb));

  // filters
  await page.evaluate(() => document.querySelector('[data-goto-collection]').click());
  await sleep(900);
  for (const [filter, count, span] of [
    ['macbook', 4, '3'],
    ['mac-studio', 1, '6'],
    ['watch', 3, '2'],
    ['airpods', 2, '3'],
    ['all', 13, null],
  ]) {
    await page.evaluate((f) => document.querySelector(`.filter-chip[data-filter="${f}"]`).click(), filter);
    await sleep(650);
    const info = await page.evaluate(() => {
      const vis = [...document.querySelectorAll('.product-card')].filter((c) => !c.hidden);
      return { count: vis.length, spans: vis.map((c) => c.dataset.span), active: document.querySelector('.filter-chip.is-active').dataset.filter };
    });
    check(
      `filter "${filter}" shows ${count} cards with right spans`,
      info.count === count && info.active === filter && (span === null || info.spans.every((s) => s === span)),
      JSON.stringify(info),
    );
  }

  // favourites
  await page.evaluate(() => document.querySelector('[data-fav="iphone-18-pro"]').click());
  await sleep(250);
  check('favourite badge appears', await page.evaluate(() => !document.querySelector('#favorites-badge').hidden && document.querySelector('#favorites-badge').textContent === '1'));
  await page.click('#open-favorites');
  await sleep(500);
  check('favourites drawer opens with one item', await page.evaluate(() => document.querySelectorAll('#favorites-dialog .fav-item').length === 1));
  await page.click('#favorites-dialog [data-fav-compare="iphone-18-pro"]');
  await sleep(350);
  check('compare from favourites works', await page.evaluate(() => document.querySelector('#favorites-dialog [data-fav-compare="iphone-18-pro"]').classList.contains('is-active')));
  await page.click('#favorites-dialog [data-open-compare-from-fav]');
  await sleep(650);
  check('compare dialog opens with favourites', await page.evaluate(() => {
    const d = document.querySelector('#compare-dialog');
    return d.open && d.querySelectorAll('.cmp-table thead th.cmp-col').length >= 2;
  }));
  await page.click('#compare-dialog .modal-close');
  await sleep(300);

  // quick view
  await page.evaluate(() => document.querySelector('.product-card[data-id="mac-studio"] .card-hit').click());
  await sleep(600);
  check('Mac Studio quick view opens', await page.evaluate(() => document.querySelector('#quick-dialog').open && document.querySelector('#quick-title').textContent.includes('Mac Studio')));
  await page.click('#quick-dialog [data-quick-finish="graphite"]');
  await sleep(350);
  check('quick view finish switch works', await page.evaluate(() => document.querySelector('#quick-dialog .quick-img').classList.contains('is-dark')));
  await page.click('#quick-dialog [data-quick-fav="mac-studio"]');
  await sleep(250);
  check('save from quick view updates button', await page.evaluate(() => document.querySelector('#quick-dialog [data-quick-fav]').getAttribute('aria-pressed') === 'true'));
  await page.click('#quick-dialog .quick-close');
  await sleep(300);

  // compare table controls
  await page.click('#open-compare');
  await sleep(600);
  const cmpRows = await page.evaluate(() => document.querySelectorAll('#compare-dialog .cmp-table tbody tr').length);
  check('compare table has six spec rows', cmpRows === 6, String(cmpRows));
  await page.select('#cmp-select-0', 'mac-studio');
  await sleep(350);
  check('compare select swaps device', await page.evaluate(() => document.querySelector('#compare-dialog .cmp-product select').value === 'mac-studio'));
  await page.evaluate(() => document.querySelector('#compare-dialog [data-cmp-add]')?.click());
  await sleep(300);
  await page.evaluate(() => document.querySelector('#compare-dialog [data-cmp-clear]').click());
  await sleep(300);
  check('clear compare shows empty state', await page.evaluate(() => Boolean(document.querySelector('#compare-dialog .cmp-empty'))));
  await page.click('#compare-dialog [data-cmp-add]');
  await sleep(300);
  check('add device from empty state works', await page.evaluate(() => document.querySelectorAll('#compare-dialog .cmp-table thead th.cmp-col').length === 1));
  await page.click('#compare-dialog .modal-close');
  await sleep(300);

  // menu navigation
  await page.click('#open-menu');
  await sleep(500);
  check('menu opens', await page.evaluate(() => document.querySelector('#menu-dialog').open));
  await page.click('#menu-dialog [data-menu-category="watch"]');
  await sleep(1000);
  const menuState = await page.evaluate(() => ({
    open: document.querySelector('#menu-dialog').open,
    filter: document.querySelector('.filter-chip.is-active').dataset.filter,
    visible: [...document.querySelectorAll('.product-card')].filter((c) => !c.hidden).length,
    scrolled: document.querySelector('#collection').getBoundingClientRect().top < 120,
  }));
  check('menu category closes menu, filters and scrolls', !menuState.open && menuState.filter === 'watch' && menuState.visible === 3 && menuState.scrolled, JSON.stringify(menuState));

  // keyboard: Escape closes dialogs, hero arrows work
  await page.keyboard.press('Escape');
  await sleep(200);
  await page.close();
}

// ------------------------------------------------------------------ mobile
{
  const page = await newPage(390, 844, true);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(700);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('no horizontal overflow at 390', overflow <= 0, `${overflow}px`);
  const heroOverflow = await page.evaluate(() => {
    const h = document.querySelector('.hero');
    return [...h.querySelectorAll('.hero-slide.is-active .hero-title, .hero-slide.is-active .art')].map((e) => {
      const r = e.getBoundingClientRect();
      return { cls: e.className, l: Math.round(r.left), r: Math.round(r.right) };
    });
  });
  check('mobile hero art fits width', heroOverflow.every((x) => x.r <= 391), JSON.stringify(heroOverflow));

  // mobile menu -> iPhone category
  await page.click('#open-menu');
  await sleep(550);
  check('mobile menu opens', await page.evaluate(() => document.querySelector('#menu-dialog').open));
  await page.click('#menu-dialog [data-menu-category="iphone"]');
  await sleep(950);
  check('mobile menu navigates to iPhone filter', await page.evaluate(() => document.querySelector('.filter-chip.is-active').dataset.filter === 'iphone'));

  // filters horizontal scrollable and present
  const chips = await page.evaluate(() => {
    const f = document.querySelector('.filters');
    return { scrollable: f.scrollWidth > f.clientWidth + 2, count: f.querySelectorAll('.filter-chip').length };
  });
  check('mobile filters are swipeable pills', chips.scrollable && chips.count === 6, JSON.stringify(chips));

  // macro rail
  const rail = await page.evaluate(() => {
    const m = document.querySelector('.macro');
    return { scrollable: m.scrollWidth > m.clientWidth + 10, tiles: m.querySelectorAll('.macro-tile').length };
  });
  check('mobile macro is a horizontal snap rail', rail.scrollable && rail.tiles === 3, JSON.stringify(rail));

  // quick sheet
  await page.evaluate(() => document.querySelector('.product-card[data-id="iphone-18-pro"] .card-hit').click());
  await sleep(650);
  const quick = await page.evaluate(() => {
    const d = document.querySelector('#quick-dialog');
    const r = d.getBoundingClientRect();
    return { open: d.open, l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), vw: innerWidth, vh: innerHeight };
  });
  check('mobile quick view is a bottom sheet inside viewport', quick.open && quick.l >= 0 && quick.r <= quick.vw && quick.t >= 0 && quick.b <= quick.vh + 1, JSON.stringify(quick));
  await page.click('#quick-dialog .quick-close');
  await sleep(300);

  // compare opens and scrolls inside its own region
  await page.click('#open-compare');
  await sleep(650);
  const cmp = await page.evaluate(() => {
    const d = document.querySelector('#compare-dialog');
    const s = d.querySelector('.cmp-scroll');
    return { open: d.open, tableScroll: s ? s.scrollWidth > s.clientWidth + 10 : false, swipeHint: s ? getComputedStyle(d.querySelector('.cmp-swipe')).display !== 'none' : false };
  });
  check('mobile compare is a scrollable table with hint', cmp.open && cmp.tableScroll && cmp.swipeHint, JSON.stringify(cmp));
  await page.click('#compare-dialog .modal-close');
  await sleep(300);

  // favourites empty -> collection
  await page.click('#open-favorites');
  await sleep(500);
  const fav = await page.evaluate(() => ({ open: document.querySelector('#favorites-dialog').open, empty: Boolean(document.querySelector('#favorites-dialog .fav-empty')) }));
  check('favourites drawer opens on mobile', fav.open, JSON.stringify(fav));
  await page.keyboard.press('Escape');
  await sleep(250);
  check('Escape closes favourites', await page.evaluate(() => !document.querySelector('#favorites-dialog').open));

  await page.close();
}

await browser.close();
check('no console or page errors', errors.length === 0, errors.join(' | '));
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) {
  console.log(failed.map((f) => ` - ${f.name}: ${f.detail}`).join('\n'));
  process.exitCode = 1;
}
