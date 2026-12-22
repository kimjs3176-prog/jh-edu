// 학습 콘텐츠: 공룡을 중심으로 한글과 영어를 함께 배웁니다.

export const DINOS = [
  {
    id: 'trex', type: 'theropod', color: '#E8664A', accent: '#FFB347',
    ko: '티라노사우루스', en: 'Tyrannosaurus',
    diet: 'meat', size: '12m',
    koSay: '나는 이빨이 아주 커요!', enSay: 'I have very big teeth!',
    more: [{ ko: "크아앙! 나는 공룡의 왕이에요!", en: "Roar! I am the king of dinosaurs!" }, { ko: "내 발자국은 아주 커요!", en: "My footprints are very big!" }],
    koFact: '고기를 먹는 육식 공룡이에요. 팔은 짧지만 다리는 튼튼해요.',
    enFact: 'It ate meat. Its arms were short, but its legs were strong.',
  },
  {
    id: 'tri', type: 'ceratops', color: '#4FA3D9', accent: '#2F6FA3',
    ko: '트리케라톱스', en: 'Triceratops',
    diet: 'plant', size: '9m',
    koSay: '나는 뿔이 세 개 있어요!', enSay: 'I have three horns!',
    more: [{ ko: "나는 풀을 냠냠 먹어요!", en: "I munch on plants!" }, { ko: "내 방패는 아주 튼튼해요!", en: "My frill is very strong!" }],
    koFact: '풀을 먹는 초식 공룡이에요. 머리 뒤에 커다란 방패가 있어요.',
    enFact: 'It ate plants. It had a big shield behind its head.',
  },
  {
    id: 'brachio', type: 'sauropod', variant: 'brachio', color: '#6DBB72', accent: '#3E8E4A',
    ko: '브라키오사우루스', en: 'Brachiosaurus',
    diet: 'plant', size: '25m',
    koSay: '나는 목이 아주 길어요!', enSay: 'My neck is very long!',
    more: [{ ko: "나는 나무 꼭대기까지 닿아요!", en: "I can reach the treetops!" }, { ko: "쿵, 쿵! 나는 아주 무거워요!", en: "Stomp, stomp! I am very heavy!" }],
    koFact: '긴 목으로 높은 나무의 잎을 먹었어요.',
    enFact: 'It used its long neck to eat leaves from tall trees.',
  },
  {
    id: 'stego', type: 'stego', color: '#F2B134', accent: '#E0663A',
    ko: '스테고사우루스', en: 'Stegosaurus',
    diet: 'plant', size: '9m',
    koSay: '내 등에는 판이 있어요!', enSay: 'I have plates on my back!',
    more: [{ ko: "내 꼬리에는 가시가 있어요!", en: "I have spikes on my tail!" }, { ko: "나는 천천히 걸어요.", en: "I walk slowly." }],
    koFact: '꼬리에 뾰족한 가시가 네 개 있었어요.',
    enFact: 'It had four sharp spikes on its tail.',
  },
  {
    id: 'ankylo', type: 'ankylo', color: '#B08A62', accent: '#7A5B3C',
    ko: '안킬로사우루스', en: 'Ankylosaurus',
    diet: 'plant', size: '8m',
    koSay: '내 꼬리는 망치 같아요!', enSay: 'My tail is like a hammer!',
    more: [{ ko: "나는 갑옷을 입었어요!", en: "I wear armor!" }, { ko: "나는 낮게 엎드려 풀을 먹어요.", en: "I stay low and eat plants." }],
    koFact: '몸이 딱딱한 갑옷으로 덮여 있었어요.',
    enFact: 'Its body was covered in hard armor.',
  },
  {
    id: 'ptera', type: 'ptero', color: '#9B7FE6', accent: '#C8B6FF',
    ko: '프테라노돈', en: 'Pteranodon',
    diet: 'fish', size: '7m',
    koSay: '나는 하늘을 날아요!', enSay: 'I can fly in the sky!',
    more: [{ ko: "나는 바다 위를 날아요!", en: "I fly over the sea!" }, { ko: "내 날개는 아주 넓어요!", en: "My wings are very wide!" }],
    koFact: '공룡과 함께 살았던 하늘을 나는 친구예요. 물고기를 먹었어요.',
    enFact: 'It lived with dinosaurs and flew in the sky. It ate fish.',
  },
  {
    id: 'spino', type: 'theropod', sail: true, color: '#3BB3A7', accent: '#FF8A5B',
    ko: '스피노사우루스', en: 'Spinosaurus',
    diet: 'fish', size: '15m',
    koSay: '나는 물고기를 좋아해요!', enSay: 'I like to eat fish!',
    more: [{ ko: "나는 헤엄을 잘 쳐요!", en: "I am a good swimmer!" }, { ko: "내 등에 큰 돛이 있어요!", en: "I have a big sail on my back!" }],
    koFact: '등에 커다란 돛이 있었어요. 물에서 헤엄도 쳤어요.',
    enFact: 'It had a big sail on its back. It could swim, too.',
  },
  {
    id: 'raptor', type: 'theropod', variant: 'raptor', color: '#D98BB5', accent: '#9C4F7A',
    ko: '벨로키랍토르', en: 'Velociraptor',
    diet: 'meat', size: '2m',
    koSay: '나는 아주 빨리 달려요!', enSay: 'I can run very fast!',
    more: [{ ko: "나는 깃털이 있어요!", en: "I have feathers!" }, { ko: "나는 아주 똑똑해요!", en: "I am very smart!" }],
    koFact: '몸집은 작지만 아주 빠르고 똑똑했어요.',
    enFact: 'It was small, but very fast and smart.',
  },
  {
    id: 'diplo', type: 'sauropod', color: '#8FB8DE', accent: '#4F7FAF',
    ko: '디플로도쿠스', en: 'Diplodocus',
    diet: 'plant', size: '26m',
    koSay: '내 꼬리는 아주 길어요!', enSay: 'My tail is very long!',
    more: [{ ko: "나는 아주아주 길어요!", en: "I am very, very long!" }, { ko: "나는 하루 종일 풀을 먹어요.", en: "I eat plants all day long." }],
    koFact: '꼬리를 채찍처럼 휘둘렀어요.',
    enFact: 'It could swing its tail like a whip.',
  },
  {
    id: 'pachy', type: 'pachy', color: '#E39A6E', accent: '#FFF3D6',
    ko: '파키케팔로사우루스', en: 'Pachycephalosaurus',
    diet: 'plant', size: '4.5m',
    koSay: '내 머리는 아주 단단해요!', enSay: 'My head is very hard!',
    more: [{ ko: "박치기는 내가 최고예요!", en: "I am the best at head bumps!" }, { ko: "나는 두 발로 걸어요!", en: "I walk on two legs!" }],
    koFact: '머리 위가 둥글고 두꺼운 공룡이에요. 풀과 열매를 먹었어요.',
    enFact: 'Its head was round and thick. It ate plants and fruit.',
  },
  {
    id: 'para', type: 'hadro', color: '#7FB069', accent: '#E8664A',
    ko: '파라사우롤로푸스', en: 'Parasaurolophus',
    diet: 'plant', size: '9m',
    koSay: '뿌우! 볏으로 소리를 내요!', enSay: 'Toot! I make sounds with my crest!',
    more: [{ ko: "나는 친구들과 함께 다녀요!", en: "I go around with my friends!" }, { ko: "내 입은 오리 부리 같아요!", en: "My mouth is like a duck's beak!" }],
    koFact: '머리 뒤로 긴 볏이 있어요. 볏으로 큰 소리를 냈을지도 몰라요.',
    enFact: 'It had a long crest. It may have made loud sounds with it.',
  },
  {
    id: 'allo', type: 'theropod', variant: 'allo', color: '#6C8FB3', accent: '#F2B134',
    ko: '알로사우루스', en: 'Allosaurus',
    diet: 'meat', size: '9m',
    koSay: '나는 빠른 사냥꾼이에요!', enSay: 'I am a fast hunter!',
    more: [{ ko: "내 이빨은 날카로워요!", en: "My teeth are sharp!" }, { ko: "나는 성큼성큼 걸어요!", en: "I take big steps!" }],
    koFact: '눈 위에 작은 뿔이 있는 육식 공룡이에요.',
    enFact: 'It ate meat and had small horns above its eyes.',
  },
  {
    id: 'carno', type: 'theropod', variant: 'carno', color: '#D2584F', accent: '#F6C66B',
    ko: '카르노타우루스', en: 'Carnotaurus',
    diet: 'meat', size: '8m',
    koSay: '내 머리에 황소 뿔이 있어요!', enSay: 'I have bull horns!',
    more: [{ ko: "나는 아주 빨리 달려요!", en: "I can run very fast!" }, { ko: "내 팔은 아주 작아요!", en: "My arms are very small!" }],
    koFact: '눈 위에 뿔이 두 개 있는 육식 공룡이에요. 팔이 아주 작아요.',
    enFact: 'It had two horns above its eyes. Its arms were very small.',
  },
  {
    id: 'dilo', type: 'theropod', variant: 'dilo', color: '#E0B04A', accent: '#E8664A',
    ko: '딜로포사우루스', en: 'Dilophosaurus',
    diet: 'meat', size: '7m',
    koSay: '내 머리에 볏이 두 개 있어요!', enSay: 'I have two crests!',
    more: [{ ko: "나는 볏을 뽐내요!", en: "I show off my crests!" }, { ko: "나는 고기를 먹어요!", en: "I eat meat!" }],
    koFact: '머리 위에 얇은 볏이 두 줄 있는 공룡이에요.',
    enFact: 'It had two thin crests on its head.',
  },
  {
    id: 'galli', type: 'theropod', variant: 'galli', color: '#C9A67A', accent: '#8C6A45',
    ko: '갈리미무스', en: 'Gallimimus',
    diet: 'plant', size: '6m',
    koSay: '나는 타조처럼 달려요!', enSay: 'I run like an ostrich!',
    more: [{ ko: "나는 이빨이 없어요!", en: "I have no teeth!" }, { ko: "나는 다리가 길어요!", en: "I have long legs!" }],
    koFact: '이빨 없는 부리가 있고, 다리가 길어서 아주 빨랐어요.',
    enFact: 'It had a beak with no teeth. Its long legs made it fast.',
  },
  {
    id: 'ovi', type: 'theropod', variant: 'ovi', color: '#5FA8A0', accent: '#F28C5B',
    ko: '오비랍토르', en: 'Oviraptor',
    diet: 'plant', size: '2m',
    koSay: '나는 알을 꼭 품어요!', enSay: 'I keep my eggs warm!',
    more: [{ ko: "나는 둥지를 지켜요!", en: "I guard my nest!" }, { ko: "내 부리는 단단해요!", en: "My beak is strong!" }],
    koFact: '머리에 둥근 볏이 있어요. 둥지에 앉아 알을 품었어요.',
    enFact: 'It had a round crest. It sat on its nest to keep eggs warm.',
  },
  {
    id: 'styraco', type: 'ceratops', variant: 'styraco', color: '#C77DB0', accent: '#7E4E9E',
    ko: '스티라코사우루스', en: 'Styracosaurus',
    diet: 'plant', size: '5.5m',
    koSay: '내 방패에 가시가 많아요!', enSay: 'My frill has many spikes!',
    more: [{ ko: "나는 코에 큰 뿔이 있어요!", en: "I have a big horn on my nose!" }, { ko: "나는 친구들과 풀을 먹어요.", en: "I eat plants with my friends." }],
    koFact: '코에 큰 뿔이 하나, 목 방패에 긴 가시가 여러 개 있어요.',
    enFact: 'It had one big nose horn and long spikes on its frill.',
  },
  {
    id: 'proto', type: 'ceratops', variant: 'proto', color: '#E7B56A', accent: '#C27A3E',
    ko: '프로토케라톱스', en: 'Protoceratops',
    diet: 'plant', size: '2m',
    koSay: '나는 양만큼 작아요!', enSay: 'I am as small as a sheep!',
    more: [{ ko: "나는 작지만 용감해요!", en: "I am small but brave!" }, { ko: "나는 둥지에 알을 낳아요!", en: "I lay eggs in a nest!" }],
    koFact: '뿔은 없고 작은 목 방패가 있는 귀여운 공룡이에요.',
    enFact: 'It had no horns, just a small frill.',
  },
  {
    id: 'kentro', type: 'stego', variant: 'kentro', color: '#8DB255', accent: '#E8A33D',
    ko: '켄트로사우루스', en: 'Kentrosaurus',
    diet: 'plant', size: '4.5m',
    koSay: '내 등에는 가시가 있어요!', enSay: 'I have spikes on my back!',
    more: [{ ko: "나는 꼬리를 휘휘 흔들어요!", en: "I swish my tail!" }, { ko: "나는 풀을 먹어요!", en: "I eat plants!" }],
    koFact: '스테고사우루스의 친척이에요. 등 뒤쪽에 뾰족한 가시가 많아요.',
    enFact: 'It was a cousin of Stegosaurus, with many sharp spikes.',
  },
  {
    id: 'nodo', type: 'ankylo', variant: 'nodo', color: '#9C9A6A', accent: '#6E6B44',
    ko: '노도사우루스', en: 'Nodosaurus',
    diet: 'plant', size: '6m',
    koSay: '나는 단단한 갑옷을 입었어요!', enSay: 'I wear hard armor!',
    more: [{ ko: "나는 거북이처럼 단단해요!", en: "I am hard like a turtle!" }, { ko: "내 어깨에 가시가 있어요!", en: "I have spikes on my shoulders!" }],
    koFact: '안킬로사우루스와 닮았지만 꼬리에 망치가 없어요.',
    enFact: 'It looked like Ankylosaurus, but had no tail club.',
  },
  {
    id: 'coryth', type: 'hadro', variant: 'coryth', color: '#6FA7C9', accent: '#F2B134',
    ko: '코리토사우루스', en: 'Corythosaurus',
    diet: 'plant', size: '9m',
    koSay: '내 볏은 투구 같아요!', enSay: 'My crest looks like a helmet!',
    more: [{ ko: "나는 노래하듯 소리를 내요!", en: "I make sounds like singing!" }, { ko: "나는 나뭇잎을 좋아해요!", en: "I like leaves!" }],
    koFact: '머리 위에 둥근 투구 모양 볏이 있는 오리주둥이 공룡이에요.',
    enFact: 'It was a duck-billed dinosaur with a helmet-like crest.',
  },
  {
    id: 'lambeo', type: 'hadro', variant: 'lambeo', color: '#E39A7B', accent: '#7FA7D9',
    ko: '람베오사우루스', en: 'Lambeosaurus',
    diet: 'plant', size: '9m',
    koSay: '내 볏은 손도끼처럼 생겼어요!', enSay: 'My crest looks like a little axe!',
    more: [{ ko: '나는 무리 지어 다니는 걸 좋아해요!', en: 'I like to walk with my friends!' }, { ko: '나는 부리로 나뭇잎을 똑똑 따 먹어요!', en: 'I pick leaves with my beak!' }],
    koFact: '머리 위에 손도끼 모양 볏이 있는 오리주둥이 공룡이에요.',
    enFact: 'It was a duck-billed dinosaur with an axe-shaped crest.',
  },
  {
    id: 'iguano', type: 'hadro', variant: 'iguano', color: '#8FBF7F', accent: '#5E8F52',
    ko: '이구아노돈', en: 'Iguanodon',
    diet: 'plant', size: '10m',
    koSay: '내 엄지손가락은 뾰족해요!', enSay: 'My thumb is pointy!',
    more: [{ ko: "안녕! 엄지로 인사해요!", en: "Hello! I wave with my thumb!" }, { ko: "나는 네 발로도 걸어요!", en: "I can walk on four legs, too!" }],
    koFact: '엄지손가락에 뾰족한 가시가 있었어요.',
    enFact: 'It had a pointy spike on its thumb.',
  },
  {
    id: 'quetzal', type: 'ptero', variant: 'quetzal', color: '#F09A7A', accent: '#F7D08A',
    ko: '케찰코아틀루스', en: 'Quetzalcoatlus',
    diet: 'meat', size: '11m',
    koSay: '내 날개는 정말 커요!', enSay: 'My wings are really big!',
    more: [{ ko: "나는 기린만큼 키가 커요!", en: "I am as tall as a giraffe!" }, { ko: "나는 하늘을 멀리 날아요!", en: "I fly far in the sky!" }],
    koFact: '하늘을 날던 친구 중에 가장 컸어요. 부리가 아주 길어요.',
    enFact: 'It was one of the biggest flyers. Its beak was very long.',
  },
  {
    id: 'plesio', type: 'plesio', color: '#5B9BD5', accent: '#A7D3F2',
    ko: '플레시오사우루스', en: 'Plesiosaurus',
    diet: 'fish', size: '3.5m',
    koSay: '나는 바다에서 헤엄쳐요!', enSay: 'I swim in the sea!',
    more: [{ ko: "내 목은 아주 길어요!", en: "My neck is very long!" }, { ko: "나는 물고기를 잡아요!", en: "I catch fish!" }],
    koFact: '공룡과 함께 살았던 바다 친구예요. 지느러미로 헤엄쳤어요.',
    enFact: 'It lived in the sea with flippers to swim.',
  },
  {
    // 공룡이 아니에요: 공룡이 사라진 한참 뒤, 빙하 시대에 살던 검치호랑이
    id: 'smilo', type: 'mammal', color: '#E2B572', accent: '#F4DDB0',
    ko: '스밀로돈', en: 'Smilodon',
    diet: 'meat', size: '1.8m',
    koSay: '내 송곳니는 칼처럼 길어요!', enSay: 'My teeth are as long as swords!',
    more: [{ ko: '나는 공룡이 아니라 커다란 고양이 친구예요!', en: 'I am not a dinosaur. I am a big cat!' }, { ko: '추운 얼음 시대에 살았어요. 어흥!', en: 'I lived in the Ice Age. Roar!' }],
    koFact: '공룡이 사라지고 아주 오랜 뒤, 얼음 시대에 살던 검치호랑이예요. 긴 송곳니가 있었어요.',
    enFact: 'A saber-toothed cat from the Ice Age, long after the dinosaurs.',
  },
  {
    // 새 친구는 맨 뒤에: 스티커가 이 순서대로 열려서, 이미 모은 스티커가 그대로 남아요
    id: 'mosa', type: 'mosa', color: '#3F86B8', accent: '#F2A65A',
    ko: '모사사우루스', en: 'Mosasaurus',
    diet: 'fish', size: '12m',
    koSay: '나는 바다의 힘센 사냥꾼이에요!', enSay: 'I am a mighty sea hunter!',
    more: [{ ko: '꼬리를 휙휙 저어 빠르게 헤엄쳐요!', en: 'I swish my tail and swim fast!' }, { ko: '나는 도마뱀과 친척이에요!', en: 'Lizards are my cousins!' }],
    koFact: '공룡 시대 바다에 살던 커다란 바다도마뱀이에요. 물고기를 먹고, 물갈퀴와 긴 꼬리로 헤엄쳤어요.',
    enFact: 'A giant sea lizard from the time of dinosaurs. It ate fish and swam with flippers and a long tail.',
  },
];

// 공룡 소개 대사: 첫 대사(koSay/enSay) + 더 많은 대사(more)
export const linesOf = (d) => [{ ko: d.koSay, en: d.enSay }, ...(d.more || [])];

// 중장비: 이름(한국어·영어), 하는 일, '누가 할까요?' 질문
export const jobLines = (v) => [{ ko: v.job, en: v.enJob }, ...(v.more || [])];
export const VEHICLES = [
  { id: 'excavator', ko: '굴착기', en: 'Excavator', color: '#F2B84B', accent: '#6B7A8C',
    job: '긴 팔로 땅을 파요.', enJob: 'It digs the ground with its long arm.', ask: '땅을 파는 친구는 누구?', enAsk: 'Who digs the ground?',
    more: [{ ko: '바가지 끝에 뾰족한 이빨이 있어요.', en: 'Its bucket has pointy teeth.' }, { ko: '바퀴 대신 무한궤도로 울퉁불퉁 길도 가요.', en: 'Its tracks go over bumpy ground.' }] },
  { id: 'dump', ko: '덤프트럭', en: 'Dump truck', color: '#EE8763', accent: '#F2B84B',
    job: '흙과 돌을 싣고 와서 와르르 쏟아요.', enJob: 'It carries dirt and rocks and dumps them.', ask: '흙을 쏟는 친구는 누구?', enAsk: 'Who dumps the dirt?',
    more: [{ ko: '짐칸이 번쩍 들려요.', en: 'Its bed tips up high.' }, { ko: '바퀴가 아주 크고 튼튼해요.', en: 'Its wheels are big and strong.' }] },
  { id: 'mixer', ko: '레미콘', en: 'Cement mixer', color: '#7FB3D5', accent: '#F4E3C1',
    job: '통을 빙글빙글 돌려 시멘트를 섞어요.', enJob: 'It spins its drum to mix cement.', ask: '시멘트를 섞는 친구는 누구?', enAsk: 'Who mixes cement?',
    more: [{ ko: '통이 멈추면 시멘트가 굳어요. 그래서 계속 돌아요.', en: 'It keeps spinning so the cement stays soft.' }, { ko: '시멘트로 집과 길을 만들어요.', en: 'Cement makes houses and roads.' }] },
  { id: 'crane', ko: '크레인', en: 'Crane', color: '#F2C14E', accent: '#E8875A',
    job: '무거운 짐을 높이 들어 올려요.', enJob: 'It lifts heavy things up high.', ask: '짐을 높이 드는 친구는 누구?', enAsk: 'Who lifts things up high?',
    more: [{ ko: '갈고리에 짐을 걸어 올려요.', en: 'It hooks things and lifts them.' }, { ko: '키가 아주아주 커요.', en: 'It is very, very tall.' }] },
  { id: 'bulldozer', ko: '불도저', en: 'Bulldozer', color: '#F0A04B', accent: '#8C97A6',
    job: '커다란 삽날로 흙을 밀어요.', enJob: 'It pushes dirt with its big blade.', ask: '흙을 미는 친구는 누구?', enAsk: 'Who pushes the dirt?',
    more: [{ ko: '흙을 평평하게 골라요.', en: 'It makes the ground flat.' }, { ko: '힘이 아주 세요. 영차영차!', en: 'It is super strong. Heave-ho!' }] },
  { id: 'loader', ko: '로더', en: 'Loader', color: '#9BC46B', accent: '#F2B84B',
    job: '큰 바가지로 흙을 퍼서 옮겨요.', enJob: 'It scoops up dirt and moves it.', ask: '흙을 퍼 올리는 친구는 누구?', enAsk: 'Who scoops up the dirt?',
    more: [{ ko: '퍼 올린 흙을 덤프트럭에 실어요.', en: 'It loads dirt into the dump truck.' }, { ko: '앞바퀴 앞에 큰 바가지가 있어요.', en: 'It has a big bucket in front.' }] },
  { id: 'forklift', ko: '지게차', en: 'Forklift', color: '#E86F6F', accent: '#7FB3D5',
    job: '포크로 상자를 번쩍 들어요.', enJob: 'It lifts boxes with its forks.', ask: '상자를 드는 친구는 누구?', enAsk: 'Who lifts the boxes?',
    more: [{ ko: '포크를 짐 밑에 쏙 넣어요.', en: 'It slides its forks under boxes.' }, { ko: '창고에서 상자를 높이 쌓아요.', en: 'It stacks boxes up high.' }] },
  { id: 'roller', ko: '롤러', en: 'Road roller', color: '#8FA6D9', accent: '#F2B84B',
    job: '길을 꾹꾹 눌러 평평하게 해요.', enJob: 'It presses the road flat.', ask: '큰 바퀴로 길을 꾹꾹 누르는 친구는 누구?', enAsk: 'Who presses the road with a big roller?',
    more: [{ ko: '동글동글 큰 롤러로 꾹꾹 눌러요.', en: 'Its big roller presses down.' }, { ko: '길을 반들반들 매끈하게 만들어요.', en: 'It makes the road smooth.' }] },
  { id: 'pump', ko: '펌프카', en: 'Pump truck', color: '#6FC2B0', accent: '#F2B84B',
    job: '긴 팔을 쭉 펴서 높은 곳에 시멘트를 보내요.', enJob: 'It stretches its long arm to send cement up high.', ask: '높은 곳에 시멘트를 보내는 친구는 누구?', enAsk: 'Who sends cement up high?',
    more: [{ ko: '팔이 접었다 폈다 해요.', en: 'Its arm folds and unfolds.' }, { ko: '레미콘이 시멘트를 가져다줘요.', en: 'The cement mixer brings it cement.' }] },
  { id: 'grader', ko: '그레이더', en: 'Grader', color: '#F2C14E', accent: '#8C97A6',
    job: '배 밑의 날로 땅을 평평하게 깎아요.', enJob: 'Its blade makes the ground flat and smooth.', ask: '긴 날로 흙을 고르게 깎는 친구는 누구?', enAsk: 'Who scrapes the dirt with a long blade?',
    more: [{ ko: '몸이 아주 길쭉해요.', en: 'It has a very long body.' }, { ko: '새 길을 만들 때 꼭 필요해요.', en: 'It helps build new roads.' }] },
  { id: 'tow', ko: '견인차', en: 'Tow truck', color: '#A08AD8', accent: '#F2B84B',
    job: '고장 난 차를 갈고리로 걸어서 끌고 가요.', enJob: 'It hooks broken cars and pulls them away.', ask: '고장 난 차를 끌고 가는 친구는 누구?', enAsk: 'Who pulls broken cars?',
    more: [{ ko: '도와줄게! 걱정 마!', en: "I'll help! Don't worry!" }, { ko: '뒤에 튼튼한 갈고리가 있어요.', en: 'It has a strong hook in the back.' }] },
  { id: 'ladder', ko: '사다리차', en: 'Ladder truck', color: '#E9A0B5', accent: '#F7D27A',
    job: '긴 사다리를 높이 올려 짐을 날라요.', enJob: 'It raises its long ladder to carry things up.', ask: '사다리를 높이 올리는 친구는 누구?', enAsk: 'Who raises a long ladder?',
    more: [{ ko: '이사하는 날 높은 층에 짐을 올려 줘요.', en: 'It lifts boxes up when people move house.' }, { ko: '사다리 끝에 바구니가 있어요.', en: 'There is a basket at the top.' }] },
  { id: 'piledriver', ko: '항타기', en: 'Pile driver', color: '#E8925A', accent: '#7C8DA6',
    job: '커다란 망치로 기둥을 땅에 쿵쿵 박아요.', enJob: 'It pounds big posts into the ground.', ask: '기둥을 땅에 쿵쿵 박는 친구는 누구?', enAsk: 'Who pounds posts into the ground?',
    more: [{ ko: '무거운 망치가 올라갔다가 쿵 내려와요.', en: 'Its heavy hammer goes up, then boom!' }, { ko: '튼튼한 기둥이 있어야 높은 건물을 지어요.', en: 'Strong posts hold up tall buildings.' }] },
  { id: 'lift', ko: '고소작업차', en: 'Bucket truck', color: '#5B93D6', accent: '#F4C24F',
    job: '사람을 바구니에 태워 높은 곳으로 올려 줘요.', enJob: 'It lifts a worker up high in a bucket.', ask: '사람을 바구니에 태워 올리는 친구는 누구?', enAsk: 'Who lifts a worker in a bucket?',
    more: [{ ko: '높은 곳의 전등을 갈아 끼울 때 도와줘요.', en: 'It helps change lights up high.' }, { ko: '팔을 쭉 펴도 바구니는 똑바로 있어요.', en: 'Its arm moves, but the bucket stays level.' }] },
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
// 모음 카드: 모음 소리로 시작하는 쉬운 낱말
export const VOWELS = [
  { ch: 'ㅏ', name: '아', word: '아기', en: 'baby', pic: '👶' },
  { ch: 'ㅑ', name: '야', word: '야구', en: 'baseball', pic: '⚾' },
  { ch: 'ㅓ', name: '어', word: '어묵', en: 'fish cake', pic: '🍢' },
  { ch: 'ㅕ', name: '여', word: '여우', en: 'fox', pic: '🦊' },
  { ch: 'ㅗ', name: '오', word: '오리', en: 'duck', pic: '🦆' },
  { ch: 'ㅛ', name: '요', word: '요요', en: 'yo-yo', pic: '🪀' },
  { ch: 'ㅜ', name: '우', word: '우유', en: 'milk', pic: '🥛' },
  { ch: 'ㅠ', name: '유', word: '유령', en: 'ghost', pic: '👻' },
  { ch: 'ㅡ', name: '으', word: '으르렁', en: 'growl', pic: '🦁' },
  { ch: 'ㅣ', name: '이', word: '이빨', en: 'tooth', pic: '🦷' },
];
// 글자 만들기: 만든 글자로 시작하는 진짜 낱말 (글자 → 낱말로 이어 주면 읽기의 첫걸음이 돼요)
export const SYLLABLE_WORDS = {
  가: ['가방', 'bag', '🎒'], 고: ['고래', 'whale', '🐋'], 구: ['구름', 'cloud', '☁️'], 거: ['거북이', 'turtle', '🐢'], 기: ['기차', 'train', '🚂'],
  나: ['나비', 'butterfly', '🦋'], 노: ['노래', 'song', '🎵'], 다: ['다람쥐', 'squirrel', '🐿️'], 도: ['도토리', 'acorn', '🌰'],
  라: ['라면', 'noodles', '🍜'], 로: ['로봇', 'robot', '🤖'], 리: ['리본', 'ribbon', '🎀'],
  마: ['마늘', 'garlic', '🧄'], 모: ['모자', 'hat', '🧢'], 무: ['무지개', 'rainbow', '🌈'], 미: ['미끄럼틀', 'slide', '🛝'],
  바: ['바나나', 'banana', '🍌'], 버: ['버스', 'bus', '🚌'], 부: ['부엉이', 'owl', '🦉'], 비: ['비행기', 'airplane', '✈️'],
  사: ['사과', 'apple', '🍎'], 소: ['소', 'cow', '🐮'], 수: ['수박', 'watermelon', '🍉'], 시: ['시계', 'clock', '⏰'],
  아: ['아기', 'baby', '👶'], 오: ['오리', 'duck', '🦆'], 우: ['우유', 'milk', '🥛'], 이: ['이빨', 'tooth', '🦷'], 여: ['여우', 'fox', '🦊'],
  자: ['자동차', 'car', '🚗'], 주: ['주스', 'juice', '🧃'], 지: ['지도', 'map', '🗺️'],
  차: ['차', 'tea', '🍵'], 치: ['치즈', 'cheese', '🧀'],
  카: ['카메라', 'camera', '📷'], 코: ['코끼리', 'elephant', '🐘'], 쿠: ['쿠키', 'cookie', '🍪'], 키: ['키위', 'kiwi', '🥝'],
  토: ['토끼', 'rabbit', '🐰'], 티: ['티셔츠', 'T-shirt', '👕'],
  파: ['파도', 'wave', '🌊'], 포: ['포도', 'grapes', '🍇'], 푸: ['푸딩', 'pudding', '🍮'], 피: ['피아노', 'piano', '🎹'],
  하: ['하마', 'hippo', '🦛'], 호: ['호랑이', 'tiger', '🐯'],
};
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
  { ch: 'Q', word: 'Queen', ko: '여왕', pic: '👸' },
  { ch: 'R', word: 'Rock', ko: '바위', pic: '🪨' },
  { ch: 'S', word: 'Stegosaurus', ko: '스테고사우루스', pic: 'dino:stego' },
  { ch: 'T', word: 'Triceratops', ko: '트리케라톱스', pic: 'dino:tri' },
  { ch: 'U', word: 'Umbrella', ko: '우산', pic: '☂️' },
  { ch: 'V', word: 'Volcano', ko: '화산', pic: '🌋' },
  { ch: 'W', word: 'Water', ko: '물', pic: '💧' },
  { ch: 'X', word: 'X-ray', ko: '엑스레이', pic: '🩻' },
  { ch: 'Y', word: 'Yo-yo', ko: '요요', pic: '🪀' },
  { ch: 'Z', word: 'Zebra', ko: '얼룩말', pic: '🦓' },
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
// 중장비 테마용 낱말: 공룡이 하나도 안 나오게 공사장 낱말로 바꿔요
const HANGUL_TRUCK = {
  'ㄱ': { word: '굴착기', en: 'excavator', pic: 'truck:excavator' },
  'ㄴ': { word: '너트', en: 'nut', pic: '🔩' },
  'ㄷ': { word: '덤프트럭', en: 'dump truck', pic: 'truck:dump' },
  'ㄹ': { word: '롤러', en: 'roller', pic: 'truck:roller' },
  'ㅁ': { word: '망치', en: 'hammer', pic: '🔨' },
  'ㅂ': { word: '불도저', en: 'bulldozer', pic: 'truck:bulldozer' },
  'ㅅ': { word: '사다리차', en: 'ladder truck', pic: 'truck:ladder' },
  'ㅇ': { word: '안전모', en: 'helmet', pic: '⛑️' },
  'ㅈ': { word: '지게차', en: 'forklift', pic: 'truck:forklift' },
  'ㅊ': { word: '체인', en: 'chain', pic: '⛓️' },
  'ㅋ': { word: '크레인', en: 'crane', pic: 'truck:crane' },
  'ㅌ': { word: '타이어', en: 'tire', pic: '🛞' },
  'ㅍ': { word: '펌프카', en: 'pump truck', pic: 'truck:pump' },
  'ㅎ': { word: '흙', en: 'dirt', pic: '🟫' },
};
const ABC_TRUCK = {
  A: { word: 'Arm', ko: '팔', pic: '💪' },
  B: { word: 'Bulldozer', ko: '불도저', pic: 'truck:bulldozer' },
  C: { word: 'Crane', ko: '크레인', pic: 'truck:crane' },
  D: { word: 'Dump truck', ko: '덤프트럭', pic: 'truck:dump' },
  E: { word: 'Excavator', ko: '굴착기', pic: 'truck:excavator' },
  F: { word: 'Forklift', ko: '지게차', pic: 'truck:forklift' },
  G: { word: 'Grader', ko: '그레이더', pic: 'truck:grader' },
  H: { word: 'Helmet', ko: '안전모', pic: '⛑️' },
  J: { word: 'Juice', ko: '주스', pic: '🧃' },
  K: { word: 'Key', ko: '열쇠', pic: '🔑' },
  L: { word: 'Loader', ko: '로더', pic: 'truck:loader' },
  M: { word: 'Mixer', ko: '레미콘', pic: 'truck:mixer' },
  N: { word: 'Nut', ko: '너트', pic: '🔩' },
  O: { word: 'Orange', ko: '오렌지', pic: '🍊' },
  P: { word: 'Pump truck', ko: '펌프카', pic: 'truck:pump' },
  R: { word: 'Roller', ko: '롤러', pic: 'truck:roller' },
  S: { word: 'Stop sign', ko: '정지 표지판', pic: '🛑' },
  T: { word: 'Tow truck', ko: '견인차', pic: 'truck:tow' },
  V: { word: 'Van', ko: '승합차', pic: '🚐' },
  W: { word: 'Wheel', ko: '바퀴', pic: '🛞' },
};
export const hangulFor = (truck) => (truck ? HANGUL.map((h) => ({ ...h, ...HANGUL_TRUCK[h.ch] })) : HANGUL);
export const abcFor = (truck) => (truck ? ABC.map((a) => ({ ...a, ...ABC_TRUCK[a.ch] })) : ABC);

export function quizPool(truck = false, open = null) {
  const pool = [];
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  // 아직 못 만난(잠긴) 친구는 문제에 안 나와요
  const isOpen = (pic) => !open || !/^(dino|truck):/.test(pic) || open.includes(pic.split(':')[1]);
  if (truck) VEHICLES.forEach((v) => pool.push({ ko: v.ko, en: v.en, pic: `truck:${v.id}` }));
  else DINOS.forEach((d) => pool.push({ ko: d.ko, en: d.en, pic: `dino:${d.id}` }));
  hangulFor(truck).forEach((h) => { if (!pool.some((p) => p.ko === h.word)) pool.push({ ko: h.word, en: cap(h.en), pic: h.pic }); });
  abcFor(truck).forEach((a) => {
    if (!pool.some((p) => p.ko === a.ko)) pool.push({ ko: a.ko, en: a.word, pic: a.pic });
  });
  return pool.filter((p) => isOpen(p.pic));
}

export const MENU = [
  { id: 'book', ko: '공룡 도감', en: 'Dino Book', color: '#5AAFA8', dino: 'tri' },
  { id: 'hangul', ko: '한글 놀이', en: 'Hangul', color: '#EE8763', dino: 'stego' },
  { id: 'abc', ko: 'ABC 놀이', en: 'ABC', color: '#9A85E2', dino: 'ptera' },
  { id: 'numbers', ko: '숫자 놀이', en: 'Numbers', color: '#6BB38A', dino: 'pachy' },
  { id: 'trace', ko: '따라 쓰기', en: 'Writing', color: '#E48A86', dino: 'ankylo' },
  { id: 'stickers', ko: '스티커', en: 'Stickers', color: '#7E9FCB', dino: 'para' },
  { id: 'baby', ko: '아기 놀이', en: 'Baby play', color: '#E86FA0', dino: 'spino' },
  { id: 'trucks', ko: '중장비', en: 'Trucks', color: '#E9A23B', vehicle: 'excavator' },
  { id: 'grow', ko: '공룡 키우기', en: 'Raise a dino', color: '#8CC56E', dino: 'brachio' },
];
