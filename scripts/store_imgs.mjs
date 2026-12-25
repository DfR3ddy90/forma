import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const [url, out] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: '/data/user/0/ai.antigem/files/usr/bin/chromium-browser', headless: true, args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'] });
const page = await browser.newPage(); await page.setViewport({width:1440,height:1000});
await page.goto(url, {waitUntil:'domcontentloaded', timeout:60000}).catch(e=>console.error('goto',e.message));
await new Promise(r=>setTimeout(r,11000));
const imgs = await page.evaluate(()=>[...document.querySelectorAll('img')].map(i=>{const s=i.currentSrc||i.src;return s&&!s.startsWith('data:')?{src:s,alt:i.alt||'',w:i.naturalWidth,h:i.naturalHeight}:null}).filter(Boolean));
// also CSS bg images
const bgs = await page.evaluate(()=>[...document.querySelectorAll('*')].map(e=>getComputedStyle(e).backgroundImage).filter(b=>b&&b!=='none'&&b.includes('url(')).map(b=>b.match(/url\("?([^")]+)/)?.[1]).filter(Boolean));
const result={url,title:await page.title(),imgs,bgs:[...new Set(bgs)]};
fs.writeFileSync(out, JSON.stringify(result,null,1));
console.log(result.title, 'imgs', imgs.length, 'bgs', result.bgs.length);
await browser.close();
