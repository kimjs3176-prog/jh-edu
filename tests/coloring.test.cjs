const assert = require('node:assert/strict');
const { test } = require('node:test');
const src = import('../js/coloring.js');

test('두 테마의 색칠 그림은 한영 이름이 있고 식별자가 겹치지 않는다', async () => {
  const { PAINT_COLORS, PAINT_PAGES } = await src;
  assert.equal(PAINT_COLORS.length, 8);
  const all = Object.values(PAINT_PAGES).flat();
  assert.deepEqual(Object.values(PAINT_PAGES).map(sets => sets.length), [3,3]);
  assert.equal(new Set(all.map(x=>x.id)).size, all.length);
  for (const page of all) {
    assert.ok(page.ko && page.en && page.hint.every(Boolean));
    assert.ok(page.parts.length >= 4);
    assert.equal(new Set(page.parts.map(p=>p.id)).size, page.parts.length);
    assert.ok(page.parts.every(p=>p.ko && p.en && /^(path|circle|ellipse)$/.test(p.tag)));
  }
});

test('한 영역의 저장·지우기·되돌리기가 이전 놀이와 다른 그림을 덮지 않는다', async () => {
  const { paintPatch, paintValue } = await src;
  const initial = {
    stars: 12, seen: ['tri'], traced: ['ㄱ'], grow: { care: 9 },
    colors: { legacy: true },
    coloring: { active: { truck: 'truck-rescue' }, pages: { 'dino-garden': { sun: 'yellow' }, 'truck-rescue': { star: 'pink' } } },
  };
  const painted = { ...initial, ...paintPatch(initial,'dino-garden','flower','blue') };
  assert.equal(paintValue(painted,'dino-garden','sun'),'yellow');
  assert.equal(paintValue(painted,'dino-garden','flower'),'blue');
  assert.equal(paintValue(painted,'truck-rescue','star'),'pink');
  assert.deepEqual(painted.colors,initial.colors);
  assert.equal(painted.stars,12);
  assert.deepEqual(painted.traced,['ㄱ']);
  assert.equal(painted.grow.care,9);
  assert.equal(painted.coloring.active.truck,'truck-rescue');
  const undone = { ...painted, ...paintPatch(painted,'dino-garden','flower',null,'blue') };
  assert.equal(paintValue(undone,'dino-garden','flower'),null);
  assert.equal(paintValue(undone,'dino-garden','sun'),'yellow');
});

test('모르는 값과 오래된 되돌리기, 동일한 색 반복은 저장하지 않는다', async () => {
  const { paintPatch } = await src;
  const state = {coloring:{pages:{'dino-night':{star:'pink'}}}};
  assert.equal(paintPatch(state,'dino-night','star','pink'),null);
  assert.equal(paintPatch(state,'dino-night','star','red','blue'),null);
  assert.equal(paintPatch(state,'dino-night','moon','unknown'),null);
  assert.equal(paintPatch(state,'dino-night','unknown','yellow'),null);
  assert.equal(paintPatch(state,'unknown','star','yellow'),null);
});

test('색칠 진행도는 유효한 색으로 칠한 부분만 세어 완성을 판별한다', async () => {
  const { PAINT_PAGES, paintProgress, paintPatch } = await src;
  const page = PAINT_PAGES.dino[0];
  assert.deepEqual(paintProgress({}, page), { done: 0, total: page.parts.length });
  let state = { coloring: { pages: { [page.id]: { [page.parts[0].id]: 'red', [page.parts[1].id]: 'not-a-color' } } } };
  assert.deepEqual(paintProgress(state, page), { done: 1, total: page.parts.length });
  for (const part of page.parts) {
    const patch = paintPatch(state, page.id, part.id, 'yellow');
    if (patch) state = { ...state, ...patch };
  }
  assert.deepEqual(paintProgress(state, page), { done: page.parts.length, total: page.parts.length });
  const erased = { ...state, ...paintPatch(state, page.id, page.parts[0].id, null) };
  assert.deepEqual(paintProgress(erased, page), { done: page.parts.length - 1, total: page.parts.length });
});
