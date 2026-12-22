const assert = require('node:assert/strict');
const { chromium } = require('playwright');

async function test(browser, theme, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true,
    reducedMotion: theme === 'truck' ? 'reduce' : 'no-preference' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(6000);
  await page.addInitScript(theme => {
    if (localStorage.getItem('dino-words-v1')) return;
    localStorage.setItem('dino-words-v1', JSON.stringify({ theme, sound: theme === 'dino' }));
  }, theme);
  await page.goto((process.env.APP_URL || 'http://localhost:8123/') + '#/numbers');
  await page.tap('[data-tab=band]');
  const stars = () => page.evaluate(() => JSON.parse(localStorage.getItem('dino-words-v1')).stars);
  const tap = i => page.tap('[data-note="' + i + '"]');
  await tap(1);
  assert.equal(await stars(), 0);
  await page.tap('[data-play]');
  for (let size = 2; size <= 4; size++) {
    const notes = [];
    for (let i = 1; i <= size; i++) {
      const lit = page.locator('.band-track b:nth-child(' + i + ').lit');
      await lit.waitFor();
      notes.push(Number(await lit.textContent()) - 1);
    }
    await page.waitForSelector('[data-note]:enabled');
    assert.ok(await page.locator('.band').evaluate(el => el.scrollWidth <= el.clientWidth));
    await tap((notes[0] + 1) % 3);
    assert.equal(await page.locator('.hint').getAttribute('data-note'), String(notes[0]));
    for (const note of notes) await tap(note);
  }
  await page.locator('.band-score', { hasText: '연주 완성' }).waitFor(); // 다 같이 연주한 뒤에 끝나요
  await tap(1);
  assert.equal(await stars(), 2);
  await page.tap('[data-play]');
  // 짝 맞추기는 이제 한글 놀이의 탭이에요
  await page.evaluate(() => { location.hash = '#/hangul/match'; });
  await page.waitForSelector('.screen.hangul:not([aria-hidden]) .mcard');
  await page.waitForFunction(() => document.querySelectorAll('.screen').length === 1);
  const sameSide = await page.locator('.mcard-face--ko').evaluateAll(els => els.map(el => el.closest('button').dataset.i));
  for (let i = 0; i < 2; i++) {
    for (const idx of sameSide.slice(0, 2)) await page.tap('.mcard[data-i="' + idx + '"]');
    await page.waitForSelector('.mcard.is-open', { state: 'detached' });
  }
  await page.tap('.mcard');
  await page.tap('.mcard.is-clue');
  assert.equal(await page.locator('.is-found').count(), 2);
  assert.equal(await stars(), 2);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.context().setOffline(true);
  await page.reload();
  await page.evaluate(() => { location.hash = '#/numbers/band'; }); // 오프라인에서도 숫자 놀이의 따라 연주가 열려요
  await page.waitForSelector('.screen.numbers:not([aria-hidden]) .band');
  await page.waitForFunction(() => document.querySelectorAll('.screen').length === 1);
  await tap(2);
  assert.equal(await stars(), 2);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS', theme, width, height);
}

(async () => {
  const browser = await chromium.launch();
  try {
    await Promise.all([test(browser, 'dino', 390, 844), test(browser, 'truck', 740, 360)]);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
