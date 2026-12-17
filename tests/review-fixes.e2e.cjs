// 코드 점검(v69)에서 고친 문제가 다시 생기지 않는지 확인해요.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  const origin = process.env.APP_URL || 'http://localhost:8123/';
  const KEY = 'dino-words-v1';
  try {
    const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce', hasTouch: true });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript((k) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ stars: 0, sound: false, music: false, theme: 'dino' })); }, KEY);
    await page.goto(origin);
    await page.locator('[data-lock]').waitFor();
    const locked = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)).locked === true, KEY);
    const cdp = await page.context().newCDPSession(page);
    const box = await page.locator('[data-lock]').boundingBox();
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });

    // 1) 잠금 켜기 → 두 손가락으로 툭 쳐도 안 풀림
    await page.locator('[data-lock]').click();
    assert.equal(await locked(), true, '잠금 켜짐');
    await page.waitForTimeout(1700);
    await touch('touchStart', [[cx - 6, cy], [cx + 6, cy]]);
    await page.waitForTimeout(130);
    await touch('touchEnd', []);
    await page.waitForTimeout(500);
    assert.equal(await locked(), true, '두 손가락 톡으로는 안 풀림');

    // 2) 1.5초 꾹 누르고 떼면 풀린 채로 있어요(뗄 때 다시 잠기지 않음)
    await touch('touchStart', [[cx + 10, cy + 10]]);
    await page.waitForTimeout(1900);
    await touch('touchEnd', []);
    await page.waitForTimeout(400);
    assert.equal(await locked(), false, '꾹 누르면 풀리고 그대로');

    // 3) 처음 받는 스티커 셈: 선물 3장 + 별 5개마다 1장, 축하는 새 스티커(4번째)
    await page.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k)); s.locked = false; s.stars = 4; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
    await page.reload();
    await page.locator('.tiles .tile').first().waitFor();
    const cast = await page.evaluate(async () => (await import('./js/data.js')).DINOS.map((d) => d.ko));
    await page.evaluate(async () => (await import('./js/store.js')).store.addStars(1));
    await page.locator('.celebrate').waitFor({ timeout: 5000 });
    const shown = await page.locator('.celebrate').innerText();
    assert.ok(shown.includes(cast[3]), `새 스티커는 네 번째 친구(${cast[3]}): ${shown.slice(0, 60)}`);
    await page.goto(origin + '#/stickers');
    await page.locator('.sb-tray .sb-item').first().waitFor();
    assert.equal(await page.locator('.sb-tray button.sb-item').count(), 4, '별 5개면 스티커 4장');

    // 4) 아기 놀이 '어디 있지?'를 하다 떠나면 도착 축하가 다음 화면에 나오지 않아요
    await page.goto(origin + '#/baby');
    const find = page.locator('.screen:not([aria-hidden]) [data-tab=find]');
    if (await find.count()) {
      await find.click();
      await page.waitForTimeout(300);
      await page.evaluate(() => { window.__fan = 0; });
      await page.goto(origin + '#/');
      await page.locator('.tiles .tile').first().waitFor();
      await page.waitForTimeout(3000);
      assert.equal(await page.locator('.screen:not([aria-hidden]) .trip-end, .celebrate').count(), 0, '떠난 뒤 축하 없음');
    }

    assert.deepEqual(errors, [], '페이지 오류 없음');
    console.log('PASS review fixes: 잠금 두 손가락·꾹 누르기, 스티커 셈·축하, 아기 놀이 떠나기');
    await page.close();
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
