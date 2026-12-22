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
  assert.equal(await page.locator('.tile').count(),8);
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
    const right = await page.evaluate(i=>i===2 ? String([...document.querySelector('.air-clue').textContent].length + document.querySelectorAll('.air-clue .ico-art').length) :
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
    await page.waitForFunction(stars=>JSON.parse(localStorage.getItem('dino-words-v1')).stars===stars,i+2);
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
async function sharedFlight(browser, simultaneous) {
  const ctx = await browser.newContext({viewport:{width:390,height:844}, reducedMotion:'reduce',hasTouch:true});
  try {
    await ctx.addInitScript(step=>{
      if (!localStorage.getItem('dino-words-v1')) localStorage.setItem('dino-words-v1',JSON.stringify({
        sound:false,theme:'truck',stars:1,grow:{care:5},skyStamps:['apple'],
        skyTrip:{id:'duck',count:4,step}, // An existing save without a landing revision.
      }));
    }, simultaneous ? 2 : 1);
    const a = await ctx.newPage(), b = await ctx.newPage();
    const errors = [];
    [a,b].forEach(page=>page.on('pageerror',error=>errors.push(error.message)));
    const url = new URL(process.env.APP_URL || 'http://localhost:8123/');
    url.hash = '/flight';
    await Promise.all([a.goto(url.href),b.goto(url.href)]);
    const readyStep = '[data-sky="' + (simultaneous ? 2 : 1) + '"]';
    await Promise.all([a.waitForSelector(readyStep),b.waitForSelector(readyStep)]);
    const state = page=>page.evaluate(()=>JSON.parse(localStorage.getItem('dino-words-v1')));
    if (simultaneous) {
      await Promise.all([a.tap('[data-value="4"]'),b.tap('[data-value="4"]')]);
      await Promise.all([a.waitForSelector('[data-fly]'),b.waitForSelector('[data-fly]')]);
      assert.equal((await state(a)).stars,2);
      assert.equal((await a.locator('.new-stamp').count())+(await b.locator('.new-stamp').count()),1);
      assert.equal((await state(b)).skyTrip,null);
    } else {
      await a.tap('[data-value="D"]');
      await a.waitForSelector('[data-sky="2"]');
      await a.tap('[data-value="4"]');
      await a.waitForSelector('[data-fly]');
      const finished = await state(a);
      assert.equal(finished.stars,3);
      assert.deepEqual(finished.skyStamps,['apple','duck']);
      assert.equal(finished.skyTrip,null);
      await b.tap('[data-value="D"]');
      await b.waitForSelector('[data-fly]');
      assert.match(await b.locator('.air-info').textContent(), /Updated from another screen/);
      assert.deepEqual(await state(b),finished);
      await b.tap('[data-fly]');
      await b.waitForSelector('[data-sky="0"]');
      const answer = await b.locator('.air-clue b').textContent();
      await b.tap('[data-value="' + answer + '"]');
      await b.waitForSelector('[data-sky="1"]');
      assert.equal((await state(b)).stars,4);
      assert.equal((await state(b)).grow.care,5);
      await b.waitForFunction(()=>!!navigator.serviceWorker.controller);
      await ctx.setOffline(true);
      await b.reload();
      await b.waitForSelector('[data-sky="1"]');
      assert.equal((await state(b)).stars,4);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS two-tab',simultaneous ? 'simultaneous' : 'stale and offline resume');
  } finally { await ctx.close(); }
}
async function repeatAfterStaleStart(browser) {
  const ctx = await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true});
  try {
    await ctx.addInitScript(()=>{
      Math.random = ()=>0.5;
      if (!localStorage.getItem('dino-words-v1')) localStorage.setItem('dino-words-v1',JSON.stringify({
        sound:false, theme:'dino', stars:10, grow:{care:5},
        skyStamps:['apple','ball','cat','duck','elephant','fish','grape','hat'],
      }));
    });
    const a = await ctx.newPage(), b = await ctx.newPage();
    const url = new URL(process.env.APP_URL || 'http://localhost:8123/');
    url.hash = '/flight';
    await Promise.all([a.goto(url.href),b.goto(url.href)]);
    const card = page=>page.locator('.air-clue strong').textContent();
    const state = page=>page.evaluate(()=>JSON.parse(localStorage.getItem('dino-words-v1')));
    async function tapStep(page, i) {
      await page.waitForSelector('[data-sky="' + i + '"]');
      const right = await page.evaluate(step=>step===2
        ? String([...document.querySelector('.air-clue').textContent].length + document.querySelectorAll('.air-clue .ico-art').length)
        : document.querySelector('.air-clue b').textContent, i);
      await page.tap('[data-value="' + right + '"]');
    }
    await Promise.all([a.waitForSelector('[data-sky="0"]'),b.waitForSelector('[data-sky="0"]')]);
    const previousCard = await card(a);
    assert.equal(await card(b), previousCard);
    for (let i=0; i<3; i++) await tapStep(a,i);
    await a.waitForSelector('[data-fly]');
    const finished = await state(a);
    assert.equal(finished.stars,13);
    await tapStep(b,0); // Old pending start must not become a new flight by accident.
    await b.waitForSelector('[data-fly]');
    assert.deepEqual(await state(b),finished);
    await b.tap('[data-fly]'); // A deliberate repeat of the identical card is still rewarded.
    assert.equal(await card(b),previousCard);
    await tapStep(b,0);
    await b.waitForSelector('[data-sky="1"]');
    await b.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await ctx.setOffline(true);
    await b.reload();
    for (let i=1; i<3; i++) await tapStep(b,i);
    await b.waitForSelector('[data-fly]');
    const repeated = await state(b);
    assert.equal(repeated.stars,16);
    assert.equal(repeated.skyTrip,null);
    assert.deepEqual(repeated.skyStamps,finished.skyStamps);
    assert.equal(repeated.grow.care,5);
    console.log('PASS stale unstarted tab and intentional repeat of same card offline');
  } finally { await ctx.close(); }
}
(async()=>{
  const browser=await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {});
  try {
    await sharedFlight(browser,false);
    await sharedFlight(browser,true);
    await repeatAfterStaleStart(browser);
    await Promise.all([run(browser,320,568,'dino','reduce'),run(browser,390,844,'truck','no-preference'),run(browser,740,360,'dino','reduce'),
      run(browser,1180,820,'dino','no-preference'),run(browser,768,1024,'truck','reduce')]);
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
