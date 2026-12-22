// 같이 세기: 틀리면 하나씩 번호를 붙여 세어 주고, 맞히면 멈춰요. 글자 기록도 확인해요.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.BASE || 'http://localhost:8123';
const SHOTS = process.env.SHOTS;
(async () => {
  const browser = await chromium.launch();
  const open = async (route, state = {}) => {
    const page = await browser.newPage({ viewport: { width: 1180, height: 820 } });
    page.on('pageerror', (e) => { throw e; });
    await page.addInitScript((s) => localStorage.setItem('dino-words-v1', JSON.stringify(s)), { stars: 40, sound: false, music: false, ...state });
    await page.goto(`${BASE}/#/${route}`, { timeout: 20000 });
    return page;
  };
  const badges = (page, sel) => page.locator(`${sel} .count-badge`).allTextContents();
  const seq = (n) => Array.from({ length: n }, (_, i) => `${i + 1}`);

  await Promise.all([
    (async () => {
      const page = await open('numbers/count');
      const dinos = page.locator('.count-field .count-dino');
      const n = await dinos.count();
      // 아이가 직접 짚은 순서대로 번호가 붙어요
      await dinos.nth(n - 1).click();
      assert.deepEqual(await badges(page, '.count-field'), ['1']);
      const wrong = await page.$$eval('.opt', (o, k) => o.findIndex((b) => b.querySelector('.opt-num').textContent !== `${k}`), n);
      await page.locator('.opt').nth(wrong).click();
      await page.waitForFunction((k) => document.querySelectorAll('.count-field .count-badge').length === k, n, { timeout: 15000 });
      assert.deepEqual(await badges(page, '.count-field'), seq(n));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/count.png` });
      await page.locator('.opt', { has: page.locator(`.opt-num:text-is("${n}")`) }).click();
      await page.waitForSelector('.opt.is-right');
      console.log('PASS count along'); await page.close();
    })(),
    (async () => {
      const page = await open('numbers/more');
      const sides = await page.$$eval('.more-side', (s) => s.map((x) => x.querySelectorAll('.count-dino').length));
      await page.locator('.more-side').nth(sides[0] < sides[1] ? 0 : 1).click();
      await page.waitForFunction((k) => document.querySelectorAll('.more-side .count-badge').length === k, sides[0] + sides[1], { timeout: 15000 });
      assert.deepEqual(await badges(page, '.more-side:nth-child(2)'), seq(sides[1]));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/more.png` });
      console.log('PASS compare by counting'); await page.close();
    })(),
    (async () => {
      const page = await open('numbers/math');
      const ans = await page.locator('.math-eq .count-dino:not(.is-gone)').count();
      const wrong = await page.$$eval('.opt', (o, k) => o.findIndex((b) => b.querySelector('.opt-num').textContent !== `${k}`), ans);
      await page.locator('.opt').nth(wrong).click();
      await page.waitForSelector('.math-eq .count-badge', { timeout: 6000 });
      if (SHOTS) { await page.waitForTimeout(2500); await page.screenshot({ path: `${SHOTS}/math.png` }); }
      await page.locator('.opt', { has: page.locator(`.opt-num:text-is("${ans}")`) }).click();
      const held = (await badges(page, '.math-eq')).length;
      await page.waitForTimeout(1200);
      assert.equal((await badges(page, '.math-eq')).length, held, '맞히면 세기를 멈춰요');
      console.log('PASS add by counting'); await page.close();
    })(),
    (async () => {
      const page = await open('abc/find', { sound: true });
      await page.waitForSelector('.abc-opt');
      while (!(await page.locator('.abc-opt.is-right').count())) { await page.locator('.abc-opt:not(:disabled)').first().click(); await page.waitForTimeout(120); }
      const keys = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('dino-words-v1')).mastery));
      assert.equal(keys.length, 1); assert.match(keys[0], /^abc:[A-Z]$/);
      console.log('PASS letters are remembered'); await page.close();
    })(),
  ]);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
