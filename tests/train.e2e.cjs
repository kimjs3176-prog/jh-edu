// 숫자 기차: 빈칸에 맞는 수는 하나뿐이고, 틀리면 앞에서부터 세어 빈칸에서 멈춰요. 다섯 문제를 마치면 도착해요.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.BASE || 'http://localhost:8123';
const SHOTS = process.env.SHOTS;
(async () => {
  const browser = await chromium.launch();
  const run = async (w, h, theme, level) => {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    page.on('pageerror', (e) => { throw e; });
    await page.addInitScript((s) => { if (!localStorage.getItem('dino-words-v1')) localStorage.setItem('dino-words-v1', JSON.stringify(s)); }, { theme, sound: false, music: false, levels: { order: level } });
    await page.goto(`${BASE}/#/numbers/order`, { timeout: 20000 });
    let before = '';
    for (let q = 0; q < 5; q++) {
      await page.waitForFunction((b) => { const t = document.querySelector('.train'); return t && !t.classList.contains('is-going') && document.querySelector('.train-car.is-hole') && document.querySelector('.train').dataset.done !== b; }, before, { timeout: 8000 });
      await page.waitForTimeout(250);
      const label = await page.locator('.train').getAttribute('aria-label');
      const seq = label.split(', ').map((x) => +x || null), hole = seq.indexOf(null);
      const dir = Math.sign(seq[hole ? 0 : 1] - seq[hole === 1 || hole === 0 ? 2 : 1]) || 1;
      const answer = hole ? seq[hole - 1] - dir : seq[1] + dir;
      assert.ok(seq.filter(Boolean).every((n) => n >= 1 && n <= 10), label);
      const opts = (await page.locator('.opt-num').allTextContents()).map(Number);
      assert.equal(new Set(opts).size, 3); assert.equal(opts.filter((o) => o === answer).length, 1, `${label} ${opts}`);
      assert.ok(opts.every((o) => o === answer || !seq.includes(o)));
      const inside = await page.evaluate(() => { const s = document.querySelector('.trip-slot').getBoundingClientRect(); return [...document.querySelectorAll('.train, .train-car, .opt')].map((e) => [e.className, e.getBoundingClientRect()]).filter(([, b]) => b.left < s.left - 6 || b.right > s.right + 6 || b.bottom > s.bottom + 1 || b.width < b.height * .8).map(([c, b]) => `${c} ${[b.left, b.right, b.bottom, s.left, s.right, s.bottom].map(Math.round)}`); });
      assert.deepEqual(inside, [], `${w}x${h} ${q}`);
      if (SHOTS && q === 0) await page.screenshot({ path: `${SHOTS}/tr${w}a.png` });
      if (q === 1) {
        await page.locator('.opt').nth(opts.findIndex((o) => o !== answer)).click();
        await page.waitForSelector('.train-car.is-hole.is-lit', { timeout: 9000 });
        if (SHOTS) await page.screenshot({ path: `${SHOTS}/tr${w}b.png` });
      }
      await page.evaluate(() => { document.querySelector('.train').dataset.done = 'x'; });
      before = 'x';
      await page.locator('.opt').nth(opts.indexOf(answer)).click();
      assert.equal(await page.locator('.train-car.is-filled b').textContent(), String(answer));
      if (SHOTS && q === 1) { await page.waitForTimeout(400); await page.screenshot({ path: `${SHOTS}/tr${w}c.png` }); }
    }
    await page.waitForSelector('.trip-end:not([hidden])', { timeout: 6000 });
    const s = await page.evaluate(() => JSON.parse(localStorage.getItem('dino-words-v1')));
    assert.equal(s.stars, 5); assert.equal(s.levels.order, Math.min(2, level + 1));
    console.log(`PASS number train ${theme} ${w}x${h}`);
    await page.close();
  };
  await Promise.all([run(1180, 820, 'dino', 2), run(820, 1180, 'truck', 1), run(390, 844, 'dino', 0)]);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
