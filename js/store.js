// 학습 기록(별, 스티커, 본 공룡)을 기기에 저장합니다.
const KEY = 'dino-words-v1';
const initial = { stars: 0, sound: true, music: true, seen: [], stickers: [], traced: [], fed: [], mastery: {} };

let state = { ...initial };
let saved = state, savedRaw;
const listeners = new Set();
const notify = (external) => listeners.forEach((fn) => fn(state, { external }));

// 다른 탭의 이벤트가 아직 오지 않았더라도 저장 직전에 읽어 최신 기록에 변경분만 더해요.
function refresh(notifyOthers = false) {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === savedRaw) return;
    const data = JSON.parse(raw || '{}');
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    saved = { ...initial, ...data };
    // 다른 탭이 테마·단계·잠금을 바꿔도 이미 펼쳐 둔 화면의 조작은 바꾸지 않아요.
    state = notifyOthers ? { ...saved, theme: state.theme, englishLevel: state.englishLevel, locked: state.locked } : saved;
    savedRaw = raw;
  } catch { return; } // 읽을 수 없는 경우에도 현재 탭에서 놀 수 있어요.
  if (notifyOthers) notify(true);
}
refresh();

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if ((event.key === KEY || event.key === null) && event.storageArea === localStorage) refresh(true);
  });
}

export const store = {
  get: () => state,
  set(patch) { store.update(() => patch); },
  update(makePatch) {
    refresh(true);
    const patch = makePatch(state);
    if (!patch) return;
    state = { ...state, ...patch };
    saved = { ...saved, ...patch };
    try {
      const raw = JSON.stringify(saved);
      localStorage.setItem(KEY, raw);
      savedRaw = raw;
    } catch { /* 저장할 수 없어도 현재 탭의 진행은 유지해요. */ }
    notify(false);
  },
  addStars(n) { store.update((s) => ({ stars: s.stars + n })); },
  addUnique(key, value, stars = 0) {
    store.update((s) => {
      const items = s[key] || [];
      if (items.includes(value)) return null;
      return { [key]: [...items, value], ...(stars ? { stars: s.stars + stars } : {}) };
    });
  },
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  reset() { store.update((s) => ({ ...initial, sound: s.sound })); },
};

// 별 5개마다 공룡 스티커 1장
export const STARS_PER_STICKER = 5;
