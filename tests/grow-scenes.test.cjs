const test = require('node:test');
const assert = require('node:assert/strict');

const scenes = import('../js/grow-scenes.js');
const floorsIn = (svg) => (svg.match(/class="floor(?:\s[^"]*)?"/g) || []).length;

test('공사장에 층이 없어도 땅을 파는 모습과 설계도가 있으며 완성 지붕은 표시하지 않는다', async () => {
  const { constructionSVG } = await scenes;
  const before = constructionSVG({ floors: 0, totalFloors: 10 });
  assert.match(before, /class="build-svg/);
  assert.match(before, /viewBox="0 0 400 300"/);
  assert.match(before, /role="img"/);
  assert.match(before, /aria-label="[^"]+"/);
  assert.match(before, /\bbuild-blueprint\b/);
  assert.match(before, /\bbuild-excavation\b/);
  assert.equal(floorsIn(before), 0);
  assert.doesNotMatch(before, /\bbuild-roof\b|\bbuild-flag\b/);
});

test('진행 중에는 실제 지은 층만 보이고 새로 쌓인 한 층만 움직인다', async () => {
  const { constructionSVG } = await scenes;
  for (const n of [1, 4, 9]) {
    const building = constructionSVG({floors:n, totalFloors:10, newFloor:true});
    assert.equal(floorsIn(building), n);
    assert.equal((building.match(/class="floor\s+is-new"/g) || []).length, 1);
    assert.match(building, /\bbuild-foundation\b/);
    assert.match(building, /\bbuild-scaffold\b/);
    assert.doesNotMatch(building, /\bbuild-roof\b/);
  }
});

test('완성되면 임시 발판 대신 지붕·깃발·정원이 보인다', async () => {
  const { constructionSVG } = await scenes;
  const done = constructionSVG({floors:10,totalFloors:10,done:true});
  assert.equal(floorsIn(done), 10);
  assert.match(done, /\bbuild-roof\b/);
  assert.match(done, /\bbuild-flag\b/);
  assert.match(done, /\bbuild-garden\b/);
  assert.doesNotMatch(done, /\bbuild-scaffold\b/);
});

test('둥지와 기존 포유류의 굴을 구분하고 수면 중에는 밤 장식을 보여 준다', async () => {
  const { habitatSVG } = await scenes;
  const nest = habitatSVG({stage:0});
  assert.match(nest, /\bclass="grow-habitat/);
  assert.match(nest, /aria-hidden="true"/);
  assert.doesNotMatch(nest, /\bhabitat-den\b|\bhabitat-moon\b/);
  const den = habitatSVG({stage:0,inDen:true});
  assert.match(den, /\bhabitat-den\b/);
  const night = habitatSVG({stage:3,sleeping:true});
  assert.match(night, /\bhabitat-moon\b/);
  assert.match(night, /\bhabitat-firefly\b/);
});

test('성장 단계 보상 꽃과 공사 중 자재 위치가 달라진다', async () => {
  const { habitatSVG, constructionSVG } = await scenes;
  assert.equal((habitatSVG({flowers:4}).match(/class="prize-bloom"/g) || []).length,4);
  assert.equal((habitatSVG({flowers:100}).match(/class="prize-bloom"/g) || []).length,5);
  const stages = [0,1,2].map(step => constructionSVG({ floors:9, step }));
  assert.equal(new Set(stages).size,3);
  for (const svg of stages) {
    assert.match(svg,/tower-crane/);
    assert.equal(floorsIn(svg),9);
  }
  assert.doesNotMatch(constructionSVG({floors:10,done:true}),/tower-crane/);
});

test('둥지 속 알은 친구의 색을 얼룩으로 보여 주고, 모르는 그림 문자는 그대로 둔다', async () => {
  const { eggArt, nestBack, nestFront, glyph } = await import('../js/icons.js');
  assert.match(eggArt('#123456'), /class="egg-shell"/);
  assert.match(eggArt('#123456'), /fill="#123456"/);
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
  for (const [, id] of (eggArt('#000') + nestBack + nestFront).matchAll(/url\(#([\w-]+)\)/g))
    assert.ok(html.includes(`id="${id}"`), `${id} is defined in index.html`);
  assert.match(glyph('🍖'), /^<svg class="ico-art"/);
  assert.equal((glyph('⭐⭐⭐').match(/<svg/g) || []).length, 3);
  assert.equal(glyph('🚚'), '🚚');
  assert.equal(glyph(undefined), '');
});
