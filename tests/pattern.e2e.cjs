// 다음은 누구?: 단계마다 규칙이 맞고, 틀리면 빈칸까지 다시 보여 주고, 다섯 문제를 마치면 도착해요
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.BASE || 'http://localhost:8123';
const SHOTS = process.env.SHOTS;
(async () => {
  const browser = await chromium.launch();
  const run = async (w, h, theme, level) => {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    page.on('pageerror', (e) => { throw e; });
    await page.addInitScript((s) => { if (!localStorage.getItem('dino-words-v1')) localStorage.setItem('dino-words-v1', JSON.stringify(s)); }, { theme, stars: 0, sound: false, music: false, levels: { pattern: level } });
    await page.goto(`${BASE}/#/baby/next`, { timeout: 20000 });
    for (let q = 0; q < 5; q++) {
      await page.waitForSelector('.pattern-cell.is-hole', { timeout: 8000 });
      const row = (await page.locator('.pattern').getAttribute('aria-label')).split(', ').slice(0, -1);
      // 가장 짧은 되풀이 단위를 찾아 다음 친구를 스스로 풀어요
      const size = [2, 3].find((n) => row.every((x, i) => i < n || x === row[i - n]));
      assert.ok(size, row.join());
      const answer = row[row.length - size];
      const opts = await page.locator('.pattern-opts .find-opt').evaluateAll((b) => b.map((x) => x.getAttribute('aria-label')));
      assert.equal(opts.filter((o) => o === answer).length, 1); assert.equal(new Set(opts).size, opts.length);
      if (q && level === 2) assert.equal(opts.length, 3);
      await page.waitForTimeout(400);
      const out = await page.evaluate(() => { const s = document.querySelector('.trip-slot').getBoundingClientRect(); return [...document.querySelectorAll('.pattern, .find-opt')].map((e) => e.getBoundingClientRect()).filter((b) => b.left < s.left - 6 || b.right > s.right + 6 || b.bottom > s.bottom + 6 || b.width < 80).map((b) => [b.left, b.right, b.bottom, s.right, s.bottom].map(Math.round).join()); });
      assert.deepEqual(out, [], `${w}x${h}`);
      if (q === 1) {
        if (SHOTS) await page.screenshot({ path: `${SHOTS}/pt${w}a.png` });
        await page.locator('.find-opt').nth(opts.findIndex((o) => o !== answer)).click();
        await page.waitForSelector('.pattern-cell.is-hole.is-lit', { timeout: 9000 });
      }
      await page.locator('.find-opt').nth(opts.indexOf(answer)).click();
      assert.equal(await page.locator('.pattern-cell.is-filled').count(), 1);
      if (SHOTS && q === 1) { await page.waitForTimeout(300); await page.screenshot({ path: `${SHOTS}/pt${w}b.png` }); }
    }
    await page.waitForSelector('.trip-end:not([hidden])', { timeout: 6000 });
    const s = await page.evaluate(() => JSON.parse(localStorage.getItem('dino-words-v1')));
    assert.equal(s.stars, 5); assert.equal(s.levels.pattern, Math.min(2, level + 1));
    console.log(`PASS pattern ${theme} ${w}x${h}`);
    await page.close();
  };
  await Promise.all([run(1180, 820, 'dino', 2), run(820, 1180, 'truck', 1), run(390, 844, 'dino', 0)]);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
