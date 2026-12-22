// 내 이름 쓰기: 부모가 이름을 넣으면 따라 쓰기에 '내 이름'이 생기고, 끝까지 쓰면 축하해요
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.BASE || 'http://localhost:8123';
const SHOTS = process.env.SHOTS;
(async () => {
  const browser = await chromium.launch();
  const run = async (w, h) => {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    page.on('pageerror', (e) => { throw e; });
    await page.goto(`${BASE}/#/trace`, { timeout: 20000 });
    await page.waitForSelector('[data-write-mode=free]');
    assert.equal(await page.locator('[data-write-mode=name]').count(), 0, '이름이 없으면 단추도 없어요');
    await page.goto(`${BASE}/#/`);
    await page.click('[data-report]');
    await page.fill('[data-kid-name]', ' 하늘ㅇ! 1');
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/n${w}r.png` });
    const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('dino-words-v1')));
    assert.equal((await read()).kidName, '하늘');
    await page.keyboard.press('Escape');
    await page.goto(`${BASE}/#/trace`);
    await page.click('[data-write-mode=name]');
    await page.waitForTimeout(500);
    assert.deepEqual(await page.locator('.trace-strip .chip').allTextContents(), ['하', '늘', '하늘']);
    assert.ok(await page.locator('.trace-free .seg').isHidden());
    // 판 전체를 칠하면 벗어난 것이 많아 통과하지 않고, 글자를 따라 칠하면 통과해요
    for (let i = 0; i < 3; i++) {
      await page.locator('.trace-strip .chip').nth(i).click();
      const dots = await page.evaluate(() => {
        const g = document.querySelector('.trace-guide'), k = g.width / g.clientWidth, d = g.getContext('2d').getImageData(0, 0, g.width, g.height).data, out = [];
        for (let y = 0; y < g.clientHeight; y += 9) for (let x = 0; x < g.clientWidth; x += 9) if (d[(Math.floor(y * k) * g.width + Math.floor(x * k)) * 4 + 3] > 200) out.push([x, y]);
        return out;
      });
      assert.ok(dots.length > 20);
      await page.evaluate((dots) => {
        const ink = document.querySelector('.trace-ink'), { x, y } = ink.getBoundingClientRect();
        ink.setPointerCapture = () => {};
        for (const [a, b] of dots) for (const t of ['pointerdown', 'pointerup']) ink.dispatchEvent(new PointerEvent(t, { pointerId: 1, clientX: x + a, clientY: y + b, bubbles: true }));
      }, dots);
      if (SHOTS && i === 2) await page.screenshot({ path: `${SHOTS}/n${w}t.png` });
      await page.click('[data-done]');
      assert.ok(await page.locator('.trace-msg.is-good').count(), `글자 ${i}`);
    }
    assert.match(await page.locator('.trace-msg').textContent(), /내 이름을 썼어요/);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/n${w}e.png` });
    assert.deepEqual((await read()).traced, ['하', '늘', '하늘']);
    await page.click('[data-write-mode=free]');
    assert.equal(await page.locator('.trace-strip .chip').first().textContent(), 'ㄱ');
    assert.ok(await page.locator('.trace-free .seg').isVisible());
    console.log(`PASS name writing ${w}x${h}`);
    await page.close();
  };
  await Promise.all([run(1180, 820), run(820, 1180)]);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
