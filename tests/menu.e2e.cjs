// 퀴즈 메뉴가 없어지고 놀이가 한글·숫자 놀이의 탭으로 옮겨졌는지 확인해요.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  const origin = process.env.APP_URL || 'http://localhost:8123/';
  try {
    for (const theme of ['dino', 'truck']) {
      const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
      page.setDefaultTimeout(8000);
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.addInitScript((t) => { if (!localStorage.getItem('dino-words-v1')) localStorage.setItem('dino-words-v1', JSON.stringify({ stars: 501, sound: false, music: false, theme: t })); }, theme);
      const top = '.screen:not([aria-hidden])';
      await page.goto(origin);
      await page.locator('.tiles .tile').first().waitFor();
      assert.equal(await page.locator('.tiles .tile').count(), 8, '메뉴는 여덟 칸');
      assert.equal(await page.locator('.tiles a[href="#/quiz"]').count(), 0, '퀴즈 메뉴 없음');
      // 한글 놀이: 낱말 퀴즈(한 판을 끝까지) → 짝 맞추기 → 다른 탭으로
      await page.locator('.tiles a[href="#/hangul"]').click();
      await page.locator(`${top} [data-tab=quiz]`).click();
      const buddies = new Set();
      for (let i = 0; i < 5; i++) {
        // i번째 문제가 뜰 때까지 기다렸다가(앞 문제의 축하가 끝난 뒤) 정답을 골라요
        await page.waitForFunction(([sel, n]) => document.querySelectorAll(`${sel} .trip-route .past`).length === n && document.querySelector(`${sel} .opt:not(.is-right):not([disabled])`) && !document.querySelector(`${sel} .opt.is-right`), [top, i]);
        const name = await page.locator(`${top} .quiz-prompt .listen-visual-clue > [role=img]`).getAttribute('aria-label');
        await page.locator(`${top} .opt[aria-label="${name}"]`).click();
        // 정답 친구: 지금 테마의 친구가 나와요(중장비 테마에서는 매번 굴착기만 나오지 않게 여러 중장비 가운데 하나)
        await page.locator('.buddy.is-in').waitFor();
        buddies.add(await page.locator('.buddy .buddy-art svg').getAttribute('class'));
        await page.waitForFunction(([sel, n]) => document.querySelectorAll(`${sel} .trip-route .past`).length > n || document.querySelector(`${sel} .quiz-end`), [top, i]);
      }
      await page.locator(`${top} .quiz-end`).waitFor();
      assert.ok([...buddies].every((c) => c.includes('truck') === (theme === 'truck')), [...buddies].join(' / '));
      if (theme === 'truck') assert.ok(buddies.size > 1, '중장비 정답 친구가 한 가지만 나와요: ' + [...buddies].join(' / '));
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('dino-words-v1')).stars), 506); // 별 501개로 시작: 새 스티커 축하 창이 뜨지 않게
      await page.locator(`${top} [data-tab=match]`).click();
      assert.equal(await page.locator(`${top} .mcard`).count(), 6);
      await page.locator(`${top} [data-tab=cards]`).click();
      await page.locator(`${top} .letter-grid`).waitFor();
      assert.equal(await page.locator(`${top} .mcard`).count(), 0);
      // 숫자 놀이: 따라 연주
      await page.goto(origin + '#/numbers');
      await page.locator(`${top} [data-tab=band]`).click();
      await page.locator(`${top} .band [data-note="1"]`).click();
      await page.locator(`${top} [data-tab=cards]`).click();
      await page.locator(`${top} .number-grid`).waitFor();
      // 옛 주소와 바로 가기 주소
      await page.goto(origin + '#/quiz');
      await page.locator(`${top}.hangul [data-tab=quiz][aria-selected=true]`).waitFor();
      await page.goto(origin + '#/numbers/band');
      await page.locator(`${top}.numbers [data-tab=band][aria-selected=true]`).waitFor();
      await page.locator(`${top} .band`).waitFor();
      // 짧은 모험은 그대로 낱말 두 개부터
      await page.goto(origin + '#/'); // 주소 없이 열면 지난번 화면에서 이어 하니까 첫 화면을 콕 집어요
      await page.locator('[data-adventure]').click();
      await page.locator(`${top}.quiz .trip-route span`).nth(1).waitFor();
      assert.equal(await page.locator(`${top}.quiz .trip-route span`).count(), 2);
      assert.equal(await page.locator(`${top}.quiz .seg`).count(), 0);
      assert.deepEqual(errors, []);
      console.log('PASS menu', theme);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
