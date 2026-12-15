const test = require('node:test');
const assert = require('node:assert/strict');
test('먹이 입 위치는 공룡 종별로 다르고 안내는 두 언어로 표시한다', async () => {
  const { careMouth,DINO_COMMANDS } = await import('../js/dino-care-motion.js');
  const herbivore = careMouth({type:'ceratops'});
  const carnivore = careMouth({type:'theropod'});
  assert.notDeepEqual(herbivore,carnivore);
  assert.notDeepEqual(careMouth({type:'theropod',variant:'raptor'}),carnivore);
  assert.notDeepEqual(careMouth({type:'ptero',variant:'quetzal'}),careMouth({type:'ptero'}));
  for(const beats of Object.values(DINO_COMMANDS)){
    assert.equal(beats.length,3);
    assert(beats.every(([ko,en]) => /[가-힣]/.test(ko) && /[A-Za-z]/.test(en)));
  }
});
test('건설 공정에서 지금 살펴볼 구조를 고른다', async () => {
  const { constructionPart } = await import('../js/build-structure.js');
  assert.equal(constructionPart('excavator',0),'foundation');
  assert.equal(constructionPart('forklift',4),'column');
  assert.equal(constructionPart('crane',5),'beam');
  assert.equal(constructionPart('pump',5),'slab');
  assert.equal(constructionPart('ladder',9),'roof');
});
