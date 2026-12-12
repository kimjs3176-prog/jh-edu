const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const url = process.env.APP_URL || 'http://localhost:8123/';

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
  try {
    for (const viewport of [{ width: 390, height: 720 }, { width: 1024, height: 600 }]) {
      const p = await browser.newPage({ viewport, reducedMotion: 'reduce' });
      await p.addInitScript(() => {
        if (!localStorage.getItem('dino-words-v1')) {
          localStorage.setItem('dino-words-v1', JSON.stringify({ sound: false, stars: 23 }));
        }
      });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      await p.goto(url, { waitUntil: 'domcontentloaded' });
      await p.getByRole('link', { name: /영어 그림책/ }).click();
      const current = p.locator('.screen.english:not([inert])');
      const story = current.locator('.english-line');
      const select = (lvl) => current.locator(`[data-level="${lvl}"]`).click();
      const mode = (kind) => current.locator(`[data-mode="${kind}"]`).click();
      const next = () => current.locator('[data-page="1"]').click();
      await story.waitFor();
      assert.match(await story.textContent(), /Here is a leaf/);
      await next();
      assert.match(await story.textContent(), /Here is a rock/);
      await mode('words');
      assert.equal(await current.locator('[data-word]').count(), 8);
      await mode('practice');
      assert.equal(await current.locator('[data-answer]').count(), 2);
      await current.getByRole('button', { name: '나뭇잎, leaf', exact: true }).click();
      await current.locator('[data-next-practice]').waitFor();
      assert.match(await current.locator('.english-feedback').textContent(), /나뭇잎.*leaf/);
      await select('truck');
      assert.equal(await p.locator('html').getAttribute('data-theme'), 'truck');
      assert.match(await story.textContent(), /helmet/);
      await mode('words');
      assert.equal(await current.locator('[data-word]').count(), 12);
      await mode('practice');
      assert.equal(await current.locator('[data-answer]').count(), 3);
      assert.equal(await story.textContent(), 'helmet');
      assert.equal(await current.locator('.english-translation').textContent(), '안전모');
      await select('explore');
      await mode('practice');
      assert.match(await current.locator('.english-question').textContent(), /after the rain.*비가 그친 뒤/);
      await current.getByRole('button', { name: '무지개, rainbow', exact: true }).click();
      await current.locator('[data-next-practice]').waitFor();
      await p.reload({ waitUntil: 'domcontentloaded' });
      await current.locator('[data-level="explore"][aria-pressed="true"]').waitFor();
      // 그림 퀴즈도 다른 놀이처럼 맞히면 별 하나: 두 번 맞혔으니 23 → 25, 새로 고쳐도 그대로예요
      assert.equal(await current.locator('[data-stars]').textContent(), '25');
      const overflow = await current.evaluate((e) => e.scrollWidth > e.clientWidth);
      assert.equal(overflow, false);
      assert.deepEqual(errors, []);
      console.log(`PASS English book ${viewport.width}x${viewport.height}`);
      await p.close();
    }
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
