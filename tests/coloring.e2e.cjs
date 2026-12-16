const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = new URL(process.env.APP_URL || 'http://localhost:8123/');
url.hash = '/baby';
const readState = p => p.evaluate(()=>JSON.parse(localStorage.getItem('dino-words-v1')));
async function run(browser, theme, width, height) {
  const page = await browser.newPage({ viewport:{width,height}, hasTouch:true, reducedMotion:'reduce' });
  const errors = [];
  page.on('pageerror', e=>errors.push(e.message));
  page.setDefaultTimeout(6500);
  await page.addInitScript(theme=>{
    if (!localStorage.getItem('dino-words-v1')) localStorage.setItem('dino-words-v1',JSON.stringify({
      theme,sound:false,music:false,stars:7,traced:['ㄱ'],grow:{care:5},colors:{prior:'kept'},
    }));
  },theme);
  await page.goto(url.href);
  await page.tap('[data-tab="color"]');
  assert.equal(await page.locator('.color-dot').count(),10);
  await page.tap('[data-tab="paint"]');
  assert.equal(await page.locator('.paint-picture').count(),1);
  assert.equal(await page.locator('[data-paint-page]').count(),3);
  assert.ok(await page.locator('.baby').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'no horizontal overflow');
  const ids = theme==='truck' ? ['truck-garden','truck-bridge','cloud'] : ['dino-garden','dino-pond','pond'];
  const [initial,next,part] = ids;
  await page.tap('[data-paint-tool="blue"]');
  const area = page.locator('[data-paint-shape="sun"]');
  await area.tap();
  assert.equal((await readState(page)).coloring.pages[initial].sun,'blue');
  assert.equal(await area.getAttribute('fill'),'#73AADF');
  if (theme==='dino') {
    const tree = page.locator('[data-paint-shape="tree"]');
    await tree.tap();
    assert.equal(await tree.getAttribute('fill'),'#73AADF');
    await page.tap('[data-paint-page="dino-night"]');
    await page.locator('[data-paint-area="night-bush"]').press('Enter');
    assert.equal(await page.locator('[data-paint-shape="night-bush"]').getAttribute('fill'),'#73AADF');
    assert.equal((await readState(page)).coloring.pages['dino-garden'].tree,'blue');
  }
  await page.tap('[data-paint-page="'+next+'"]');
  await page.locator('[data-paint-area="'+part+'"]').press('Enter');
  assert.equal((await readState(page)).coloring.pages[next][part],'blue');
  await page.tap('.paint-hint-btn');
  assert.ok(await page.locator('.paint-message [lang=en]').textContent());
  await page.tap('[data-paint-undo]');
  assert.equal((await readState(page)).coloring.pages[next][part],undefined);
  await page.tap('[data-paint-tool="pink"]');
  await page.tap('[data-paint-area="'+part+'"]');
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.context().setOffline(true);
  await page.reload();
  await page.waitForSelector('[data-paint-page="'+next+'"][aria-pressed="true"]');
  assert.equal(await page.locator('[data-paint-shape="'+part+'"]').getAttribute('fill'),'#EE94B0');
  assert.equal((await readState(page)).stars,7);
  assert.deepEqual((await readState(page)).traced,['ㄱ']);
  assert.equal((await readState(page)).grow.care,5);
  assert.equal((await readState(page)).colors.prior,'kept');
  await page.tap('[data-paint-tool="erase"]');
  await page.tap('[data-paint-area="'+part+'"]');
  assert.equal(await page.locator('[data-paint-shape="'+part+'"]').getAttribute('fill'),'#FFF8E9');
  await page.tap('[data-paint-page="'+initial+'"]');
  assert.equal(await page.locator('[data-paint-shape="sun"]').getAttribute('fill'),'#73AADF');
  assert.deepEqual(errors,[]);
  console.log('PASS coloring',theme,width,height);
  await page.context().close();
}
(async()=>{
  const browser = await chromium.launch({executablePath:process.env.PW_CHROMIUM || undefined});
  try {
    await run(browser,'dino',390,844);
    await run(browser,'dino',320,640);
    await run(browser,'truck',844,390);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
