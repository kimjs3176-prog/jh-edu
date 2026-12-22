// 여행 무대 놀이: 어떤 화면 크기에서도 답 버튼과 도착 화면 버튼이 잘리지 않고, 첫 물음 나레이션이 끊기지 않는지 확인해요.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

const ORIGIN = process.env.APP_URL || 'http://localhost:8123/';
const TOP = '.screen:not([aria-hidden])';
const GAMES = [['hangul', 'find'], ['hangul', 'quiz'], ['abc', 'find'], ['numbers', 'count'], ['numbers', 'more'], ['numbers', 'math'], ['baby', 'find'], ['trucks', 'who'], ['english', 'practice']];
const SIZES = [[1280, 720], [1024, 768], [768, 1024], [844, 390], [740, 360], [390, 844], [360, 640], [320, 568]];

// 버튼이 스크롤 없이 보이는 비율(%) 가운데 가장 작은 값
const leastVisible = (sel) => {
  const seen = (el) => {
    const r = el.getBoundingClientRect();
    let t = Math.max(r.top, 0), b = Math.min(r.bottom, innerHeight), l = Math.max(r.left, 0), e = Math.min(r.right, innerWidth);
    for (let a = el.parentElement; a; a = a.parentElement) {
      if (!/(auto|scroll|hidden|clip)/.test(getComputedStyle(a).overflowY)) continue;
      const q = a.getBoundingClientRect();
      t = Math.max(t, q.top); b = Math.min(b, q.bottom); l = Math.max(l, q.left); e = Math.min(e, q.right);
    }
    return (Math.max(0, b - t) * Math.max(0, e - l)) / (r.width * r.height);
  };
  const all = [...document.querySelectorAll(sel)].filter((x) => x.offsetParent);
  return { n: all.length, min: Math.round(Math.min(...all.map(seen)) * 100) };
};

(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const errors = [];
  const open = async (viewport, save) => {
    const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
    page.setDefaultTimeout(15000);
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript((s) => { if (!localStorage.getItem('dino-words-v1')) localStorage.setItem('dino-words-v1', JSON.stringify({ stars: 501, sound: false, music: false, theme: 'dino', ...s })); }, save);
    return page;
  };
  try {
    // 1) 답 버튼
    const fit = async ([width, height]) => {
      for (const theme of ['dino', 'truck']) {
        const page = await open({ width, height }, { theme });
        for (const [route, tab] of GAMES) {
          if (route === 'trucks' && theme === 'dino') continue;
          await page.goto(`${ORIGIN}#/${route}`);
          await page.locator(`${TOP}.${route} :is([data-tab=${tab}],[data-mode=${tab}])`).click();
          await page.locator(`${TOP}.${route} .trip-slot button`).first().waitFor();
          await page.waitForTimeout(250);
          const { n, min } = await page.evaluate(leastVisible, `${TOP} .trip-slot button`);
          assert.ok(n >= 2 && min >= 95, `${theme} ${width}x${height} ${route}/${tab}: 버튼 ${n}개, 가장 적게 보이는 버튼 ${min}%`);
        }
        await page.close();
      }
    };
    for (let i = 0; i < SIZES.length; i += 4) await Promise.all(SIZES.slice(i, i + 4).map(fit));

    // 2) 도착 화면 버튼
    await Promise.all([[740, 360], [844, 390], [320, 568], [1280, 720]].map(async ([width, height]) => {
      const page = await open({ width, height }, {});
      await page.goto(`${ORIGIN}#/numbers`);
      await page.locator(`${TOP} [data-tab=more]`).click();
      const end = page.locator(`${TOP} .trip-end:not([hidden]) [data-again]`);
      for (let i = 0; i < 150 && !(await end.count()); i++) {
        if (!(await page.locator(`${TOP} .trip-slot .is-right`).count())) {
          const side = page.locator(`${TOP} .trip-slot .more-side:not([disabled]):not(.is-wrong)`);
          if (await side.count()) await side.nth(i % (await side.count())).click({ timeout: 500 }).catch(() => {});
        }
        await page.waitForTimeout(200);
      }
      await end.waitFor();
      await page.waitForTimeout(400);
      const { n, min } = await page.evaluate(leastVisible, `${TOP} .trip-end :is(button,a)`);
      assert.ok(n === 2 && min >= 95, `${width}x${height} 도착 화면 버튼 ${n}개, ${min}%`);
      await page.close();
    }));

    // 3) 지난번 놀이로 다시 들어가면 첫 물음을 끝까지 말해요(화면을 바꾸면서 끊지 않아요)
    const voice = await open({ width: 1024, height: 768 }, { sound: true, resume: { route: 'home', tabs: { numbers: 'math' } } });
    await voice.addInitScript(() => {
      window.heard = [];
      for (const k of ['play', 'pause']) { const f = HTMLMediaElement.prototype[k]; HTMLMediaElement.prototype[k] = function () { window.heard.push(k); return f.call(this); }; }
    });
    await voice.goto(ORIGIN);
    await voice.locator('.tiles a[href="#/numbers"]').waitFor();
    await voice.waitForTimeout(1200);
    await voice.evaluate(() => { window.heard = []; });
    await voice.locator('.tiles a[href="#/numbers"]').click();
    await voice.waitForFunction(() => window.heard.includes('play'));
    await voice.waitForTimeout(500);
    const heard = await voice.evaluate(() => window.heard);
    assert.ok(heard.lastIndexOf('pause') < heard.indexOf('play'), `첫 물음이 끊기지 않음: ${heard}`);
    await voice.close();

    // 4) 짧은 모험을 해도 한글 놀이에서 보던 탭이 그대로예요
    const trip = await open({ width: 1024, height: 768 }, { resume: { route: 'home', tabs: { hangul: 'vowels' } } });
    await trip.goto(ORIGIN);
    await trip.locator('[data-adventure]').click();
    await trip.locator(`${TOP} .trip-slot .opt`).first().waitFor();
    assert.match(await trip.title(), /짧은 모험/);
    await trip.goto(`${ORIGIN}?again`); // 앱을 껐다 켠 것처럼
    await trip.locator('.tiles a[href="#/hangul"]').click();
    await trip.locator(`${TOP} [data-tab=vowels][aria-selected=true]`).waitFor();
    await trip.close();

    assert.deepEqual(errors, []);
    console.log('PASS 여행 무대: 답 버튼·도착 버튼이 모든 크기에서 보임, 첫 물음, 모험 뒤 탭 기억');
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
