const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');
const source = readFileSync(path.join(__dirname, '../js/rest.js'), 'utf8').replaceAll('export ', '');
const { restClock } = vm.runInNewContext(`${source}\n({ restClock })`, { Date, Math });
const MIN = 60000;
const setup = (min) => {
  let t = 0;
  const clock = restClock(() => min, () => t);
  // 15초마다 재고, busy면 계속 만지고 있어요
  const pass = (minutes, { busy = true, visible = true } = {}) => { for (let i = 0; i < minutes * 4; i++) { t += 15000; if (busy) clock.touch(); clock.tick(visible); } };
  return { clock, pass, sleep: (m) => { t += m * MIN; } };
};

test('rest is off until a parent chooses a time', () => {
  const { clock, pass } = setup(0); pass(120);
  assert.equal(clock.due(true), false);
});
test('rest waits for a screen change, then for three minutes at most', () => {
  const { clock, pass } = setup(15); pass(14); assert.equal(clock.due(true), false);
  pass(1); assert.equal(clock.due(true), true); assert.equal(clock.due(false), false);
  pass(3); assert.equal(clock.due(false), true);
  clock.reset(); assert.equal(clock.due(true), false);
});
test('idle, hidden and sleeping time is not play time', () => {
  const { clock, pass, sleep } = setup(15); pass(5);
  pass(30, { busy: false }); pass(30, { visible: false }); sleep(600); pass(5);
  assert.equal(clock.due(true), false);
  pass(5); assert.equal(clock.due(true), true);
});
