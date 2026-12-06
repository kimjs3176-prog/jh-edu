// 영어 그림책에서 참고한 건 반복 문형·그림 단서·읽는 중 질문이다.
// 아래 이야기, 순서, 문장, 그림 조합은 이 게임을 위해 새로 구성했다.
const words = (entries) => entries.map(([en, ko, pic]) => ({ en, ko, pic }));
const pages = (entries) => entries.map(([en, ko, pic, answer, question, questionKo]) => ({ en, ko, pic, answer, question, questionKo }));

export const ENGLISH_LEVELS = [
  {
    id: 'dino', age: '1–3세', ko: '공룡 첫 영어', en: 'First dino words',
    theme: 'dino', choices: 2, prompt: 'picture', cover: 'dino:tri',
    title: ['알이 숨었어요', 'Where is the egg?'],
    words: words([
      ['egg', '알', '🥚'], ['leaf', '나뭇잎', '🍃'], ['nest', '둥지', '🪺'], ['rock', '바위', '🪨'],
      ['rain', '비', '🌧️'], ['sun', '해', '☀️'], ['water', '물', '💧'], ['dino', '공룡', 'dino:tri'],
    ]),
    pages: pages([
      ['Here is a leaf.', '여기 나뭇잎이 있어요.', '🍃', 'leaf'],
      ['Here is a rock.', '여기 바위가 있어요.', '🪨', 'rock'],
      ['Here is a nest.', '여기 둥지가 있어요.', '🪺', 'nest'],
      ['Here is the egg!', '여기 알이 있었네요!', '🥚', 'egg'],
    ]),
  },
  {
    id: 'truck', age: '4–6세', ko: '중장비 영어', en: 'Truck words',
    theme: 'truck', choices: 3, prompt: 'listen', cover: 'truck:excavator',
    title: ['놀이터를 만들어요', 'A playground for everyone'],
    words: words([
      ['truck', '트럭', 'truck:dump'], ['excavator', '굴착기', 'truck:excavator'], ['crane', '크레인', 'truck:crane'],
      ['roller', '롤러', 'truck:roller'], ['wheel', '바퀴', '🛞'], ['helmet', '안전모', '⛑️'],
      ['dirt', '흙', '🟫'], ['cone', '안전 콘', '🚧'], ['bridge', '다리', '🌉'],
      ['box', '상자', '📦'], ['sign', '표지판', '🪧'], ['playground', '놀이터', '🛝'],
    ]),
    pages: pages([
      ['Put on your helmet. We can build!', '안전모를 써요. 이제 만들 수 있어요!', '⛑️', 'helmet'],
      ['The excavator digs. We can build!', '굴착기가 땅을 파요. 이제 만들 수 있어요!', 'truck:excavator', 'excavator'],
      ['The truck brings dirt. We can build!', '트럭이 흙을 가져와요. 이제 만들 수 있어요!', 'truck:dump', 'truck'],
      ['The crane lifts a box. We can build!', '크레인이 상자를 들어 올려요. 이제 만들 수 있어요!', 'truck:crane', 'crane'],
      ['The playground is ready. We can play!', '놀이터가 완성됐어요. 이제 놀 수 있어요!', '🛝', 'playground'],
    ]),
  },
  {
    id: 'explore', age: '7세+', ko: '공룡·중장비 탐험 영어', en: 'Adventure English',
    theme: null, choices: 3, prompt: 'read', cover: '🌉',
    title: ['비 온 뒤, 둥지로 가는 길', 'The way back to the nest'],
    words: words([
      ['footprint', '발자국', '🐾'], ['puddle', '물웅덩이', '💦'], ['path', '길', '🥾'],
      ['bridge', '다리', '🌉'], ['lever', '조종 레버', '🕹️'], ['crane', '크레인', 'truck:crane'],
      ['nest', '둥지', '🪺'], ['seed', '씨앗', '🌰'], ['cloud', '구름', '☁️'], ['mud', '진흙', '🟤'],
      ['dinosaur', '공룡', 'dino:tri'], ['rainbow', '무지개', '🌈'],
    ]),
    pages: pages([
      ['Rain stops, and a rainbow comes out. Pip the dinosaur wants to go home.', '비가 그치고 무지개가 떠요. 공룡 핍은 집에 가고 싶어요.', '🌈', 'rainbow', 'What comes out after the rain?', '비가 그친 뒤에 무엇이 나타났나요?'],
      ['First, Pip follows a footprint in the mud.', '먼저 핍은 진흙 속 발자국을 따라가요.', '🐾', 'footprint', 'What does Pip follow?', '핍은 무엇을 따라갔나요?'],
      ['Then a puddle covers the path. Pip cannot cross.', '그런데 물웅덩이가 길을 덮어요. 핍은 건널 수 없어요.', '💦', 'puddle', 'What covers the path?', '무엇이 길을 덮었나요?'],
      ['A crane brings a little bridge, so Pip can cross.', '크레인이 작은 다리를 가져와서 핍이 건널 수 있어요.', '🌉', 'bridge', 'What does the crane bring?', '크레인이 무엇을 가져왔나요?'],
      ['Finally, Pip puts a seed beside the nest. “A flower for my new friend!”', '마지막으로 핍이 둥지 옆에 씨앗을 놓아요. “새 친구에게 줄 꽃이야!”', '🪺', 'nest', 'Where does Pip put the seed?', '핍은 어디에 씨앗을 놓았나요?'],
    ]),
  },
];

export function englishLevel(state = {}) {
  return ENGLISH_LEVELS.find((level) => level.id === state.englishLevel) ||
    ENGLISH_LEVELS[state.theme === 'truck' ? 1 : 0];
}

export function englishPreference(state, id) {
  const level = ENGLISH_LEVELS.find((entry) => entry.id === id);
  return level ? { englishLevel: id, theme: level.theme || (state.theme === 'truck' ? 'truck' : 'dino') } : null;
}

export function englishChoices(level, answer, shuffled) {
  const target = level.words.find((entry) => entry.en === answer);
  if (!target) return [];
  const others = shuffled(level.words.filter((entry) => entry.pic !== target.pic));
  return shuffled([target, ...others.slice(0, level.choices - 1)]);
}
