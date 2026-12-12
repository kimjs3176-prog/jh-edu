const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const key = 'dino-words-v1';
const source = readFileSync(path.join(__dirname, '../js/store.js'), 'utf8').replaceAll('export ', '');
function fixture(seed) {
  const disk = new Map(seed ? [[key, JSON.stringify(seed)]] : []);
  let blocked = false;
  let writes = 0;
  const open = () => {
    let onStorage;
    const localStorage = {
      getItem: (k) => disk.get(k) ?? null,
      setItem(k, v) {
        if (blocked) throw new Error('QuotaExceededError');
        disk.set(k, v);
        writes += 1;
      },
    };
    const window = { addEventListener(type, fn) { if (type === 'storage') onStorage = fn; } };
    const store = vm.runInNewContext(source + '\nstore', { localStorage, window });
    return { store, notify: (e) => onStorage({ key, storageArea: localStorage, ...e }) };
  };
  return {
    open, read: () => JSON.parse(disk.get(key)), writes: () => writes,
    setBlocked: (value) => { blocked = value; },
  };
}

test('a stale Sound toggle preserves another tab’s stars, sticker board and existing progress', () => {
  const oldBoard = { scene: 'jungle', items: [{ id: 'rex' }] };
  const newBoard = { scene: 'nest', items: [{ id: 'trike' }] };
  const f = fixture({ stars: 4, board_dino: oldBoard, mastery: { egg: { box: 2 } }, music: false });
  const a = f.open().store;
  const b = f.open().store;
  a.addStars(1);
  a.set({ board_dino: newBoard });
  // Simulate a queued storage event: B has not received A’s update when it saves.
  assert.equal(b.get().stars, 4);
  b.update((s) => ({ sound: !s.sound }));
  const reopened = f.open().store.get();
  assert.equal(reopened.stars, 5);
  assert.equal(reopened.sound, false);
  assert.equal(reopened.music, false);
  assert.deepEqual(f.read().board_dino, newBoard);
  assert.deepEqual(f.read().mastery, { egg: { box: 2 } });
});

test('awards use the latest saved total and first-time membership is saved with the star', () => {
  const f = fixture();
  const a = f.open().store;
  const b = f.open().store;
  a.addStars(2);
  b.addStars(3);
  a.addUnique('fed', 'rex', 1);
  assert.equal(f.writes(), 3);
  b.addUnique('fed', 'rex', 1);
  assert.equal(f.writes(), 3);
  b.addUnique('traced', 'ㄱ', 1);
  a.addUnique('seen', 'trike');
  const s = f.read();
  assert.equal(s.stars, 7);
  assert.deepEqual(s.fed, ['rex']);
  assert.deepEqual(s.traced, ['ㄱ']);
  assert.deepEqual(s.seen, ['trike']);
});

test('an external update is marked for display without writing or replaying a local reward', () => {
  const f = fixture();
  const a = f.open();
  const b = f.open();
  const changes = [];
  b.store.subscribe((s, { external }) => changes.push([s.stars, external]));
  a.store.addStars(5);
  b.notify({ key: 'other-app' });
  b.notify({ storageArea: {} });
  assert.deepEqual(changes, []);
  b.notify({ newValue: '{"stars":1}' }); // Stale event payload; actual disk wins.
  b.notify();
  assert.deepEqual(changes, [[5, true]]);
  assert.equal(f.writes(), 1);
  b.store.addStars(1);
  assert.deepEqual(changes.at(-1), [6, false]);
});

test('a failed write keeps current-tab play and can be saved on retry', () => {
  const f = fixture({ stars: 3, sound: false });
  const a = f.open().store;
  f.setBlocked(true);
  a.addStars(1);
  a.addStars(1);
  assert.equal(a.get().stars, 5);
  assert.equal(f.open().store.get().stars, 3);
  f.setBlocked(false);
  a.set({ music: false });
  assert.equal(f.read().stars, 5);
  a.reset();
  assert.equal(f.read().stars, 0);
  assert.equal(f.read().sound, false);
});

test('external theme and lock remain saved without changing an already open activity', () => {
  const f = fixture({ theme: 'dino', englishLevel: 'dino', locked: false });
  const a = f.open();
  const b = f.open();
  a.store.set({ theme: 'truck', englishLevel: 'truck', locked: true });
  b.notify();
  assert.equal(b.store.get().theme, 'dino');
  assert.equal(b.store.get().locked, false);
  b.store.addStars(1);
  const reopened = f.open().store.get();
  assert.equal(reopened.theme, 'truck');
  assert.equal(reopened.englishLevel, 'truck');
  assert.equal(reopened.locked, true);
  assert.equal(reopened.stars, 1);
});
