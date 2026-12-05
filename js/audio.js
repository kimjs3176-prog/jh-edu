// 소리: 음성 합성(한국어/영어 발음) + 효과음(Web Audio로 직접 합성)
import { store } from './store.js';

let voices = [];
const loadVoices = () => { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; };
if (window.speechSynthesis) {
  loadVoices();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

const pickVoice = (lang) => {
  const base = lang.slice(0, 2);
  return voices.find((v) => v.lang === lang && /google|natural|premium|enhanced/i.test(v.name))
    || voices.find((v) => v.lang.replace('_', '-') === lang)
    || voices.find((v) => v.lang.startsWith(base));
};

// 여러 문장을 순서대로 읽어 줍니다. items: [{text, lang:'ko'|'en'}]
export function say(items) {
  if (!store.get().sound) return;
  // 안드로이드 앱(APK) 안에서는 웹 음성 합성이 없어서, 앱이 넣어 준 기기 음성(AndroidTTS)으로 읽어요
  if (window.AndroidTTS) {
    const list = (Array.isArray(items) ? items : [items]).map(({ text, lang }) => ({ text, lang }));
    window.AndroidTTS.speak(JSON.stringify(list));
    return;
  }
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const list = Array.isArray(items) ? items : [items];
  list.forEach(({ text, lang }) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'en' ? 'en-US' : 'ko-KR';
    const v = pickVoice(u.lang);
    if (v) u.voice = v;
    u.rate = lang === 'en' ? 0.82 : 0.9;
    u.pitch = 1.15;
    speechSynthesis.speak(u);
  });
}
export const ko = (text) => ({ text, lang: 'ko' });
export const en = (text) => ({ text, lang: 'en' });

let ctx;
function tone(freq, start, dur, type = 'sine', gain = 0.18) {
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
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
