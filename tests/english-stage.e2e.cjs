// 영어 그림 퀴즈: 세 단계 모두 답 그림이 크고, 맞힌 뒤에도 잘리지 않아요
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.BASE || 'http://localhost:8123';
const SHOTS = process.env.SHOTS;
(async () => {
  const browser = await chromium.launch();
  const run = async (level, sound, [w, h]) => {
    const tag = `${level} ${sound ? 'sound' : 'quiet'} ${w}x${h}`;
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    page.on('pageerror', (e) => { throw e; });
    await page.addInitScript((s) => localStorage.setItem('dino-words-v1', JSON.stringify(s)), { stars: 40, sound, music: false });
    await page.goto(`${BASE}/#/english`, { timeout: 20000 });
    await page.locator('[data-level]').nth(level).click();
    await page.click('[data-mode=practice]');
    await page.waitForSelector('.english-options button');
    await page.waitForTimeout(500);
    const measure = () => page.evaluate(() => {
      const slot = document.querySelector('.trip-slot'), box = slot.getBoundingClientRect();
      const r = [...document.querySelectorAll('.english-options button')].map((b) => b.getBoundingClientRect());
      return { small: Math.min(...r.map((b) => Math.min(b.width, b.height))), zoom: +(slot.style.zoom || 1),
        inside: r.every((b) => b.left >= box.left - 1 && b.right <= box.right + 1 && b.top >= box.top - 1 && b.bottom <= box.bottom + 1) };
    });
    const first = await measure();
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/e${level}${sound ? 's' : 'q'}${w}a.png` });
    while (!(await page.locator('.english-options .is-right').count())) await page.locator('.english-options button:not(:disabled)').first().click();
    await page.waitForTimeout(400);
    const after = await measure();
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/e${level}${sound ? 's' : 'q'}${w}b.png` });
    assert.ok(first.inside && after.inside, `${tag} ${JSON.stringify([first, after])}`);
    if (w > h) assert.ok(first.small >= 120 && after.small >= 120, `${tag} ${JSON.stringify([first, after])}`);
    console.log(`PASS english stage ${tag} ${Math.round(first.small)}px`);
    await page.close();
  };
  const jobs = [0, 1, 2].flatMap((l) => [[l, true, [1180, 820]], [l, false, [1024, 768]]]).concat([[1, true, [820, 1180]]]);
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await run(...jobs.shift()); }));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
