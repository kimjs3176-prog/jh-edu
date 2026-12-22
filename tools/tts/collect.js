// 앱이 읽어 주는 모든 말을 모아요 (브라우저에서 실행: tools/tts/collect.cjs가 불러요).
// 말을 고치거나 새 친구를 넣으면 `node tools/tts/collect.cjs && python3 tools/tts/build.py`로 녹음을 다시 만들어요.
// 여기 없는 말은 앱에서 기기 음성으로 읽어요(빠진 말이 있어도 소리가 끊기지 않아요).
import { DINOS, VEHICLES, FOOD, DIET, HANGUL, CHO, JUNG, compose, NUMBERS, MENU, linesOf, jobLines, hangulFor, abcFor, quizPool, VOWELS, SYLLABLE_WORDS } from '../../js/data.js';
import { speechParts } from '../../js/audio.js';
import { ENGLISH_LEVELS } from '../../js/english.js';
import { PLACES, LINES } from '../../js/globe.js';
import { PAINT_PAGES, PAINT_COLORS } from '../../js/coloring.js';
import { cargo } from '../../js/valley.js';

const HANGUL_RE = /[가-힣ㄱ-ㅣ]/;
const LATIN_RE = /[A-Za-z]/;
const SKIP_KEYS = new Set(['id', 'type', 'variant', 'color', 'accent', 'pic', 'diet', 'size', 'v', 'ico', 'area', 'dino', 'truck', 'tone']);
const jong = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c % 28 > 0; };
const ieyo = (w) => w + (jong(w) ? '이에요' : '예요');
const eun = (w) => w + (jong(w) ? '은' : '는');
const iga = (w) => w + (jong(w) ? '이' : '가');

export async function collect() {
  const out = new Map();
  const add = (lang, text) => {
    if (text == null) return;
    text = String(text).trim();
    if (!text || text.includes('<') || text.includes('${')) return;
    if (lang === 'ko' && !HANGUL_RE.test(text)) return;
    if (lang === 'en' && !LATIN_RE.test(text)) return;
    // 앱과 똑같이 감탄사를 떼어 따로 녹음해요
    for (const k of speechParts({ lang, text })) out.set(k.id, k);
  };
  const ko = (t) => add('ko', t);
  const en = (t) => add('en', t);

  // 1) 데이터에 있는 모든 낱말·문장 (한글이 있으면 한국어, 로마자만 있으면 영어)
  const walk = (v, key) => {
    if (key && SKIP_KEYS.has(key)) return;
    if (typeof v === 'string') { if (HANGUL_RE.test(v)) ko(v); else if (LATIN_RE.test(v)) en(v); return; }
    if (Array.isArray(v)) { v.forEach((x) => walk(x)); return; }
    if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, k));
  };
  [DINOS, VEHICLES, FOOD, DIET, HANGUL, VOWELS, SYLLABLE_WORDS, hangulFor(true), abcFor(false), abcFor(true), NUMBERS, MENU, quizPool(false), quizPool(true)].forEach((x) => walk(x));
  DINOS.forEach((d) => walk(linesOf(d)));
  VEHICLES.forEach((v) => walk(jobLines(v)));
  // 글자 만들기: 앱과 같이 각 자모의 실제 번호로 합쳐요(목록 순서가 아니라)
  CHO.forEach(([, c]) => JUNG.forEach(([, j]) => ko(compose(c, j))));
  // 첫 화면 중장비 인사
  const an = (w) => (/^[aeiou]/i.test(w) ? 'an' : 'a');
  VEHICLES.forEach((d) => { ko(`부릉부릉! 나는 ${ieyo(d.ko)}.`); en(`Vroom! I am ${an(d.en)} ${d.en.toLowerCase()}.`); });
  // 나비 찾기
  [['빨간', 'Red'], ['파란', 'Blue'], ['노란', 'Yellow'], ['보라', 'Purple'], ['초록', 'Green']].forEach(([k, e]) => {
    ko(k + ' 나비는 어디 있을까?'); en('Find the ' + e.toLowerCase() + ' butterfly.'); ko(k + ' 나비'); en(e + ' butterfly');
  });
  ko('콕!'); ko('콕콕!');
  // 색칠 놀이: 부분 · 색, 지운 말, 힌트, 색 이름
  PAINT_COLORS.forEach(([, k, e]) => { ko(k); en(e); });
  Object.values(PAINT_PAGES).flat().forEach((pg) => {
    walk(pg.hint);
    pg.parts.forEach((p) => {
      PAINT_COLORS.forEach(([, k, e]) => { ko(`${p.ko} · ${k}`); en(`${p.en} · ${e}`); });
      ko(`${p.ko}의 색을 지웠어요.`); en(`Color removed: ${p.en}.`);
    });
  });
  [['지우개', 'Eraser'], ['한 번 되돌렸어요.', 'Undone.'], ['다른 화면의 색칠을 유지했어요.', 'Kept the color from another screen.']].forEach(([k, e]) => { ko(k); en(e); });
  // 하늘 여행 짐: 이름과 고유어 수
  cargo.forEach((c) => { ko(c.ko); en(c.en); });
  ['하나', '둘', '셋', '넷', '다섯'].forEach(ko);
  // 한글 듣고 찾기: 틀린 글자를 골랐을 때 그 글자 이름을 알려 주는 말
  [...HANGUL, ...VOWELS].forEach((x) => ko(`이건 ${ieyo(x.name)}.`));
  // 공룡 지구: 장소 이름과 도착했을 때 하는 말
  PLACES.forEach((p) => { ko(p.ko); en(p.en); });
  Object.values(LINES).forEach((l) => { ko(l.ko); en(l.en); });
  // 영어 그림책: 동화 문장·질문, 낱말, 그림 퀴즈에서 틀렸을 때 다정한 말
  ENGLISH_LEVELS.forEach((l) => {
    (l.title || []).forEach((t) => walk(t));
    l.words.forEach((w) => { en(w.en); ko(w.ko); ko(`이건 ${ieyo(w.ko)}. 다시 골라 볼까요?`); });
    l.pages.forEach((pg) => { en(pg.en); ko(pg.ko); en(pg.question); ko(pg.questionKo); });
  });

  // 2) 앱 코드에 그대로 적힌 말: ko('…'), en('…'), say: '…', sayEn: '…', ['한국어', 'English'] 짝
  const src = await (await fetch(new URL('../../js/app.js', import.meta.url))).text();
  for (const m of src.matchAll(/\b(ko|en)\((['"])((?:(?!\2).)*)\2\)/g)) add(m[1], m[3]);
  for (const m of src.matchAll(/\bsay: '([^']*)', sayEn: '([^']*)'/g)) { ko(m[1]); en(m[2]); }
  for (const m of src.matchAll(/\['([^'\]]*[가-힣][^'\]]*)', '([^']*)'\]/g)) { ko(m[1]); en(m[2]); }
  const TIRED = src.match(/const TIRED = \{([^}]*)\}/)?.[1].match(/'[^']*'/g)?.map((s) => s.slice(1, -1)).filter((s) => HANGUL_RE.test(s)) || [];
  TIRED.forEach((t) => ko(`${t} 내일 또 놀아요!`));
  const stagesSrc = src.slice(src.indexOf('const GROW_STAGES'), src.indexOf('];', src.indexOf('const GROW_STAGES')));
  const stages = [...stagesSrc.matchAll(/ko: '([^']*)', en: '([^']*)'/g)].map((m) => ({ ko: m[1], en: m[2] }));

  // 색깔 찾기 놀이
  const colorsSrc = src.slice(src.indexOf('const COLORS = ['), src.indexOf('];', src.indexOf('const COLORS = [')));
  [...colorsSrc.matchAll(/ko: '([^']*)', en: '([^']*)'/g)].forEach(([, k, e]) => {
    ko(k); en(e); ko(`${eun(k)} 어디 있지?`); en(`Where is ${e}?`); ko(`맞아요! ${k}!`); ko(`이건 ${ieyo(k)}.`);
  });
  // 글자 만들기: 가 → 가, 가방!
  Object.entries(SYLLABLE_WORDS).forEach(([s, w]) => { ko(`${s}, ${w[0]}!`); ko(w[0]); en(w[1]); });

  // 3) 낱말이 끼워지는 문장들
  const CAST = [...DINOS, ...VEHICLES];
  const UNITS = ['마리', '대'];
  CAST.forEach((d) => {
    ko(`짠! ${d.ko}!`); ko(`새 스티커! ${d.ko}`); ko(`맞아요! ${d.ko}!`); ko(`이건 ${ieyo(d.ko)}. 다시 찾아볼까?`); ko(`${d.ko} 어디 있지?`);
  });
  DINOS.forEach((d) => { en(`Where is ${d.en}?`); ko(`안녕! 나는 ${d.ko}!`); });
  VEHICLES.forEach((v) => {
    en(`Where is the ${v.en.toLowerCase()}?`);
    ko(`부릉부릉! 나는 ${ieyo(v.ko)}.`); ko(`맞아요! ${ieyo(v.ko)}.`); ko(`이건 ${ieyo(v.ko)}. 다시 골라 볼까요?`);
  });
  [...quizPool(false), ...quizPool(true)].forEach((it) => ko(`정답은 ${ieyo(it.ko)}. 같이 말해 봐요.`));
  abcFor(false).concat(abcFor(true)).forEach((x) => { en(`${x.ch} is for ${x.word}`); en(`${x.ch}! ${x.word}`); });
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((c) => { ko(`이건 ${c}${'LMNR'.includes(c) ? '이에요' : '예요'}.`); en(c); });
  Object.values(FOOD).forEach((f) => { ko(`냠냠! ${f.ko} 맛있어요!`); en(`Yum! I love ${f.en}!`); ko(`${eun(f.ko)} 안 먹어요`); en(`No ${f.en}, thanks!`); });
  for (let g = 0; g <= 12; g++) ko(`${g}문제를 맞혔어요! 끝까지 잘했어요.`);
  for (let f = 1; f <= 10; f++) { ko(`${f}층 완성!`); en(`Floor ${f}!`); }
  stages.forEach((st) => {
    [st.ko, st.ko.replace(' 공룡', '')].forEach((l) => ko(`와! ${iga(l)} 됐어요!`));
    en(`Now a ${st.en.toLowerCase()}!`);
  });
  [['하늘의 왕', 'Sky king'], ['바다의 왕', 'Sea king'], ['얼음 시대의 왕', 'Ice Age king']].forEach(([k, e]) => { ko(`와! ${iga(k)} 됐어요!`); en(`Now a ${e.toLowerCase()}!`); });
  const N = (n) => NUMBERS[n - 1];
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  // 숫자 기차
  for (let n = 2; n <= 10; n++) { ko(`${N(n - 1).native} 다음은 ${N(n).native}!`); en(`${N(n - 1).en}, ${N(n).en}!`); ko(`거꾸로 ${N(n).native}, ${N(n - 1).native}!`); en(`${N(n).en}, ${N(n - 1).en}!`); }
  UNITS.forEach((U) => {
    ko(`몇 ${U}예요?`);
    NUMBERS.forEach((x) => { ko(`${x.native}! 모두 ${x.n}${U}!`); ko(`${x.native}! ${x.n}${U}`); });
    for (let b = 1; b <= 10; b++) for (let s = 1; s < b; s++) ko(`${N(b).native} ${U}가 ${N(s).native} ${U}보다 많아요!`);
    for (let a = 1; a <= 10; a++) for (let b = 1; a + b <= 10; b++) {
      ko(`${a}${U}가 있는데 ${b}${U}가 더 왔어요. 모두 몇 ${U}예요?`);
    }
    for (let a = 2; a <= 10; a++) for (let b = 1; b < a; b++) {
      ko(`${a}${U} 중에 ${b}${U}가 ${U === '대' ? '일하러 떠났어요' : '집에 갔어요'}. 몇 ${U} 남았어요?`);
    }
  });
  for (let b = 1; b <= 10; b++) for (let s = 1; s < b; s++) en(`${N(b).en} is more than ${N(s).en}!`);
  for (let a = 1; a <= 10; a++) for (let b = 1; a + b <= 10; b++) {
    en(cap(`${N(a).en} and ${N(b).en} more. How many in all?`));
    ko(`${N(a).native} 더하기 ${eun(N(b).native)} ${N(a + b).native}!`); en(`${N(a).en} plus ${N(b).en} is ${N(a + b).en}!`);
  }
  for (let a = 2; a <= 10; a++) for (let b = 1; b < a; b++) {
    en(cap(`${N(a).en} take away ${N(b).en}. How many are left?`));
    ko(`${N(a).native} 빼기 ${eun(N(b).native)} ${N(a - b).native}!`); en(`${N(a).en} minus ${N(b).en} is ${N(a - b).en}!`);
  }
  return [...out.values()];
}
