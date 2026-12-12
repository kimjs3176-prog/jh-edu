const { chromium } = require('playwright');
const assert = require('node:assert/strict');

async function run(browser, width, height, theme, reducedMotion) {
  const page = await browser.newPage({ viewport:{width,height},hasTouch:true,reducedMotion });
  page.setDefaultTimeout(5500);
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(theme=>{
    if (!localStorage.getItem('dino-words-v1')) localStorage.setItem('dino-words-v1', JSON.stringify({
      sound:false,theme,stars:1,grow:{care:5},skyStamps:['apple'],
    }));
  }, theme);
  const state = ()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dino-words-v1')));
  await page.goto(process.env.APP_URL || 'http://localhost:8123/');
  await page.waitForSelector('.trip-go');
  assert.equal(await page.locator('.tile').count(),9);
  assert.ok(await page.locator('.home').evaluate(el=>el.scrollWidth<=el.clientWidth+1 && el.scrollHeight<=el.clientHeight+1),'Home '+width);
  await page.tap('.trip-go');
  const card = await page.locator('.air-clue strong').textContent();
  assert.notEqual(card,'사과');
  for (let i=0;i<3;i++) {
    if (i===1) {
      await page.reload();
      await page.waitForSelector('.ship');
      assert.equal((await state()).skyTrip.step,1);
    }
    await page.waitForSelector('[data-sky="'+i+'"]');
    const right = await page.evaluate(i=>i===2 ? String([...document.querySelector('.air-clue').textContent].length) :
      document.querySelector('.air-clue b').textContent,i);
    const target = page.locator('[data-value="'+right+'"]');
    await page.tap('.dock:not([data-value="'+right+'"])');
    assert.ok(await target.evaluate(b=>b.classList.contains('beacon')));
    assert.equal((await state()).stars,i+1);
    if (i===1) {
      const ship = await page.locator('.ship').boundingBox();
      const island = await target.boundingBox();
      await page.mouse.move(ship.x+ship.width/2,ship.y+ship.height/2);
      await page.mouse.down();
      await page.mouse.move(island.x+island.width/2,island.y+island.height/2,{steps:6});
      await page.mouse.up();
    } else await target.tap();
    assert.equal((await state()).stars,i+2,'landing '+width+' step '+i);
    await target.evaluate(b=>b.click());
    assert.equal((await state()).stars,i+2);
  }
  await page.waitForSelector('[data-fly]');
  assert.equal(await page.locator('[data-stamp]').count(),2);
  assert.equal((await state()).grow.care,5);
  await page.tap('[data-fly]');
  assert.notEqual(await page.locator('.air-clue strong').textContent(),card);
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await page.context().setOffline(true);
  await page.reload();
  await page.waitForSelector('.ship');
  assert.equal((await state()).skyStamps.length,2);
  await page.tap('.flight .bar a');
  await page.waitForSelector('.home');
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS',theme,width,height);
}
(async()=>{
  const browser=await chromium.launch();
  try {
    await Promise.all([run(browser,320,568,'dino','reduce'),run(browser,390,844,'truck','no-preference'),run(browser,740,360,'dino','reduce'),
      run(browser,1180,820,'dino','no-preference'),run(browser,768,1024,'truck','reduce')]);
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
