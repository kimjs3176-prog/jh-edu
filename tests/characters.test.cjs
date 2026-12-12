const test = require('node:test');
const assert = require('node:assert/strict');

// The same renderers are used by cards, games and stickers. All known variants
// must preserve the view box, accessible name and named motion pivots.
const project = Promise.all([import('../js/data.js'), import('../js/dinos.js'), import('../js/trucks.js')]);
const hasClass = (svg, cls) => [...svg.matchAll(/class="([^"]+)"/g)]
  .some((m) => m[1].split(/\s+/).includes(cls));
const stableShell = (svg, label) => {
  assert.match(svg, /^<svg\b/);
  assert.match(svg, /viewBox="-4 0 206 150"/);
  assert.match(svg, /role="img"/);
  assert.ok(svg.includes(`aria-label="${label}"`), label);
  assert.match(svg, /<\/svg>$/);
  assert.ok(!/(?:NaN|undefined)/.test(svg), label);
};
const ids = (svg) => [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
const pivot = (svg, cls) => [...svg.matchAll(/<g\b[^>]*class="([^"]+)"[^>]*style="transform-origin:[^"]+"/g)]
  .some((m) => m[1].split(/\s+/).includes(cls));

test('모든 공룡 카드는 같은 크기·접근 이름·표정과 종이 조각을 유지한다', async () => {
  const [{ DINOS }, { dinoSVG }] = await project;
  assert.ok(DINOS.length >= 26);
  for (const d of DINOS) {
    const svg = dinoSVG(d.type, { ...d, label: d.ko, noShadow: true });
    stableShell(svg, d.ko);
    for (const cls of ['dino-body', 'dino-cutout', 'dino-paper', 'dino-eye', 'dino-pupil']) {
      assert.ok(hasClass(svg, cls), `${d.ko} ${cls}`);
    }
    assert.ok(/transform-origin:/.test(svg), d.ko);
  }
});

test('중장비의 움직이는 축과 겹 인쇄가 각 모델에서 보존된다', async () => {
  const [{ VEHICLES }, , { vehicleSVG }] = await project;
  const moving = {
    excavator: ['vt-boom', 'vt-arm', 'vt-bucket'],
    dump: ['vt-bed', 'vt-load', 'vt-eyes'],
    mixer: ['vt-spin', 'vt-stripes'],
    crane: ['vt-hook', 'vt-payload'],
    bulldozer: ['vt-blade'],
    loader: ['vt-lift', 'vt-scoop'],
    forklift: ['vt-fork', 'vt-payload'],
    pump: ['vt-boom', 'vt-arm', 'vt-pump'],
    ladder: ['vt-lift', 'vt-ladder'],
  };
  assert.ok(VEHICLES.length >= 12);
  for (const v of VEHICLES) {
    const svg = vehicleSVG(v.id, { ...v, label: v.ko });
    stableShell(svg, v.ko);
    assert.ok(hasClass(svg, 'truck-body') && hasClass(svg, 'dino-paper'), v.ko);
    assert.ok(pivot(svg, 'vt-wheel'), v.ko);
    for (const cls of moving[v.id] || []) assert.ok(pivot(svg, cls), `${v.ko} ${cls}`);
  }
});

test('스티커 실루엣·좌우 보기·화면 읽기 설정은 색칠 본과 독립적이다', async () => {
  const [{ DINOS, VEHICLES }, { dinoSVG }, { vehicleSVG }] = await project;
  for (const [renderer, id, props] of [[dinoSVG, DINOS[0].type, DINOS[0]], [vehicleSVG, VEHICLES[0].id, VEHICLES[0]]]) {
    const normal = renderer(id, { ...props, noShadow: true });
    const lock = renderer(id, { ...props, silhouette: true, flip: true, noShadow: true });
    assert.match(normal, /aria-hidden="true"/);
    assert.match(lock, /translate\(200 0\) scale\(-1 1\)/);
    assert.notEqual(normal, lock);
    assert.match(normal, /<linearGradient/);
    assert.doesNotMatch(lock, /<linearGradient/);
    assert.deepEqual(ids(lock), []);
    assert.doesNotMatch(lock, /NaN|undefined/);
  }
});


test('채색용 그라데이션은 같은 화면의 여러 캐릭터에서 충돌하지 않는다', async () => {
  const [{ DINOS, VEHICLES }, { dinoSVG }, { vehicleSVG }] = await project;
  const samples = [...DINOS.flatMap((d) => [dinoSVG(d.type, d), dinoSVG(d.type, { ...d, flip: true })]),
    ...VEHICLES.flatMap((v) => [vehicleSVG(v.id, v), vehicleSVG(v.id, { ...v, flip: true })])];
  const unique = new Set();
  for (const svg of samples) {
    const [id, ...extra] = ids(svg);
    assert.ok(id && !extra.length && !unique.has(id), id);
    unique.add(id);
    assert.ok(svg.includes(`fill="url(#${id})"`), id);
  }
});

test('걷기와 작업 동작이 연결되고 동작 줄이기에서 큰 동작과 눈 깜빡임을 끈다', () => {
  const css = require('node:fs').readFileSync(require('node:path').join(__dirname, '../css/app.css'), 'utf8');
  for (const key of ['gaitWeight', 'gaitFoot', 'welcomeNod', 'workSuspension', 'pumpBoom', 'ladderLift']) {
    assert.match(css, new RegExp(`@keyframes\\s+${key}\\s*\\{`));
    assert.match(css, new RegExp(`animation:\\s*${key}\\b`));
  }
  const quiet = [...css.matchAll(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g)]
    .flatMap((m) => [...m[1].matchAll(/([^{}]+)\{[^{}]*animation:\s*none\b/g)].map((rule) => rule[1])).join('\n');
  for (const selector of ['.hero-dino.is-moving', '.is-dance', '.vt-eyes', '.vt-pump', '.vt-ladder', '.vt-load']) {
    assert.ok(quiet.includes(selector), `동작 줄이기: ${selector}`);
  }
});
