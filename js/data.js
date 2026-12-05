// 학습 콘텐츠: 공룡을 중심으로 한글과 영어를 함께 배웁니다.

export const DINOS = [
  {
    id: 'trex', type: 'theropod', color: '#E8664A', accent: '#FFB347',
    ko: '티라노사우루스', en: 'Tyrannosaurus',
    diet: 'meat', size: '12m',
    koSay: '나는 이빨이 아주 커요!', enSay: 'I have very big teeth!',
    koFact: '고기를 먹는 육식 공룡이에요. 팔은 짧지만 다리는 튼튼해요.',
    enFact: 'It ate meat. Its arms were short, but its legs were strong.',
  },
  {
    id: 'tri', type: 'ceratops', color: '#4FA3D9', accent: '#2F6FA3',
    ko: '트리케라톱스', en: 'Triceratops',
    diet: 'plant', size: '9m',
    koSay: '나는 뿔이 세 개 있어요!', enSay: 'I have three horns!',
    koFact: '풀을 먹는 초식 공룡이에요. 머리 뒤에 커다란 방패가 있어요.',
    enFact: 'It ate plants. It had a big shield behind its head.',
  },
  {
    id: 'brachio', type: 'sauropod', variant: 'brachio', color: '#6DBB72', accent: '#3E8E4A',
    ko: '브라키오사우루스', en: 'Brachiosaurus',
    diet: 'plant', size: '25m',
    koSay: '나는 목이 아주 길어요!', enSay: 'My neck is very long!',
    koFact: '긴 목으로 높은 나무의 잎을 먹었어요.',
    enFact: 'It used its long neck to eat leaves from tall trees.',
  },
  {
    id: 'stego', type: 'stego', color: '#F2B134', accent: '#E0663A',
    ko: '스테고사우루스', en: 'Stegosaurus',
    diet: 'plant', size: '9m',
    koSay: '내 등에는 판이 있어요!', enSay: 'I have plates on my back!',
    koFact: '꼬리에 뾰족한 가시가 네 개 있었어요.',
    enFact: 'It had four sharp spikes on its tail.',
  },
  {
    id: 'ankylo', type: 'ankylo', color: '#B08A62', accent: '#7A5B3C',
    ko: '안킬로사우루스', en: 'Ankylosaurus',
    diet: 'plant', size: '8m',
    koSay: '내 꼬리는 망치 같아요!', enSay: 'My tail is like a hammer!',
    koFact: '몸이 딱딱한 갑옷으로 덮여 있었어요.',
    enFact: 'Its body was covered in hard armor.',
  },
  {
    id: 'ptera', type: 'ptero', color: '#9B7FE6', accent: '#C8B6FF',
    ko: '프테라노돈', en: 'Pteranodon',
    diet: 'fish', size: '7m',
    koSay: '나는 하늘을 날아요!', enSay: 'I can fly in the sky!',
    koFact: '공룡과 함께 살았던 하늘을 나는 친구예요. 물고기를 먹었어요.',
    enFact: 'It lived with dinosaurs and flew in the sky. It ate fish.',
  },
  {
    id: 'spino', type: 'theropod', sail: true, color: '#3BB3A7', accent: '#FF8A5B',
    ko: '스피노사우루스', en: 'Spinosaurus',
    diet: 'fish', size: '15m',
    koSay: '나는 물고기를 좋아해요!', enSay: 'I like to eat fish!',
    koFact: '등에 커다란 돛이 있었어요. 물에서 헤엄도 쳤어요.',
    enFact: 'It had a big sail on its back. It could swim, too.',
  },
  {
    id: 'raptor', type: 'theropod', variant: 'raptor', color: '#D98BB5', accent: '#9C4F7A',
    ko: '벨로키랍토르', en: 'Velociraptor',
    diet: 'meat', size: '2m',
    koSay: '나는 아주 빨리 달려요!', enSay: 'I can run very fast!',
    koFact: '몸집은 작지만 아주 빠르고 똑똑했어요.',
    enFact: 'It was small, but very fast and smart.',
  },
  {
    id: 'diplo', type: 'sauropod', color: '#8FB8DE', accent: '#4F7FAF',
    ko: '디플로도쿠스', en: 'Diplodocus',
    diet: 'plant', size: '26m',
    koSay: '내 꼬리는 아주 길어요!', enSay: 'My tail is very long!',
    koFact: '꼬리를 채찍처럼 휘둘렀어요.',
    enFact: 'It could swing its tail like a whip.',
  },
  {
    id: 'pachy', type: 'pachy', color: '#E39A6E', accent: '#FFF3D6',
    ko: '파키케팔로사우루스', en: 'Pachycephalosaurus',
    diet: 'plant', size: '4.5m',
    koSay: '내 머리는 아주 단단해요!', enSay: 'My head is very hard!',
    koFact: '머리 위가 둥글고 두꺼운 공룡이에요. 풀과 열매를 먹었어요.',
    enFact: 'Its head was round and thick. It ate plants and fruit.',
  },
  {
    id: 'para', type: 'hadro', color: '#7FB069', accent: '#E8664A',
    ko: '파라사우롤로푸스', en: 'Parasaurolophus',
    diet: 'plant', size: '9m',
    koSay: '뿌우! 볏으로 소리를 내요!', enSay: 'Toot! I make sounds with my crest!',
    koFact: '머리 뒤로 긴 볏이 있어요. 볏으로 큰 소리를 냈을지도 몰라요.',
    enFact: 'It had a long crest. It may have made loud sounds with it.',
  },
  {
    id: 'allo', type: 'theropod', variant: 'allo', color: '#6C8FB3', accent: '#F2B134',
    ko: '알로사우루스', en: 'Allosaurus',
    diet: 'meat', size: '9m',
    koSay: '나는 빠른 사냥꾼이에요!', enSay: 'I am a fast hunter!',
    koFact: '눈 위에 작은 뿔이 있는 육식 공룡이에요.',
    enFact: 'It ate meat and had small horns above its eyes.',
  },
  {
    id: 'carno', type: 'theropod', variant: 'carno', color: '#D2584F', accent: '#F6C66B',
    ko: '카르노타우루스', en: 'Carnotaurus',
    diet: 'meat', size: '8m',
    koSay: '내 머리에 황소 뿔이 있어요!', enSay: 'I have bull horns!',
    koFact: '눈 위에 뿔이 두 개 있는 육식 공룡이에요. 팔이 아주 작아요.',
    enFact: 'It had two horns above its eyes. Its arms were very small.',
  },
  {
    id: 'dilo', type: 'theropod', variant: 'dilo', color: '#E0B04A', accent: '#E8664A',
    ko: '딜로포사우루스', en: 'Dilophosaurus',
    diet: 'meat', size: '7m',
    koSay: '내 머리에 볏이 두 개 있어요!', enSay: 'I have two crests!',
    koFact: '머리 위에 얇은 볏이 두 줄 있는 공룡이에요.',
    enFact: 'It had two thin crests on its head.',
  },
  {
    id: 'galli', type: 'theropod', variant: 'galli', color: '#C9A67A', accent: '#8C6A45',
    ko: '갈리미무스', en: 'Gallimimus',
    diet: 'plant', size: '6m',
    koSay: '나는 타조처럼 달려요!', enSay: 'I run like an ostrich!',
    koFact: '이빨 없는 부리가 있고, 다리가 길어서 아주 빨랐어요.',
    enFact: 'It had a beak with no teeth. Its long legs made it fast.',
  },
  {
    id: 'ovi', type: 'theropod', variant: 'ovi', color: '#5FA8A0', accent: '#F28C5B',
    ko: '오비랍토르', en: 'Oviraptor',
    diet: 'plant', size: '2m',
    koSay: '나는 알을 꼭 품어요!', enSay: 'I keep my eggs warm!',
    koFact: '머리에 둥근 볏이 있어요. 둥지에 앉아 알을 품었어요.',
    enFact: 'It had a round crest. It sat on its nest to keep eggs warm.',
  },
  {
    id: 'styraco', type: 'ceratops', variant: 'styraco', color: '#C77DB0', accent: '#7E4E9E',
    ko: '스티라코사우루스', en: 'Styracosaurus',
    diet: 'plant', size: '5.5m',
    koSay: '내 방패에 가시가 많아요!', enSay: 'My frill has many spikes!',
    koFact: '코에 큰 뿔이 하나, 목 방패에 긴 가시가 여러 개 있어요.',
    enFact: 'It had one big nose horn and long spikes on its frill.',
  },
  {
    id: 'proto', type: 'ceratops', variant: 'proto', color: '#E7B56A', accent: '#C27A3E',
    ko: '프로토케라톱스', en: 'Protoceratops',
    diet: 'plant', size: '2m',
    koSay: '나는 양만큼 작아요!', enSay: 'I am as small as a sheep!',
    koFact: '뿔은 없고 작은 목 방패가 있는 귀여운 공룡이에요.',
    enFact: 'It had no horns, just a small frill.',
  },
  {
    id: 'kentro', type: 'stego', variant: 'kentro', color: '#8DB255', accent: '#E8A33D',
    ko: '켄트로사우루스', en: 'Kentrosaurus',
    diet: 'plant', size: '4.5m',
    koSay: '내 등에는 가시가 있어요!', enSay: 'I have spikes on my back!',
    koFact: '스테고사우루스의 친척이에요. 등 뒤쪽에 뾰족한 가시가 많아요.',
    enFact: 'It was a cousin of Stegosaurus, with many sharp spikes.',
  },
  {
    id: 'nodo', type: 'ankylo', variant: 'nodo', color: '#9C9A6A', accent: '#6E6B44',
    ko: '노도사우루스', en: 'Nodosaurus',
    diet: 'plant', size: '6m',
    koSay: '나는 단단한 갑옷을 입었어요!', enSay: 'I wear hard armor!',
    koFact: '안킬로사우루스와 닮았지만 꼬리에 망치가 없어요.',
    enFact: 'It looked like Ankylosaurus, but had no tail club.',
  },
  {
    id: 'coryth', type: 'hadro', variant: 'coryth', color: '#6FA7C9', accent: '#F2B134',
    ko: '코리토사우루스', en: 'Corythosaurus',
    diet: 'plant', size: '9m',
    koSay: '내 볏은 투구 같아요!', enSay: 'My crest looks like a helmet!',
    koFact: '머리 위에 둥근 투구 모양 볏이 있는 오리주둥이 공룡이에요.',
    enFact: 'It was a duck-billed dinosaur with a helmet-like crest.',
  },
  {
    id: 'iguano', type: 'hadro', variant: 'iguano', color: '#8FBF7F', accent: '#5E8F52',
    ko: '이구아노돈', en: 'Iguanodon',
    diet: 'plant', size: '10m',
    koSay: '내 엄지손가락은 뾰족해요!', enSay: 'My thumb is pointy!',
    koFact: '엄지손가락에 뾰족한 가시가 있었어요.',
    enFact: 'It had a pointy spike on its thumb.',
  },
  {
    id: 'quetzal', type: 'ptero', variant: 'quetzal', color: '#F09A7A', accent: '#F7D08A',
    ko: '케찰코아틀루스', en: 'Quetzalcoatlus',
    diet: 'meat', size: '11m',
    koSay: '내 날개는 정말 커요!', enSay: 'My wings are really big!',
    koFact: '하늘을 날던 친구 중에 가장 컸어요. 부리가 아주 길어요.',
    enFact: 'It was one of the biggest flyers. Its beak was very long.',
  },
  {
    id: 'plesio', type: 'plesio', color: '#5B9BD5', accent: '#A7D3F2',
    ko: '플레시오사우루스', en: 'Plesiosaurus',
    diet: 'fish', size: '3.5m',
    koSay: '나는 바다에서 헤엄쳐요!', enSay: 'I swim in the sea!',
    koFact: '공룡과 함께 살았던 바다 친구예요. 지느러미로 헤엄쳤어요.',
    enFact: 'It lived in the sea with flippers to swim.',
  },
];

// 먹이 주기 놀이의 먹이
export const FOOD = {
  meat: { ko: '고기', en: 'meat', pic: '🍖' },
  plant: { ko: '풀', en: 'plants', pic: '🌿' },
  fish: { ko: '물고기', en: 'fish', pic: '🐟' },
};

export const DIET = {
  meat: { ko: '고기를 먹어요', en: 'Meat eater', pic: '🍖' },
  plant: { ko: '풀을 먹어요', en: 'Plant eater', pic: '🌿' },
  fish: { ko: '물고기를 먹어요', en: 'Fish eater', pic: '🐟' },
};

// 한글 자음: 공룡 세계 낱말과 함께
// pic: 이모지 또는 'dino:<id>' (공룡 그림)
export const HANGUL = [
  { ch: 'ㄱ', name: '기역', word: '공룡', en: 'dinosaur', pic: 'dino:brachio' },
  { ch: 'ㄴ', name: '니은', word: '나뭇잎', en: 'leaf', pic: '🍃' },
  { ch: 'ㄷ', name: '디귿', word: '돌', en: 'stone', pic: '🪨' },
  { ch: 'ㄹ', name: '리을', word: '랩터', en: 'raptor', pic: 'dino:raptor' },
  { ch: 'ㅁ', name: '미음', word: '물', en: 'water', pic: '💧' },
  { ch: 'ㅂ', name: '비읍', word: '발자국', en: 'footprint', pic: '🐾' },
  { ch: 'ㅅ', name: '시옷', word: '숲', en: 'forest', pic: '🌳' },
  { ch: 'ㅇ', name: '이응', word: '알', en: 'egg', pic: '🥚' },
  { ch: 'ㅈ', name: '지읒', word: '정글', en: 'jungle', pic: '🌴' },
  { ch: 'ㅊ', name: '치읓', word: '초록', en: 'green', pic: '🟢' },
  { ch: 'ㅋ', name: '키읔', word: '코', en: 'nose', pic: '👃' },
  { ch: 'ㅌ', name: '티읕', word: '티라노', en: 'T-rex', pic: 'dino:trex' },
  { ch: 'ㅍ', name: '피읖', word: '풀', en: 'grass', pic: '🌿' },
  { ch: 'ㅎ', name: '히읗', word: '화산', en: 'volcano', pic: '🌋' },
];

// 글자 만들기용 초성/중성 인덱스 (유니코드 한글 조합)
export const CHO = [
  ['ㄱ', 0], ['ㄴ', 2], ['ㄷ', 3], ['ㄹ', 5], ['ㅁ', 6], ['ㅂ', 7], ['ㅅ', 9],
  ['ㅇ', 11], ['ㅈ', 12], ['ㅊ', 14], ['ㅋ', 15], ['ㅌ', 16], ['ㅍ', 17], ['ㅎ', 18],
];
export const JUNG = [
  ['ㅏ', 0], ['ㅑ', 2], ['ㅓ', 4], ['ㅕ', 6], ['ㅗ', 8],
  ['ㅛ', 12], ['ㅜ', 13], ['ㅠ', 17], ['ㅡ', 18], ['ㅣ', 20],
];
export const compose = (cho, jung) => String.fromCharCode(0xac00 + (cho * 21 + jung) * 28);

export const ABC = [
  { ch: 'A', word: 'Ankylosaurus', ko: '안킬로사우루스', pic: 'dino:ankylo' },
  { ch: 'B', word: 'Bone', ko: '뼈', pic: '🦴' },
  { ch: 'C', word: 'Cloud', ko: '구름', pic: '☁️' },
  { ch: 'D', word: 'Dinosaur', ko: '공룡', pic: 'dino:diplo' },
  { ch: 'E', word: 'Egg', ko: '알', pic: '🥚' },
  { ch: 'F', word: 'Footprint', ko: '발자국', pic: '🐾' },
  { ch: 'G', word: 'Grass', ko: '풀', pic: '🌿' },
  { ch: 'H', word: 'Hill', ko: '언덕', pic: '⛰️' },
  { ch: 'I', word: 'Ice', ko: '얼음', pic: '🧊' },
  { ch: 'J', word: 'Jungle', ko: '정글', pic: '🌴' },
  { ch: 'K', word: 'King', ko: '왕', pic: '👑' },
  { ch: 'L', word: 'Leaf', ko: '나뭇잎', pic: '🍃' },
  { ch: 'M', word: 'Meat', ko: '고기', pic: '🍖' },
  { ch: 'N', word: 'Nest', ko: '둥지', pic: '🪺' },
  { ch: 'O', word: 'Ocean', ko: '바다', pic: '🌊' },
  { ch: 'P', word: 'Pteranodon', ko: '프테라노돈', pic: 'dino:ptera' },
  { ch: 'Q', word: 'Quick', ko: '빠른', pic: '⚡' },
  { ch: 'R', word: 'Rock', ko: '바위', pic: '🪨' },
  { ch: 'S', word: 'Stegosaurus', ko: '스테고사우루스', pic: 'dino:stego' },
  { ch: 'T', word: 'Triceratops', ko: '트리케라톱스', pic: 'dino:tri' },
  { ch: 'U', word: 'Up', ko: '위로', pic: '⬆️' },
  { ch: 'V', word: 'Volcano', ko: '화산', pic: '🌋' },
  { ch: 'W', word: 'Water', ko: '물', pic: '💧' },
  { ch: 'X', word: 'X-ray', ko: '엑스레이', pic: '🩻' },
  { ch: 'Y', word: 'Yawn', ko: '하품', pic: '🥱' },
  { ch: 'Z', word: 'Zzz', ko: '쿨쿨', pic: '💤' },
];

// 숫자 1~10: 고유어(하나, 둘) · 한자어(일, 이) · 영어
export const NUMBERS = [
  { n: 1, native: '하나', sino: '일', en: 'one', dino: 'trex' },
  { n: 2, native: '둘', sino: '이', en: 'two', dino: 'tri' },
  { n: 3, native: '셋', sino: '삼', en: 'three', dino: 'brachio' },
  { n: 4, native: '넷', sino: '사', en: 'four', dino: 'stego' },
  { n: 5, native: '다섯', sino: '오', en: 'five', dino: 'ankylo' },
  { n: 6, native: '여섯', sino: '육', en: 'six', dino: 'ptera' },
  { n: 7, native: '일곱', sino: '칠', en: 'seven', dino: 'spino' },
  { n: 8, native: '여덟', sino: '팔', en: 'eight', dino: 'raptor' },
  { n: 9, native: '아홉', sino: '구', en: 'nine', dino: 'diplo' },
  { n: 10, native: '열', sino: '십', en: 'ten', dino: 'trex' },
];

// 퀴즈 문제 풀: 한국어-영어-그림 삼각 연결
export function quizPool() {
  const pool = [];
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  DINOS.forEach((d) => pool.push({ ko: d.ko, en: d.en, pic: `dino:${d.id}` }));
  HANGUL.forEach((h) => pool.push({ ko: h.word, en: cap(h.en), pic: h.pic }));
  ABC.forEach((a) => {
    if (!pool.some((p) => p.ko === a.ko)) pool.push({ ko: a.ko, en: a.word, pic: a.pic });
  });
  return pool;
}

export const MENU = [
  { id: 'book', ko: '공룡 도감', en: 'Dino Book', color: '#5AAFA8', dino: 'tri' },
  { id: 'hangul', ko: '한글 놀이', en: 'Hangul', color: '#EE8763', dino: 'stego' },
  { id: 'abc', ko: 'ABC 놀이', en: 'ABC', color: '#9A85E2', dino: 'ptera' },
  { id: 'numbers', ko: '숫자 놀이', en: 'Numbers', color: '#6BB38A', dino: 'diplo' },
  { id: 'quiz', ko: '퀴즈', en: 'Quiz', color: '#EDB04E', dino: 'raptor' },
  { id: 'trace', ko: '따라 쓰기', en: 'Writing', color: '#E48A86', dino: 'ankylo' },
  { id: 'stickers', ko: '스티커', en: 'Stickers', color: '#7E9FCB', dino: 'brachio' },
  { id: 'baby', ko: '아기 놀이', en: 'Baby play', color: '#E86FA0', dino: 'spino' },
];
