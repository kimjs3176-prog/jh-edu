const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = (process.env.APP_URL || 'http://localhost:8123/') + '#/grow';
const saveKey = 'dino-words-v1';
const seed = async (browser, { care = 0, workStep = 0, needs, kind = 'dump', reducedMotion = 'no-preference', width = 390, height = 844 } = {}) => {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion, hasTouch: true });
  const errors = []; page.on('pageerror', e => errors.push(e.stack));
  await page.addInitScript(({ care, workStep, needs, kind, saveKey }) => {
    if (!localStorage.getItem(saveKey)) localStorage.setItem(saveKey, JSON.stringify({
      theme: 'truck', sound: false, stars: 8,
      build: { kind, workStep, t: Date.now(), care, needs, start: 8, done: 1 }
    }));
  }, { care, workStep, needs, kind, saveKey });
  await page.goto(base);
  await page.waitForSelector('.grow-truck');
  return { page, errors };
};
const click = async (p, id) => p.locator(`[data-act=${id}]`).click();
const phase = async (p, id) => p.waitForSelector(`[data-build-phase=${id}]`);
const read = (p) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), saveKey);
(async() => {
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--no-sandbox','--disable-dev-shm-usage'] });
  try {
    const jobs = [
      [0,0,'excavator','soil'],[0,1,'mixer','concrete'],[2,2,'crane','beam'],
      [3,0,'dump','soil'],[12,0,'forklift','crate'],[12,1,'pump','concrete'],[27,1,'ladder','check'],
    ];
    await Promise.all(jobs.map(async ([care, workStep, id, material]) => {
      const { page, errors } = await seed(browser, { care, workStep, width: id === 'pump' ? 1024 : 390 });
      await click(page, 'work');
      assert.equal(await page.locator('.grow-truck.is-work .truck--'+id).count(), 1);
      assert.equal((await read(page)).build.workStep, (workStep + 1) % 3);
      await phase(page, 'working');
      for (const l of ['ko', 'en']) assert.ok((await page.locator('.build-command-status .bi-'+l).innerText()).length > 3);
      assert.ok(await page.locator('.build-motion-'+material).count());
      if (id === 'crane') {
        assert.ok(await page.locator('.floor[data-floor="1"]').evaluate(el => getComputedStyle(el).opacity === '0'));
      }
      await phase(page, 'done');
      assert.equal(await page.locator('[data-build-rise]').count(), 0);
      await page.waitForSelector('.grow-truck:not(.is-work) .truck--dump');
      assert.deepEqual(errors, []);
      await page.close();
    }));
    const needs = { fuel: 44, maint: 40, parts: 38 };
    const { page, errors } = await seed(browser, { needs, width: 740, height: 360 });
    for (const [id, key, art] of [['fuel','fuel','nozzle'],['fix','maint','wrench'],['parts','parts','tire']]) {
      await click(page, id);
      await phase(page, 'working');
      assert.equal(await page.locator('.build-motion-layer').count(), 1);
      assert.ok(await page.locator('.build-motion-'+art).count());
      assert((await read(page)).build.needs[key] >= 94);
      await phase(page, 'done');
    }
    await click(page, 'parts');
    await phase(page, 'notice');
    assert.equal(await page.locator('.build-motion-layer').count(), 0);
    await click(page, 'work');
    await click(page, 'work');
    assert.equal(await page.locator('.build-motion-layer').count(), 1);
    await page.evaluate(() => location.hash = '#/');
    await page.waitForSelector('.home');
    await page.waitForTimeout(1750);
    assert.equal(await page.locator('.build-motion-layer').count(), 0);
    assert.deepEqual(errors, []);
    await page.close();
    const reduced = await seed(browser, { care: 29, reducedMotion: 'reduce', width: 320, height: 640 });
    await click(reduced.page, 'work');
    await phase(reduced.page, 'done');
    assert.equal(await reduced.page.locator('.build-motion-layer').count(), 0);
    assert.equal(await reduced.page.locator('.floor').count(), 10);
    assert.equal(await reduced.page.locator('.build-command-status .bi-en').innerText(), 'The building is finished!');
    assert.equal((await read(reduced.page)).stars, 8);
    await reduced.page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await reduced.page.context().setOffline(true);
    await reduced.page.reload();
    await reduced.page.waitForSelector('.build-roof');
    assert.equal(await reduced.page.locator('.floor').count(), 10);
    assert.equal(await reduced.page.locator('.grow-stage').evaluate(el => getComputedStyle(el.querySelector('.build-command-status')).position), 'absolute');
    assert.deepEqual(reduced.errors, []);
    await reduced.page.close();
    console.log('PASS: 7 worker commands, 3 services, no-op, repeated tap, route cleanup, reduced motion, saved progress and SW offline');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e); process.exitCode=1;});
