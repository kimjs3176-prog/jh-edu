// 공룡 말놀이 전체 동작 테스트 (Playwright)
// 실행: tests/README.md 참고. 서버 주소는 APP_URL 환경 변수로 바꿀 수 있어요.
const { chromium } = require('playwright');

const U = process.env.APP_URL || 'http://localhost:8123/';
let failed = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
  if (!ok) failed++;
};
const top = '#app > .screen:last-child';

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(U);
  await p.evaluate(() => localStorage.clear());
  await p.reload(); await p.waitForTimeout(800);

  // 화면 전환과 탭 제목
  await p.click('.tile--abc'); await p.waitForTimeout(600);
  check('메뉴를 누르면 해당 화면으로 전환', await p.locator(`${top}.abc`).count() === 1);
  check('화면마다 탭 제목이 바뀜', (await p.title()).startsWith('ABC 놀이'), await p.title());
  await p.goBack();
  await p.waitForSelector('#app > .home:not([inert])', { timeout: 2000 });
  await p.waitForSelector('#app > .screen[inert]', { state: 'detached', timeout: 2000 });
  check('뒤로 가기 후 화면이 하나만 남음', await p.locator('#app > .screen').count() === 1);

  // 도감: 손가락 끌기로 넘기기
  await p.goto(U + '#/book'); await p.waitForTimeout(700);
  const box = await p.locator('.dino-card').boundingBox();
  await p.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2); await p.mouse.down();
  await p.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2, { steps: 8 }); await p.mouse.up();
  await p.waitForTimeout(400);
  check('도감 카드를 끌어서 다음 공룡으로', await p.getAttribute('.strip-item[aria-selected=true]', 'data-i') === '1');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300);
  check('도감 ← → 키로 넘기기', await p.getAttribute('.strip-item[aria-selected=true]', 'data-i') === '2');

  // 상세 창: 초점 가두기와 복귀
  await p.goto(U + '#/abc'); await p.waitForTimeout(600);
  await p.focus('.letter[data-i="2"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  let inside = true;
  for (let i = 0; i < 4; i++) { await p.keyboard.press('Tab'); inside = inside && await p.evaluate(() => !!document.activeElement.closest('.sheet')); }
  check('창이 열리면 Tab이 창 안에서만 돎', inside);
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  check('Esc로 닫으면 누른 카드로 초점 복귀', await p.evaluate(() => document.activeElement.dataset.i === '2'));

  // 따라 쓰기 채점
  await p.goto(U + '#/trace'); await p.locator('[data-write-mode=free]').click(); await p.waitForTimeout(600);
  await p.evaluate(() => {
    const g = document.querySelector('.trace-guide');
    const i = document.querySelector('.trace-ink').getContext('2d');
    i.setTransform(1, 0, 0, 1, 0, 0); i.drawImage(g, 0, 0);
  });
  await p.click('[data-done]'); await p.waitForTimeout(200);
  check('글자를 따라 쓰면 통과', (await p.getAttribute('.trace-msg', 'class')).includes('is-good'));
  await p.waitForTimeout(1700);
  await p.evaluate(() => {
    const c = document.querySelector('.trace-ink'); const i = c.getContext('2d');
    i.setTransform(1, 0, 0, 1, 0, 0); i.fillStyle = '#f00'; i.fillRect(0, 0, c.width, c.height);
  });
  await p.click('[data-done]'); await p.waitForTimeout(200);
  check('화면을 마구 칠하면 다시 하기', !(await p.getAttribute('.trace-msg', 'class')).includes('is-good'));

  // 퀴즈: 힌트 사다리와 간격 반복 기록
  const mastery = () => p.evaluate(() => JSON.parse(localStorage.getItem('dino-words-v1') || '{}').mastery || {});
  await p.goto(U + '#/quiz'); await p.waitForTimeout(800);
  const opts = p.locator(`${top} .opt`);
  // 첫 문제: 앞에서부터 차례로 눌러 보며 힌트 → 정답 보여 주기 흐름 확인
  // (정답이 앞쪽에 있으면 이 흐름은 건너뛰고 기록만 확인)
  let hinted = false, revealed = false;
  for (let i = 0; i < await opts.count(); i++) {
    await opts.nth(i).click(); await p.waitForTimeout(150);
    const cls = await p.getAttribute(`${top} .quiz-feedback`, 'class');
    if (cls.includes('is-good')) break; // 운 좋게 정답
    if (cls.includes('is-hint')) hinted = true;
    if (cls.includes('is-reveal')) { revealed = true; break; }
  }
  const m1 = await mastery();
  const first = Object.entries(m1)[0];
  if (revealed) {
    check('한 번 틀리면 힌트', hinted);
    check('두 번 틀리면 정답을 보여 줌', await p.locator(`${top} .opt.is-reveal`).count() === 1);
    check('정답을 본 낱말은 상자 0(바로 다시 나옴)', first && first[1].box === 0, JSON.stringify(first));
  } else {
    check('첫 문제 기록됨', !!first, JSON.stringify(first));
  }
  // 나머지는 한 번에 맞히기: 각 보기를 눌러 맞을 때까지
  for (let k = 1; k < 5; k++) {
    await p.waitForTimeout(3800);
    const o = p.locator(`${top} .opt`);
    for (let i = 0; i < await o.count(); i++) {
      if (await o.nth(i).isDisabled()) continue;
      await o.nth(i).click(); await p.waitForTimeout(120);
      const cls = await p.getAttribute(`${top} .quiz-feedback`, 'class');
      if (cls.includes('is-good') || cls.includes('is-reveal')) break;
    }
  }
  await p.waitForTimeout(3800);
  const m2 = await mastery();
  check('한 판 5문제가 모두 기록됨', Object.keys(m2).length === 5, `${Object.keys(m2).length}개`);
  check('끝 화면에 진도 표시', await p.locator(`${top} .end-progress`).count() === 1);
  const stars = await p.evaluate(() => JSON.parse(localStorage.getItem('dino-words-v1')).stars);
  check('별이 쌓임', stars >= 4, `별 ${stars}개`);
  await p.waitForTimeout(2200);
  check('별 5개 이상이면 라운드 끝에 스티커 축하', await p.locator('.celebrate').count() === 1);
  await p.keyboard.press('Escape');

  // 간격 반복: 한 번 맞힌 낱말(상자 1)이 있으면 다음 판 첫 문제로 나옴(성공 경험 먼저)
  const known = Object.entries(m2).filter(([, v]) => v.box >= 1).map(([k]) => k);
  // 무작위 보기 순서에 따라 다섯 문제 모두 힌트를 받을 수 있어요.
  // 이 경우 새 낱말 하나를 정답으로 기록해 첫 문제 검사의 전제조건을 만들어요.
  if (!known.length) {
    const opener = await p.evaluate(async () => {
      const { record, boxOf } = await import('./js/learning.js');
      const { quizPool } = await import('./js/data.js');
      const word = quizPool().find(item => boxOf(item) < 0);
      record(word, 'right');
      return word.en;
    });
    known.push(opener);
  }
  const firstPick = await p.evaluate(async () => {
    const { pickRound } = await import('./js/learning.js');
    const { quizPool } = await import('./js/data.js');
    return pickRound(quizPool(), 8)[0].en;
  });
  check('다음 판은 아는 낱말로 시작', known.includes(firstPick), `${firstPick}`);
  const dueSoon = await p.evaluate(async () => {
    const { pickRound } = await import('./js/learning.js');
    const { quizPool } = await import('./js/data.js');
    const m = JSON.parse(localStorage.getItem('dino-words-v1')).mastery;
    const zero = Object.entries(m).filter(([, v]) => v.box === 0).map(([k]) => k);
    const round = pickRound(quizPool(), 8).map((x) => x.en);
    const back = zero.filter((z) => round.includes(z)).length;
    return { zero: zero.length, back, ok: back === Math.min(zero.length, 6) };
  });
  check('틀렸던 낱말은 다음 판에 다시 나옴(최대 6개)', dueSoon.ok, `틀린 ${dueSoon.zero}개 중 ${dueSoon.back}개`);

  // 짝 맞추기: 같은 뜻 카드 두 장을 뒤집으면 짝이 맞아요
  await p.goto(U + '#/quiz'); await p.waitForTimeout(700);
  await p.click(`${top} [data-tab=match]`); await p.waitForTimeout(500);
  const pairs = await p.evaluate(() => {
    return [...document.querySelectorAll('.mcard')].map((m) => m.querySelector('.mcard-face').innerText.trim());
  });
  check('짝 맞추기 카드 6장', pairs.length === 6, `${pairs.length}장`);
  // 첫 카드와 짝인 카드 찾기: 한국어 카드의 영어 짝은 퀴즈 낱말 목록으로 확인
  const pairIdx = await p.evaluate(async () => {
    const { quizPool } = await import('./js/data.js');
    const pool = quizPool();
    const cards = [...document.querySelectorAll('.mcard')].map((m) => ({ ko: m.querySelector('.mcard-face [lang=ko]')?.textContent, en: m.querySelector('.mcard-face [lang=en]')?.textContent }));
    const key = (c) => c.ko ? pool.find((w) => w.ko === c.ko).en : c.en;
    const k0 = key(cards[0]);
    return cards.findIndex((c, i) => i > 0 && key(c) === k0);
  });
  await p.click('.mcard[data-i="0"]'); await p.click(`.mcard[data-i="${pairIdx}"]`); await p.waitForTimeout(400);
  check('짝을 찾으면 카드가 열린 채 남음', await p.locator('.mcard.is-found').count() === 2);

  // 도감 먹이 주기
  await p.goto(U + '#/book'); await p.waitForTimeout(700);
  await p.click('.strip-item[data-i="0"]'); await p.waitForTimeout(300);
  await p.click('.food[data-food=plant]'); await p.waitForTimeout(100);
  check('맞지 않는 먹이는 고개를 저음', await p.locator('.card-art.is-nope').count() === 1);
  await p.click('.food[data-food=meat]'); await p.waitForTimeout(100);
  check('맞는 먹이를 주면 냠냠', await p.locator('.card-art.is-chomp').count() === 1);

  // 아이 잠금: 누르면 켜지고, 1.5초 꾹 눌러야 풀림
  await p.goto(U + '#/'); await p.waitForTimeout(700);
  await p.click('[data-lock]'); await p.waitForTimeout(200);
  check('잠금을 켜면 소리 끄기 버튼이 숨음', await p.evaluate(() => document.body.classList.contains('is-locked') && getComputedStyle(document.querySelector('[data-sound]')).display === 'none'));
  await p.click('[data-lock]'); await p.waitForTimeout(200);
  check('잠금은 한 번 눌러서는 안 풀림', await p.evaluate(() => JSON.parse(localStorage.getItem('dino-words-v1')).locked === true));
  const lb = await p.locator('[data-lock]').boundingBox();
  await p.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2); await p.mouse.down(); await p.waitForTimeout(1800); await p.mouse.up();
  check('1.5초 꾹 누르면 잠금 풀림', await p.evaluate(() => JSON.parse(localStorage.getItem('dino-words-v1')).locked === false));

  // 공룡 24종
  check('공룡 26종', await p.evaluate(async () => (await import('./js/data.js')).DINOS.length) === 26);

  // 숫자 놀이: 10칸 상자
  await p.goto(U + '#/numbers'); await p.waitForTimeout(600);
  await p.click('[data-tab=count]'); await p.waitForTimeout(400);
  const cells = await p.locator('.count-field > *').count();
  check('세어 보기는 항상 10칸', cells === 10, `${cells}칸`);

  // 휴대폰 너비에서 가로 넘침 없음
  const q = await b.newPage({ viewport: { width: 375, height: 740 } });
  let overflow = [];
  for (const r of ['', 'book', 'hangul/quiz', 'hangul/match', 'numbers/band', 'globe', 'trace', 'numbers', 'stickers']) {
    await q.goto(U + '#/' + r); await q.waitForTimeout(700);
    if (await q.evaluate(() => { const s = document.querySelector('#app > .screen:last-child'); return s.scrollWidth > s.clientWidth + 1; })) overflow.push(r || 'home');
  }
  check('휴대폰 너비에서 가로 넘침 없음', overflow.length === 0, overflow.join(','));

  check('페이지 오류 없음', errs.length === 0, errs.join(' / '));
  await b.close();
  console.log(failed ? `\n${failed}개 실패` : '\n모두 통과');
  process.exit(failed ? 1 : 0);
})();
