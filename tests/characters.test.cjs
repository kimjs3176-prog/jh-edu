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
  assert.ok(DINOS.length >= 27);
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
    dump: ['vt-bed', 'vt-load', 'vt-gate', 'vt-eyes'],
    mixer: ['vt-spin', 'vt-stripes'],
    crane: ['vt-jib', 'vt-hook', 'vt-payload'],
    bulldozer: ['vt-blade'],
    loader: ['vt-lift', 'vt-scoop'],
    forklift: ['vt-fork', 'vt-payload'],
    pump: ['vt-boom', 'vt-arm', 'vt-pump'],
    ladder: ['vt-lift', 'vt-ladder'],
    piledriver: ['vt-hammer', 'vt-pile'],
    lift: ['vt-boom', 'vt-arm', 'vt-basket'],
  };
  assert.ok(VEHICLES.length >= 14);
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

test('몸은 관절마다 나뉘고, 턱을 움직여도 얼굴은 그대로다', async () => {
  const [{ DINOS }, { dinoSVG }] = await project;
  const joints = {
    theropod: ['pt-tail', 'pt-tail2', 'pt-head', 'pt-jaw', 'pt-knee'], raptor: ['pt-tail2', 'pt-head', 'pt-knee', 'pt-ankle'],
    pachy: ['pt-tail2', 'pt-head', 'pt-knee'], hadro: ['pt-tail2', 'pt-head', 'pt-knee'],
    sauropod: ['pt-tail2', 'pt-head', 'pt-head2', 'pt-knee'], ceratops: ['pt-tail2', 'pt-head', 'pt-knee'],
    stego: ['pt-tail2', 'pt-head', 'pt-knee'], ankylo: ['pt-tail', 'pt-head', 'pt-knee'], mammal: ['pt-tail', 'pt-head', 'pt-knee'],
    ptero: ['pt-head', 'pt-tipf', 'pt-tipb'], plesio: ['pt-tail2', 'pt-head2', 'pt-fa'], mosa: ['pt-tail2', 'pt-head', 'pt-jaw', 'pt-fa', 'pt-fb'],
  };
  for (const d of DINOS) {
    const svg = dinoSVG(d.type, d), kind = ['raptor', 'galli', 'ovi'].includes(d.variant) ? 'raptor' : d.type;
    assert.ok(joints[kind], d.type);
    for (const cls of joints[kind]) assert.ok(pivot(svg, cls), `${d.ko} ${cls}`);
    // 자른 자리가 틀리면 얼굴 앞쪽이 통째로 턱에 붙어요: 턱 조각은 낮고 작아야 해요
    if (joints[kind].includes('pt-jaw')) {
      const { points } = await import('../js/paper.js');
      const jaw = svg.slice(svg.lastIndexOf('pt-jaw')).match(/ d="([^"]+)"/)[1];
      const ys = points(jaw).map((p) => p.y);
      assert.ok(Math.max(...ys) - Math.min(...ys) < 24, `${d.ko} 턱 높이`);
    }
  }
});

test('바퀴와 눈은 그림에 적힌 축으로만 돈다 (fill-box와 섞이면 바퀴가 날아가요)', () => {
  const fs = require('node:fs'), path = require('node:path');
  for (const f of ['app.css', 'joints.css']) {
    const css = fs.readFileSync(path.join(__dirname, '../css', f), 'utf8');
    for (const line of css.split('\n')) {
      if (/\.vt-(wheel|spin|eyes|puff|dust)\b/.test(line)) assert.doesNotMatch(line, /fill-box/, line);
    }
  }
});

test('새 관절의 동작 이름은 모두 정의되어 있고, 목록용 가벼운 그림도 무늬를 지킨다', async () => {
  const fs = require('node:fs'), path = require('node:path');
  const css = ['app.css', 'joints.css'].map((f) => fs.readFileSync(path.join(__dirname, '../css', f), 'utf8')).join('\n');
  const joints = fs.readFileSync(path.join(__dirname, '../css/joints.css'), 'utf8');
  for (const m of joints.matchAll(/animation:\s*([a-zA-Z]+)/g)) {
    if (m[1] !== 'none') assert.match(css, new RegExp(`@keyframes ${m[1]}\\s*\\{`), m[1]);
  }
  assert.match(joints, /prefers-reduced-motion: reduce\)\s*\{\s*\.dino \.pt, \.truck \.pt/);
  const [{ DINOS }, { dinoSVG }] = await project;
  const full = dinoSVG(DINOS[0].type, DINOS[0]), lite = dinoSVG(DINOS[0].type, { ...DINOS[0], lite: true });
  assert.ok(lite.length < full.length * .85 && !lite.includes('<!--') && hasClass(lite, 'pt-jaw'));
});

test('사냥꾼은 매서운 눈, 초식 친구는 동그란 눈을 가진다', async () => {
  const [{ DINOS }, { dinoSVG }] = await project;
  const amber = (id) => { const d = DINOS.find((x) => x.id === id); return dinoSVG(d.type, d).includes('#E0A630'); };
  for (const id of ['trex', 'spino', 'raptor', 'allo', 'carno', 'dilo', 'smilo', 'mosa']) assert.ok(amber(id), id);
  for (const d of DINOS.filter((x) => x.diet === 'plant')) assert.ok(!amber(d.id), d.id);
});

test('이은 자리: 그늘과 무늬가 온몸에서 이어지고 몸 밖으로 새지 않는다', async () => {
  const { split, points } = await import('../js/paper.js');
  const d = 'M6 86 C30 78 56 68 80 66 C96 60 112 60 124 66 L130 100 C96 104 36 92 6 86 Z';
  const o = { fill: '#111', belly: '#222', spot: '#333', mark: 'stripe' };
  const b = split(d, { tail: [[56, 81, 180]] }, o), whole = split(d, {}, o).body.html;
  const area = (html, fill) => (html.match(new RegExp(`<path d="([^"]*)" fill="${fill}"`))?.[1] || '').split(/(?=M)/).filter(Boolean)
    .reduce((sum, one) => { const p = points(one); return sum + Math.abs(p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q.x * r.y - r.x * q.y; }, 0) / 2); }, 0);
  // 두 조각의 배 색을 더하면 온몸의 배 색 이상(관절에서 겹치는 만큼만 더)이어야 해요
  const sum = area(b.body.html, '#222') + area(b.tail[0].html, '#222'), all = area(whole, '#222');
  assert.ok(all > 50 && sum >= all * .97 && sum < all * 2, `${sum} / ${all}`);
  const [{ DINOS }, { dinoSVG }] = await project;
  for (const x of DINOS) {
    const svg = dinoSVG(x.type, x);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, x.ko);
    for (const m of svg.matchAll(/ d="(M[^"]+)"[^>]*stroke="none"/g)) for (const one of m[1].split(/(?=M)/)) for (const q of points(one)) {
      assert.ok(q.x > -12 && q.x < 210 && q.y > -8 && q.y < 156, `${x.ko} ${q.x},${q.y}`);
    }
  }
});
