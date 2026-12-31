const assert = require('node:assert/strict');
const { test } = require('node:test');

const load = () => Promise.all([import('../js/globe.js'), import('../js/data.js'), import('../js/globe-land.js')]);

test('공룡 지구: 모든 친구가 꼭 한 곳에 살아요', async () => {
  const [{ PLACES }, { DINOS }] = await load();
  const placed = PLACES.flatMap((p) => p.dinos);
  assert.deepEqual([...placed].sort(), DINOS.map((d) => d.id).sort());
  assert.equal(new Set(PLACES.map((p) => p.id)).size, PLACES.length);
  for (const p of PLACES) assert.ok(Math.abs(p.lat) < 60 && Math.abs(p.lon) <= 180 && p.ko && p.en, p.id);
});

test('공룡 지구: 고른 곳이 화면 한가운데로 와요', async () => {
  const [{ PLACES, toVec, facing, nearAngle }] = await load();
  for (const p of PLACES) {
    const { yaw, pitch } = facing(p.lat, p.lon);
    const [x, y, z] = toVec(p.lat, p.lon);
    const x1 = x * Math.cos(yaw) + z * Math.sin(yaw), z1 = -x * Math.sin(yaw) + z * Math.cos(yaw);
    const y2 = y * Math.cos(pitch) - z1 * Math.sin(pitch), z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch);
    assert.ok(Math.abs(x1) < 1e-9 && Math.abs(y2) < 1e-9 && Math.abs(z2 - 1) < 1e-9, p.id);
  }
  // 가까운 쪽으로 돌아요: 반 바퀴보다 많이 돌지 않아요
  for (const [from, to] of [[0, 6], [6, 0], [-3, 3], [10, -10], [1, 1 + Math.PI * 4]]) {
    const next = nearAngle(from, to);
    assert.ok(Math.abs(next - from) <= Math.PI + 1e-9);
    assert.ok(Math.abs(Math.sin(next) - Math.sin(to)) < 1e-9 && Math.abs(Math.cos(next) - Math.cos(to)) < 1e-9);
  }
});

test('공룡 지구: 땅 모양 자료와 들려줄 말', async () => {
  const [{ PLACES, LINES, lineFor }, , { LAND }] = await load();
  assert.ok(LAND.length > 50);
  for (const ring of LAND) {
    assert.ok(ring.length >= 8 && ring.length % 2 === 0);
    for (let i = 0; i < ring.length; i += 2) assert.ok(Math.abs(ring[i]) <= 900 && Math.abs(ring[i + 1]) <= 450);
  }
  assert.equal(lineFor(PLACES.find((p) => p.id === 'korea')), LINES.korea);
  assert.equal(lineFor(PLACES.find((p) => p.id === 'egypt')), LINES.one);
  assert.equal(lineFor(PLACES.find((p) => p.id === 'mongolia')), LINES.found);
});

test('공룡 지구: 모든 장소에 입체 모형이 있고, 구운 그림이 오프라인 목록에 있어요', async () => {
  const fs = require('node:fs'), path = require('node:path');
  const [{ PLACES, readGlb }] = await load();
  const file = fs.readFileSync(path.join(__dirname, '../css/globe/landmarks.glb'));
  const models = readGlb(file.buffer.slice(file.byteOffset, file.byteOffset + file.length));
  assert.deepEqual(Object.keys(models).sort(), PLACES.map((p) => p.id).sort());
  for (const [id, m] of Object.entries(models)) {
    const count = m.position.array.length / 3;
    assert.ok(count > 50 && m.normal.array.length === count * 3 && m.color.array.length === count * m.color.size, id);
    assert.ok(m.index.array.length % 3 === 0 && m.index.array.every((i) => i < count), id);
    assert.ok(m.position.array.every((v) => Math.abs(v) < 2), id);
  }
  const sw = fs.readFileSync(path.join(__dirname, '../sw.js'), 'utf8');
  const listed = (dir) => fs.readdirSync(path.join(__dirname, '..', dir)).every((n) => sw.includes(n.replace(/\.webp$/, '')));
  assert.ok(listed('css/globe') && listed('css/scenes/valley') && listed('css/dino3d') && sw.includes('./js/dino3d.js'));
});

test('입체 공룡: 대표 친구마다 모형이 있어요', async () => {
  const fs = require('node:fs'), path = require('node:path');
  const [{ readGlb }, { DINOS }] = await load();
  const { DINO3D } = await import('../js/dino3d.js');
  const file = fs.readFileSync(path.join(__dirname, '../css/dino3d/dinos.glb'));
  const models = readGlb(file.buffer.slice(file.byteOffset, file.byteOffset + file.length));
  assert.deepEqual(Object.keys(models).sort(), [...DINO3D].sort());
  for (const id of DINO3D) {
    assert.ok(DINOS.some((d) => d.id === id), id);
    const m = models[id], count = m.position.array.length / 3;
    assert.ok(count > 1000 && count < 65536 && m.index.array.every((i) => i < count), id);
    // 머리가 +x, 발바닥이 바닥(y=0), 가장 긴 쪽이 2
    let lo = [9, 9, 9], hi = [-9, -9, -9];
    for (let i = 0; i < m.position.array.length; i++) { lo[i % 3] = Math.min(lo[i % 3], m.position.array[i]); hi[i % 3] = Math.max(hi[i % 3], m.position.array[i]); }
    assert.ok(Math.abs(lo[1]) < 0.02 && Math.abs(Math.max(hi[0] - lo[0], hi[1]) - 2) < 0.05, id);
  }
});
