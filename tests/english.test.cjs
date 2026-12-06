const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');

test('세 영어 단계의 그림과 문장, 퀴즈 정답이 일치한다', async () => {
  const { ENGLISH_LEVELS, englishChoices } = await import('../js/english.js');
  const { DINOS, VEHICLES } = await import('../js/data.js');
  assert.deepEqual(ENGLISH_LEVELS.map((l) => l.prompt), ['picture', 'listen', 'read']);
  for (const level of ENGLISH_LEVELS) {
    assert.equal(new Set(level.words.map((w) => w.en)).size, level.words.length);
    assert.equal(new Set(level.words.map((w) => w.pic)).size, level.words.length);
    for (const entry of [...level.pages, ...level.words]) {
      assert.ok(entry.ko && entry.en && entry.pic);
      if (entry.pic.startsWith('dino:')) assert.ok(DINOS.some((d) => d.id === entry.pic.slice(5)));
      if (entry.pic.startsWith('truck:')) assert.ok(VEHICLES.some((v) => v.id === entry.pic.slice(6)));
    }
    for (const scene of level.pages) {
      const choices = englishChoices(level, scene.answer, (items) => [...items].reverse());
      assert.equal(choices.length, level.choices);
      assert.equal(choices.filter((w) => w.en === scene.answer && w.pic === scene.pic).length, 1);
      if (level.prompt === 'read') assert.ok(scene.question.endsWith('?') && scene.questionKo.endsWith('?'));
    }
  }
  assert.ok(fs.readFileSync('sw.js', 'utf8').includes("'./js/english.js'"));
});

test('단계를 바꿔도 기존 데이터는 유지되고 탐험 단계의 테마 선택은 자유롭다', async () => {
  const { englishLevel, englishPreference } = await import('../js/english.js');
  const old = { theme: 'truck', stars: 23, mastery: { egg: 2 } };
  assert.equal(englishLevel({}).id, 'dino');
  assert.equal(englishLevel(old).id, 'truck');
  assert.deepEqual({ ...old, ...englishPreference(old, 'explore') }, { ...old, englishLevel: 'explore' });
  assert.deepEqual(englishPreference(old, 'dino'), { englishLevel: 'dino', theme: 'dino' });
  assert.equal(englishPreference(old, 'fake'), null);
});
