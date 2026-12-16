const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = (process.env.APP_URL || 'http://localhost:8123/') + '#/grow';
const saveKey = 'dino-words-v1';
(async() => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox','--disable-dev-shm-usage'] } : {});
  try {
    for (const [width, height, reducedMotion] of [[320,640,'no-preference'],[740,360,'reduce']]) {
      const page = await browser.newPage({ viewport: { width,height }, reducedMotion, hasTouch: true });
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(({ saveKey }) => {
        if (!localStorage.getItem(saveKey)) localStorage.setItem(saveKey, JSON.stringify({
          theme:'truck', stars:7, sound:false, build:{ kind:'dump', care:3, workStep:2, start:7, t:Date.now() }
        }));
      }, { saveKey });
      await page.goto(base);
      const button = page.locator('.build-inside-trigger');
      await button.focus();
      const state = await page.evaluate(k => localStorage.getItem(k), saveKey);
      await page.keyboard.press('Enter');
      await page.waitForSelector('.build-inside[open]');
      const current = () => page.locator('.inside-copy strong .bi-en').innerText();
      assert.equal(await current(), 'Beam');
      assert.equal(await page.locator('[data-inside-part=beam]').evaluate(el => el === document.activeElement), true);
      assert.equal(await page.locator('.build-inside').evaluate(el => el.scrollWidth <= el.clientWidth + 1), true);
      await page.locator('[data-inside-part=column]').tap();
      assert.equal(await current(), 'Column');
      assert.equal(await page.locator('.is-part-selected[data-part=column]').count(),1);
      const roof = page.locator('.build-section-diagram [data-part=roof]');
      await roof.dispatchEvent('click');
      assert.equal(await current(), 'Roof');
      const weight = page.locator('.inside-weight');
      for (const [id,title] of [['roof','Roof and floor slab'],['beam','Beam'],['column','Column'],['foundation','Foundation'],['ground','Ground']]) {
        await weight.tap();
        assert.match(await current(), new RegExp(title, 'i'));
        assert.equal(await page.locator(`[data-flow=${id}].is-weight-step`).count(),1);
        assert.equal(await page.locator('.is-weight-step').count(), id === 'roof' ? 2 : 1);
      }
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.build-inside[open]').count(), 0);
      assert.equal(await button.evaluate(el => el === document.activeElement), true);
      assert.equal(await page.evaluate(k => localStorage.getItem(k), saveKey), state);
      await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
      await page.context().setOffline(true);
      await page.reload();
      await button.tap();
      assert.equal(await current(), 'Beam');
      assert.deepEqual(errors, []);
      await page.close();
      console.log('PASS', width, height, reducedMotion);
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e); process.exitCode=1;});
