// 게임 화면 배치: 글자 밑 종이, 양쪽 같은 크기, 한 화면에 들어오는 색칠 그림
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.BASE || 'http://localhost:8123';

(async () => {
  const browser = await chromium.launch();
  const open = async (route, theme, width, height) => {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on('pageerror', (e) => { throw e; });
    await page.addInitScript((t) => localStorage.setItem('dino-words-v1', JSON.stringify({ stars: 40, sound: false, music: false, theme: t })), theme);
    await page.goto(`${BASE}/#/${route}`, { timeout: 20000 });
    return page;
  };
  const box = (page, sel) => page.locator(sel).first().boundingBox();
  const SIZES = [[1180, 820], [1024, 768], [820, 1180]];
  await Promise.all(SIZES.map(async ([w, h]) => {
    const tag = `${w}x${h}`;
    // 색칠: 그림과 물감이 밀지 않아도 다 보여요
    let page = await open('baby/paint', 'dino', w, h);
    await page.waitForSelector('.paint-picture');
    await page.waitForTimeout(700);
    for (const sel of ['.paint-page', '.paint-palette']) { const b = await box(page, sel); assert.ok(b.y + b.height <= h, `${tag} ${sel} ${b.y + b.height}`); }
    await page.close();
    // 어느 쪽이 많아: 양쪽 그림이 같은 크기이고 칸을 넘지 않아요
    page = await open('numbers/more', 'dino', w, h);
    await page.waitForSelector('.more-side .count-dino');
    await page.waitForTimeout(700);
    const more = await page.evaluate(() => [...document.querySelectorAll('.more-side')].map((s) => {
      const r = s.getBoundingClientRect(), d = [...s.querySelectorAll('.count-dino')].map((x) => x.getBoundingClientRect());
      return { width: Math.round(d[0].width), inside: d.every((x) => x.left >= r.left - 1 && x.right <= r.right + 1 && x.top >= r.top - 1 && x.bottom <= r.bottom + 1) };
    }));
    assert.equal(more[0].width, more[1].width, `${tag} 같은 크기`);
    assert.ok(more[0].width >= 80 && more.every((m) => m.inside), `${tag} ${JSON.stringify(more)}`);
    await page.close();
    // 건물 짓기·짝 맞추기: 배경 그림 위 글자에는 불투명한 종이가 깔려요
    for (const [route, sels] of [['grow', ['.grow-progress', '.grow-title']], ['hangul/match', ['.match-status', '.quiz-q']]]) {
      page = await open(route, 'truck', w, h);
      for (const sel of sels) {
        await page.waitForSelector(sel);
        const bg = await page.locator(sel).first().evaluate((e) => getComputedStyle(e).backgroundColor);
        assert.equal(bg, 'rgb(255, 250, 240)', `${tag} ${sel}`);
      }
      await page.close();
    }
    console.log(`PASS game layout ${tag}`);
  }));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
