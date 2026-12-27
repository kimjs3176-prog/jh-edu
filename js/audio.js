// 소리: 음성 합성(한국어/영어 발음) + 효과음(Web Audio로 직접 합성)
import { store } from './store.js';

let voices = [];
const loadVoices = () => { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; };
if (window.speechSynthesis) {
  loadVoices();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

// 한국어 음성은 자연스러운 목소리를 먼저 골라요 (기기마다 이름이 달라요)
const KO_BEST = /(Neural|Natural|Online|Yuna|SunHi|Sun-Hi|Heami|Sora|InJoon|Google 한국|Seoyeon|Jimin)/i;
const EN_BEST = /(Neural|Natural|Online|Samantha|Google US|Jenny|Aria|Ava|Allison)/i;
const pickVoice = (lang) => {
  const base = lang.slice(0, 2);
  const same = voices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(base));
  const best = lang.startsWith('ko') ? KO_BEST : EN_BEST;
  return same.find((v) => best.test(v.name) && v.localService !== false)
    || same.find((v) => best.test(v.name))
    || same.find((v) => v.lang.replace('_', '-') === lang)
    || same[0];
};

// 한글 자음 하나만 읽으면 기계가 '그' 처럼 이상하게 읽어서, 이름(기역, 니은…)으로 바꿔 읽어요
const JAMO = { 'ㄱ': '기역', 'ㄴ': '니은', 'ㄷ': '디귿', 'ㄹ': '리을', 'ㅁ': '미음', 'ㅂ': '비읍', 'ㅅ': '시옷', 'ㅇ': '이응', 'ㅈ': '지읒', 'ㅊ': '치읓', 'ㅋ': '키읔', 'ㅌ': '티읕', 'ㅍ': '피읖', 'ㅎ': '히읗',
  'ㅏ': '아', 'ㅑ': '야', 'ㅓ': '어', 'ㅕ': '여', 'ㅗ': '오', 'ㅛ': '요', 'ㅜ': '우', 'ㅠ': '유', 'ㅡ': '으', 'ㅣ': '이' };
// 숫자 + 세는 말은 우리말 수로 읽어야 자연스러워요: 2마리 → 두 마리, 하나 마리 → 한 마리
const NATIVE = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
const TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
const nativeNum = (n) => (n === 20 ? '스무' : `${TENS[Math.floor(n / 10)]}${NATIVE[n % 10]}`);
const COUNTER = '(마리|대|개|번|명|살|칸|장|가지|그루|송이|권)';
const tidyKo = (t) => t
  .replace(/[ㄱ-ㅣ]/g, (c) => JAMO[c] || c)
  .replace(new RegExp(`(\\d{1,2})\\s*${COUNTER}`, 'g'), (m, d, c) => (+d > 0 && +d < 100 ? `${nativeNum(+d)} ${c}` : m))
  .replace(new RegExp(`(하나|둘|셋|넷|스물)\\s+${COUNTER}`, 'g'), (m, w, c) => `${{ 하나: '한', 둘: '두', 셋: '세', 넷: '네', 스물: '스무' }[w]} ${c}`)
  // 그림 문자·기호는 읽지 않아요
  .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
  .replace(/[~♪★☆→]/g, ' ')
  .replace(/!+/g, '!')
  .replace(/\s*[,·]\s*/g, ', ')
  .replace(/\s{2,}/g, ' ')
  .trim();
// 긴 말은 문장마다 나눠 읽으면 억양이 더 자연스러워요
const sentences = (t) => t.match(/[^.!?]+[.!?]*/g)?.map((x) => x.trim()).filter(Boolean) || [t];

// ---------- 미리 녹음한 자연스러운 목소리 ----------
// audio/ 폴더에 신경망 음성으로 미리 녹음해 둔 말이 있으면 그걸 틀고, 없으면 기기 음성으로 읽어요.
// 녹음 만들기: tools/tts (collect.cjs → build.py). 파일 이름은 말(언어+문장)의 해시예요.
const hash = (str) => {
  let h1 = 0x811c9dc5, h2 = 0x1b873593;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = Math.imul(h2 ^ c, 2246822519) >>> 0;
  }
  return h1.toString(36).padStart(7, '0') + h2.toString(36).padStart(7, '0');
};
const clean = ({ text, lang }) => ({ lang, text: lang === 'ko' ? tidyKo(String(text)) : String(text).trim() });
export const clipKey = (item) => { const c = clean(item); return { ...c, id: hash(`${c.lang}|${c.text}`) }; };

// ---------- 감탄사는 따로, 신나게 ----------
// "짠! 티라노사우루스!"를 한 번에 읽으면 '짠'이 밋밋하게 묻혀요.
// 맨 앞 감탄사(짠·와·냠냠·부릉부릉·Yum·Roar…)를 떼어 높고 밝은 목소리로 따로 녹음하고, 나머지는 평소 목소리로 이어 읽어요.
// 감탄사 뒤에 ! 나 , 가 있을 때만 떼요 (글자 공부의 '와' 같은 낱말은 그대로).
const INTERJ = {
  ko: ['우와', '와', '짜잔', '짠', '냠냠', '부릉부릉', '부릉', '꿀꺽꿀꺽', '헤헤', '쿵쿵', '크아앙', '영차', '뚝딱뚝딱', '보글보글', '싹싹', '뿌우', '삐걱삐걱', '야호', '안녕', '맞아요'],
  en: ['Yum', 'Yummy', 'Yay', 'Wow', 'Hehe', 'Roar', 'Toot', 'Stomp', 'Splash', 'Vroom', 'Hooray'],
};
// 더 살아 있게 들리는 소리 모양: 와 → 우와, 짠 → 짜잔
const LIVELY = { 와: '우와', 짠: '짜잔' };
const interjRe = (lang) => new RegExp(`^(${INTERJ[lang].join('|')})((?:[,\\s]+\\1)*)\\s*([!,]+)\\s*`, 'i');
const RE = { ko: interjRe('ko'), en: interjRe('en') };
// 한 마디를 [감탄사, 나머지]로 나눠요. 감탄사 조각은 fx: true (녹음할 때 높고 밝게)
export function speechParts(item) {
  const c = clean(item);
  const m = RE[c.lang]?.exec(c.text);
  if (!m) return [clipKey(c)].filter((x) => x.text);
  const word = LIVELY[m[1]] || m[1];
  const fxText = `${word}${m[2] || ''}!`;
  const rest = c.text.slice(m[0].length).trim();
  const fx = { lang: c.lang, text: fxText, fx: true, id: hash(`fx|${c.lang}|${fxText}`) };
  return rest ? [fx, clipKey({ lang: c.lang, text: rest })] : [fx];
}
const AUDIO_DIR = new URL('../audio/', import.meta.url);
let clips = null;
const clipsReady = fetch(new URL('index.json', AUDIO_DIR)).then((r) => (r.ok ? r.json() : [])).then((ids) => { clips = new Set(ids); }).catch(() => { clips = new Set(); });

let playToken = 0;
let current = null;
export const stopAll = () => {
  playToken++;
  if (current) { current.pause(); current.src = ''; current = null; }
  if (window.speechSynthesis) speechSynthesis.cancel();
};
// 기기 음성으로 한 마디(긴 한국어는 문장마다 나눠서)
function speakDevice(text, lang, fx = false) {
  return new Promise((done) => {
    if (!window.speechSynthesis) return done();
    if (!voices.length) loadVoices();
    const parts = lang === 'ko' && text.length > 14 ? sentences(text) : [text];
    let left = parts.length;
    const finish = () => { if (--left <= 0) done(); };
    parts.forEach((part) => {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = lang === 'en' ? 'en-US' : 'ko-KR';
      const v = pickVoice(u.lang);
      if (v) u.voice = v;
      // 신경망(자연스러운) 목소리는 보통 빠르기·높이가 가장 사람 같아요.
      // 옛 방식 목소리는 조금 느리게 해야 또박또박 들려요. 낱말 하나는 천천히, 문장은 조금 빠르게.
      const natural = v && /(Neural|Natural|Online|Google)/i.test(v.name);
      const short = part.length <= 6;
      if (lang === 'en') { u.rate = natural ? 0.9 : 0.82; u.pitch = natural ? 1.05 : 1.1; }
      else { u.rate = (natural ? 0.96 : 0.9) - (short ? 0.08 : 0); u.pitch = natural ? 1.02 : 1.06; }
      // 감탄사는 높고 통통 튀게
      if (fx) { u.rate = natural ? 1.0 : 0.95; u.pitch = 1.3; }
      u.onend = finish; u.onerror = finish;
      speechSynthesis.speak(u);
    });
    // 일부 브라우저는 onend를 안 줘요: 길이로 짐작해서 넘어가요
    setTimeout(() => done(), 900 + text.length * 260);
  });
}
// 녹음 파일 하나 틀기 (실패하면 false → 기기 음성으로)
function playClip(audio, token) {
  return new Promise((done) => {
    if (token !== playToken) return done(true);
    current = audio;
    audio.onended = () => done(true);
    audio.onerror = () => done(false);
    audio.play().catch(() => done(false));
  });
}

// 여러 마디를 순서대로 읽어 줍니다. items: [{text, lang:'ko'|'en'}]
export function say(items) {
  if (!store.get().sound) return;
  const list0 = (Array.isArray(items) ? items : [items]).filter(Boolean);
  // 모든 나레이션은 영어 → 한국어 순서로 읽어요 (같은 언어끼리는 원래 순서 그대로)
  const ordered = [...list0.filter((x) => x.lang === 'en'), ...list0.filter((x) => x.lang !== 'en')];
  const all = ordered.flatMap(speechParts);
  music.duck(all.reduce((n, x) => n + x.text.length, 0) * (110) + 600);
  // 안드로이드 앱(APK) 안에서는 앱이 넣어 준 기기 음성(AndroidTTS)으로 읽어요
  if (window.AndroidTTS) { window.AndroidTTS.speak(JSON.stringify(all.map(({ text, lang }) => ({ text, lang })))); return; }
  stopAll();
  const token = playToken;
  const run = async () => {
    // 녹음 목록이 아직이면 아주 잠깐만 기다려요
    if (!clips) await Promise.race([clipsReady, new Promise((r) => setTimeout(r, 400))]);
    // 미리 불러 두면 마디 사이가 덜 끊겨요
    const audios = all.map((x) => (clips?.has(x.id) ? Object.assign(new Audio(new URL(`${x.id}.mp3`, AUDIO_DIR)), { preload: 'auto' }) : null));
    for (let i = 0; i < all.length; i++) {
      if (token !== playToken) return;
      const ok = audios[i] && await playClip(audios[i], token);
      if (token !== playToken) return;
      if (!ok) await speakDevice(all[i].text, all[i].lang, all[i].fx);
      // 감탄사 다음은 숨 한 번만 쉬고 바로 이어서
      if (i < all.length - 1) await new Promise((r) => setTimeout(r, all[i].fx ? 70 : 140));
    }
  };
  run();
}
export const ko = (text) => ({ text, lang: 'ko' });
export const en = (text) => ({ text, lang: 'en' });
// 테스트·확인용: 실제로 읽는 한국어 문장
export const spokenKo = (t) => tidyKo(String(t));

let ctx;
const audioCtx = () => {
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
};
function tone(freq, start, dur, type = 'sine', gain = 0.18) {
  audioCtx();
  const t = ctx.currentTime + start;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sfx = {
  band(i) {
    if (!store.get().sound) return;
    stopAll();
    const hz = [523.25, 659.25, 784][i];
    tone(hz, 0, 0.65);
    tone(hz * 2, 0, 0.22, 'sine', 0.045);
    music.duck(950);
  },
  pop() { if (store.get().sound) tone(660, 0, 0.12, 'triangle', 0.12); },
  // 차례대로 높아지는 톡톡 소리(수 세기·알 톡톡처럼 단계가 올라갈 때)
  tap(step = 0) {
    if (!store.get().sound) return;
    const hz = 523.25 * 2 ** (Math.min(12, Math.max(0, step)) / 12);
    tone(hz, 0, 0.14, 'triangle', 0.13);
    tone(hz * 2, 0, 0.07, 'sine', 0.035);
  },
  // 카드 뒤집기: 종이 카드가 가볍게 뒤집히는 톡-촥 소리
  flip() {
    if (!store.get().sound) return;
    tone(420, 0, 0.07, 'triangle', 0.1);
    tone(740, 0.045, 0.09, 'sine', 0.09);
  },
  // 반짝임: 색칠 완성·스티커 붙이기 같은 기분 좋은 순간
  sparkle() {
    if (!store.get().sound) return;
    [784, 987.77, 1174.66, 1567.98].forEach((f, i) => tone(f, i * 0.055, 0.22, 'sine', 0.09));
  },
  // 부릉부릉: 낮은 엔진 소리 두 번(톱니파를 부드럽게 걸러서)
  engine() {
    if (!store.get().sound) return;
    audioCtx();
    [0, 0.5].forEach((st) => {
      const t = ctx.currentTime + st;
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 520;
      o.frequency.setValueAtTime(62, t); o.frequency.exponentialRampToValueAtTime(118, t + 0.22); o.frequency.exponentialRampToValueAtTime(70, t + 0.45);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
      o.connect(f).connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.5);
    });
  },
  correct() {
    if (!store.get().sound) return;
    tone(523.25, 0, 0.16);
    tone(659.25, 0.09, 0.16);
    tone(783.99, 0.18, 0.3);
    tone(1046.5, 0.2, 0.26, 'sine', 0.06);
  },
  wrong() { if (store.get().sound) { tone(300, 0, 0.18, 'triangle', 0.12); tone(240, 0.14, 0.26, 'triangle', 0.12); } },
  stomp() { if (store.get().sound) { tone(90, 0, 0.25, 'sine', 0.3); tone(70, 0.08, 0.3, 'sine', 0.25); } },
  fanfare() { if (store.get().sound) [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.35, 'triangle', 0.14)); },
};

// 배경음악: 직접 지은 신나는 동요풍 노래를 그때그때 합성해요(음원 파일 없음, 저작권 걱정 없음).
// 통통 튀는 실로폰 선율 + "쿵-짝" 베이스와 화음 + 살랑이는 셰이커. 말소리가 나오면 작아지고(덕킹), 앱을 내려 두면 멈춰요.
const BPM = 116, BEAT = 60 / BPM;
// 다장조 8마디 선율: [음 높이(반음, 도=0), 박자] — 깡충깡충 8분음표 리듬
const MELODY = [
  [0,.5],[0,.5],[4,.5],[4,.5],[7,1],[4,1],      [5,.5],[5,.5],[4,.5],[4,.5],[2,2],
  [2,.5],[2,.5],[5,.5],[5,.5],[9,1],[7,1],      [5,.5],[4,.5],[2,.5],[4,.5],[0,2],
  [7,.5],[7,.5],[9,.5],[7,.5],[12,1],[9,1],     [7,.5],[9,.5],[7,.5],[4,.5],[2,2],
  [4,.5],[5,.5],[7,.5],[9,.5],[7,1],[4,1],      [2,.5],[4,.5],[2,.5],[-1,.5],[0,2],
];
// 마디마다 화음(C3 기준 반음): 도 · 솔 · 레미 · 솔 · 도 · 솔 · 파 · 솔
const CHORD = { C: [0, 4, 7], G: [-5, -1, 2], Dm: [2, 5, 9], F: [5, 9, 12] };
const BARS = ['C', 'G', 'Dm', 'G', 'C', 'G', 'F', 'G'];
const C5 = 523.25, C3 = C5 / 4;
const hz = (semi, base = C5) => base * 2 ** (semi / 12);

// 한 바퀴(32박)의 소리 목록을 미리 만들어 둬요
const EVENTS = (() => {
  const ev = [];
  let t = 0;
  MELODY.forEach(([semi, beats]) => { ev.push({ t, kind: 'mel', semi, beats }); t += beats; });
  BARS.forEach((name, b) => {
    const ch = CHORD[name], t0 = b * 4;
    ev.push({ t: t0, kind: 'bass', semi: ch[0] - 12 }, { t: t0 + 2, kind: 'bass', semi: ch[2] - 12 });
    ev.push({ t: t0 + 1, kind: 'pah', ch }, { t: t0 + 3, kind: 'pah', ch });
    for (let k = 0; k < 4; k++) ev.push({ t: t0 + k + 0.5, kind: 'shake' });
  });
  return ev.sort((a, b) => a.t - b.t);
})();
const LOOP_BEATS = BARS.length * 4;

export const music = (() => {
  let master, noise, timer, loopStart = 0, idx = 0, playing = false, duckUntil = 0;
  const VOL = 0.06;
  const note = (f, t, dur, type, g) => {
    const o = ctx.createOscillator(), e = ctx.createGain();
    o.type = type; o.frequency.value = f;
    e.gain.setValueAtTime(0.0001, t);
    e.gain.exponentialRampToValueAtTime(g, t + 0.008);
    e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(e).connect(master); o.start(t); o.stop(t + dur + 0.05);
  };
  const shake = (t) => {
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    }
    const src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), e = ctx.createGain();
    src.buffer = noise; hp.type = 'highpass'; hp.frequency.value = 6000; e.gain.value = 0.18;
    src.connect(hp).connect(e).connect(master); src.start(t);
  };
  const play = (ev, t) => {
    if (ev.kind === 'mel') {
      const len = Math.min(ev.beats, 1) * BEAT;
      note(hz(ev.semi), t, len * 0.95, 'triangle', 0.55);        // 실로폰처럼 똑똑
      note(hz(ev.semi + 12), t, len * 0.35, 'sine', 0.12);       // 맑은 배음
    } else if (ev.kind === 'bass') {
      note(hz(ev.semi, C3), t, BEAT * 0.55, 'sine', 0.42);       // 쿵
    } else if (ev.kind === 'pah') {
      ev.ch.forEach((s) => note(hz(s, C3 * 2), t, BEAT * 0.3, 'triangle', 0.07)); // 짝
    } else {
      shake(t);
    }
  };
  const tick = () => {
    const ahead = ctx.currentTime + 0.4;
    for (;;) {
      if (idx >= EVENTS.length) { idx = 0; loopStart += LOOP_BEATS * BEAT; }
      const at = loopStart + EVENTS[idx].t * BEAT;
      if (at >= ahead) break;
      if (at >= ctx.currentTime - 0.05) play(EVENTS[idx], Math.max(at, ctx.currentTime));
      idx++;
    }
    const now = ctx.currentTime;
    const target = now < duckUntil ? VOL * 0.25 : VOL;
    master.gain.setTargetAtTime(target, now, 0.15);
  };
  const on = () => store.get().music !== false && store.get().sound;
  return {
    start() {
      if (playing || !on() || document.hidden) return;
      audioCtx();
      if (ctx.state === 'suspended') ctx.resume();
      if (!master) { master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination); }
      playing = true; loopStart = ctx.currentTime + 0.1; idx = 0;
      timer = setInterval(tick, 100);
    },
    stop() {
      if (!playing) return;
      playing = false; clearInterval(timer);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    },
    sync() { on() ? this.start() : this.stop(); },
    duck(ms) { if (ctx) duckUntil = ctx.currentTime + ms / 1000; },
    get playing() { return playing; },
  };
})();
// 브라우저는 사람이 화면을 눌러야 소리를 낼 수 있어요: 첫 터치에 음악 시작
// iOS는 전화·다른 앱 뒤에 소리판을 'interrupted'로 멈춰 둬요: 손이 닿으면 다시 깨워요
['pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, () => { if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {}); music.sync(); }, { passive: true }));
document.addEventListener('visibilitychange', () => (document.hidden ? music.stop() : music.sync()));
