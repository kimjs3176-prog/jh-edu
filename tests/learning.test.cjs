// 글자 기억: 헷갈린 글자가 더 자주, 이미 나온 글자는 되풀이하지 않게
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');
const source = readFileSync(path.join(__dirname, '../js/learning.js'), 'utf8').replace(/^import .*$/gm, '').replaceAll('export ', '');
const load = () => {
  let state = {};
  const store = { get: () => state, update: (fn) => { state = { ...state, ...fn(state) }; } };
  return { ...vm.runInNewContext(`${source}\n({ letterTrip, pickLetter, knownLetters, letterItem, boxOf, record, skill })`, { store, Date, Math }), get: () => state };
};
const POOL = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊ'].map((ch) => ({ ch }));

test('a letter trip never repeats a letter unless it was missed', () => {
  for (let k = 0; k < 40; k++) {
    const trip = load().letterTrip('han', () => POOL);
    const seen = Array.from({ length: 5 }, () => { const x = trip.next(); trip.answer(x, false); return x.ch; });
    assert.equal(new Set(seen).size, 5);
  }
});

test('a missed letter returns two questions later and is remembered next time', () => {
  const m = load(), trip = m.letterTrip('han', () => POOL);
  const first = trip.next(); trip.answer(first, true);
  const second = trip.next(); trip.answer(second, false);
  assert.notEqual(second.ch, first.ch);
  assert.equal(trip.next().ch, first.ch);
  assert.equal(m.boxOf(m.letterItem('han', first.ch)), 0);
  let hits = 0;
  for (let i = 0; i < 1000; i++) hits += m.pickLetter('han', POOL, [], () => (i + .5) / 1000).ch === first.ch;
  assert.ok(hits > 180, `${hits}`); // 고르게 뽑으면 100
});

test('letters are kept apart from quiz words and from the other alphabet', () => {
  const m = load();
  m.record({ en: 'A' }, 'right'); m.record(m.letterItem('abc', 'B'), 'right');
  assert.equal(m.knownLetters('abc', [{ ch: 'A' }, { ch: 'B' }]), 1);
  assert.equal(m.knownLetters('han', [{ ch: 'B' }]), 0);
});

test('a game level rises after a good round, falls after a hard one and is kept', () => {
  const m = load(), go = (misses) => { const s = m.skill('math', 2); for (let i = 0; i < 5; i++) s.done(i < misses); return s.level(); };
  assert.equal(go(1), 1); assert.equal(go(2), 1); assert.equal(go(0), 2); assert.equal(go(0), 2);
  assert.equal(go(4), 1); assert.equal(go(5), 0); assert.equal(go(5), 0);
  assert.equal(m.skill('more', 1).level(), 0);
});

test('a child name keeps only letters, at most five', () => {
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '../js/report.js'), 'utf8').match(/export const cleanName = (.*);/)[1];
  const clean = eval(src);
  assert.equal(clean(' 하늘ㅇ<b>'), '하늘b'); assert.equal(clean('가나다라마바'), '가나다라마'); assert.equal(clean(undefined), '');
  assert.equal(clean('하늘'.normalize('NFD')), '하늘');
});
