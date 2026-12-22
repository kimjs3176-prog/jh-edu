// 글자 만들기: 그림 낱말의 첫 글자를 만들면 별을 받고 다음 그림으로 넘어가요
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.BASE || 'http://localhost:8123';
const SHOTS = process.env.SHOTS;
(async () => {
  const browser = await chromium.launch();
  const open = async (width, height) => {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on('pageerror', (e) => { throw e; });
    await page.addInitScript(() => localStorage.setItem('dino-words-v1', JSON.stringify({ stars: 1, sound: false, music: false })));
    await page.goto(`${BASE}/#/hangul/build`, { timeout: 20000 });
    await page.waitForSelector('.syl-goal-ko');
    return page;
  };
  const target = (page) => page.evaluate(async () => {
    const { SYLLABLE_WORDS, CHO, JUNG } = await import('./js/data.js');
    const word = document.querySelector('[data-goal]').getAttribute('aria-label').replace(' 듣기', '');
    const s = Object.keys(SYLLABLE_WORDS).find((k) => SYLLABLE_WORDS[k][0] === word), t = s.charCodeAt(0) - 0xac00;
    return { s, word, c: CHO.findIndex((x) => x[1] === Math.floor(t / 588)), j: JUNG.findIndex((x) => x[1] === Math.floor((t % 588) / 28)) };
  });
  const stars = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('dino-words-v1')).stars);
  await Promise.all([
    (async () => {
      const page = await open(1180, 820);
      const first = await target(page);
      assert.notEqual(await page.locator('.syllable').textContent(), first.s, '처음부터 답이 보이지 않아요');
      assert.equal(await page.locator(`.chip--c[data-c="${first.c}"]`).getAttribute('aria-pressed'), 'true', '처음엔 자음을 골라 둬요');
      // 네 번 헷갈리면 맞는 모음이 반짝여요
      const others = [0, 1, 2, 3, 4].filter((x) => x !== first.j).slice(0, 4);
      for (const x of others) await page.click(`.chip--j[data-j="${x}"]`);
      assert.equal(await page.locator('.chip.is-hint').getAttribute('data-j'), `${first.j}`);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/s1.png` });
      await page.click(`.chip--j[data-j="${first.j}"]`);
      assert.equal(await page.locator('.syl-goal-word.is-right b').textContent(), first.s);
      assert.equal(await stars(page), 2);
      await page.click(`.chip--j[data-j="${first.j}"]`);
      assert.equal(await stars(page), 2, '같은 답을 또 눌러도 별은 한 번');
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/s2.png` });
      await page.waitForFunction((w) => !document.querySelector('[data-goal]').getAttribute('aria-label').startsWith(w), first.word, { timeout: 7000 });
      const second = await target(page);
      await page.click('[data-goal-next]');
      assert.notEqual((await target(page)).s, second.s);
      console.log('PASS syllable goal'); await page.close();
    })(),
    ...[[1024, 768], [820, 1180], [800, 360], [390, 844]].map(async ([w, h]) => {
      const page = await open(w, h);
      await page.waitForTimeout(500);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/s${w}.png` });
      const over = await page.evaluate(() => {
        const box = (s) => document.querySelector(s).getBoundingClientRect(), all = [...document.querySelectorAll('.builder > *')].map((e) => e.getBoundingClientRect());
        return { x: all.some((b) => b.left < 0 || b.right > innerWidth + 1), stack: all.some((b, i) => i && b.top < all[i - 1].bottom - 1), end: Math.round(box('.builder').bottom) };
      });
      assert.equal(over.x || over.stack, false, `${w}x${h} ${JSON.stringify(over)}`);
      if (h >= 700) assert.ok(over.end <= h, `${w}x${h} ${over.end}`);
      console.log(`PASS builder fits ${w}x${h}`); await page.close();
    }),
  ]);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
