const test = require('node:test');
const assert = require('node:assert/strict');

test('한글, 알파벳, 숫자 27가지의 안내 획은 모두 직접 따라 쓸 수 있다', async () => {
  const { GUIDED, assessStroke } = await import('../js/trace-guide.js');
  assert.deepEqual(Object.values(GUIDED).map(set => Object.keys(set).length), [14, 8, 5]);
  for (const glyph of Object.values(GUIDED).flatMap(Object.entries)) {
    const [symbol, strokes] = glyph;
    for (const stroke of strokes) {
      assert.equal(assessStroke(stroke, stroke), 'ok', symbol);
      assert.notEqual(assessStroke(stroke, [stroke[0]]), 'ok', symbol + ' tap');
      const reverse = stroke.slice().reverse();
      assert.notEqual(assessStroke(stroke, reverse), 'ok', symbol + ' reverse');
    }
  }
});

test('손떨림은 허용하되 순서가 다른 닫힌 획과 모서리 지름길은 인정하지 않는다', async () => {
  const { GUIDED, assessStroke } = await import('../js/trace-guide.js');
  const a = GUIDED.ko['ㄱ'][0], ring = GUIDED.ko['ㅇ'][0];
  assert.equal(assessStroke(a, [[22,29],[48,28],[73,28],[79,54],[78,75]]), 'ok');
  assert.notEqual(assessStroke(a, [a[0], a.at(-1)]), 'ok');
  assert.notEqual(assessStroke(ring, [[50,20],[50,80],[50,20]]), 'ok');
});

test('회전 시 연습판의 획 좌표는 비율을 유지한다', async () => {
  const { traceFrame } = await import('../js/trace-guide.js');
  for (const frame of [traceFrame(340, 280), traceFrame(700, 300)]) {
    for (const point of [[20,20],[50,50],[77,15]]) {
      const restored = frame.toGuide(frame.toBoard(point));
      assert(restored.every((value, i) => Math.abs(value - point[i]) < .0001));
    }
  }
});
