// 짝 맞추기: 잘하면 8장으로, 어려우면 6장으로. 카드가 화면을 넘지 않아요.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.BASE || 'http://localhost:8123';
const SHOTS = process.env.SHOTS;
(async () => {
  const browser = await chromium.launch();
  const open = async (width, height, state = {}) => {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on('pageerror', (e) => { throw e; });
    await page.addInitScript((s) => { if (!localStorage.getItem('dino-words-v1')) localStorage.setItem('dino-words-v1', JSON.stringify(s)); }, { stars: 40, sound: false, music: false, ...state });
    await page.goto(`${BASE}/#/hangul/match`, { timeout: 20000 });
    await page.waitForSelector('.mcard');
    return page;
  };
  const inside = (page) => page.evaluate(() => [...document.querySelectorAll('.mcard, .match-status')].every((c) => { const b = c.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight; }));
  // 카드 뒷면의 그림을 미리 보고 짝을 맞춰요
  const solve = async (page) => {
    const pics = await page.$$eval('.mcard .mcard-pic', (p) => p.map((x) => x.textContent.trim() || (x.querySelector('svg')?.getAttribute('aria-label') ?? '') + (x.querySelector('.dino')?.getAttribute('class') ?? '')));
    const used = new Set();
    for (let i = 0; i < pics.length; i++) {
      if (used.has(i)) continue;
      const j = pics.findIndex((p, k) => k > i && !used.has(k) && p === pics[i]);
      used.add(i).add(j);
      await page.locator('.mcard').nth(i).click(); await page.locator('.mcard').nth(j).click();
      await page.waitForFunction((n) => document.querySelectorAll('.mcard.is-found').length === n || document.querySelector('.quiz-end'), used.size, { timeout: 4000 });
    }
    await page.waitForSelector('.quiz-end', { timeout: 6000 });
  };
  await Promise.all([
    (async () => {
      const page = await open(1180, 820);
      assert.equal(await page.locator('.mcard').count(), 6);
      await solve(page);
      assert.match(await page.locator('.quiz-end').textContent(), /네 짝/);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/m1.png` });
      await page.click('[data-again]');
      assert.equal(await page.locator('.mcard').count(), 8);
      await page.waitForTimeout(500);
      assert.ok(await inside(page));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/m2.png` });
      await solve(page);
      console.log('PASS match grows'); await page.close();
    })(),
    ...[[820, 1180, 8], [1024, 768, 8], [390, 844, 6]].map(async ([w, h, n]) => {
      const page = await open(w, h, { matchPairs: 4 });
      assert.equal(await page.locator('.mcard').count(), n, `${w}x${h}`);
      await page.waitForTimeout(500);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/m${w}.png` });
      assert.ok(await inside(page), `${w}x${h}`);
      console.log(`PASS match fits ${w}x${h}`); await page.close();
    }),
  ]);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
