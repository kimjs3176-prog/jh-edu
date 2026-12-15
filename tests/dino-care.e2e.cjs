const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=process.env.APP_URL||'http://localhost:8123/';
async function play(browser, viewport, reducedMotion, kind) {
  const context=await browser.newContext({viewport,hasTouch:true,reducedMotion});
  const page=await context.newPage();
  page.setDefaultTimeout(7000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(kind=>{
    if (!localStorage.getItem('dino-words-v1')) localStorage.setItem('dino-words-v1',JSON.stringify({
      theme:'dino',sound:false,music:false,stars:8,grow:{kind,care:6,done:1,start:8,mess:1,t:Date.now(),needs:{food:24,clean:32,fun:44,sleep:58}},
    }));
  },kind);
  await page.goto(root+'#/grow');
  const all=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dino-words-v1')));
  const cmd=a=>page.locator(`[data-act='${a}']`).tap();
  const has=(a,k)=>page.locator(`.grow-stage[data-dino-command='${a}'][data-dino-beat='${k}']`).waitFor();
  await page.locator('.grow-dino').waitFor();
  assert.equal(await page.locator('.dino-notebook').getAttribute('open'), null);
  assert.equal(await page.locator('.grow--dino [data-act]').count(), 4);
  await page.locator('.dino-notebook summary').click();
  assert(await page.locator('.dino-notebook .need-list').isVisible());
  await page.locator('.dino-notebook summary').click();
  await page.locator('.grow-pet').focus();
  await page.keyboard.press('Enter');
  await has('hello', reducedMotion==='reduce' ? 'done' : 'ready');
  assert.equal((await all()).grow.care,6);
  await cmd('feed');
  if(reducedMotion==='no-preference'){
    await page.locator('.dino-care-prop[data-dino-prop]').first().waitFor();
    assert.equal(await page.locator('.dino-care-jaw').count(),1);
    await has('feed','doing');
    const status=await page.locator('.dino-care-caption').innerText();
    assert.match(status,/오물오물/);
    assert.match(status,/Catch and chew/);
    if (process.env.SCREENSHOT) await page.locator('.grow-stage').screenshot({path:process.env.SCREENSHOT});
  } else {
    await has('feed','done');
    assert.equal(await page.locator('.dino-care-prop').count(),0);
  }
  let state=await all();
  assert.equal(state.stars,8);
  assert.equal(state.grow.care,8);
  assert.equal(state.grow.fed,1);
  await cmd('bath');
  if(reducedMotion==='no-preference') {
    await page.locator('[data-dino-prop=sponge]').waitFor();
    assert.equal(await page.locator('[data-dino-prop=leaf],[data-dino-prop=meat]').count(),0);
    assert.equal(await page.locator('.dino-care-stage').count(),1);
  } else await has('bath','done');
  assert.equal((await all()).grow.mess,0);
  await cmd('play');
  if(reducedMotion==='no-preference') await page.locator('[data-dino-prop=ball]').waitFor();
  else await has('play','done');
  await cmd('sleep');
  await page.locator('.grow-stage.is-night').waitFor();
  assert.equal((await all()).grow.sleeping,true);
  await cmd('feed');
  await has('feed','rest');
  assert.equal((await all()).grow.fed,1);
  await cmd('sleep');
  await page.locator('.grow-stage.is-night').waitFor({state:'detached'});
  assert.equal((await all()).grow.sleeping,false);
  const exact=(await all()).grow;
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  await context.setOffline(true);
  await page.reload();
  await page.locator('.grow-dino').waitFor();
  assert.equal((await all()).grow.fed,exact.fed);
  assert.equal((await all()).grow.care,exact.care);
  assert.equal((await all()).stars,8);
  await cmd('feed');
  if(reducedMotion==='no-preference') await page.locator('.dino-care-stage').waitFor();
  await page.evaluate(()=>location.hash='#/');
  await page.locator('.screen.home').waitFor();
  await page.locator('.dino-care-stage').waitFor({state:'detached'});
  assert.deepEqual(errors,[]);
  console.log('PASS dino commands',viewport.width,reducedMotion,kind);
  await context.close();
}
(async()=>{
  const browser=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});
  try {
    await play(browser,{width:390,height:844},'no-preference','tri');
    await play(browser,{width:844,height:390},'reduce','trex');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
