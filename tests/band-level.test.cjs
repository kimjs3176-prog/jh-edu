// 따라 연주: 노래 길이가 아이 실력을 따라가요
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../js/band.js'), 'utf8').replace(/^import.*$/gm, '').replace(/export /g, '');
const { melody, nextLength } = new Function('store', `${src}; return { melody, nextLength };`)({ get: () => ({}) });

test('songs have the asked length and never repeat a key in a row', () => {
  for (let n = 3; n <= 6; n++) for (let i = 0; i < 50; i++) {
    const m = melody(Math.random, n);
    assert.equal(m.length, n);
    assert.ok(m.every((x, k) => x >= 0 && x < 3 && x !== m[k - 1]));
  }
});
test('the next song grows after a clean round and shrinks after a hard one', () => {
  assert.equal(nextLength(4, 0), 5); assert.equal(nextLength(6, 0), 6);
  assert.equal(nextLength(4, 2), 4); assert.equal(nextLength(4, 5), 3); assert.equal(nextLength(3, 9), 3);
});
