const { chromium } = require('playwright');
const assert = require('node:assert/strict');

async function run() {
  const { GUIDED, traceFrame } = await import('../js/trace-guide.js');
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  try {
    const context = await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    const invalid = [];
    page.on('pageerror', error => invalid.push(error.message));
    const origin = process.env.APP_URL || 'http://localhost:8123/';
    await page.addInitScript(() => {
      if (!localStorage.getItem('dino-words-v1')) localStorage.setItem('dino-words-v1', JSON.stringify({
        stars:8, sound:false, music:false, theme:'dino', traced:['A'], grow:{care:5}, skyStamps:['apple']
      }));
    });
    await page.goto(origin + '#/trace');
    const c = page.locator('.write-paper canvas');
    const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('dino-words-v1')));
    const choose = async symbol => page.locator(`[data-write-letter="${symbol}"]`).tap();
    const cdp = await context.newCDPSession(page);
    const draw = async (normalized, cancel = false) => {
      await c.scrollIntoViewIfNeeded();
      const b = await c.boundingBox();
      const pts = normalized.map(traceFrame(b.width, b.height).toBoard).map(([x,y])=>({x:b.x+x,y:b.y+y}));
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pts[0]]});
      for (let i=1;i<pts.length;i++) {
        for (let j=1;j<=8;j++) {
          const a=pts[i-1],z=pts[i];
          await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a.x+(z.x-a.x)*j/8,y:a.y+(z.y-a.y)*j/8}]});
        }
      }
      // 움직이던 속도 그대로 손을 떼면 Chromium이 튕기기(fling)로 보고, 바로 다음 탭을 '튕기기 멈춤'으로 써 버려 click이 생기지 않아요.
      // 끝점에서 잠깐 멈췄다가 떼어 속도를 0으로 만들어요.
      await page.waitForTimeout(150);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[pts.at(-1)]});
      await cdp.send('Input.dispatchTouchEvent',{type: cancel ? 'touchCancel' : 'touchEnd',touchPoints:[]});
    };
    assert.equal(await page.locator('[data-write-mode=guided]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('[data-write-letter=ㅡ]').getAttribute('aria-pressed'),'true');
    await choose('ㄷ');
    await page.locator('[data-write-demo]').tap();
    assert.match(await page.locator('.write-instruction').innerText(),/Stroke 1 of 2/);
    await draw(GUIDED.ko['ㄷ'][1]); // Skip ahead: this cannot finish the current stroke.
    assert.match(await page.locator('.write-instruction').innerText(),/Stroke 1 of 2/);
    await draw(GUIDED.ko['ㄷ'][0], true);
    assert.match(await page.locator('.write-instruction').innerText(),/Stroke 1 of 2/);
    await draw(GUIDED.ko['ㄷ'][0]);
    assert.match(await page.locator('.write-instruction').innerText(),/Stroke 2 of 2/);
    assert.equal((await state()).stars,8);
    await page.setViewportSize({width:844,height:390}); // A completed stroke stays after rotation.
    assert.match(await page.locator('.write-instruction').innerText(),/Stroke 2 of 2/);
    await draw(GUIDED.ko['ㄷ'][1]);
    assert.match(await page.locator('.write-feedback').innerText(),/또박또박/);
    const record = await state();
    assert.equal(record.stars,9);
    assert.deepEqual(record.traced,['A','ㄷ']);
    assert.deepEqual(record.grow,{care:5});
    assert.deepEqual(record.skyStamps,['apple']);
    await page.locator('[data-write-reset]').tap();
    await draw(GUIDED.ko['ㄷ'][0]); await draw(GUIDED.ko['ㄷ'][1]);
    assert.equal((await state()).stars,9);
    await page.setViewportSize({width:390,height:844});
    await page.locator('[data-language=en]').tap();
    await choose('A');
    assert.match(await page.locator('[data-write-word]').innerText(),/안킬로사우루스/);
    assert.match(await page.locator('[data-write-word]').innerText(),/Ankylosaurus/);
    for (const stroke of GUIDED.en.A) await draw(stroke);
    assert.equal((await state()).stars,9, '이미 완료한 알파벳은 별을 다시 주지 않아요.');
    const freeMode = page.locator('[data-write-mode=free]');
    await freeMode.scrollIntoViewIfNeeded();
    await freeMode.tap();
    await page.locator('.trace-free canvas').first().waitFor({ state:'visible' });
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();
    assert(await c.isVisible());
    await page.locator('[data-language=num]').tap();
    await draw(GUIDED.num[1][0]);
    assert.equal((await state()).stars,10);
    assert.ok(await page.locator('.screen.trace').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'휴대폰에서 가로 넘침 없음');
    assert.deepEqual(invalid,[]);
    console.log('390px·844px 터치, 역순/취소, 정확한 순서, 중복 보상 방지, 자유 쓰기, 오프라인 통과');
  } finally { await browser.close(); }
}

run().catch(e => { console.error(e); process.exitCode = 1; });
