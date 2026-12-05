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
const tidyKo = (t) => t
  .replace(/[ㄱ-ㅣ]/g, (c) => JAMO[c] || c)
  .replace(/!+/g, '!')
  .replace(/\s*[,·]\s*/g, ', ')
  .trim();

// 여러 문장을 순서대로 읽어 줍니다. items: [{text, lang:'ko'|'en'}]
export function say(items) {
  if (!store.get().sound) return;
  // 안드로이드 앱(APK) 안에서는 웹 음성 합성이 없어서, 앱이 넣어 준 기기 음성(AndroidTTS)으로 읽어요
  const all = (Array.isArray(items) ? items : [items]).map(({ text, lang }) => ({ text: lang === 'ko' ? tidyKo(String(text)) : String(text), lang }));
  music.duck(all.reduce((n, x) => n + x.text.length, 0) * (110) + 600);
  if (window.AndroidTTS) {
    const list = all;
    window.AndroidTTS.speak(JSON.stringify(list));
    return;
  }
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  if (!voices.length) loadVoices();
  all.forEach(({ text, lang }) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'en' ? 'en-US' : 'ko-KR';
    const v = pickVoice(u.lang);
    if (v) u.voice = v;
    // 어린이에게 또박또박: 조금 느리게, 높이는 자연스럽게(너무 높으면 기계 소리처럼 들려요)
    u.rate = lang === 'en' ? 0.8 : 0.88;
    u.pitch = lang === 'en' ? 1.1 : 1.05;
    speechSynthesis.speak(u);
  });
}
export const ko = (text) => ({ text, lang: 'ko' });
export const en = (text) => ({ text, lang: 'en' });

let ctx;
const audioCtx = () => (ctx = ctx || new (window.AudioContext || window.webkitAudioContext)());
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
  pop() { if (store.get().sound) tone(660, 0, 0.12, 'triangle', 0.12); },
  correct() { if (store.get().sound) { tone(523, 0, 0.16); tone(659, 0.1, 0.16); tone(784, 0.2, 0.3); } },
  wrong() { if (store.get().sound) { tone(300, 0, 0.18, 'triangle', 0.12); tone(240, 0.14, 0.26, 'triangle', 0.12); } },
  stomp() { if (store.get().sound) { tone(90, 0, 0.25, 'sine', 0.3); tone(70, 0.08, 0.3, 'sine', 0.25); } },
  fanfare() { if (store.get().sound) [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.35, 'triangle', 0.14)); },
};

// 배경음악: 직접 지은 짧은 오르골 자장가를 그때그때 합성해요(음원 파일 없음, 저작권 걱정 없음).
// 말소리가 나올 때는 저절로 작아지고(덕킹), 앱을 내려 두면 멈춰요.
const BPM = 84, BEAT = 60 / BPM;
// 5음 음계(도레미솔라)로 만든 8마디 선율: [음 높이(반음, 도=0), 박자]
const MELODY = [[7,1],[9,1],[7,1],[4,1], [2,1],[4,1],[0,2], [4,1],[7,1],[9,1],[12,1], [9,1],[7,1],[4,2],
  [7,1],[9,1],[7,1],[4,1], [2,1],[0,1],[2,2], [4,1],[2,1],[0,1],[2,1], [0,4]];
const CHORDS = [0, 0, 5, 0, 0, 7, 5, 0]; // 마디마다 바탕 화음(도, 파, 솔)
const C5 = 523.25;
const hz = (semi, base = C5) => base * 2 ** (semi / 12);

export const music = (() => {
  let master, timer, nextT = 0, step = 0, bar = 0, playing = false, duckUntil = 0;
  const VOL = 0.05;
  const note = (f, t, dur, type, g) => {
    const o = ctx.createOscillator(), e = ctx.createGain();
    o.type = type; o.frequency.value = f;
    e.gain.setValueAtTime(0.0001, t);
    e.gain.exponentialRampToValueAtTime(g, t + 0.02);
    e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(e).connect(master); o.start(t); o.stop(t + dur + 0.05);
  };
  const tick = () => {
    while (nextT < ctx.currentTime + 0.4) {
      const [semi, beats] = MELODY[step];
      note(hz(semi), nextT, beats * BEAT * 1.6, 'sine', 0.5);           // 오르골 소리
      note(hz(semi + 12), nextT, beats * BEAT * 0.6, 'triangle', 0.06); // 반짝이는 배음
      const beatInLoop = MELODY.slice(0, step).reduce((n, m) => n + m[1], 0);
      if (beatInLoop % 4 === 0) {
        const root = CHORDS[Math.floor(beatInLoop / 4) % CHORDS.length];
        [0, 4, 7].forEach((iv) => note(hz(root + iv, C5 / 4), nextT, BEAT * 4, 'sine', 0.12)); // 부드러운 바탕
      }
      nextT += beats * BEAT;
      step = (step + 1) % MELODY.length;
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
      playing = true; nextT = ctx.currentTime + 0.1;
      timer = setInterval(tick, 120);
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
['pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, () => music.sync(), { passive: true }));
document.addEventListener('visibilitychange', () => (document.hidden ? music.stop() : music.sync()));
