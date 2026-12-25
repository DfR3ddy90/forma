import puppeteer from 'puppeteer-core';
const url = process.argv[2];
const browser = await puppeteer.launch({ executablePath: '/data/user/0/ai.antigem/files/usr/bin/chromium-browser', headless: true, args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'] });
const page = await browser.newPage(); await page.setViewport({ width: 1440, height: 900 });
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(e => console.error('goto', e.message));
await new Promise(r => setTimeout(r, 8000));
const data = await page.evaluate(() => [...document.querySelectorAll('select')].map(s => ({name:s.name||s.id||s.className, opts:[...s.options].map(o=>[o.value,o.textContent.trim()])})));
console.log(JSON.stringify(data,null,1).slice(0,6000));
await browser.close();
