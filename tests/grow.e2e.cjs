const { chromium } = require('playwright');
const assert = require('node:assert/strict');

async function play(browser, truck, width, height, reducedMotion) {
  const page = await browser.newPage({ viewport:{ width, height }, hasTouch:true, reducedMotion });
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const key = truck ? 'build' : 'grow';
  await page.addInitScript(({truck,key}) => {
    if (!localStorage.getItem('dino-words-v1')) localStorage.setItem('dino-words-v1', JSON.stringify({
      sound:false, stars:8, theme:truck ? 'truck' : 'dino',
      [key]:{ kind:truck ? 'dump' : 'tri', care:truck ? 27 : 0, start:8, done:2 },
    }));
  },{truck,key});
  const read = () => page.evaluate(key => JSON.parse(localStorage.getItem('dino-words-v1'))[key],key);
  const tap = selector => page.tap(selector);
  await page.goto((process.env.APP_URL || 'http://localhost:8123/') + '#/grow');
  await page.waitForSelector('.grow-quest');
  assert.ok(await page.locator('.grow').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  for (let replay=0; replay<2; replay++) {
    await tap('.grow-quest');
    for (let i=0; i<3; i++) {
      const answer = await page.evaluate(async truck => {
        const title = document.querySelector('#mission-title .bi-ko').textContent;
        const { VEHICLES } = await import('./js/data.js');
        const name = truck ? VEHICLES.find(v => v.ask === title).ko : title.split(' ')[0];
        return [...document.querySelectorAll('[data-pick] .bi-ko')].findIndex(el => el.textContent === name);
      }, truck);
      assert.ok(answer >= 0);
      await tap('[data-pick="' + (answer ? 0 : 1) + '"]');
      assert.equal(await page.locator('.quest-clue').getAttribute('data-pick'),String(answer));
      await tap('.quest-clue');
      await tap('.quest-reply button');
    }
    assert.deepEqual((await read()).gardenBadges, [truck ? 9 : 0]);
    assert.equal((await read()).care,truck ? 27 : 1);
  }
  if (truck) {
    await tap('[data-act=work]');
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await page.context().setOffline(true);
    await page.reload();
    await page.waitForSelector('.tower-crane');
    assert.equal((await read()).workStep,1);
    await tap('[data-act=work]');
    await tap('[data-act=work]');
    await tap('.town-switch');
    assert.equal(await page.locator('.town-night .floor').count(),10);
    assert.equal(await page.locator('.tower-crane').count(),0);
    await tap('[data-new]');
    await page.waitForSelector('.tower-crane');
    assert.deepEqual((await read()).gardenBadges,[]);
    assert.equal((await read()).done,3);
  } else {
    for (const action of ['feed','play','sleep']) await tap('[data-act='+action+']');
    await page.waitForSelector('.grow-dino');
    assert.equal(await page.locator('.prize-bloom').count(),1);
    await tap('[data-act=sleep]');
    await page.waitForSelector('.habitat-moon');
    await tap('[data-act=sleep]');
    assert.equal(await page.locator('.habitat-moon').count(),0);
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS',key,width,height,reducedMotion);
}
(async()=>{
  const browser = await chromium.launch();
  try {
    await Promise.all([play(browser,false,390,844,'no-preference'),play(browser,true,1024,768,'no-preference'),
      play(browser,false,740,360,'reduce'),play(browser,true,320,640,'reduce')]);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
