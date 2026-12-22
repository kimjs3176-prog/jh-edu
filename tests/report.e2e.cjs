// 부모님용 '아이의 배움': 기록이 맞게 보이고, 잠금 중에는 보이지 않아요
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.BASE || 'http://localhost:8123';
const SHOTS = process.env.SHOTS;
const r = (box) => ({ box, due: Date.now(), seen: 1 });
const FULL = { 'han:ㄱ': r(2), 'han:ㄴ': r(1), 'han:ㅎ': r(0), 'abc:A': r(1), 'abc:Q': r(0), 'num:3': r(1), 'num:7': r(0), Volcano: r(3) };

(async () => {
  const browser = await chromium.launch();
  const open = async (state, width = 1180, height = 820) => {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on('pageerror', (e) => { throw e; });
    await page.addInitScript((s) => localStorage.setItem('dino-words-v1', JSON.stringify(s)), { stars: 40, sound: true, music: false, ...state });
    await page.goto(`${BASE}/`, { timeout: 20000 });
    await page.waitForSelector('[data-lock]');
    return page;
  };
  const fits = (page) => page.evaluate(() => { const s = document.querySelector('.sheet'), b = s.getBoundingClientRect(); return s.scrollWidth <= s.clientWidth && s.scrollHeight <= s.clientHeight + 1 && b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight; });
  await Promise.all([
    (async () => {
      const page = await open({ mastery: FULL });
      await page.click('[data-report]');
      await page.waitForSelector('.sheet-wrap.is-open .report');
      await page.waitForTimeout(400);
      assert.deepEqual(await page.locator('.report-n b').allTextContents(), ['2', '1', '1', '1']);
      assert.deepEqual(await page.locator('.report-chip').allTextContents(), ['ㅎ', 'Q', '7']);
      assert.ok(await fits(page));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/rep1.png` });
      await page.locator('.report-chip').first().click();
      await page.click('.report .btn-pill');
      await page.waitForFunction(() => location.hash === '#/numbers/count' && !document.querySelector('.sheet-wrap'));
      console.log('PASS report'); await page.close();
    })(),
    (async () => {
      const page = await open({}, 820, 1180);
      await page.click('[data-report]');
      await page.waitForSelector('.sheet-wrap.is-open .report');
      await page.waitForTimeout(400);
      assert.equal(await page.locator('.report-chip').count(), 0);
      assert.match(await page.locator('.report-tip').textContent(), /기록이 쌓여요/);
      assert.ok(await fits(page));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/rep2.png` });
      console.log('PASS empty report'); await page.close();
    })(),
    (async () => {
      const page = await open({ mastery: FULL }, 800, 360);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/rep3.png` });
      const over = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      assert.equal(over, false);
      await page.click('[data-lock]');
      await page.waitForTimeout(300);
      assert.equal(await page.locator('[data-report]').isVisible(), false);
      console.log('PASS hidden while locked'); await page.close();
    })(),
  ]);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
