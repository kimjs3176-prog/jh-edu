// Exercised on genuine browser layout for both buttons and pointer gestures.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const url = new URL(process.env.APP_URL || 'http://localhost:8123/');
url.hash = '/english';

async function swipe(page, x1, x2, dy) {
  const surface = page.locator('.english-spread:not(.english-turn)');
  const rect = await surface.boundingBox();
  const y = rect.y + rect.height * 0.25;
  await page.mouse.move(rect.x + rect.width * x1, y);
  await page.mouse.down();
  await page.mouse.move(rect.x + rect.width * x2, y + dy, { steps: 8 });
  await page.mouse.up();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
  try {
    for (const config of [
      { viewport: { width: 390, height: 760 }, reducedMotion: 'no-preference' },
      { viewport: { width: 1180, height: 820 }, reducedMotion: 'reduce' },
    ]) {
      const p = await browser.newPage(config);
      await p.goto(url.href, { waitUntil: 'domcontentloaded' });
      const current = p.locator('.english-spread:not(.english-turn)');
      const art = () => current.locator('img').getAttribute('src');
      const image = current.locator('img');
      await image.waitFor();
      assert.match(await art(), /dino-1\.webp$/);
      await swipe(p, .79, .26, 0);
      assert.match(await art(), /dino-2\.webp$/);
      if (config.reducedMotion === 'reduce') assert.equal(await p.locator('.english-turn').count(), 0);
      else {
        assert.equal(await p.locator('.english-turn').count(), 1);
        await p.locator('.english-turn').waitFor({ state: 'detached' });
      }
      await p.keyboard.press('ArrowLeft');
      assert.match(await art(), /dino-1\.webp$/);
      await swipe(p, .50, .48, 75);
      assert.match(await art(), /dino-1\.webp$/);
      await swipe(p, .23, .78, 0);
      assert.match(await art(), /dino-1\.webp$/);
      for (const [level, count] of [['dino', 4], ['truck', 5], ['explore', 5]]) {
        await p.locator(`[data-level="${level}"]`).click();
        for (let i = 1; i <= count; i++) {
          assert.match(await art(), new RegExp(`${level}-${i}\\.webp$`));
          const loaded = await image.evaluate((img) => img.decode().then(() => img.naturalWidth));
          assert.ok(loaded >= 350);
          assert.ok(await current.locator('.english-line[lang="en"]').textContent());
          assert.ok(await current.locator('.english-translation[lang="ko"]').textContent());
          if (i < count) await p.locator('[data-page="1"]').click();
        }
        await p.locator('[data-page="1"]').click();
        await p.locator('[data-answer]').first().waitFor();
      }
      const overflow = await p.locator('.screen.english').evaluate((e) => e.scrollWidth > e.clientWidth);
      assert.equal(overflow, false);
      console.log(`PASS ${config.viewport.width} English turns and all 14 illustrated pages`);
      await p.close();
    }
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
