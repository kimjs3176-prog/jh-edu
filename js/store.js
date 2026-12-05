// 학습 기록(별, 스티커, 본 공룡)을 기기에 저장합니다.
const KEY = 'dino-words-v1';
const initial = { stars: 0, sound: true, music: true, seen: [], stickers: [], traced: [], fed: [], mastery: {} };

let state;
try { state = { ...initial, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
catch { state = { ...initial }; }

const listeners = new Set();

export const store = {
  get: () => state,
  set(patch) {
    state = { ...state, ...patch };
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* 저장 공간 없음 */ }
    listeners.forEach((fn) => fn(state));
  },
  addStars(n) {
    store.set({ stars: state.stars + n });
  },
  addUnique(key, value) {
    if (!state[key].includes(value)) store.set({ [key]: [...state[key], value] });
  },
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  reset() { store.set({ ...initial, sound: state.sound }); },
};

// 별 5개마다 공룡 스티커 1장
export const STARS_PER_STICKER = 5;
