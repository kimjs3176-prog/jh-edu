const test = require('node:test');
const assert = require('node:assert/strict');

test('도장 8종이 한 바퀴 돌 때까지 새 여행을 우선하고 완성 후에도 계속 논다', async () => {
  const { cargo, tripPlan } = await import('../js/valley.js');
  const stamps = [];
  for (let n=0; n<9; n++) {
    const { item, stops, count } = tripPlan(stamps, a=>[...a].reverse());
    assert.equal(stamps.includes(item.id), n===8);
    stamps.push(item.id);
    assert.deepEqual(stops.map(x=>x.answer), [item.ko[0],item.en[0],String(count)]);
    assert.deepEqual(stops.map(x=>x.options.length),[2,3,3]);
    for (const { answer, options } of stops) {
      assert.equal(new Set(options).size,options.length);
      assert.equal(options.filter(o=>o===answer).length,1);
    }
  }
  assert.equal(new Set(stamps).size,cargo.length);
});

test('이어 하기는 저장된 낱말과 수량을 유지하고 잘못된 저장은 다시 시작한다', async () => {
  const { tripPlan } = await import('../js/valley.js');
  const saved = { id:'duck',count:4,step:2 };
  const plan = tripPlan([],a=>a,saved);
  assert.deepEqual([plan.item.id,plan.count,plan.step],['duck',4,2]);
  for (const invalid of [{count:10000},{id:'other'},{step:-1},{step:3}]) {
    assert.equal(tripPlan([],a=>a,{...saved,...invalid}).step,0);
  }
});
