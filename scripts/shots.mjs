/**
 * Visual QA helper: captures the key views of Forma at desktop and mobile sizes.
 * Usage: pnpm preview   (in another terminal), then: pnpm shots
 */
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const URL = process.env.FORMA_URL || 'http://127.0.0.1:4173/';
const OUT = process.env.SHOTS_DIR || path.join(process.env.TMPDIR || '/tmp', 'forma_shots');
const CHROME =
  process.env.CHROME_PATH || '/data/user/0/ai.antigem/files/usr/bin/chromium-browser';

fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'],
});

const errors = [];
async function newPage(width, height, mobile = false) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`[console ${width}] ${m.text()}`);
  });
  page.on('pageerror', (e) => errors.push(`[pageerror ${width}] ${e.message}`));
  await page.goto(URL, { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(1000);
  return page;
}

async function scrollTo(page, sel, offset = 0) {
  await page.evaluate(
    (s, off) => {
      const el = document.querySelector(s);
      if (!el) return;
      const y = el.getBoundingClientRect().top + window.scrollY + off;
      window.scrollTo({ top: y, behavior: 'instant' });
    },
    sel,
    offset,
  );
  await sleep(900);
}

const shot = async (page, name) => {
  await page.screenshot({ path: path.join(OUT, name), type: 'jpeg', quality: 86 });
  console.log('shot', name);
};

// ---------------------------------------------------------------- desktop
{
  const page = await newPage(1440, 900);
  await shot(page, 'd_01_hero_iphone.jpg');
  // advance hero with the next button for a clean state and inspect MacBook
  await page.evaluate(() => document.querySelector('[data-hero-next]').click());
  await sleep(3000);
  await shot(page, 'd_02_hero_macbook.jpg');
  await page.evaluate(() => document.querySelector('[data-hero-next]').click());
  await sleep(1900);
  await shot(page, 'd_03_hero_studio_rear.jpg');
  await sleep(1500);
  await shot(page, 'd_03_hero_studio_top.jpg');
  await page.evaluate(() => document.querySelector('[data-hero-next]').click());
  await sleep(3000);
  await shot(page, 'd_04_hero_watch.jpg');
  await page.evaluate(() => document.querySelector('[data-hero-next]').click());
  await sleep(2900);
  await shot(page, 'd_05_hero_airpods.jpg');

  await scrollTo(page, '.macro', 20);
  await sleep(500);
  await shot(page, 'd_06_macro.jpg');

  await scrollTo(page, '#collection', -64);
  await shot(page, 'd_07_collection_top.jpg');
  await scrollTo(page, '#collection', 480);
  await shot(page, 'd_08_collection_mid.jpg');
  await scrollTo(page, '#collection', 1050);
  await shot(page, 'd_09_collection_end.jpg');

  await scrollTo(page, '.side', 60);
  await shot(page, 'd_10_side.jpg');
  await scrollTo(page, '.site-footer', -420);
  await shot(page, 'd_11_footer.jpg');

  // quick view
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await sleep(300);
  await page.click('.macro-tile[data-open-product="iphone-18-pro"]');
  await sleep(700);
  await shot(page, 'd_12_quick.jpg');
  await page.click('#quick-dialog [data-close-dialog]');
  await sleep(300);

  // favorites: favourite two cards then open drawer
  await scrollTo(page, '#collection', -64);
  await page.click('[data-fav="iphone-18-pro"]');
  await page.click('[data-fav="macbook-air-15"]');
  await page.click('[data-fav="apple-watch-ultra-4"]');
  await page.click('#open-favorites');
  await sleep(700);
  await shot(page, 'd_13_favorites.jpg');
  await page.click('#favorites-dialog [data-close-dialog]');
  await sleep(300);

  // compare
  await page.click('#open-compare');
  await sleep(700);
  await shot(page, 'd_14_compare.jpg');
  await page.click('#compare-dialog [data-close-dialog]');
  await sleep(300);

  // menu
  await page.click('#open-menu');
  await sleep(700);
  await shot(page, 'd_15_menu.jpg');
  await page.click('#menu-dialog [data-close-dialog]');
  await sleep(300);

  // filtered collection
  await scrollTo(page, '#collection', -64);
  await page.click('[data-filter="macbook"]');
  await sleep(800);
  await shot(page, 'd_16_filter_macbook.jpg');
  await page.click('[data-filter="mac-studio"]');
  await sleep(800);
  await shot(page, 'd_17_filter_studio.jpg');
  await page.close();
}

// ---------------------------------------------------------------- mobile
{
  const page = await newPage(390, 844, true);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(900);
  await shot(page, 'm_01_hero.jpg');
  await scrollTo(page, '.macro', 10);
  await shot(page, 'm_02_macro.jpg');
  await scrollTo(page, '#collection', -58);
  await shot(page, 'm_03_collection.jpg');
  await scrollTo(page, '.side', 0);
  await shot(page, 'm_04_side.jpg');
  await scrollTo(page, '.site-footer', -600);
  await shot(page, 'm_05_footer.jpg');

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await sleep(200);
  await page.click('#open-menu');
  await sleep(700);
  await shot(page, 'm_06_menu.jpg');
  await page.click('#menu-dialog [data-close-dialog]');
  await sleep(300);

  await scrollTo(page, '#collection', -58);
  await page.click('.product-card[data-id="iphone-18-pro"] .card-hit');
  await sleep(700);
  await shot(page, 'm_07_quick.jpg');
  await page.click('#quick-dialog [data-close-dialog]');
  await sleep(300);

  await page.click('#open-compare');
  await sleep(700);
  await shot(page, 'm_08_compare.jpg');
  await page.close();
}

await browser.close();
if (errors.length) {
  console.log('\nERRORS:\n' + errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('\nNo console or page errors.');
}
