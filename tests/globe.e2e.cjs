// 공룡 지구: 3D 지구본에서 장소로 이동, 핀 누르기, 돌리기, 별, 펼친 지도(WebGL 없음), 화면 넘침을 확인해요.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

async function run() {
  const { PLACES, facing, toVec } = await import('../js/globe.js');
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  const origin = process.env.APP_URL || 'http://localhost:8123/';
  const open = async (opts, seed = {}) => {
    const context = await browser.newContext({ hasTouch: true, reducedMotion: 'reduce', ...opts });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript((extra) => {
      if (!localStorage.getItem('dino-words-v1')) localStorage.setItem('dino-words-v1', JSON.stringify({ stars: 3, sound: false, music: false, theme: 'dino', ...extra }));
    }, seed);
    return { context, page, errors, state: () => page.evaluate(() => JSON.parse(localStorage.getItem('dino-words-v1'))) };
  };
  try {
    // 1) 태블릿 가로: 첫 화면 단추 → 3D 지구 → 장소 이동
    const a = await open({ viewport: { width: 1024, height: 768 } });
    await a.page.goto(origin);
    await a.page.locator('.globe-go').click();
    const field = a.page.locator('.globe-field');
    await a.page.waitForFunction(() => document.querySelector('.globe-field')?.dataset.mode === '3d');
    assert.equal(await a.page.locator('.globe-chip').count(), PLACES.length);
    await a.page.locator('[data-place=mongolia]').click();
    await a.page.locator('.globe-place').waitFor();
    assert.match(await a.page.locator('.globe-place').innerText(), /몽골 고비 사막/);
    assert.equal(await a.page.locator('.globe-dino').count(), 4);
    assert.equal((await a.state()).stars, 4, '처음 간 곳은 별 하나');
    assert.deepEqual((await a.state()).globe, ['mongolia']);
    const want = facing(44, 103).yaw, twoPi = Math.PI * 2;
    await a.page.waitForFunction(([w, t]) => { const d = (((+document.querySelector('.globe-field').dataset.yaw - w) % t) + t) % t; return Math.min(d, t - d) < 0.02; }, [want, twoPi]);
    // 같은 곳을 다시 가도 별은 그대로
    await a.page.locator('[data-place=mongolia]').click();
    assert.equal((await a.state()).stars, 4);
    // 핀 누르기: 몽골이 가운데일 때 우리나라 핀이 화면 어디에 보이는지 계산해서 그 자리를 눌러요
    await a.page.waitForTimeout(150);
    const box = await a.page.locator('.globe-canvas').boundingBox();
    const at = (place, from) => {
      const { yaw, pitch } = facing(from.lat, from.lon);
      const [x, y, z] = toVec(place.lat, place.lon, 1.105);
      const x1 = x * Math.cos(yaw) + z * Math.sin(yaw), z1 = -x * Math.sin(yaw) + z * Math.cos(yaw);
      const y2 = y * Math.cos(pitch) - z1 * Math.sin(pitch), z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch);
      const k = 1 / ((3.7 - z2) * Math.tan(17.5 * Math.PI / 180));
      return [box.x + box.width / 2 + x1 * k * box.height / 2, box.y + box.height / 2 - y2 * k * box.height / 2];
    };
    const place = (id) => PLACES.find((x) => x.id === id);
    await a.page.mouse.click(...at(place('korea'), place('mongolia')));
    await a.page.waitForFunction(() => /우리나라/.test(document.querySelector('.globe-place')?.textContent || ''));
    assert.equal(await a.page.locator('.globe-dino').count(), 0);
    assert.equal(await a.page.locator('.globe-foot').count(), 1);
    // 손가락으로 돌리면 지구가 돌고, 돌리기만 해서는 장소가 바뀌지 않아요
    const before = +(await field.getAttribute('data-yaw'));
    await a.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await a.page.mouse.down(); await a.page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height / 2, { steps: 6 }); await a.page.mouse.up();
    await a.page.waitForFunction((b) => Math.abs(+document.querySelector('.globe-field').dataset.yaw - b) > 0.2, before);
    assert.match(await a.page.locator('.globe-place').innerText(), /우리나라/);
    // 공룡 친구를 누르면 이름을 들려줘요(오류 없이)
    await a.page.locator('[data-place=canada]').click();
    await a.page.locator('[data-dino=styraco]').click();
    assert.ok(await a.page.locator('.screen.globe').evaluate((el) => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1), '태블릿에서 넘침 없음');
    // 뒤로 갔다가 다시 와도 잘 떠요(정리 확인)
    await a.page.locator('.screen.globe .bar .btn-round').click();
    await a.page.locator('.globe-go').click();
    await a.page.waitForFunction(() => document.querySelector('.screen.globe:not([aria-hidden]) .globe-field')?.dataset.mode === '3d');
    assert.equal(await a.page.locator('.screen.globe:not([aria-hidden]) .globe-chip.is-done').count(), 3);
    assert.deepEqual(a.errors, []);
    await a.context.close();

    // 2) 마지막 남은 곳에 가면 모두 돌았다고 축하해요
    const p = await open({ viewport: { width: 768, height: 1024 } }, { globe: PLACES.filter((x) => x.id !== 'argentina').map((x) => x.id), stars: 14 });
    await p.page.goto(origin + '#/globe');
    await p.page.waitForFunction(() => document.querySelector('.globe-field')?.dataset.mode === '3d');
    await p.page.locator('[data-place=argentina]').click();
    await p.page.waitForFunction(() => /아르헨티나/.test(document.querySelector('.globe-place')?.textContent || ''));
    assert.equal((await p.state()).globe.length, PLACES.length);
    assert.equal((await p.state()).stars, 15);
    assert.ok(await p.page.locator('.screen.globe').evaluate((el) => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1), '태블릿 세로에서 넘침 없음');
    assert.deepEqual(p.errors, []);
    await p.context.close();

    // 3) 휴대폰 세로 + WebGL 없음: 펼친 지도
    const f = await open({ viewport: { width: 390, height: 844 } });
    await f.page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) { return /webgl/.test(type) ? null : get.call(this, type, ...rest); };
    });
    await f.page.goto(origin + '#/globe');
    await f.page.waitForFunction(() => document.querySelector('.globe-field')?.dataset.mode === 'flat');
    assert.equal(await f.page.locator('.globe-pin').count(), PLACES.length);
    await f.page.locator('.globe-pin[data-place=england]').tap();
    assert.match(await f.page.locator('.globe-place').innerText(), /영국/);
    assert.equal(await f.page.locator('.globe-dino').count(), 2);
    assert.equal((await f.state()).stars, 4);
    assert.ok(await f.page.locator('.screen.globe').evaluate((el) => el.scrollWidth <= el.clientWidth + 1), '휴대폰에서 가로 넘침 없음');
    assert.deepEqual(f.errors, []);
    await f.context.close();

    // 4) 중장비 테마 첫 화면에는 지구 단추가 없어요
    const t = await open({ viewport: { width: 1024, height: 768 } }, { theme: 'truck' });
    await t.page.goto(origin);
    await t.page.locator('.hero').waitFor();
    assert.equal(await t.page.locator('.globe-go').count(), 0);
    await t.context.close();
    console.log('공룡 지구: 3D 이동·돌리기·별·모두 방문·펼친 지도·테마 통과');
  } finally { await browser.close(); }
}

run().catch((e) => { console.error(e); process.exitCode = 1; });
