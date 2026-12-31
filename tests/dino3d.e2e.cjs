// 공룡 도감의 입체 공룡: 뜨기, 돌리기, 그림으로 바꾸기, 모형 없는 친구, WebGL 없음을 확인해요.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

async function run() {
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  const origin = process.env.APP_URL || 'http://localhost:8123/';
  const open = async (init) => {
    const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => localStorage.setItem('dino-words-v1', JSON.stringify({ stars: 501, sound: false, music: false, theme: 'dino' })));
    if (init) await page.addInitScript(init);
    await page.goto(origin + '#/book');
    return { context, page, errors };
  };
  try {
    const a = await open();
    const card = a.page.locator('.dino-card');
    await a.page.waitForSelector('.dino-card.is-3d .dino3d-canvas');
    assert.equal(await a.page.locator('.dino3d-toggle').getAttribute('aria-pressed'), 'true');
    assert.equal(await a.page.locator('.card-art .dino').evaluate((n) => getComputedStyle(n).visibility), 'hidden');
    // 돌리면 모형이 돌고, 카드는 넘어가지 않아요
    const yaw = () => a.page.locator('.dino3d-canvas').evaluate((n) => +n.dataset.yaw);
    await a.page.waitForFunction(() => document.querySelector('.dino3d-canvas').dataset.yaw);
    const before = await yaw(), box = await a.page.locator('.dino3d-canvas').boundingBox();
    await a.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await a.page.mouse.down(); await a.page.mouse.move(box.x + box.width / 2 + 90, box.y + box.height / 2, { steps: 6 }); await a.page.mouse.up();
    await a.page.waitForFunction((b) => Math.abs(+document.querySelector('.dino3d-canvas').dataset.yaw - b) > 0.3, before);
    assert.match(await card.locator('.say--ko').innerText(), /티라노/);
    // 넘치지 않아요
    assert.ok(await a.page.locator('.screen.book').evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    // 그림으로 바꾸기 → 다시 입체로
    await a.page.locator('.dino3d-toggle').click();
    await a.page.waitForSelector('.dino-card:not(.is-3d)');
    assert.equal(await a.page.locator('.dino3d-canvas').count(), 0);
    assert.equal(await a.page.locator('.card-art .dino').evaluate((n) => getComputedStyle(n).visibility), 'visible');
    await a.page.locator('.dino3d-toggle').click();
    await a.page.waitForSelector('.dino-card.is-3d .dino3d-canvas');
    // 다음 친구로 넘겨도 하나만 떠요. 모형이 없는 친구에게는 단추가 없어요
    await a.page.locator('.nav-next').click();
    await a.page.waitForSelector('.dino-card.is-3d .dino3d-canvas');
    assert.match(await card.locator('.say--ko').innerText(), /트리케라/);
    assert.equal(await a.page.locator('.dino3d-canvas').count(), 1);
    await a.page.locator('.strip-item').nth(4).click();
    assert.equal(await a.page.locator('.dino3d-toggle').count(), 0);
    assert.equal(await a.page.locator('.dino3d-canvas').count(), 0);
    // 나갔다가 와도 잘 떠요
    await a.page.locator('.screen.book .bar .btn-round').first().click();
    await a.page.goto(origin + '#/book');
    await a.page.locator('.screen.book:not([aria-hidden]) .strip-item').nth(3).click();
    await a.page.waitForSelector('.screen.book:not([aria-hidden]) .dino-card.is-3d .dino3d-canvas');
    assert.deepEqual(a.errors, []);
    await a.context.close();

    // WebGL이 없으면 그림 공룡 그대로, 단추도 없어요
    const f = await open(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) { return /webgl/.test(type) ? null : get.call(this, type, ...rest); };
    });
    await f.page.locator('.card-art .dino').waitFor();
    await f.page.waitForFunction(() => !document.querySelector('.dino3d-toggle'));
    assert.equal(await f.page.locator('.dino-card.is-3d').count(), 0);
    assert.equal(await f.page.locator('.card-art .dino').evaluate((n) => getComputedStyle(n).visibility), 'visible');
    await f.page.locator('.card-art').click();
    assert.deepEqual(f.errors, []);
    await f.context.close();
    console.log('입체 공룡: 뜨기·돌리기·그림 바꾸기·넘기기·WebGL 없음 통과');
  } finally { await browser.close(); }
}

run().catch((e) => { console.error(e); process.exitCode = 1; });
