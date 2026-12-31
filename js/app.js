import { setupDinoCare } from './dino-care-motion.js';
import { landscape, balloon, emblem, startFlight } from './valley.js';
import { DINO3D, mountDino3d } from './dino3d.js';
import { mountBand } from './band.js';
import { mountColoring } from './coloring.js';
import { DINOS, VEHICLES, jobLines, linesOf, DIET, FOOD, hangulFor, abcFor, CHO, JUNG, compose, NUMBERS, quizPool, MENU, VOWELS, SYLLABLE_WORDS } from './data.js';
import { dinoSVG } from './dinos.js';
import { vehicleSVG } from './trucks.js';
import { butterfly, habitatSVG, constructionSVG } from './grow-scenes.js';
import { makeBuildMotion } from './build-motion.js';
import { constructionPart, mountBuildingGuide } from './build-structure.js';
import { ENGLISH_LEVELS, englishLevel, englishPreference, englishChoices } from './english.js';
import { say, ko, en, sfx, music, stopAll } from './audio.js';
import { glyph, eggArt, nestBack, nestFront } from './icons.js';
import { store, STARS_PER_STICKER } from './store.js';
import { initAutoUpdate, updating } from './update.js';
import { record, boxOf, pickRound, masteredCount, MASTERED_BOX, letterTrip, knownLetters, letterItem, pickLetter, skill } from './learning.js';
import { summarize, reportHTML, trickyList, cleanName } from './report.js';
import { restClock } from './rest.js';
import { ambient, tapFun, confetti, notes, buddyCheer, hatchBurst, clearNotes, clearSceneFx } from './fun.js';
import { mountGuidedWriting } from './trace-guide.js';
import { mountGlobe } from './globe.js';

// 테마: 공룡(dino) 또는 중장비(truck). 첫 화면에서 아이가 골라요.
const isTruck = () => store.get().theme === 'truck';
const applyTheme = () => { document.documentElement.dataset.theme = isTruck() ? 'truck' : 'dino'; };
applyTheme();
const THEME_WORD = () => (isTruck() ? { ko: '중장비', en: 'trucks', obj: '중장비를', sub: '중장비가' } : { ko: '공룡', en: 'dinosaurs', obj: '공룡을', sub: '공룡이' });
const UNIT = () => (isTruck() ? '대' : '마리');
// 지금 테마의 친구들과 낱말 (다른 테마는 아예 안 나와요)
const CAST = () => (isTruck() ? VEHICLES : DINOS);
const HANGUL_T = () => hangulFor(isTruck());
const ABC_T = () => abcFor(isTruck());
const art = (x, opts = {}) => (x.type ? dinoSVG(x.type, { ...x, ...opts }) : vehicleSVG(x.id, { ...x, ...opts }));
// 친구는 처음부터 모두 만날 수 있어요 (해금 없음). 스티커는 별 5개마다 1장씩 모아요.
const openCount = () => CAST().length;
// 처음부터 스티커 3장은 선물이고, 별 5개마다 한 장씩 더 열려요 (스티커 판·첫 화면·축하가 모두 같은 셈)
const FREE_STICKERS = 3;
const stickerCount = (stars = store.get().stars) => Math.min(CAST().length, FREE_STICKERS + Math.floor(stars / STARS_PER_STICKER));
const OPEN = () => CAST().slice(0, openCount());
// 포유류는 도감에서 만날 수 있지만 새 알의 후보는 아니에요.
const EGG_FRIENDS = () => OPEN().filter((d) => d.type !== 'mammal');
// 탭이나 화면을 바꾸면 그전 놀이가 예약한 '다음 문제'는 취소해요 (새 탭을 덮어쓰지 않게)
let tabGen = 0;
document.addEventListener('click', (e) => { if (e.target.closest('.seg [role=tab]')) tabGen++; }, true);
const laterTab = (fn, ms) => { const g = tabGen; setTimeout(() => { if (g === tabGen) fn(); }, ms); };
// 이어 하기: 마지막 화면·탭·도감 위치를 기기에 기억해요
const resume = () => store.get().resume || {};
const saveResume = (patch) => store.update((s) => ({ resume: { ...s.resume, ...patch } }));
const saveIdx = (key, i) => store.update((s) => ({ resume: { ...s.resume, idx: { ...s.resume?.idx, [key]: i } } }));
const BRAND = () => (isTruck() ? { ko: '중장비 말놀이', en: 'Truck Words' } : { ko: '공룡 말놀이', en: 'Dino Words' });
// 공룡 자리에 들어갈 중장비: 공룡 순서대로 8종을 돌려 써요
const vehicleFor = (dinoId) => VEHICLES[Math.max(0, DINOS.findIndex((x) => x.id === dinoId)) % VEHICLES.length];
const TILE_VEHICLE = { hangul: 'dump', abc: 'ladder', numbers: 'mixer', trace: 'roller', stickers: 'forklift', baby: 'bulldozer', trucks: 'excavator', grow: 'crane' };
const mascotSVG = (d, opts = {}) => {
  if (!isTruck()) return dinoSVG(d.type, { ...d, ...opts });
  // 중장비를 그대로 받으면 그 중장비를, 공룡을 받으면 짝이 되는 중장비를 그려요
  const v = VEHICLES.find((x) => x.id === d.id) || vehicleFor(d.id);
  return vehicleSVG(v.id, { ...v, ...opts, label: opts.label ? v.ko : undefined });
};

/* ---------- 작은 도우미 ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const dinoById = (id) => DINOS.find((d) => d.id === id);
// 받침이 있으면 '이', 없으면 '가'
const iga = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c % 28 ? '이' : '가'); };
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const ICON = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  report: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 19v-5M12 19V5M18.5 19v-9" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>',
  music: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17V5l11-2v12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="3" fill="currentColor"/><circle cx="17.5" cy="15" r="3" fill="currentColor"/></svg>',
  musicOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17V5l11-2v12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" opacity=".45"/><circle cx="6.5" cy="17.5" r="3" fill="currentColor" opacity=".45"/><circle cx="17.5" cy="15" r="3" fill="currentColor" opacity=".45"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 018 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  unlock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 017.6-1.7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="currentColor"/></svg>',
  erase: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  again: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 11-2.1-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M18 3v4.5h-4.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

function pic(p, cls = '') {
  if (p.startsWith('truck:')) {
    const v = VEHICLES.find((x) => x.id === p.slice(6));
    return `<span class="pic pic--dino ${cls}">${vehicleSVG(v.id, { ...v, label: v.ko })}</span>`;
  }
  if (p.startsWith('dino:')) {
    const d = dinoById(p.slice(5));
    return `<span class="pic pic--dino ${cls}">${dinoSVG(d.type, { ...d, label: d.ko })}</span>`;
  }
  return `<span class="pic pic--emoji ${cls}" aria-hidden="true">${glyph(p)}</span>`;
}

const bilingual = (koText, enText, tag = 'span') =>
  `<${tag} class="bi"><span class="bi-ko" lang="ko">${koText}</span><span class="bi-en" lang="en">${enText}</span></${tag}>`;

// 무음 상태에서도 화면 단서로 놀 수 있어요. 소리 설정은 잠금 중에는 보호해요.
const soundChoice = () => isLockedNow() ? '' :
  `<button type="button" class="btn-pill btn-pill--ghost listen-mode-switch" data-enable-sound>${ICON.speaker}${bilingual('소리 켜고 듣기', 'Turn on sound')}</button>`;
const enableListening = (body, replay) => {
  const b = $('[data-enable-sound]', body);
  if (b) b.onclick = () => {
    store.set({ sound: true });
    // 배경음악은 새로 켜지 않고, 아이가 선택한 문제의 나레이션만 재생해요.
    replay();
    $('[data-replay]', body)?.focus();
  };
};

function header(koTitle, enTitle, color) {
  return `<header class="bar" style="--tone:${color}">
    <a class="btn-round" href="#/" aria-label="처음 화면으로 (Home)">${ICON.back}</a>
    <h1 class="bar-title" tabindex="-1">${bilingual(koTitle, enTitle)}</h1>
    <span class="star-count" aria-label="별 개수">${ICON.star}<b data-stars>${store.get().stars}</b></span>
  </header>`;
}

/* ---------- 짧은 알림 ---------- */
function toast(html, ms = 2800) {
  $$('.app-toast').forEach((t) => t.remove());
  const t = h(`<div class="update-toast app-toast" role="status">${html}</div>`);
  document.body.append(t);
  setTimeout(() => t.classList.add('is-out'), ms - 400);
  setTimeout(() => t.remove(), ms);
}

/* ---------- 아이 잠금 모드 ----------
   켜면: 앱 밖으로 나가지 못하게 화면을 고정하고(안드로이드 앱: 화면 고정, 웹: 전체 화면),
   소리·음악 끄기 버튼을 숨겨요. 풀 때는 자물쇠를 1.5초 동안 꾹 눌러야 해요(어른용). */
const HOLD_MS = 1500;
// 웹에서는 전체 화면 + 화면 방향 고정 + 뒤로 가기 막기를 함께 써요.
// 아이가 쓸어 올리기·뒤로 가기로 전체 화면을 빠져나가면, 화면을 덮는 '눌러서 계속하기' 판이 나와
// 아무 곳이나 누르면 다시 전체 화면으로 들어가요(브라우저는 누르는 순간에만 전체 화면을 허락해요).
const isLockedNow = () => !!store.get().locked;
const standalone = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone;
function enterFull() {
  const de = document.documentElement;
  const req = de.requestFullscreen || de.webkitRequestFullscreen;
  const p = !document.fullscreenElement && !document.webkitFullscreenElement && req ? req.call(de, { navigationUI: 'hide' }) : null;
  Promise.resolve(p).catch(() => {}).then(() => {
    // 지금 방향 그대로 고정 (전체 화면일 때만 되는 기기가 많아요)
    const type = screen.orientation?.type?.startsWith('portrait') ? 'portrait' : 'landscape';
    screen.orientation?.lock?.(type).catch(() => {});
    updateGuard();
  });
}
const fullNow = () => !!(document.fullscreenElement || document.webkitFullscreenElement) || standalone();
let guard = null;
function updateGuard() {
  const need = isLockedNow() && !window.AndroidApp && !fullNow() && !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  if (need && !guard) {
    guard = h(`<button class="lock-guard" type="button">${ICON.lock}<span>${bilingual('눌러서 계속 놀아요', 'Tap to keep playing')}</span></button>`);
    guard.addEventListener('click', () => enterFull());
    document.body.appendChild(guard);
  } else if (!need && guard) { guard.remove(); guard = null; }
}
['fullscreenchange', 'webkitfullscreenchange'].forEach((ev) => document.addEventListener(ev, updateGuard));
// 뒤로 가기: 이 앱에서 처음 연 기록(0번)까지 돌아오면 앱 밖으로 나가기 직전이에요.
// 잠겨 있을 땐 그 자리에 기록을 하나 더 쌓아 앱 안에 머물러요(앱 안에서 뒤로 가기는 그대로 돼요).
let maxN = 0;
const stampHistory = () => {
  if (history.state?.n == null) history.replaceState({ n: stampHistory.done ? ++maxN : 0 }, '');
  stampHistory.done = true;
  maxN = Math.max(maxN, history.state.n);
};
function armBackTrap() {
  stampHistory();
  if (history.state.n === 0) history.pushState({ n: ++maxN }, '', location.href);
}
window.addEventListener('popstate', (e) => {
  if (e.state?.n == null) { stampHistory(); return; }
  if (isLockedNow() && !window.AndroidApp && e.state.n === 0) history.pushState({ n: ++maxN }, '', location.href);
});
// 잠겨 있을 때: 길게 누르기 메뉴, 두 손가락 확대, 새로 고침 단축키 막기
document.addEventListener('contextmenu', (e) => { if (isLockedNow()) e.preventDefault(); });
document.addEventListener('touchmove', (e) => { if (isLockedNow() && e.touches.length > 1) e.preventDefault(); }, { passive: false });
['gesturestart', 'gesturechange'].forEach((ev) => document.addEventListener(ev, (e) => { if (isLockedNow()) e.preventDefault(); }));
document.addEventListener('keydown', (e) => {
  if (!isLockedNow()) return;
  if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && /^[rwtnl]$/i.test(e.key)) || (e.altKey && /Arrow(Left|Right)/.test(e.key))) e.preventDefault();
});
window.addEventListener('beforeunload', (e) => { if (isLockedNow() && !window.AndroidApp && !updating.now) { e.preventDefault(); e.returnValue = ''; } });

function applyLock(locked) {
  document.body.classList.toggle('is-locked', locked);
  document.documentElement.classList.toggle('kid-locked', locked);
  try { window.AndroidApp?.setLocked(locked); } catch { /* 앱이 아닐 때 */ }
  if (!window.AndroidApp) {
    if (locked) { enterFull(); armBackTrap(); }
    else {
      screen.orientation?.unlock?.();
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    }
    updateGuard();
  }
}
function lockButton(btn) {
  const paint = () => {
    const locked = !!store.get().locked;
    btn.innerHTML = locked ? ICON.lock : ICON.unlock;
    btn.classList.toggle('is-on', locked);
    btn.setAttribute('aria-label', locked ? '잠금 풀기: 1.5초 동안 꾹 누르세요' : '아이 잠금 켜기');
  };
  paint();
  let start = 0, raf = 0, holder = null, unlockedAt = -1e9;
  const reset = () => { cancelAnimationFrame(raf); start = 0; holder = null; btn.style.setProperty('--p', 0); btn.classList.remove('is-holding'); };
  btn.addEventListener('click', () => {
    // 꾹 눌러 잠금을 푼 뒤 손을 떼면 click이 한 번 더 와요. 그 click으로 다시 잠그지 않게 잠시 무시해요
    if (performance.now() - unlockedAt < 1000) return;
    if (store.get().locked) { toast(bilingual('잠금을 풀려면 자물쇠를 1.5초 동안 꾹 눌러요', 'Hold the lock for 1.5 seconds to unlock')); return; }
    store.set({ locked: true }); applyLock(true); paint(); sfx.pop();
    toast(bilingual('아이 잠금이 켜졌어요', 'Kid lock is on'));
  });
  btn.addEventListener('pointerdown', (e) => {
    // 한 손가락만 세요: 두 손가락·손바닥으로 툭 쳐서 풀리지 않게
    if (!store.get().locked || holder != null) return;
    holder = e.pointerId;
    start = performance.now(); btn.classList.add('is-holding');
    const step = (now) => {
      if (!start) return;
      const p = Math.min(1, (now - start) / HOLD_MS);
      btn.style.setProperty('--p', p);
      if (p < 1) { raf = requestAnimationFrame(step); return; }
      reset();
      unlockedAt = performance.now();
      store.set({ locked: false }); applyLock(false); paint(); sfx.pop();
      toast(bilingual('잠금을 풀었어요', 'Unlocked'));
    };
    raf = requestAnimationFrame(step);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, (e) => start && e.pointerId === holder && reset()));
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
}

/* ---------- 시트(아래에서 올라오는 상세 카드) ---------- */
const openSheets = new Set(); // 열린 창의 닫기 함수들: 화면을 옮길 때 제대로 닫아요
function openSheet(inner, onOpen) {
  const el = h(`<div class="sheet-wrap" role="dialog" aria-modal="true">
    <div class="sheet-scrim"></div>
    <div class="sheet">
      <button class="btn-round sheet-close" aria-label="닫기 (Close)">${ICON.erase}</button>
      ${inner}
    </div></div>`);
  const opener = document.activeElement;
  const behind = $('#app');
  behind.inert = true; // 창이 열린 동안 뒤 화면은 누르거나 Tab으로 갈 수 없음
  document.body.appendChild(el);
  requestAnimationFrame(() => { el.classList.add('is-open'); $('.sheet-close', el).focus({ preventScroll: true }); });
  let closed = false;
  const close = (now = false) => {
    if (closed) return;
    closed = true;
    openSheets.delete(close);
    document.removeEventListener('keydown', onKey);
    el.classList.remove('is-open');
    if (!openSheets.size) behind.inert = false; // 겹쳐 열린 창이 남아 있으면 뒤 화면은 계속 잠가요
    if (now) el.remove(); else setTimeout(() => el.remove(), 260);
    stopAll();
    if (!now && !openSheets.size && opener && document.contains(opener)) opener.focus({ preventScroll: true });
  };
  openSheets.add(close);
  // Esc로 닫기, Tab은 창 안에서만 돌기
  const onKey = (e) => {
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;
    const f = $$('button, a[href]', el).filter((x) => !x.disabled);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', onKey);
  $('.sheet-scrim', el).onclick = close;
  $('.sheet-close', el).onclick = close;
  onOpen?.(el, close);
  return close;
}

/* ---------- 여행 무대 ---------- */
// 고르기 놀이를 하늘 여행처럼: 풍경 무대 위에서 문제를 맞힐 때마다 친구가 한 걸음씩 걸어가고,
// 정해진 걸음을 다 가면 밤하늘 아래 도착 축하가 나와요. 끝없이 이어지는 문제 대신 짧은 여행 한 번.
const TRIP_FLAG = `<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M14 6v70" stroke="#7a4b3a" stroke-width="6" stroke-linecap="round"/><path d="M17 8h34l-9 13 9 13H17Z" fill="#ff624d" stroke="#fff8dc" stroke-width="3"/><path d="M27 21l2.6 5.2 5.8.8-4.2 4 1 5.7-5.2-2.7-5.2 2.7 1-5.7-4.2-4 5.8-.8Z" fill="#ffde70" transform="translate(5 -6) scale(.8)"/><ellipse cx="14" cy="76" rx="12" ry="3.5" fill="#467a64" opacity=".3"/></svg>`;
// 문제가 무대보다 크면 줄여서 답 버튼이 언제나 다 보이게 해요. 글자·버튼이 너무 작아지지 않게 60%까지만.
function fitStage(box) {
  box.style.zoom = '';
  const over = () => box.scrollHeight > box.clientHeight + 1;
  if (!box.clientHeight || !over()) return;
  let lo = 0.6, hi = 1;
  for (let i = 0; i < 6; i++) { const z = (lo + hi) / 2; box.style.zoom = z; if (over()) hi = z; else lo = z; }
  box.style.zoom = lo;
}
function tripStage(body, { len = 5, later = laterTab } = {}) {
  const crew = OPEN();
  const hero = crew[Math.floor(Math.random() * crew.length)];
  body.innerHTML = `<div class="trip" data-sky="0">
    ${landscape(isTruck())}
    <div class="trip-route" role="img"></div>
    <div class="trip-slot"></div>
    <div class="trip-track" aria-hidden="true"><span class="trip-walker">${art(hero, { noShadow: true })}</span><span class="trip-goal">${TRIP_FLAG}</span></div>
    <div class="trip-end" hidden></div>
  </div>`;
  const root = $('.trip', body), slot = $('.trip-slot', body), route = $('.trip-route', body), end = $('.trip-end', body), walker = $('.trip-walker', body);
  const fit = () => {
    if (!root.isConnected) { ro.disconnect(); changes.disconnect(); return; }
    fitStage(end.hidden ? slot : end);
  };
  const ro = new ResizeObserver(fit);
  ro.observe(root);
  const changes = new MutationObserver(fit);
  [slot, end].forEach((x) => changes.observe(x, { childList: true, subtree: true, characterData: true }));
  let step = 0;
  const helped = new Set(); // 정답을 함께 본 문제: 별 대신 작은 동그라미로 표시해요
  const paint = () => {
    route.innerHTML = Array.from({ length: len }, (_, i) => `<span class="${i < step ? (helped.has(i) ? 'helped' : 'past') : i === step ? 'here' : ''}">${i < step ? (helped.has(i) ? '' : '★') : i + 1}</span>`).join('');
    const stars = step - [...helped].filter((i) => i < step).length;
    route.setAttribute('aria-label', `여행 ${len}걸음 가운데 ${step}걸음 왔어요. 별 ${stars}개`);
    root.style.setProperty('--go', step / len);
    root.dataset.sky = Math.min(2, Math.floor((step * 3) / len));
  };
  // 밤하늘 아래 도착 화면. 놀이마다 다른 내용을 담을 수 있어요.
  const finish = (html, mount) => {
    root.dataset.sky = '3';
    slot.hidden = true; slot.innerHTML = '';
    end.innerHTML = html;
    end.hidden = false;
    mount?.(end);
  };
  const reset = () => { step = 0; helped.clear(); paint(); end.hidden = true; end.innerHTML = ''; slot.hidden = false; };
  const hopWalker = () => { walker.classList.remove('is-step'); void walker.offsetWidth; walker.classList.add('is-step'); };
  const arrive = (next) => {
    if (!root.isConnected) return; // 이미 다른 화면으로 떠났으면 축하하지 않아요
    finish(`<div class="trip-hero end-art${isTruck() ? ' is-work' : ''}">${art(hero)}</div>
      <h2>${bilingual('도착했어요!', 'You made it!')}</h2>
      <p class="trip-stars" aria-label="별 ${len}개">${ICON.star.repeat(len)}</p>
      <div class="air-actions"><button class="btn-pill" data-again>${bilingual('또 떠나요', 'Go again')}</button>
      <a class="btn-pill btn-pill--ghost" href="#/">${bilingual('다른 놀이', 'More games')}</a></div>`);
    confetti(); sfx.fanfare();
    say([ko('도착했어요! 참 잘했어요!'), en('You made it! Great job!')]);
    const again = $('[data-again]', end);
    again.onclick = () => { sfx.pop(); reset(); next(); };
    // 먼저 초점을 두어야, 새 스티커 창을 닫았을 때 초점이 이 버튼으로 돌아와요
    again.focus({ preventScroll: true });
    flushCelebration();
  };
  paint();
  return {
    root, slot, finish, reset, arrive,
    // 여정의 몇 번째 문제인지 맞춰요 (스스로 문제 순서를 세는 놀이용)
    // ok가 false면 방금 마친 문제는 별 없이(정답을 함께 본 문제) 지나가요
    set(n, ok = true) {
      const moved = n > step;
      if (moved && !ok) helped.add(n - 1);
      step = Math.max(0, Math.min(len, n)); paint(); if (moved) hopWalker();
    },
    // 정답: 한 걸음 걷고, 다 왔으면 도착 축하, 아니면 다음 문제
    win(next, ms) {
      step++; paint(); hopWalker();
      later(() => {
        if (!root.isConnected) return;
        if (step < len) next(); else arrive(next);
      }, ms);
    },
  };
}

/* ---------- 화면들 ---------- */
const EARTH_ICON = `<svg viewBox="0 0 100 100" aria-hidden="true" class="earth-icon"><circle cx="50" cy="50" r="46" fill="#4AA8E0" stroke="#fff" stroke-width="4"/>
  <path d="M22 34c8-10 20-13 28-9 5 3 2 9-4 11-7 2-6 9-12 12-7 3-14-4-12-14z" fill="#86CB6C"/><path d="M56 48c9-5 22-3 26 5 3 8-3 19-12 23-8 3-13-3-12-11 1-7-8-12-2-17z" fill="#86CB6C"/>
  <path d="M30 66c5-3 12 0 12 6s-6 10-11 8-6-11-1-14z" fill="#EBD493"/><circle cx="64" cy="27" r="6" fill="#FF6B4A" stroke="#fff" stroke-width="2.5"/></svg>`;
const screens = {};
// 선택한 동안에만 이어지는 짧은 두 단계 놀이. 날짜·연속기록·시간 제한은 없어요.
let adventurePhase = null;

screens.flight = () => {
  const el = h(`<section class="screen flight">
    ${header('하늘 여행', 'Sky ride', '#1e6575')}
    <div class="flight-field">
      ${landscape(isTruck())}
      <div class="air-route" aria-label="여행 순서"></div>
      <button class="flight-guide" aria-live="polite"></button>
      <button class="ship" aria-label="열기구 · Balloon"></button>
      <div class="docks"></div>
      <div class="flight-album" hidden></div>
      <div class="air-info" role="status"></div>
    </div>
  </section>`);
  const crew = OPEN();
  const friend = crew[Math.floor(Math.random() * crew.length)];
  el._cleanup = startFlight(el, {
    store, shuffle, bi:bilingual, pilot:art(friend), sfx, reduced,
    speak:([k,e])=>say([ko(k),en(e)]),
    celebrate:()=>{ confetti(); sfx.fanfare(); flushCelebration(); },
  });
  return el;
};

// 공룡 지구: Three.js로 만든 지구를 돌려 친구들의 뼈가 발견된 곳으로 가 봐요
screens.globe = () => {
  const el = h(`<section class="screen globe">
    ${header('공룡 지구', 'Dino Earth', '#16356b')}
    <div class="globe-field"></div>
  </section>`);
  const friend = DINOS[Math.floor(Math.random() * DINOS.length)];
  el._cleanup = mountGlobe($('.globe-field', el), {
    store, bi: bilingual, sfx, reduced, dino: dinoById,
    art: (d) => dinoSVG(d.type, { ...d, noShadow: true }),
    guide: dinoSVG(friend.type, { ...friend, noShadow: true }),
    speak: (pairs) => say(pairs.flatMap(([k, e]) => [ko(k), en(e)])),
    celebrate: () => { confetti(); sfx.fanfare(); flushCelebration(); },
  });
  return el;
};

// 1) 대시보드(인트로)
screens.home = () => {
  const s = store.get();
  // 들어올 때마다 다른 친구가 맞아 줘요
  let heroIdx = Math.floor(Math.random() * OPEN().length);
  const unlocked = stickerCount();
  const next = STARS_PER_STICKER - (s.stars % STARS_PER_STICKER);
  const el = h(`<section class="screen home">
    <header class="home-top">
      <h1 class="brand" tabindex="-1">
        <span class="brand-ko" lang="ko">${BRAND().ko}</span>
        <span class="brand-en" lang="en">${BRAND().en}</span>
      </h1>
      <div class="theme-switch" role="radiogroup" aria-label="테마 고르기 (Theme)">
        <button role="radio" data-theme="dino" aria-checked="${!isTruck()}" aria-label="공룡 (Dinosaurs)">${dinoSVG(dinoById('trex').type, { ...dinoById('trex'), noShadow: true })}</button>
        <button role="radio" data-theme="truck" aria-checked="${isTruck()}" aria-label="중장비 (Trucks)">${vehicleSVG('excavator', { ...VEHICLES[0], noShadow: true })}</button>
      </div>
      <div class="home-status">
        <span class="star-count big" aria-label="모은 별">${ICON.star}<b data-stars>${s.stars}</b></span>
        <button class="btn-round parent-only btn-report" data-report aria-label="아이의 배움 보기 (부모님용)">${ICON.report}</button>
        <button class="btn-round parent-only" data-music aria-label="배경음악 켜기/끄기" aria-pressed="${s.music !== false}">${s.music !== false ? ICON.music : ICON.musicOff}</button>
        <button class="btn-round parent-only" data-sound aria-label="소리 켜기/끄기">${s.sound ? ICON.speaker : ICON.mute}</button>
        <button class="btn-round btn-lock" data-lock aria-label="${s.locked ? '잠금 풀기: 1.5초 동안 꾹 누르세요' : '아이 잠금 켜기'}">${s.locked ? ICON.lock : ICON.unlock}</button>
      </div>
    </header>
    <div class="home-main">
      <div class="home-left">
      <div class="hero">
        ${landscape(isTruck())}
        <a href="#/flight" class="trip-go">${balloon}${s.skyTrip ? bilingual('이어 가기','Sky ride') : bilingual('하늘 여행','Sky ride')}</a>
        ${isTruck() ? '' : `<a href="#/globe" class="globe-go">${EARTH_ICON}${bilingual('공룡 지구', 'Dino Earth')}</a>`}
        <button class="hero-dino" aria-label="${isTruck() ? '중장비에게' : '공룡에게'} 인사하기 (Say hello)"></button>
        <div class="bubble" aria-live="polite"></div>
      </div>
    <div class="home-stories">
    <button type="button" class="home-adventure" data-adventure>
      <span aria-hidden="true">${isTruck() ? '🏗️' : glyph('🥚')}</span>${bilingual('짧은 모험', 'A little adventure')}${ICON.next}
    </button>
      <a href="#/english" class="home-adventure home-english">
        <span aria-hidden="true">📖</span>${bilingual('영어 그림책', 'Story · ' + englishLevel(s).age)}${ICON.next}
      </a>
    </div>
      </div>
      <nav class="tiles" aria-label="메뉴">
        ${MENU.filter((m0) => m0.id !== 'trucks').map((m0, i) => {
          // 중장비 테마: 큰 도감 자리는 '중장비 도감', 작은 중장비 자리는 '공룡 도감'으로 바꿔요
          // 중장비 테마에선 도감 자리가 '중장비 도감'이 돼요 (공룡 도감은 숨김)
          const m = isTruck() && m0.id === 'book'
            ? { ...MENU.find((x) => x.id === 'trucks'), ko: '중장비 도감', en: 'Truck Book', area: 'book' }
            : isTruck() && m0.id === 'grow' ? { ...m0, ko: '건물 짓기', en: 'Build', vehicle: 'crane' } : m0;
          const vid = m.vehicle || (isTruck() && !m.dinoTile && TILE_VEHICLE[m.id]);
          const v = vid && VEHICLES.find((x) => x.id === vid);
          const d = !v && dinoById(m.dino);
          return `<a class="tile tile--${m.area || m.id}" href="#/${m.id}" style="--tone:${m.color}; --i:${i}">
            <span class="tile-text">${bilingual(m.ko, m.en)}</span>
            ${emblem(m.area || m.id)}<span class="tile-art">${v ? vehicleSVG(v.id, { ...v, lite: true, par: 'xMidYMax meet' }) : dinoSVG(d.type, { ...d, lite: true, flip: i % 2 === 1, par: 'xMidYMax meet' })}</span>
          </a>`;
        }).join('')}
      </nav>
    </div>
    <p class="home-progress"><span class="star-strip" aria-hidden="true">${Array.from({length:STARS_PER_STICKER},(_,i)=>`<i class="${i < s.stars % STARS_PER_STICKER || unlocked >= CAST().length ? 'lit' : ''}">${ICON.star}</i>`).join('')}</span>${unlocked >= CAST().length
      ? bilingual('스티커를 모두 모았어요!', 'You found every sticker!')
      : bilingual(`별 ${next}개를 더 모으면 새 스티커!`, `${next} more stars for a new sticker!`)}</p>
  </section>`);

  $('[data-adventure]', el).onclick = () => {
    adventurePhase = 'quiz';
    location.hash = '#/quiz';
  };
  const heroBtn = $('.hero-dino', el);
  const bubble = $('.bubble', el);
  // 이동·인사·작업은 하나씩. 이동 중 방향을 바꾸면 화면에 보이는 위치에서 이어 가요.
  const hero = $('.hero', el);
  const truckHero = isTruck();
  let heroLine = 0, heroTimer = 0, moveEnd = 0, poseEnd = 0, homeFrame = 0, lastTouch = 0;
  let positioned = false, parkedX = 0;
  const an = (w) => (/^[aeiou]/i.test(w) ? 'an' : 'a');
  const HEROES = OPEN();
  const heroLines = (d) => (truckHero
    ? [{ ko: `부릉부릉! 나는 ${ieyo(d.ko)}.`, en: `Vroom! I am ${an(d.en)} ${d.en.toLowerCase()}.` }, ...jobLines(d)]
    : linesOf(d));
  const setLine = (d) => {
    const l = heroLines(d)[heroLine];
    bubble.innerHTML = `<span lang="ko">${l.ko}</span><span lang="en">${l.en}</span>`;
  };
  const bubblePop = () => {
    if (reduced()) return;
    bubble.classList.remove('is-pop'); void bubble.offsetWidth; bubble.classList.add('is-pop');
  };
  const stopPose = () => {
    clearTimeout(poseEnd);
    clearNotes(heroBtn);
    heroBtn.classList.remove('is-hop', 'is-dance', 'is-cheer', 'is-settling', 'is-walk', 'is-first-arrival');
    stopWork(heroBtn);
  };
  const bounds = () => {
    const W = hero.clientWidth, A = heroBtn.offsetWidth, m = W * 0.02;
    return [m, Math.max(m, W - A - m)];
  };
  const clampX = (x) => {
    const [lo, hi] = bounds();
    return Math.max(lo, Math.min(hi, x));
  };
  const midpoint = () => {
    const [lo, hi] = bounds();
    return (lo + hi) / 2;
  };
  const put = (x) => {
    parkedX = clampX(x);
    heroBtn.style.transitionDuration = '0ms';
    heroBtn.style.translate = `${parkedX.toFixed(1)}px 0`;
    positioned = true;
  };
  const moving = () => heroBtn.classList.contains('is-moving');
  const stopTravel = () => {
    clearTimeout(moveEnd);
    if (moving()) {
      const visibleX = parseFloat(getComputedStyle(heroBtn).translate);
      put(Number.isFinite(visibleX) ? visibleX : parkedX);
    }
    heroBtn.classList.remove('is-moving');
  };
  const showHero = (entering) => {
    stopTravel();
    stopPose();
    const d = HEROES[heroIdx];
    heroBtn.classList.remove('face-left');
    heroBtn.innerHTML = truckHero ? vehicleSVG(d.id, { ...d, label: d.ko }) : dinoSVG(d.type, { ...d, label: d.ko });
    setLine(d);
    bubble.style.setProperty('--tone', d.color);
    if (entering && !reduced()) {
      put(midpoint());
      void heroBtn.offsetWidth;
      heroBtn.classList.add('is-walk');
      poseEnd = setTimeout(() => heroBtn.classList.remove('is-walk'), 1080);
      bubblePop();
    }
  };
  const nextFriend = (entering) => {
    clearTimeout(heroTimer);
    heroLine = 0;
    heroIdx = (heroIdx + 1) % HEROES.length;
    showHero(entering);
  };
  const greet = (withNotes = false) => {
    stopPose();
    if (truckHero) { sfx.engine(); work(heroBtn); return; }
    sfx.stomp();
    if (reduced()) return;
    void heroBtn.offsetWidth;
    heroBtn.classList.add('is-dance', 'is-cheer');
    poseEnd = setTimeout(() => heroBtn.classList.remove('is-dance', 'is-cheer'), 900);
    if (withNotes) notes(heroBtn);
  };
  const settle = () => {
    if (reduced()) return;
    heroBtn.classList.add('is-settling');
    poseEnd = setTimeout(() => heroBtn.classList.remove('is-settling'), 250);
  };
  const moveTo = (target, arrive = settle) => {
    stopTravel();
    stopPose();
    const from = positioned ? parkedX : midpoint(), to = clampX(target);
    const dist = Math.abs(to - from);
    put(from);
    if (reduced() || dist < 7) { put(to); arrive(); return; }
    heroBtn.classList.toggle('face-left', to < from);
    // 먼저 발을 딛고 속도를 내고, 도착하면 짧게 무게를 내려놓아요.
    const duration = Math.round(Math.min(2200, Math.max(480, 340 + dist * (truckHero ? 3.1 : 4.0))));
    heroBtn.style.setProperty('--gait-cycle', `${Math.round(Math.max(480, Math.min(650, duration / (dist > 150 ? 3.2 : 2))))}ms`);
    void heroBtn.offsetWidth; // 방향을 바꿀 때 현재 화면 위치까지만 커밋
    heroBtn.style.transitionDuration = `${duration}ms`;
    heroBtn.classList.add('is-moving');
    heroBtn.style.translate = `${to.toFixed(1)}px 0`;
    parkedX = to;
    moveEnd = setTimeout(() => {
      put(to); heroBtn.classList.remove('is-moving'); arrive();
    }, duration);
  };

  showHero(false);
  homeFrame = requestAnimationFrame(() => {
    if (!el.isConnected || positioned) return;
    put(midpoint());
    if (el.classList.contains('enter-first') && !reduced()) {
      heroBtn.classList.add('is-first-arrival');
      poseEnd = setTimeout(() => heroBtn.classList.remove('is-first-arrival'), 820);
    }
  });
  const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
    if (!el.isConnected || !positioned) return;
    stopTravel();
    put(parkedX);
  }) : null;
  resize?.observe(hero);
  hero.addEventListener('click', (e) => {
    if (e.target.closest('.hero-dino, .bubble, .trip-go')) return;
    lastTouch = Date.now();
    clearTimeout(heroTimer);
    const r = hero.getBoundingClientRect();
    hero.querySelector('.tap-mark')?.remove();
    const mark = document.createElement('span');
    mark.className = 'tap-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.style.left = `${e.clientX - r.left}px`; mark.style.top = `${e.clientY - r.top}px`;
    hero.appendChild(mark);
    setTimeout(() => mark.remove(), reduced() ? 260 : 510);
    sfx.pop();
    moveTo(e.clientX - r.left - heroBtn.offsetWidth / 2, greet);
  });
  const roam = setInterval(() => {
    if (reduced() || document.hidden || !el.isConnected ||
      heroBtn.classList.contains('is-work') || heroBtn.classList.contains('is-cheer') || moving()) return;
    if (Date.now() - lastTouch < 6500) return;
    const [lo, hi] = bounds();
    moveTo(lo + Math.random() * (hi - lo));
  }, 8500);
  el._cleanup = () => {
    clearInterval(roam); clearTimeout(moveEnd); clearTimeout(heroTimer);
    cancelAnimationFrame(homeFrame); resize?.disconnect(); stopPose();
  };

  heroBtn.addEventListener('click', () => {
    lastTouch = Date.now();
    clearTimeout(heroTimer);
    stopTravel();
    // 마지막 대사를 다 듣기 전에 또 누르면 새 친구의 그림도 함께 바꿔요.
    if (heroLine >= heroLines(HEROES[heroIdx]).length) nextFriend(false);
    const d = HEROES[heroIdx], l = heroLines(d)[heroLine];
    setLine(d);
    bubblePop();
    greet(true);
    say([ko(l.ko), en(l.en)]);
    heroLine++;
    if (heroLine >= heroLines(d).length) heroTimer = setTimeout(() => nextFriend(true), 1800);
  });

  $$('.theme-switch [data-theme]', el).forEach((b) => b.addEventListener('click', () => {
    const theme = b.dataset.theme;
    if ((theme === 'truck') === isTruck()) return;
    store.set(englishLevel(store.get()).id === 'explore' ? { theme } : englishPreference(store.get(), theme));
    applyTheme();
    if (theme === 'truck') sfx.engine(); else sfx.stomp();
    say(theme === 'truck' ? [ko('부릉부릉! 중장비 친구들이 왔어요.'), en('Trucks!')] : [ko('쿵쿵! 공룡 친구들이 왔어요.'), en('Dinosaurs!')]);
    route();
  }));

  $('[data-music]', el).addEventListener('click', (e) => {
    store.update((s) => ({ music: s.music === false }));
    const on = store.get().music;
    e.currentTarget.innerHTML = on ? ICON.music : ICON.musicOff;
    e.currentTarget.setAttribute('aria-pressed', on);
    music.sync();
    sfx.pop();
  });
  lockButton($('[data-lock]', el));
  $('[data-report]', el).onclick = () => {
    sfx.pop();
    const now = store.get();
    const areas = summarize({ hangul: [...HANGUL_T(), ...VOWELS], abc: ABC_T(), numbers: NUMBERS, words: quizPool(isTruck(), OPEN().map((x) => x.id)) });
    const tricky = trickyList(areas);
    openSheet(reportHTML(areas, { traced: now.traced.length, stars: now.stars, rest: now.restMin || 0, name: now.kidName }), (sh) => {
      $('[data-kid-name]', sh).oninput = (e) => store.set({ kidName: cleanName(e.target.value) });
      $$('[data-rest]', sh).forEach((b) => (b.onclick = () => {
        store.set({ restMin: +b.dataset.rest });
        $$('[data-rest]', sh).forEach((x) => x.setAttribute('aria-pressed', x === b));
        rest.reset(); sfx.pop();
      }));
      $$('[data-tricky]', sh).forEach((b) => (b.onclick = () => {
        const x = tricky[+b.dataset.tricky];
        say([x.lang === 'en' ? en(x.say) : ko(x.say)]);
      }));
    });
  };

  $('[data-sound]', el).addEventListener('click', (e) => {
    store.update((s) => ({ sound: !s.sound }));
    if (!store.get().sound) stopAll();
    e.currentTarget.innerHTML = store.get().sound ? ICON.speaker : ICON.mute;
    music.sync();
    sfx.pop();
  });
  return el;
};

// 아직 못 만난 친구를 누르면: 살짝 흔들리고 별을 모으라고 알려 줘요
const lockedNudge = (b) => {
  sfx.wrong();
  b.classList.remove('is-nope'); void b.offsetWidth; b.classList.add('is-nope');
  say([ko('별을 모으면 만날 수 있어요!'), en('Collect stars to meet me!')]);
};

// 2) 공룡 도감
let book3d = true; // 입체로 보기를 켜 둔 상태(앱을 켜 둔 동안 기억)
screens.book = () => {
  const n = openCount();
  let idx = Math.min(resume().idx?.book ?? 0, n - 1);
  const el = h(`<section class="screen book">
    ${header('공룡 도감', 'Dino Book', '#3BB3A7')}
    <div class="book-body">
      <button class="btn-round nav-prev" aria-label="이전 공룡">${ICON.back}</button>
      <article class="dino-card"></article>
      <button class="btn-round nav-next" aria-label="다음 공룡">${ICON.next}</button>
    </div>
    <div class="book-strip" role="tablist">
      ${DINOS.map((d, i) => (i < n
        ? `<button class="strip-item" role="tab" data-i="${i}" aria-label="${d.ko}">${dinoSVG(d.type, { ...d, lite: true })}</button>`
        : `<button class="strip-item is-locked" data-locked aria-label="아직 못 만난 친구 (별을 모으면 만나요)">${dinoSVG(d.type, { ...d, silhouette: true })}<span class="lock-q" aria-hidden="true">?</span></button>`)).join('')}
    </div>
  </section>`);
  const card = $('.dino-card', el);
  const strip = $('.book-strip', el);

  let lineIdx = 0, stop3d = null, turn = 0;
  // 입체 공룡(대표 친구 네 마리): 단추로 그림과 바꿔 봐요. 못 불러오면 그림 그대로예요.
  const show3d = (d) => {
    stop3d?.(); stop3d = null;
    const my = ++turn, stage = $('.dino3d-stage', card), btn = $('.dino3d-toggle', card);
    if (!stage) return;
    const on = book3d;
    card.classList.toggle('is-3d', false);
    btn.setAttribute('aria-pressed', on);
    if (!on) return;
    mountDino3d(stage, d.id, { reduced, onTap: () => $('.card-art', card).click() }).then((stop) => {
      if (my !== turn || !stage.isConnected) { stop(); return; }
      stop3d = stop; card.classList.add('is-3d');
    }, () => { if (my === turn) { book3d = false; btn.remove(); stage.remove(); } });
  };
  const render = (dir = 0) => {
    const d = DINOS[idx];
    saveIdx('book', idx);
    const diet = DIET[d.diet];
    lineIdx = 0;
    store.addUnique('seen', d.id);
    card.style.setProperty('--tone', d.color);
    card.innerHTML = `
      <button class="card-art" aria-label="${d.ko} 소리 듣기">${dinoSVG(d.type, { ...d, label: d.ko })}</button>
      ${DINO3D.includes(d.id) ? `<div class="dino3d-stage"></div>
      <button class="dino3d-toggle" aria-pressed="false" aria-label="입체로 보기 (3D view)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l8 4.5v10l-8 4.5-8-4.5V7z M4 7l8 4.5L20 7 M12 11.5V21.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>3D</button>` : ''}
      <div class="card-info">
        <h2 class="name">
          <button class="say say--ko" data-say="ko"><span lang="ko">${d.ko}</span>${ICON.speaker}</button>
          <button class="say say--en" data-say="en"><span lang="en">${d.en}</span>${ICON.speaker}</button>
        </h2>
        <ul class="facts">
          <li><span class="fact-pic" aria-hidden="true">${glyph(diet.pic)}</span>${bilingual(diet.ko, diet.en)}</li>
          <li><span class="fact-pic" aria-hidden="true">${glyph('📏')}</span>${d.type === 'ptero' ? bilingual(`날개 ${d.size}`, `${d.size} wings`) : bilingual(`길이 ${d.size}`, `${d.size} long`)}</li>
        </ul>
        <p class="fact-text">${bilingual(d.koFact, d.enFact)}</p>
        <div class="feed">
          <p class="feed-q">${bilingual('나한테 먹이를 줘요!', 'Feed me!')}</p>
          <div class="feed-row">${Object.entries(FOOD).map(([k, f]) =>
            `<button class="food" data-food="${k}" aria-label="${f.ko}, ${f.en}"><span class="food-pic" aria-hidden="true">${glyph(f.pic)}</span>${bilingual(f.ko, f.en)}</button>`).join('')}</div>
        </div>
      </div>`;
    if (dir) { card.classList.remove('slide-l', 'slide-r'); void card.offsetWidth; card.classList.add(dir > 0 ? 'slide-l' : 'slide-r'); }
    $$('.strip-item', el).forEach((b, i) => b.setAttribute('aria-selected', i === idx));
    // 카드 목록만 좌우로 움직인다. 화면을 목록까지 아래로 끌고 가지 않는다.
    requestAnimationFrame(() => {
      const selected = $('.strip-item[aria-selected=true]', strip);
      if (!selected || strip.scrollWidth <= strip.clientWidth) return;
      const bounds = strip.getBoundingClientRect();
      const item = selected.getBoundingClientRect();
      if (item.left < bounds.left) strip.scrollLeft += item.left - bounds.left;
      else if (item.right > bounds.right) strip.scrollLeft += item.right - bounds.right;
    });
    if (dir && el.scrollTop > 0) el.scrollTop = 0;
    show3d(d);
    const toggle = $('.dino3d-toggle', card);
    if (toggle) toggle.onclick = () => { book3d = !book3d; sfx.pop(); show3d(d); };
    $('.card-art', card).onclick = () => {
      sfx.stomp();
      const art = $('.card-art', card); art.classList.remove('is-hop'); void art.offsetWidth; art.classList.add('is-hop');
      // 누를 때마다 다른 소개 대사 (3개를 차례로)
      const l = linesOf(d)[lineIdx % linesOf(d).length]; lineIdx += 1;
      say([ko(d.ko), ko(l.ko), en(d.en), en(l.en)]);
    };
    // 먹이 주기: 맞는 먹이면 냠냠, 아니면 고개를 저어요
    $$('.food', card).forEach((b) => (b.onclick = () => {
      const art = $('.card-art', card);
      const f = FOOD[b.dataset.food];
      art.classList.remove('is-chomp', 'is-nope'); void art.offsetWidth;
      if (b.dataset.food === d.diet) {
        art.classList.add('is-chomp');
        b.classList.remove('is-right'); void b.offsetWidth; b.classList.add('is-right');
        sfx.correct();
        store.addUnique('fed', d.id, 1);
        say([ko(`냠냠! ${f.ko} 맛있어요!`), en(`Yum! I love ${f.en}!`)]);
      } else {
        art.classList.add('is-nope');
        sfx.wrong();
        say([ko(`${f.ko}${(f.ko.charCodeAt(f.ko.length - 1) - 0xAC00) % 28 ? '은' : '는'} 안 먹어요`), en(`No ${f.en}, thanks!`)]);
      }
    }));
    $('[data-say=ko]', card).onclick = () => say([ko(d.ko), ko(d.koFact)]);
    $('[data-say=en]', card).onclick = () => say([en(d.en), en(d.enFact)]);
  };
  const go = (k) => { const prev = idx; idx = (k + n) % n; sfx.pop(); render(idx > prev || (prev === n - 1 && idx === 0) ? 1 : -1); };
  $('.nav-prev', el).onclick = () => go(idx - 1);
  $('.nav-next', el).onclick = () => go(idx + 1);
  $$('.strip-item[data-i]', el).forEach((b) => (b.onclick = () => go(+b.dataset.i)));
  $$('.strip-item[data-locked]', el).forEach((b) => (b.onclick = () => lockedNudge(b)));

  // 손가락으로 넘기기: 누르고 있는 동안은 카드가 손가락을 1:1로 따라오고(추적),
  // 손을 떼면 거리 또는 속도로 넘길지 정해요(놓기). 버튼과 ← → 키로도 똑같이 넘길 수 있어요(WCAG 2.5.1).
  let drag = null;
  card.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (drag) return; // 두 번째 손가락은 무시해요
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, v: 0, axis: null };
  });
  card.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.axis && Math.hypot(dx, dy) > 8) {
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (drag.axis === 'x') { card.setPointerCapture(e.pointerId); card.classList.add('is-dragging'); }
    }
    if (drag.axis !== 'x') return;
    const now = performance.now();
    drag.v = (dx - drag.dx) / Math.max(1, now - drag.t); // px/ms
    drag.t = now; drag.dx = dx;
    card.style.transform = `translateX(${dx}px) rotate(${dx / 60}deg)`;
  });
  const release = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { dx, v, axis } = drag; drag = null;
    card.classList.remove('is-dragging');
    card.style.transform = '';
    if (axis !== 'x') return;
    const far = Math.abs(dx) > card.offsetWidth * 0.25;
    const flick = Math.abs(v) > 0.5 && Math.abs(dx) > 20;
    if (far || flick) go(idx + (dx < 0 ? 1 : -1));
  };
  card.addEventListener('pointerup', release);
  card.addEventListener('pointercancel', release);
  card.addEventListener('lostpointercapture', release);
  // 키보드 ← → 로 넘기기
  const onArrow = (e) => {
    if (document.querySelector('.sheet-wrap')) return;
    if (e.key === 'ArrowRight') go(idx + 1);
    if (e.key === 'ArrowLeft') go(idx - 1);
  };
  document.addEventListener('keydown', onArrow);
  el._cleanup = () => { document.removeEventListener('keydown', onArrow); turn++; stop3d?.(); stop3d = null; };
  render();
  return el;
};

// 3) 한글 놀이
screens.hangul = () => {
  const el = h(`<section class="screen hangul">
    ${header('한글 놀이', 'Hangul', '#FF6B35')}
    <div class="seg" role="tablist">
      <button role="tab" aria-selected="true" data-tab="cards">${bilingual('자음 카드', 'Consonants')}</button>
      <button role="tab" aria-selected="false" data-tab="vowels">${bilingual('모음 카드', 'Vowels')}</button>
      <button role="tab" aria-selected="false" data-tab="build">${bilingual('글자 만들기', 'Make a syllable')}</button>
      <button role="tab" aria-selected="false" data-tab="find">${bilingual('듣고 찾기', 'Listen & find')}</button>
      <button role="tab" aria-selected="false" data-tab="quiz">${bilingual('낱말 퀴즈', 'Word quiz')}</button>
      <button role="tab" aria-selected="false" data-tab="match">${bilingual('짝 맞추기', 'Match pairs')}</button>
    </div>
    <div class="tab-body"></div>
  </section>`);
  const body = $('.tab-body', el);

  const cards = (list = HANGUL_T) => {
    body.innerHTML = `<div class="letter-grid${list === VOWELS_T ? ' letter-grid--vowels' : ''}">${list().map((x, i) =>
      `<button class="letter letter--ko" data-i="${i}" style="--i:${i}" aria-label="${x.ch}, ${x.word}"><span class="letter-ch" lang="ko">${x.ch}</span><span class="letter-foot">${pic(x.pic, 'letter-pic')}<span class="letter-sub" lang="ko">${x.word}</span></span></button>`).join('')}</div>`;
    $$('.letter', body).forEach((b) => (b.onclick = () => {
      const x = list()[+b.dataset.i];
      sfx.pop();
      openSheet(`
        <div class="detail" style="--tone:#FF6B35">
          <div class="detail-ch" lang="ko">${x.ch}</div>
          <div class="detail-name" lang="ko">${x.name}</div>
          ${pic(x.pic, 'detail-pic')}
          <button class="say say--ko big" data-k><span lang="ko">${x.word}</span>${ICON.speaker}</button>
          <button class="say say--en" data-e><span lang="en">${x.en}</span>${ICON.speaker}</button>
        </div>`, (sh) => {
        say([ko(x.name), ko(x.word), en(x.en)]);
        $('[data-k]', sh).onclick = () => say([ko(x.word)]);
        $('[data-e]', sh).onclick = () => say([en(x.en)]);
      });
    }));
  };

  const VOWELS_T = () => VOWELS;
  // 듣고 찾기: 글자 이름과 낱말을 듣고 글자를 골라요 (소리를 끄면 같은 글자 찾기). 다섯 문제 여행.
  // 자음 다섯 개를 알거나 한 번 여행을 마치면 모음도 나와요.
  const find = () => {
    let solved = 0;
    const letters = () => (solved >= 5 || knownLetters('han', HANGUL_T()) >= 5 ? [...HANGUL_T(), ...VOWELS] : HANGUL_T());
    const trip = letterTrip('han', letters);
    const stage = tripStage(body);
    const round = (again) => {
      const x = again || trip.next();
      // 모음은 모음끼리, 자음은 자음끼리. ㅏ와 ㅑ처럼 줄 하나만 다른 모음은 나란히 내지 않아요.
      const twin = { ㅏ: 'ㅑ', ㅑ: 'ㅏ', ㅓ: 'ㅕ', ㅕ: 'ㅓ', ㅗ: 'ㅛ', ㅛ: 'ㅗ', ㅜ: 'ㅠ', ㅠ: 'ㅜ' }[x.ch];
      const pool = VOWELS.includes(x) ? VOWELS.filter((o) => o.ch !== twin) : HANGUL_T();
      let missed = false;
      const visual = !store.get().sound;
      const n = solved >= 5 || (solved && knownLetters('han', letters()) >= 8) ? 3 : 2;
      const opts = shuffle([x, ...shuffle(pool.filter((o) => o !== x)).slice(0, n - 1)]);
      stage.slot.innerHTML = `
        <div class="who-body">
          <p class="quiz-q">${visual ? bilingual('같은 글자를 찾아요', 'Find the same letter') : bilingual('잘 듣고 글자를 찾아요', 'Listen and find the letter')}</p>
          ${visual
            ? `<div class="listen-visual-clue"><span class="letter-ch" lang="ko">${x.ch}</span>${soundChoice()}</div>`
            : `<button class="listen" data-replay aria-label="다시 듣기">${ICON.speaker}</button>`}
          <div class="abc-find options--${n}">${opts.map((o, i) => `<button class="letter letter--ko abc-opt" data-i="${i}" aria-label="${o.name}"><span class="letter-ch" lang="ko">${o.ch}</span></button>`).join('')}</div>
          <div class="abc-hint" aria-live="polite"></div>
        </div>`;
      const ask = () => say([ko(x.name), ko(x.word)]);
      if (!visual) { ask(); $('[data-replay]', body).onclick = ask; }
      else enableListening(body, () => round(x));
      let locked = false;
      $$('.abc-opt', body).forEach((b) => (b.onclick = () => {
        if (locked) return;
        const o = opts[+b.dataset.i];
        if (o === x) {
          locked = true; solved++;
          if (!visual) trip.answer(x, missed); // 눈으로 짝만 맞춘 문제는 기록하지 않아요
          const enable = $('[data-enable-sound]', body);
          if (enable) enable.disabled = true;
          b.classList.add('is-right'); sfx.correct(); store.addStars(1);
          $('.abc-hint', body).innerHTML = `${pic(x.pic, 'hint-pic')}${bilingual(x.word, x.en)}`;
          say([ko(x.name), ko(x.word), en(x.en)]);
          stage.win(round, 2800);
        } else {
          missed = true;
          b.classList.add('is-wrong'); b.disabled = true; sfx.wrong();
          $('.abc-hint', body).innerHTML = `${pic(x.pic, 'hint-pic')}<span class="bi"><span class="bi-ko" lang="ko">${x.word}</span></span>`;
          if (!visual) say([ko(`이건 ${ieyo(o.name)}.`), ko('다시 들어 봐요.'), ko(x.name)]);
        }
      }));
    };
    round();
  };
  const build = () => {
    let c = 0, j = 0;
    // 그림 문제: 그림 낱말의 첫 글자를 만들어요. 처음 세 문제는 자음을 골라 두고, 네 번 헷갈리면 맞는 글자가 반짝여요.
    let goal = null, made = 0, misses = 0, waiting = false;
    let queue = [];
    body.innerHTML = `<div class="builder">
      <div class="syl-goal" aria-live="polite">
        <button class="syl-goal-word" data-goal></button>
        <button class="btn-round syl-goal-next" data-goal-next aria-label="다른 그림 (Another picture)">${ICON.next}</button>
      </div>
      <div class="builder-row" aria-label="자음">${CHO.map(([ch], i) => `<button class="chip chip--c" data-c="${i}" lang="ko">${ch}</button>`).join('')}</div>
      <div class="builder-out">
        <span class="part part--c" lang="ko"></span><span class="plus" aria-hidden="true">+</span>
        <span class="part part--j" lang="ko"></span><span class="plus" aria-hidden="true">=</span>
        <button class="syllable" lang="ko" aria-label="글자 소리 듣기"></button>
        <button class="syl-word" hidden></button>
      </div>
      <div class="builder-row" aria-label="모음">${JUNG.map(([ch], i) => `<button class="chip chip--j" data-j="${i}" lang="ko">${ch}</button>`).join('')}</div>
    </div>`;
    const syl = $('.syllable', body);
    const update = (speak) => {
      const s = compose(CHO[c][1], JUNG[j][1]);
      $('.part--c', body).textContent = CHO[c][0];
      $('.part--j', body).textContent = JUNG[j][0];
      syl.textContent = s;
      syl.classList.remove('is-pop'); void syl.offsetWidth; syl.classList.add('is-pop');
      $$('.chip--c', body).forEach((b, i) => b.setAttribute('aria-pressed', i === c));
      $$('.chip--j', body).forEach((b, i) => b.setAttribute('aria-pressed', i === j));
      // 이 글자로 시작하는 낱말이 있으면 그림과 함께 보여 줘요: 가 → 가방
      const w = SYLLABLE_WORDS[s], sw = $('.syl-word', body);
      sw.hidden = !w;
      if (w) sw.innerHTML = `${pic(w[2], 'syl-pic')}<span>${bilingual(w[0], w[1])}</span>`;
      if (speak) say(w ? [ko(s), ko(`${s}, ${w[0]}!`), en(w[1])] : [ko(s)]);
      if (speak && goal && !waiting) {
        if (s === goal) reach();
        else if (++misses >= 4) hint();
      }
    };
    const hint = () => {
      const t = goal.charCodeAt(0) - 0xac00, cho = Math.floor(t / 588), jung = Math.floor((t % 588) / 28);
      $$('.chip--c', body).forEach((b, i) => b.classList.toggle('is-hint', CHO[i][1] === cho && i !== c));
      $$('.chip--j', body).forEach((b, i) => b.classList.toggle('is-hint', JUNG[i][1] === jung && i !== j));
    };
    const showGoal = (done) => {
      const [word, eng, emoji] = SYLLABLE_WORDS[goal], card = $('[data-goal]', body);
      card.classList.toggle('is-right', !!done);
      card.setAttribute('aria-label', `${word} 듣기`);
      card.innerHTML = `${pic(emoji, 'syl-goal-pic')}<span class="syl-goal-text"><span class="syl-goal-ko" lang="ko">${done ? `<b>${goal}</b>` : '<i></i>'}${word.slice(1)}</span>
        ${done ? `<span class="bi-en" lang="en">${eng}</span>` : bilingual('첫 글자를 만들어요', 'Make the first letter')}</span>${ICON.speaker}`;
    };
    const nextGoal = (speak) => {
      waiting = false; misses = 0;
      $$('.is-hint', body).forEach((b) => b.classList.remove('is-hint'));
      if (!queue.length) queue = shuffle(Object.keys(SYLLABLE_WORDS).filter((s) => s !== goal && SYLLABLE_WORDS[s][0].length > 1));
      goal = queue.pop();
      const t = goal.charCodeAt(0) - 0xac00;
      const at = CHO.findIndex((x) => x[1] === Math.floor(t / 588)), vowel = JUNG.findIndex((x) => x[1] === Math.floor((t % 588) / 28));
      // 쉬운 문제는 자음이 맞춰져 있고, 그다음은 둘 다 골라요. 처음부터 답이 되어 있지는 않게 해요.
      c = made < 3 ? at : (at + 5) % CHO.length;
      j = vowel === 0 ? 4 : 0;
      update(false); showGoal();
      if (speak) say([ko(SYLLABLE_WORDS[goal][0])]);
    };
    const reach = () => {
      waiting = true; made++;
      sfx.correct(); store.addStars(1); showGoal(true);
      $$('.is-hint', body).forEach((b) => b.classList.remove('is-hint'));
      const mine = goal;
      laterTab(() => waiting && goal === mine && syl.isConnected && nextGoal(true), 4200);
    };
    $('[data-goal]', body).onclick = () => { sfx.pop(); say([ko(SYLLABLE_WORDS[goal][0])]); };
    $('[data-goal-next]', body).onclick = () => { sfx.pop(); nextGoal(true); };
    $('.syl-word', body).onclick = () => { const w = SYLLABLE_WORDS[syl.textContent]; if (w) { sfx.pop(); say([ko(w[0]), en(w[1])]); } };
    $$('.chip--c', body).forEach((b) => (b.onclick = () => { c = +b.dataset.c; update(true); }));
    $$('.chip--j', body).forEach((b) => (b.onclick = () => { j = +b.dataset.j; update(true); }));
    syl.onclick = () => say([ko(syl.textContent)]);
    nextGoal(true);
  };

  $$('.seg [role=tab]', el).forEach((t) => (t.onclick = () => {
    $$('.seg [role=tab]', el).forEach((x) => x.setAttribute('aria-selected', x === t));
    sfx.pop();
    openTab(t.dataset.tab);
  }));
  // 낱말 퀴즈와 짝 맞추기는 예전 퀴즈 화면에서 옮겨 왔어요
  const games = quizGames(body);
  const tabs = { cards, vowels: () => cards(VOWELS_T), build, find, quiz: games.word, match: games.match };
  const openTab = (name) => { tabGen++; stopAll(); games.leave(); body.classList.toggle('quiz-body', name === 'quiz' || name === 'match'); tabs[name](); };
  openTab('cards');
  el._cleanup = games.leave;
  return el;
};

// 4) ABC 놀이
screens.abc = () => {
  const el = h(`<section class="screen abc">
    ${header('ABC 놀이', 'ABC', '#7C5CFF')}
    <div class="seg" role="tablist">
      <button role="tab" aria-selected="true" data-tab="cards">${bilingual('알파벳 카드', 'Letters')}</button>
      <button role="tab" aria-selected="false" data-tab="find">${bilingual('듣고 찾기', 'Listen & find')}</button>
    </div>
    <div class="tab-body"></div>
  </section>`);
  const body = $('.tab-body', el);
  const cards = () => {
  body.innerHTML = `<div class="letter-grid letter-grid--abc">${ABC_T().map((x, i) =>
      `<button class="letter" data-i="${i}" style="--i:${i}" aria-label="${x.ch}, ${x.word}"><span class="letter-ch" lang="en">${x.ch}<small>${x.ch.toLowerCase()}</small></span><span class="letter-foot">${x.pic ? pic(x.pic, 'letter-pic') : ''}<span class="letter-sub${x.word.length > 7 ? ' is-long' : ''}" lang="en">${x.word}</span></span></button>`).join('')}</div>`;
  $$('.letter', body).forEach((b) => (b.onclick = () => {
    const x = ABC_T()[+b.dataset.i];
    sfx.pop();
    openSheet(`
      <div class="detail" style="--tone:#7C5CFF">
        <div class="detail-ch" lang="en">${x.ch} ${x.ch.toLowerCase()}</div>
        ${pic(x.pic, 'detail-pic')}
        <button class="say say--en big" data-e><span lang="en">${x.word}</span>${ICON.speaker}</button>
        <button class="say say--ko" data-k><span lang="ko">${x.ko}</span>${ICON.speaker}</button>
      </div>`, (sh) => {
      say([en(x.ch), en(x.word), ko(x.ko)]);
      $('[data-e]', sh).onclick = () => say([en(x.word)]);
      $('[data-k]', sh).onclick = () => say([ko(x.ko)]);
    });
  }));
  };

  // 듣고 찾기: 알파벳 이름을 듣고 큰 글자 카드(처음엔 2장, 5개 맞히면 3장) 중에서 골라요.
  // 틀리면 그 글자 이름을 알려 주고, 정답 낱말 그림을 단서로 보여 줘요.
  const find = () => {
    let solved = 0;
    const trip = letterTrip('abc', ABC_T);
    const stage = tripStage(body);
    const round = (again) => {
      const x = again || trip.next();
      let missed = false;
      const visual = !store.get().sound;
      const n = solved >= 5 || (solved && knownLetters('abc', ABC_T()) >= 8) ? 3 : 2;
      const opts = shuffle([x, ...shuffle(ABC_T().filter((o) => o !== x)).slice(0, n - 1)]);
      stage.slot.innerHTML = `
        <div class="who-body">
          <p class="quiz-q">${visual ? bilingual('짝이 되는 큰 글자를 찾아요', 'Find the matching capital letter') : bilingual('잘 듣고 글자를 찾아요', 'Listen and find the letter')}</p>
          ${visual
            ? `<div class="listen-visual-clue"><span class="letter-ch" lang="en">${x.ch.toLowerCase()}</span>${soundChoice()}</div>`
            : `<button class="listen listen--en" data-replay aria-label="다시 듣기">${ICON.speaker}</button>`}
          <div class="abc-find options--${n}">${opts.map((o, i) => `<button class="letter abc-opt" data-i="${i}" aria-label="${o.ch}"><span class="letter-ch" lang="en">${o.ch}<small>${o.ch.toLowerCase()}</small></span></button>`).join('')}</div>
          <div class="abc-hint" aria-live="polite"></div>
        </div>`;
      const ask = () => say([en(x.ch), en(`${x.ch} is for ${x.word}`)]);
      if (!visual) { ask(); $('[data-replay]', body).onclick = ask; }
      else enableListening(body, () => round(x));
      let locked = false;
      $$('.abc-opt', body).forEach((b) => (b.onclick = () => {
        if (locked) return;
        const o = opts[+b.dataset.i];
        if (o === x) {
          locked = true; solved++;
          if (!visual) trip.answer(x, missed); // 눈으로 짝만 맞춘 문제는 기록하지 않아요
          const enable = $('[data-enable-sound]', body);
          if (enable) enable.disabled = true;
          b.classList.add('is-right'); sfx.correct(); store.addStars(1);
          $('.abc-hint', body).innerHTML = `${pic(x.pic, 'hint-pic')}${bilingual(x.ko, x.word)}`;
          say([en(`${x.ch}! ${x.word}`), ko(x.ko)]);
          stage.win(round, 2600);
        } else {
          missed = true;
          b.classList.add('is-wrong'); b.disabled = true; sfx.wrong();
          $('.abc-hint', body).innerHTML = `${pic(x.pic, 'hint-pic')}<span class="bi"><span class="bi-en" lang="en">${x.word}</span></span>`;
          if (!visual) say([ko(`이건 ${o.ch}${'LMNR'.includes(o.ch) ? '이에요' : '예요'}.`), ko('다시 들어 봐요.'), en(x.ch)]);
        }
      }));
    };
    round();
  };

  $$('.seg [role=tab]', el).forEach((t) => (t.onclick = () => {
    $$('.seg [role=tab]', el).forEach((x) => x.setAttribute('aria-selected', x === t));
    tabGen++; stopAll();
    sfx.pop();
    t.dataset.tab === 'cards' ? cards() : find();
  }));
  cards();
  return el;
};

// 같은 링크에서 세 모드를 고른다. 별과 기존 학습 기록은 공용이다.
screens.english = () => {
  let level = englishLevel(store.get());
  let tab = 'story', page = 0, practice = 0, autoNext = 0, stage = null;
  const el = h(`<section class="screen english">
    ${header('영어 그림책', 'English storybook', '#7C5CFF')}
    <nav class="english-levels" aria-label="영어 놀이 단계">
      ${ENGLISH_LEVELS.map((l) => `<button type="button" data-level="${l.id}" aria-pressed="${l === level}">
        <span>${l.age}</span>${bilingual(l.ko, l.en)}</button>`).join('')}
    </nav>
    <div class="english-modes" aria-label="영어 놀이 고르기">
      <button type="button" data-mode="story" aria-pressed="true">${bilingual('동화 읽기', 'Story')}</button>
      <button type="button" data-mode="words" aria-pressed="false">${bilingual('영단어 카드', 'Word cards')}</button>
      <button type="button" data-mode="practice" aria-pressed="false">${bilingual('그림 퀴즈', 'Picture quiz')}</button>
    </div>
    <div class="english-body"></div>
  </section>`);
  const body = $('.english-body', el);
  const listen = (text) => say([en(text)]);
  const sayLabel = (text) => bilingual(text, 'Listen in English');
  const speakKorean = () => `<button type="button" class="btn-pill btn-pill--ghost" data-listen-ko>${ICON.speaker}${bilingual('한글 듣기', 'Listen in Korean')}</button>`;
  const activateSound = (text) => enableListening(body, () => { render(); listen(text); });
  const render = (focus = false) => {
    const isStory = tab === 'story';
    const isPractice = tab === 'practice';
    let prompt, choices, answer;
    if (isStory) {
      const scene = level.pages[page];
      const isLast = page === level.pages.length - 1;
      body.innerHTML = `<article class="english-page english-book">
        <div class="english-book-frame">
          <div class="english-spread" data-illustration="${level.id}" aria-roledescription="그림책 페이지" aria-label="${page + 1}쪽 / Page ${page + 1}">
            <figure class="english-illustration" aria-hidden="true">
              <img class="english-scene" src="./css/storybook/${level.id}-${page + 1}.webp" alt="" draggable="false">
            </figure>
            <div class="english-paper">
              <span class="english-folio">${page + 1} / ${level.pages.length}</span>
              <h2 tabindex="-1">${bilingual(...level.title)}</h2>
              <p class="english-line" lang="en">${scene.en}</p>
              <p class="english-translation" lang="ko">${scene.ko}</p>
            </div>
          </div>
        </div>
        <div class="english-listen-row">
          ${store.get().sound ? `<button type="button" class="btn-pill" data-story-audio data-replay>${ICON.speaker}${sayLabel('영어 문장 듣기')}</button>${speakKorean()}` : soundChoice()}
        </div>
        <div class="english-page-nav">
          <button type="button" class="btn-pill btn-pill--ghost" data-page="-1"${page ? '' : ' disabled'}>${bilingual('이전', 'Back')}</button>
          <span class="english-tap-hint">${bilingual('옆으로 밀어 넘겨요', 'Swipe to turn')}</span>
          <button type="button" class="btn-pill" data-page="1">${isLast ? bilingual('그림 퀴즈', 'Picture quiz') : bilingual('다음', 'Next')}</button>
        </div>
      </article>`;
      const speak = $('[data-story-audio]', body);
      if (speak) {
        speak.onclick = () => listen(scene.en);
        $('[data-listen-ko]', body).onclick = () => say([ko(scene.ko)]);
      } else activateSound(scene.en);
      const illustration = $('.english-illustration', body);
      $('.english-scene', illustration).onerror = () => { illustration.innerHTML = pic(scene.pic); };
      if (!isLast) {
        const preload = new Image();
        preload.src = `./css/storybook/${level.id}-${page + 2}.webp`;
      }
      $$('[data-page]', body).forEach((button) => (button.onclick = () => turnPage(+button.dataset.page, true)));
      addSwipe($('.english-spread', body));
    } else if (!isPractice) {
      body.innerHTML = `<article class="english-page">
        <h2 tabindex="-1">${store.get().sound ? bilingual('그림을 눌러 두 언어를 들어요', 'Tap a picture to hear both languages') :
          bilingual('그림 아래 두 언어를 읽어요', 'Read both words under the picture')}</h2>
        ${store.get().sound ? '' : soundChoice()}
        <div class="english-words">${level.words.map((w, i) => `
          <button type="button" data-word="${i}">
            <span aria-hidden="true" class="english-word-pic">${pic(w.pic)}</span>
            <strong lang="en">${w.en}</strong><small lang="ko">${w.ko}</small>
          </button>`).join('')}</div>
      </article>`;
      $$('[data-word]', body).forEach((button) => (button.onclick = () => {
        const word = level.words[+button.dataset.word];
        say([en(word.en), ko(word.ko)]);
      }));
      enableListening(body, () => { render(); $('[data-word]', body)?.focus({ preventScroll: true }); });
    } else {
      const scene = level.pages[practice];
      const target = level.words.find((w) => w.en === scene.answer);
      const visual = level.prompt === 'picture';
      const reading = level.prompt === 'read';
      const audio = store.get().sound;
      choices = englishChoices(level, scene.answer, shuffle);
      prompt = reading ? bilingual('문장에 나오는 그림을 골라요', 'Read and choose the picture') :
        visual ? bilingual('같은 그림을 찾아요', 'Find the same picture') :
        audio ? bilingual('영어를 듣고 그림을 골라요', 'Listen and choose the picture') :
        bilingual('영단어에 맞는 그림을 골라요', 'Read the word and choose');
      answer = reading ? scene.en : target.en;
      // 그림 퀴즈는 여행 무대에서: 쪽마다 한 걸음, 마지막 쪽을 맞히면 도착
      if (!stage || !stage.root.isConnected) stage = tripStage(body, { len: level.pages.length });
      else stage.reset();
      stage.set(practice);
      stage.slot.innerHTML = `<article class="english-page">
        <h2 tabindex="-1">${prompt}</h2>
        ${visual ? `<div class="english-quiz-clue" aria-label="${target.ko}">${pic(target.pic)}</div>` :
          reading || !audio ? `<p class="english-line" lang="en">${answer}</p><p class="english-translation" lang="ko">${reading ? scene.ko : target.ko}</p>` : ''}
        ${reading ? `<div class="english-question"><strong lang="en">${scene.question}</strong><span lang="ko">${scene.questionKo}</span></div>` : ''}
        <div class="english-listen-row">
          ${audio ? `<button type="button" class="btn-pill" data-practice-audio data-replay>${ICON.speaker}${sayLabel('영어 듣기')}</button>${speakKorean()}` : soundChoice()}
        </div>
        <div class="english-options">${choices.map((w, i) => `<button type="button" data-answer="${i}" aria-label="${w.ko}, ${w.en}">${pic(w.pic)}<span class="english-option-word" hidden>${bilingual(w.ko, w.en)}</span></button>`).join('')}</div>
        <p class="english-feedback" aria-live="polite"></p>
        <button type="button" class="btn-pill" data-next-practice hidden>${bilingual(practice + 1 === level.pages.length ? '처음부터 다시' : '다음 그림', practice + 1 === level.pages.length ? 'Play again' : 'Next')}</button>
      </article>`;
      if (audio) {
        $('[data-practice-audio]', body).onclick = () => say(reading ? [en(answer), en(scene.question)] : [en(answer)]);
        $('[data-listen-ko]', body).onclick = () => say(reading ? [ko(scene.ko), ko(scene.questionKo)] : [ko(target.ko)]);
      } else activateSound(answer);
      const feedback = $('.english-feedback', body);
      const next = $('[data-next-practice]', body);
      let solved = false;
      $$('[data-answer]', body).forEach((button) => (button.onclick = () => {
        if (solved) return;
        if (choices[+button.dataset.answer] !== target) {
          button.classList.add('is-wrong'); button.disabled = true;
          sfx.wrong();
          feedback.innerHTML = bilingual('다른 그림도 살펴봐요.', 'Try another picture.');
          const picked = choices[+button.dataset.answer];
          say([ko(`이건 ${ieyo(picked.ko)}. 다시 골라 볼까요?`)]);
          return;
        }
        solved = true;
        // 맞힌 뒤 '소리 켜고 듣기'를 누르면 같은 쪽을 다시 만들지 않고(별 두 번·여정 되감기 방지) 소리만 들려줘요
        const enable = $('[data-enable-sound]', body);
        if (enable) enable.onclick = () => { store.set({ sound: true }); enable.remove(); say([en(target.en), ko(target.ko)]); };
        button.classList.remove('is-wrong'); button.classList.add('is-right');
        sfx.correct(); store.addStars(1);
        feedback.innerHTML = bilingual(`정답은 ${target.ko}!`, `The answer is “${target.en}”!`);
        $$('.english-option-word', body).forEach((label) => { label.hidden = false; });
        say([en(target.en), ko(target.ko)]);
        next.hidden = false;
        // 글이 긴 단계에서도 정답 말과 다음 버튼이 보이게
        next.scrollIntoView?.({ block: 'nearest' });
        // 다른 놀이처럼 잠시 뒤 다음 그림으로 (다음 버튼을 눌러도 돼요)
        stage.set(practice + 1);
        const shown = stage.slot.firstElementChild;
        clearTimeout(autoNext);
        autoNext = setTimeout(() => { if (el.isConnected && stage.slot.firstElementChild === shown && tab === 'practice') next.click(); }, 2600);
      }));
      next.onclick = () => {
        clearTimeout(autoNext);
        const last = practice + 1 === level.pages.length;
        practice = (practice + 1) % level.pages.length;
        if (!last) { render(true); return; }
        // 마지막 쪽까지 마치면 도착 축하, "또 떠나요"로 처음부터 다시
        stage.arrive(() => render(true));
      };
    }
    if (focus) $('h2', body)?.focus({ preventScroll: true });
  };

  function turnPage(dir, allowQuiz = false) {
    if (tab !== 'story' || (dir !== -1 && dir !== 1)) return;
    const next = page + dir;
    if (next < 0 || next >= level.pages.length) {
      if (allowQuiz && dir === 1) selectTab('practice', true);
      return;
    }
    const sheet = reduced() ? null : $('.english-spread', body)?.cloneNode(true);
    if (sheet) sheet.style.removeProperty('--turn-corner');
    page = next;
    render(true);
    if (sheet) {
      sheet.classList.add('english-turn', dir > 0 ? 'turn-forward' : 'turn-back');
      sheet.setAttribute('aria-hidden', 'true');
      sheet.inert = true;
      $('.english-book-frame', body).append(sheet);
      sheet.addEventListener('animationend', () => sheet.remove(), { once: true });
      setTimeout(() => sheet.remove(), 680);
    }
  }

  function addSwipe(surface) {
    let start = null;
    surface.onpointerdown = (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      start = { id: event.pointerId, x: event.clientX, y: event.clientY, axis: '' };
      surface.setPointerCapture?.(event.pointerId);
    };
    surface.onpointermove = (event) => {
      if (!start || start.id !== event.pointerId) return;
      const dx = event.clientX - start.x, dy = event.clientY - start.y;
      if (!start.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 12) {
        start.axis = Math.abs(dx) > Math.abs(dy) * 1.3 ? 'x' : 'y';
      }
      if (start.axis === 'x' && !reduced()) surface.style.setProperty('--turn-corner', Math.min(Math.abs(dx) / 110, .85));
    };
    const end = (event) => {
      if (!start || start.id !== event.pointerId) return;
      const from = start; start = null;
      surface.style.removeProperty('--turn-corner');
      const dx = event.clientX - from.x, dy = event.clientY - from.y;
      if (event.type === 'pointerup' && from.axis !== 'y' && Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        turnPage(dx < 0 ? 1 : -1);
      }
    };
    surface.onpointerup = surface.onpointercancel = surface.onlostpointercapture = end;
  }

  el.addEventListener('keydown', (event) => {
    if (tab !== 'story' || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      turnPage(event.key === 'ArrowRight' ? 1 : -1);
    }
  });

  function selectTab(next, focus = false) {
    tab = next;
    $$('[data-mode]', el).forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === tab));
    render(focus);
  }
  $$('[data-level]', el).forEach((button) => (button.onclick = () => {
    const patch = englishPreference(store.get(), button.dataset.level);
    if (!patch) return;
    store.set(patch); applyTheme();
    level = englishLevel(store.get()); page = 0; practice = 0;
    $$('[data-level]', el).forEach((b) => b.setAttribute('aria-pressed', b === button));
    selectTab('story');
  }));
  $$('[data-mode]', el).forEach((button) => (button.onclick = () => selectTab(button.dataset.mode)));
  render();
  return el;
};

// 4-2) 숫자 놀이
const miniDinos = (num, id) => {
  const d = dinoById(id);
  return Array.from({ length: num }, (_, i) =>
    `<button class="count-dino" data-k="${i}" style="--i:${i}" aria-label="${i + 1}">${mascotSVG(d, { flip: !isTruck() && i % 2 === 1, noShadow: true })}</button>`).join('');
};
// 같이 세기: 친구를 하나씩 짚으며 번호를 붙여요. 다시 부르거나 stop()하면 바로 멈춰요.
const counter = () => {
  let turn = 0;
  const badge = (c, n) => {
    c.classList.add('is-counted');
    c.insertAdjacentHTML('beforeend', `<span class="count-badge" aria-hidden="true">${n}</span>`);
  };
  const clear = (list) => list.forEach((c) => { c.classList.remove('is-counted'); $('.count-badge', c)?.remove(); });
  return {
    stop() { turn++; },
    // 아이가 직접 짚은 순서대로 세어요. 다 센 뒤 또 짚으면 처음부터 다시 세어요.
    tap(c, list) {
      turn++;
      const done = (x) => x.classList.contains('is-counted');
      if (list.every(done)) clear(list);
      if (done(c)) return;
      const n = list.filter(done).length + 1;
      badge(c, n); say([ko(NUMBERS[n - 1].native)]);
    },
    // groups: 따로 셀 무리들. voice가 없으면 톡 소리로 빠르게 세어요
    run(groups, { wait, gap = 850, voice = true }) {
      const my = ++turn;
      const steps = groups.flatMap((g) => g.map((c, i) => [c, i + 1]));
      const step = (i) => {
        if (my !== turn || !steps[i]?.[0].isConnected) return;
        if (!i) groups.forEach(clear);
        const [c, n] = steps[i];
        badge(c, n);
        if (voice) say([ko(NUMBERS[n - 1].native)]); else sfx.tap(n - 1);
        setTimeout(() => step(i + 1), gap);
      };
      setTimeout(() => step(0), wait);
    },
  };
};
screens.numbers = () => {
  const el = h(`<section class="screen numbers">
    ${header('숫자 놀이', 'Numbers', '#2FA36B')}
    <div class="seg" role="tablist">
      <button role="tab" aria-selected="true" data-tab="cards">${bilingual('숫자 카드', 'Number cards')}</button>
      <button role="tab" aria-selected="false" data-tab="count">${bilingual(`몇 ${UNIT()}일까?`, 'How many?')}</button>
      <button role="tab" aria-selected="false" data-tab="more">${bilingual('어느 쪽이 많아?', 'Which has more?')}</button>
      <button role="tab" aria-selected="false" data-tab="order">${bilingual('숫자 기차', 'Number train')}</button>
      <button role="tab" aria-selected="false" data-tab="math">${bilingual('더하기·빼기', 'Add & take away')}</button>
      <button role="tab" aria-selected="false" data-tab="band">${bilingual('따라 연주', 'Echo band')}</button>
    </div>
    <div class="tab-body"></div>
  </section>`);
  const body = $('.tab-body', el);

  const cards = () => {
    body.innerHTML = `<div class="number-grid">${NUMBERS.map((x, i) =>
      `<button class="number" data-i="${i}" aria-label="${x.n}, ${x.native}, ${x.en}"><span class="number-n">${x.n}</span><span class="number-words"><span class="number-word" lang="ko">${x.native}</span><span class="number-en" lang="en">${x.en}</span></span><span class="number-dots" aria-hidden="true">${'<i></i>'.repeat(x.n)}</span></button>`).join('')}</div>`;
    $$('.number', body).forEach((b) => (b.onclick = () => {
      const x = NUMBERS[+b.dataset.i];
      sfx.pop();
      openSheet(`
        <div class="detail" style="--tone:#2FA36B">
          <div class="detail-ch">${x.n}</div>
          <div class="count-row">${miniDinos(x.n, x.dino)}</div>
          <p class="count-hint">${bilingual(`${THEME_WORD().obj} 눌러서 세어 봐요`, `Tap the ${THEME_WORD().en} to count`)}</p>
          <div class="number-says">
            <button class="say say--ko" data-native><span lang="ko">${x.native}</span>${ICON.speaker}</button>
            <button class="say say--ko say--soft" data-sino><span lang="ko">${x.sino}</span>${ICON.speaker}</button>
            <button class="say say--en" data-en><span lang="en">${x.en}</span>${ICON.speaker}</button>
          </div>
        </div>`, (sh) => {
        say([ko(x.native), en(x.en)]);
        $('[data-native]', sh).onclick = () => say([ko(x.native)]);
        $('[data-sino]', sh).onclick = () => say([ko(x.sino)]);
        $('[data-en]', sh).onclick = () => say([en(x.en)]);
        let counted = 0;
        $$('.count-dino', sh).forEach((c) => (c.onclick = () => {
          if (c.classList.contains('is-counted')) return;
          c.classList.add('is-counted');
          c.insertAdjacentHTML('beforeend', `<span class="count-badge">${++counted}</span>`);
          sfx.tap(counted - 1);
          say([ko(NUMBERS[counted - 1].native)]);
          if (counted === x.n) setTimeout(() => { if (!sh.isConnected || !sh.classList.contains('is-open')) return; sfx.correct(); say([ko(`${x.native}! 모두 ${x.n}${UNIT()}!`), en(x.en)]); }, 700);
        }));
      });
    }));
  };

  // 어느 쪽이 많아요?: 두 둥지의 공룡 수를 비교해요. 처음엔 차이가 크게(3 이상), 익숙해지면 작게(1~2).
  const more = () => {
    let solved = 0, lastPair = '';
    const step = skill('more', 1);
    const stage = tripStage(body), along = counter();
    const round = () => {
      let gap, small, big, guard = 0;
      do {
        // 첫 문제는 늘 쉽게, 그다음부터는 지난번 단계에서 이어 가요
        gap = solved >= 4 || (solved && step.level()) ? 1 + Math.floor(Math.random() * 2) : 3 + Math.floor(Math.random() * 2);
        small = 1 + Math.floor(Math.random() * (8 - gap));
        big = small + gap;
      } while (`${small}-${big}` === lastPair && ++guard < 8);
      lastPair = `${small}-${big}`;
      const [d1, d2] = shuffle(isTruck() ? DINOS.slice(0, openCount()) : OPEN()).slice(0, 2);
      const sides = shuffle([{ n: big, d: d1 }, { n: small, d: d2 }]);
      stage.slot.innerHTML = `
        <div class="who-body">
          <p class="quiz-q">${bilingual(`어느 쪽 ${THEME_WORD().sub} 더 많아요?`, `Which side has more ${THEME_WORD().en}?`)}</p>
          <div class="more-row">${sides.map((sd, i) => `<button class="more-side" data-i="${i}" aria-label="${i ? '오른쪽' : '왼쪽'}">
            <span class="more-dinos">${miniDinos(sd.n, sd.d.id).replace(/<button class="count-dino"/g, '<span class="count-dino"').replace(/<\/button>/g, '</span>')}</span>
            <span class="more-n" aria-hidden="true">${sd.n}</span></button>`).join('')}</div>
        </div>`;
      say([ko('어느 쪽이 더 많아요?'), en('Which has more?')]);
      let locked = false, missed = false;
      $$('.more-side', body).forEach((b) => (b.onclick = () => {
        if (locked) return;
        const sd = sides[+b.dataset.i];
        const bn = NUMBERS[big - 1], sn = NUMBERS[small - 1];
        if (sd.n === big) {
          locked = true; solved++; along.stop(); step.done(missed);
          b.classList.add('is-right'); el.querySelector('.more-row').classList.add('is-shown');
          sfx.correct(); store.addStars(1);
          say([ko(`${bn.native} ${UNIT()}가 ${sn.native} ${UNIT()}보다 많아요!`), en(`${bn.en} is more than ${sn.en}!`)]);
          stage.win(round, 3200);
        } else {
          missed = true;
          b.classList.add('is-wrong'); sfx.wrong();
          setTimeout(() => b.classList.remove('is-wrong'), 600);
          // 틀리면 양쪽 숫자를 보여 줘서 견주어 볼 수 있게 도와요
          el.querySelector('.more-row').classList.add('is-shown');
          say([ko('하나씩 세어 볼까요?'), en("Let's count!")]);
          along.run($$('.more-dinos', body).map((g) => $$('.count-dino', g)), { wait: 700, gap: 280, voice: false });
        }
      }));
    };
    round();
  };

  const count = () => {
    let solved = 0, lastX = null;
    const stage = tripStage(body), along = counter();
    const round = () => {
      // 다섯까지 익숙해질 때까지는 작은 수부터. 잘못 센 수는 더 자주 나와요.
      const cards = NUMBERS.map((o) => ({ ch: o.n, card: o })), few = cards.slice(0, 5);
      const wide = solved >= 3 || (solved && knownLetters('num', few) >= 4);
      const x = pickLetter('num', wide ? cards : few, lastX ? [lastX.n] : []).card;
      let missed = false;
      lastX = x;
      const d = DINOS[Math.floor(Math.random() * (isTruck() ? openCount() : OPEN().length))];
      const opts = shuffle([x, ...shuffle(NUMBERS.filter((o) => o !== x)).slice(0, 2)]);
      stage.slot.innerHTML = `
        <p class="quiz-q">${isTruck()
          ? bilingual(`${iga(vehicleFor(d.id).ko)} 몇 대예요?`, `How many ${vehicleFor(d.id).en.toLowerCase()}s?`)
          : bilingual(`${iga(d.ko)} 몇 마리예요?`, `How many ${d.en}?`)}</p>
        <div class="count-field" aria-label="10칸 상자">${miniDinos(x.n, d.id)}${'<span class="ten-empty" aria-hidden="true"></span>'.repeat(10 - x.n)}</div>
        <div class="options">${opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt-num">${o.n}</span><span class="opt-word opt-word--ko" lang="ko">${o.native}</span></button>`).join('')}</div>`;
      say([ko(`몇 ${UNIT()}예요?`), en('How many?')]);
      let locked = false;
      $$('.count-field .count-dino', body).forEach((c) => (c.onclick = () => { const n = $$('.count-field .count-dino.is-counted', body).length; sfx.tap(n); c.classList.remove('is-hop'); void c.offsetWidth; c.classList.add('is-hop'); if (!locked) along.tap(c, $$('.count-field .count-dino', body)); }));
      $$('.opt', body).forEach((b) => (b.onclick = () => {
        if (locked) return;
        const o = opts[+b.dataset.i];
        if (o === x) {
          locked = true; solved++; along.stop();
          record(letterItem('num', x.n), missed ? 'wrong' : 'right');
          b.classList.add('is-right');
          b.insertAdjacentHTML('beforeend', `<span class="opt-mark">${ICON.check}</span>`);
          sfx.correct(); store.addStars(1);
          say([ko(`${x.native}! ${x.n}${UNIT()}`), en(x.en)]);
          stage.win(round, 2000);
        } else {
          missed = true;
          b.classList.add('is-wrong'); b.disabled = true; sfx.wrong();
          say([ko('다시 세어 볼까요?'), en('Count again!')]);
          along.run([$$('.count-field .count-dino', body)], { wait: 2600 });
        }
      }));
    };
    round();
  };

  // 더하기·빼기: 그림으로 보는 셈. 처음엔 합이 5까지 더하기만, 3문제 맞히면 빼기도, 6문제부터 10까지.
  const math = () => {
    let solved = 0;
    const eun = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c % 28 ? '은' : '는'); };
    const minis = (n, d, gone = 0) => Array.from({ length: n }, (_, i) =>
      `<span class="count-dino${i >= n - gone ? ' is-gone' : ''}" style="--i:${i}">${mascotSVG(d, { noShadow: true })}</span>`).join('');
    let lastAns = null;
    const step = skill('math', 2); // 0: 다섯까지 더하기, 1: 빼기도, 2: 열까지
    const stage = tripStage(body), along = counter();
    const round = () => {
      const at = solved ? step.level() : 0; // 첫 문제는 늘 쉽게
      const max = solved >= 6 || at >= 2 ? 10 : 5;
      const sub = (solved >= 3 || at >= 1) && Math.random() < 0.5;
      let a, b, ans, guard = 0;
      do {
        if (sub) { a = 2 + Math.floor(Math.random() * (max - 1)); b = 1 + Math.floor(Math.random() * (a - 1)); ans = a - b; }
        else { ans = 2 + Math.floor(Math.random() * (max - 1)); a = 1 + Math.floor(Math.random() * (ans - 1)); b = ans - a; }
      } while (ans === lastAns && ++guard < 8);
      lastAns = ans;
      const d = DINOS[Math.floor(Math.random() * openCount())];
      const N = (n) => NUMBERS[n - 1];
      const near = shuffle(NUMBERS.filter((o) => o.n !== ans && Math.abs(o.n - ans) <= 3)).slice(0, 2);
      const opts = shuffle([N(ans), ...near]);
      const U = UNIT();
      const q = sub
        ? { ko: `${a}${U} 중에 ${b}${U}가 ${isTruck() ? '일하러 떠났어요' : '집에 갔어요'}. 몇 ${U} 남았어요?`, en: `${N(a).en} take away ${N(b).en}. How many are left?` }
        : { ko: `${a}${U}가 있는데 ${b}${U}가 더 왔어요. 모두 몇 ${U}예요?`, en: `${N(a).en} and ${N(b).en} more. How many in all?` };
      q.en = q.en[0].toUpperCase() + q.en.slice(1);
      stage.slot.innerHTML = `
        <div class="who-body math-body">
          <p class="quiz-q">${bilingual(q.ko, q.en)}</p>
          <div class="math-eq" aria-label="${a} ${sub ? '빼기' : '더하기'} ${b}">
            ${sub
              ? `<span class="math-group">${minis(a, d, b)}</span>`
              : `<span class="math-group">${minis(a, d)}</span><span class="math-sign" aria-hidden="true">+</span><span class="math-group math-group--new">${minis(b, d)}</span>`}
          </div>
          <p class="math-line" aria-hidden="true"><b>${a}</b> ${sub ? '−' : '+'} <b>${b}</b> = <b class="math-ans">?</b></p>
          <div class="options">${opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt-num">${o.n}</span><span class="opt-word opt-word--ko" lang="ko">${o.native}</span></button>`).join('')}</div>
        </div>`;
      say([ko(q.ko), en(q.en)]);
      let locked = false, missed = false;
      $$('.opt', body).forEach((btn) => (btn.onclick = () => {
        if (locked) return;
        const o = opts[+btn.dataset.i];
        if (o.n === ans) {
          locked = true; solved++; along.stop(); step.done(missed);
          btn.classList.add('is-right');
          btn.insertAdjacentHTML('beforeend', `<span class="opt-mark">${ICON.check}</span>`);
          $('.math-ans', body).textContent = ans;
          sfx.correct(); store.addStars(1);
          say(sub
            ? [ko(`${N(a).native} 빼기 ${eun(N(b).native)} ${N(ans).native}!`), en(`${N(a).en} minus ${N(b).en} is ${N(ans).en}!`)]
            : [ko(`${N(a).native} 더하기 ${eun(N(b).native)} ${N(ans).native}!`), en(`${N(a).en} plus ${N(b).en} is ${N(ans).en}!`)]);
          stage.win(round, 3400);
        } else {
          missed = true;
          btn.classList.add('is-wrong'); btn.disabled = true; sfx.wrong();
          say([ko('하나씩 세어 볼까요?'), en("Let's count together!")]);
          along.run([$$('.math-eq .count-dino:not(.is-gone)', body)], { wait: 2600 });
        }
      }));
    };
    round();
  };

  $$('.seg [role=tab]', el).forEach((t) => (t.onclick = () => {
    $$('.seg [role=tab]', el).forEach((x) => x.setAttribute('aria-selected', x === t));
    sfx.pop();
    openTab(t.dataset.tab);
  }));
  // 따라 연주(차례 기억하기)는 예전 퀴즈 화면에서 옮겨 왔어요
  const games = quizGames(body);
  // 숫자 기차: 차례대로 달린 칸에서 빠진 수를 찾아요. 틀리면 앞에서부터 같이 세어 봐요.
  // 0단계: 다섯까지, 빈칸은 맨 뒤 / 1단계: 열까지, 가운데도 비어요 / 2단계: 거꾸로 세기도 나와요
  const order = () => {
    let solved = 0, last = 0, turn = 0;
    const step = skill('order', 2);
    const stage = tripStage(body);
    const chant = (cars, seq, upTo, wait) => {
      const my = ++turn;
      const go = (i) => {
        if (my !== turn || !cars[0].isConnected) return;
        cars.forEach((c, k) => c.classList.toggle('is-lit', k === i));
        if (i === upTo) return; // 빈칸에 불을 켜 둔 채 기다려요
        if (seq[i] !== null) say([ko(NUMBERS[seq[i] - 1].native)]);
        setTimeout(() => go(i + 1), 850);
      };
      setTimeout(() => go(0), wait);
    };
    const round = () => {
      const at = solved ? step.level() : 0; // 첫 문제는 늘 쉽게
      const back = at >= 2 && Math.random() < 0.4;
      let seq, hole, x, guard = 0;
      do {
        const from = 1 + Math.floor(Math.random() * (at ? 7 : 2));
        seq = [0, 1, 2, 3].map((i) => from + i);
        if (back) seq.reverse();
        hole = at ? 1 + Math.floor(Math.random() * 3) : 3;
        x = seq[hole];
      } while (x === last && ++guard < 8);
      last = x;
      const near = NUMBERS.filter((o) => !seq.includes(o.n)).sort((a, b) => Math.abs(a.n - x) - Math.abs(b.n - x)).slice(0, 4);
      const opts = shuffle([NUMBERS[x - 1], ...shuffle(near).slice(0, 2)]);
      const crew = OPEN(), friend = crew[Math.floor(Math.random() * crew.length)];
      const q = back ? ['거꾸로 세어요. 빈칸은 몇일까요?', 'Count down. Which number is missing?'] : ['빈칸에는 어떤 수가 올까요?', 'Which number is missing?'];
      stage.slot.innerHTML = `
        <div class="who-body train-body">
          <p class="quiz-q">${bilingual(...q)}</p>
          <div class="train" role="img" aria-label="${seq.map((n, i) => (i === hole ? '빈칸' : n)).join(', ')}">
            <span class="train-friend">${art(friend, { noShadow: true })}</span>
            ${seq.map((n, i) => `<span class="train-car${i === hole ? ' is-hole' : ''}"><b>${i === hole ? '?' : n}</b></span>`).join('')}
          </div>
          <div class="options">${opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt-num">${o.n}</span><span class="opt-word opt-word--ko" lang="ko">${o.native}</span></button>`).join('')}</div>
        </div>`;
      say([ko(q[0]), en(q[1])]);
      const cars = $$('.train-car', body);
      const prev = NUMBERS[seq[hole - 1] - 1], num = NUMBERS[x - 1];
      let locked = false, missed = false;
      $$('.opt', body).forEach((b) => (b.onclick = () => {
        if (locked) return;
        if (opts[+b.dataset.i] === num) {
          locked = true; solved++; turn++; step.done(missed);
          cars.forEach((c) => c.classList.remove('is-lit'));
          b.classList.add('is-right');
          b.insertAdjacentHTML('beforeend', `<span class="opt-mark">${ICON.check}</span>`);
          cars[hole].classList.replace('is-hole', 'is-filled');
          $('b', cars[hole]).textContent = x;
          $('.train', body).classList.add('is-going');
          sfx.correct(); store.addStars(1);
          say([ko(back ? `거꾸로 ${prev.native}, ${num.native}!` : `${prev.native} 다음은 ${num.native}!`), en(`${prev.en}, ${num.en}!`)]);
          stage.win(round, 2900);
        } else {
          missed = true;
          b.classList.add('is-wrong'); b.disabled = true; sfx.wrong();
          say([ko('앞에서부터 같이 세어 봐요!'), en("Let's count together!")]);
          chant(cars, seq.map((n, i) => (i === hole ? null : n)), hole, 3000);
        }
      }));
    };
    round();
  };

  const tabs = { cards, count, more, order, math, band: games.band };
  const openTab = (name) => { tabGen++; stopAll(); games.leave(); body.classList.toggle('quiz-body', name === 'band'); tabs[name](); };
  openTab('cards');
  el._cleanup = games.leave;
  return el;
};

// 5) 퀴즈 놀이(낱말 퀴즈 · 짝 맞추기 · 따라 연주)
// 첫 화면의 퀴즈 메뉴는 없어졌어요: 낱말 퀴즈와 짝 맞추기는 한글 놀이, 따라 연주는 숫자 놀이의 탭이에요.
// 이 화면은 '짧은 모험'의 첫 단계(낱말 두 개)로만 열려요. 옛 주소 #/quiz는 한글 놀이의 낱말 퀴즈로 가요.
screens.quiz = () => {
  const guided = adventurePhase === 'quiz';
  const el = h(`<section class="screen quiz">
    ${header(guided ? '짧은 모험' : '낱말 퀴즈', guided ? 'Little adventure' : 'Word quiz', '#F2A516')}
    ${guided ? `<p class="adventure-progress">${bilingual('1 / 2 · 그림 두 개 찾기', '1 / 2 · Find two pictures')}</p>` : ''}
    <div class="quiz-body"></div>
  </section>`);
  const games = quizGames($('.quiz-body', el), guided);
  games.word();
  el._cleanup = games.leave;
  return el;
};

// body 안에서 세 놀이를 열어요. 다른 탭으로 갈 때는 leave()로 예약된 동작과 연주를 멈춰요.
function quizGames(body, guided = false) {
  const ROUND = guided ? 2 : 5; // 모험은 두 낱말만, 자유 놀이는 한 판 다섯 문제
  const pool = quizPool(isTruck(), OPEN().map((x) => x.id));
  let qs, n, got, learned, stage;
  let alive = 0; // 탭을 바꾸면 이전 놀이의 예약된 동작은 취소

  const makeQ = (item) => {
    const box = boxOf(item);
    const kinds = box >= 1 ? ['listen-ko', 'listen-en', 'listen-en'] : ['listen-ko', 'listen-ko', 'listen-en'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    const count = box >= 2 ? 3 : 2; // 만 4세는 2장부터, 익숙해지면 3장으로
    const others = shuffle(pool.filter((p) => p.en !== item.en && p.pic !== item.pic && p.ko !== item.ko)).slice(0, count - 1);
    return { item, kind, options: shuffle([item, ...others]).map((o) => ({ ...o, right: o === item })) };
  };
  const start = () => {
    if (guided) {
      const warm = pool.find((item) => boxOf(item) >= 1) || (isTruck() ? pool[0] : pool.find((item) => item.pic === 'dino:trex')) || pool[0];
      const fresh = pickRound(pool.filter((item) => boxOf(item) < 0 && item !== warm), 1)[0] ||
        pickRound(pool.filter((item) => item !== warm), 1)[0];
      qs = [warm, fresh].map(makeQ);
    } else qs = pickRound(pool, ROUND).map(makeQ);
    n = 0; got = 0; learned = [];
    stage = tripStage(body, { len: ROUND });
    ask();
  };

  const ask = () => {
    const { item, kind, options } = qs[n];
    const visual = !store.get().sound;
    const audio = kind === 'listen-en' ? [en(item.en)] : [ko(item.ko)];
    const question = visual ? bilingual('같은 그림을 찾아요', 'Find the same picture') :
      kind === 'listen-en' ? bilingual('영어를 듣고 그림을 골라요', 'Listen in English and pick') :
        bilingual('잘 듣고 그림을 골라요', 'Listen and pick the picture');
    stage.set(n);
    stage.slot.innerHTML = `
      <p class="quiz-q">${question}</p>
      <div class="quiz-prompt">${visual
        ? `<div class="listen-visual-clue"><span role="img" aria-label="${item.ko}">${pic(item.pic, 'quiz-pic quiz-pic--sm')}</span>${soundChoice()}</div>`
        : `<button class="listen ${kind === 'listen-en' ? 'listen--en' : ''}" data-replay aria-label="다시 듣기">${ICON.speaker}</button>`}</div>
      <div class="options options--pic ${options.length === 2 ? 'options--2' : ''}">
        ${options.map((o, i) => `<button class="opt" data-i="${i}" aria-label="${o.ko}">${pic(o.pic)}</button>`).join('')}
      </div>
      <p class="quiz-feedback" aria-live="polite"></p>`;
    if (!visual) { say(audio); $('[data-replay]', body).onclick = () => say(audio); }
    else enableListening(body, ask);
    const feedback = $('.quiz-feedback', body);

    let misses = 0;
    let locked = false;
    const advance = (ms, ok = true) => {
      const my = alive;
      stage.set(n + 1, ok); // 문제를 마칠 때마다 친구가 한 걸음 (스스로 맞힌 문제만 별)
      if (!guided) { setTimeout(() => my === alive && nextQ(), ms); return; }
      // 모험은 안내를 읽은 뒤 아이가 다음을 눌러요. 빨리 해야 할 이유가 없어요.
      stage.slot.insertAdjacentHTML('beforeend', `<div class="adventure-actions"><button type="button" class="btn-pill" data-adventure-advance>
        ${bilingual(n + 1 < ROUND ? '다음 그림' : '계속 놀기', n + 1 < ROUND ? 'Next picture' : 'Keep playing')}${ICON.next}
      </button></div>`);
      const next = $('[data-adventure-advance]', body);
      next.onclick = () => { if (my !== alive || next.disabled) return; next.disabled = true; nextQ(); };
      next.focus();
    };
    const markRight = (b, cls) => {
      b.classList.add(cls);
      b.insertAdjacentHTML('beforeend', `<span class="opt-mark">${ICON.check}</span>`);
    };
    $$('.opt', body).forEach((b) => (b.onclick = () => {
      if (locked) return;
      const o = options[+b.dataset.i];
      if (o.right) {
        locked = true;
        const enable = $('[data-enable-sound]', body);
        if (enable) enable.disabled = true;
        got++;
        markRight(b, 'is-right');
        sfx.correct();
        store.addStars(1);
        if (!visual) {
          const box = record(item, misses ? 'hinted' : 'right');
          if (box >= MASTERED_BOX) learned.push(item);
        }
        // 노력과 방법을 칭찬해요 (능력 칭찬 대신: self-efficacy-builder-sequence)
        const praise = misses
          ? ['힌트를 잘 활용했어요!', 'You used the hint well!']
          : visual ? ['그림을 잘 살펴봤어요!', 'You looked closely!']
          : ['끝까지 잘 들었어요!', 'You listened carefully!'];
        feedback.innerHTML = bilingual(praise[0], praise[1]);
        feedback.className = 'quiz-feedback is-good';
        say([ko(praise[0]), ko(item.ko), en(item.en)]);
        advance(2300);
        return;
      }
      misses++;
      b.classList.add('is-wrong');
      b.disabled = true;
      sfx.wrong();
      if (misses === 1) {
        feedback.innerHTML = visual ? bilingual('그림을 한 번 더 살펴봐요', 'Look at the picture again') :
          bilingual('다시 들어 봐요', 'Listen again');
        feedback.className = 'quiz-feedback is-hint';
        if (!visual) say([ko('괜찮아요, 힌트를 줄게요'), ...audio]);
        return;
      }
      // 마지막 단계: 정답을 보여 주고 같이 따라 말하기 (그냥 넘어가지 않기)
      locked = true;
      const enable = $('[data-enable-sound]', body);
      if (enable) enable.disabled = true;
      const rightBtn = $$('.opt', body).find((x) => options[+x.dataset.i].right);
      markRight(rightBtn, 'is-reveal');
      if (!visual) record(item, 'wrong');
      feedback.innerHTML = bilingual(`정답은 ${item.ko}, ${item.en}! 같이 말해 봐요`, `It is ${item.en}. Say it with me!`);
      feedback.className = 'quiz-feedback is-reveal';
      say([ko(`정답은 ${ieyo(item.ko)}. 같이 말해 봐요.`), ko(item.ko), en(item.en)]);
      advance(3600, false);
    }));
  };
  const nextQ = () => {
    n++;
    if (n < ROUND) return ask();
    if (guided) {
      const friend = OPEN()[0];
      const label = isTruck() ? ['중장비와 일하러 가요', 'Work with a truck'] : ['친구를 돌보러 가요', 'Care for a friend'];
      stage.finish(`<div class="quiz-end"><div class="end-art">${art(friend, { label: friend.ko })}</div>
        <p class="end-title">${bilingual('그림 놀이를 마쳤어요!', 'Picture play is done!')}</p>
        <div class="adventure-actions"><button type="button" class="btn-pill" data-adventure-grow>${bilingual(...label)}${ICON.next}</button>
        <a class="btn-pill btn-pill--ghost" href="#/">${bilingual('오늘은 여기까지', 'Done for now')}</a></div>
      </div>`);
      const next = $('[data-adventure-grow]', body);
      next.onclick = () => { adventurePhase = 'grow'; location.hash = '#/grow'; };
      next.focus();
      say([ko(label[0]), en(label[1])]);
      return;
    }
    const ending = alive;
    setTimeout(() => ending === alive && flushCelebration(), 1800);
    sfx.fanfare();
    const d = DINOS[Math.floor(Math.random() * openCount())];
    const total = pool.length;
    const done = masteredCount(pool);
    setTimeout(() => ending === alive && confetti(), 250); stage.finish(`<div class="quiz-end">
      <div class="end-art">${mascotSVG(d)}</div>
      <p class="end-title">${bilingual(`${got}문제를 맞혔어요! 끝까지 잘했어요`, `You got ${got} right!`)}</p>
      ${learned.length ? `<div class="end-learned"><p>${bilingual('오늘 잘 익힌 낱말', 'Words you know well')}</p>
        <ul>${learned.map((w) => `<li>${pic(w.pic)}<span lang="ko">${w.ko}</span><span lang="en">${w.en}</span></li>`).join('')}</ul></div>` : ''}
      <div class="end-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}" aria-label="다 익힌 낱말">
        <span style="--p:${(done / total) * 100}%"></span>
      </div>
      <p class="end-progress-text">${bilingual(`다 익힌 낱말 ${done} / ${total}`, `${done} of ${total} words learned`)}</p>
      <div class="end-actions">
        <button class="btn-pill" data-again>${ICON.again}${bilingual('다시 하기', 'Play again')}</button>
        <a class="btn-pill btn-pill--ghost" href="#/">${ICON.back}${bilingual('처음으로', 'Home')}</a>
      </div></div>`);
    say([ko(`${got}문제를 맞혔어요! 끝까지 잘했어요.`), en('Well done!')]);
    $('[data-again]', body).onclick = start;
  };

  // 짝 맞추기: 그림+한국어 카드와 영어 카드를 뒤집어 짝을 찾아요 (기억력 + 두 언어 연결)
  const match = () => {
    const my = ++alive;
    // 만 4세: 카드 6장에서 시작해요. 6번 안에 다 찾으면 다음부터 8장, 8장이 어려우면(12번 넘게) 다시 6장.
    // 카드가 작아지는 휴대폰에서는 늘 6장이에요.
    const roomy = Math.min(innerWidth, innerHeight) >= 600;
    const PAIRS = roomy && store.get().matchPairs === 4 ? 4 : 3;
    // 같은 그림이 두 짝에 나오지 않게 그림마다 하나만 골라요
    const seen = new Set();
    const words = shuffle(pool.filter((w) => w.pic.startsWith('dino:') || w.pic.startsWith('truck:') || HANGUL_T().some((x) => x.word === w.ko)))
      .filter((w) => !seen.has(w.pic) && !seen.has(w.ko) && seen.add(w.pic).add(w.ko)).slice(0, PAIRS);
    const cards = shuffle(words.flatMap((w, k) => [{ k, side: 'ko', w }, { k, side: 'en', w }]));
    let open = [], found = 0, tries = 0, busy = false, misses = 0;
    body.innerHTML = `
      <p class="quiz-q">${bilingual('같은 그림 두 장을 찾아요', 'Find the same pictures')}</p>
      <div class="match-grid match-grid--${PAIRS}">${cards.map((c, i) => `
        <button class="mcard" data-i="${i}" aria-label="${i + 1}번 카드">
          <span class="mcard-in">
            <span class="mcard-back" aria-hidden="true">${ICON.star}</span>
            <span class="mcard-face mcard-face--${c.side}">${c.side === 'ko'
              ? `${pic(c.w.pic, 'mcard-pic')}<span lang="ko" class="mcard-label">${c.w.ko}</span>`
              : `${pic(c.w.pic, 'mcard-pic')}<span lang="en" class="mcard-label">${c.w.en}</span>`}</span>
          </span>
        </button>`).join('')}</div>
      <p class="match-status" aria-live="polite">${bilingual(`찾은 짝 0 / ${PAIRS}`, `0 of ${PAIRS} pairs`)}</p>`;
    say([ko('같은 그림 두 장을 찾아요'), en('Find the pairs!')]);
    const status = $('.match-status', body);
    $$('.mcard', body).forEach((b) => (b.onclick = () => {
      const c = cards[+b.dataset.i];
      if (busy || b.classList.contains('is-open')) return;
      body.querySelector('.is-clue')?.classList.remove('is-clue');
      if (misses >= 2 && !open.length) {
        const other = cards.findIndex((card, i) => card.k === c.k && i !== +b.dataset.i);
        $('.mcard[data-i="' + other + '"]', body).classList.add('is-clue');
      }
      b.classList.add('is-open');
      b.setAttribute('aria-label', c.side === 'ko' ? c.w.ko : c.w.en);
      sfx.flip();
      say([c.side === 'ko' ? ko(c.w.ko) : en(c.w.en)]);
      open.push(b);
      if (open.length < 2) return;
      tries++;
      const [a, z] = open.map((x) => cards[+x.dataset.i]);
      const pair = open; open = [];
      if (a.k === z.k) {
        found++; misses = 0;
        pair.forEach((x) => { x.classList.add('is-found'); x.disabled = true; });
        setTimeout(() => { if (my === alive) { sfx.correct(); say([ko(a.w.ko), en(a.w.en)]); } }, 350);
        status.innerHTML = bilingual(`찾은 짝 ${found} / ${PAIRS}`, `${found} of ${PAIRS} pairs`);
        if (found === PAIRS) {
          store.addStars(2);
          const up = roomy && PAIRS === 3 && tries <= 6;
          if (up) store.set({ matchPairs: 4 });
          else if (PAIRS === 4 && tries > 12) store.set({ matchPairs: 3 });
          setTimeout(() => {
            if (my !== alive) return;
            sfx.fanfare();
            const d = DINOS[Math.floor(Math.random() * openCount())];
            setTimeout(() => my === alive && confetti(), 250); body.innerHTML = `<div class="quiz-end">
              <div class="end-art">${mascotSVG(d)}</div>
              <p class="end-title">${bilingual(`${tries}번 만에 짝을 다 찾았어요!`, `All pairs in ${tries} tries!`)}</p>
              <p class="end-progress-text">${up
                ? bilingual('기억력이 쑥쑥! 다음에는 네 짝을 찾아봐요', 'Next time, find 4 pairs!')
                : bilingual('끝까지 기억해 냈어요. 별 2개!', 'You kept trying. 2 stars!')}</p>
              <div class="end-actions">
                <button class="btn-pill" data-again>${ICON.again}${bilingual('다시 하기', 'Play again')}</button>
                <a class="btn-pill btn-pill--ghost" href="#/">${ICON.back}${bilingual('처음으로', 'Home')}</a>
              </div></div>`;
            say([ko('짝을 다 찾았어요!'), en('Great memory!')]);
            $('[data-again]', body).onclick = match;
            setTimeout(() => my === alive && flushCelebration(), 1800); // 이번 판에서 받은 새 스티커를 바로 보여 줘요
          }, 1600);
        }
      } else {
        busy = true;
        if (++misses >= 2) status.innerHTML = bilingual('한 장을 열면 짝이 반짝여요', 'Flip one to see its partner glow');
        setTimeout(() => {
          if (my !== alive) return;
          pair.forEach((x) => { x.classList.remove('is-open'); x.setAttribute('aria-label', `${+x.dataset.i + 1}번 카드`); });
          busy = false;
        }, 1100);
      }
    }));
  };

  let stopBand;
  const leave = () => { alive++; stopBand?.(); stopBand = null; };
  const band = () => {
    const ids = isTruck() ? ['dump', 'excavator', 'mixer'] : ['trex', 'stego', 'tri'];
    stopBand = mountBand(body, ids.map(id => art(CAST().find(x => x.id === id))), bilingual);
  };
  return { leave, word: () => { leave(); start(); }, match: () => { leave(); match(); }, band: () => { leave(); band(); } };
}

// 6) 따라 쓰기
screens.trace = () => {
  let set = 'ko', cur = 0, traceTimer;
  const name = cleanName(store.get().kidName); // 부모님이 '아이의 배움'에서 넣은 이름
  const sets = { ko: [...HANGUL_T().map((x) => x.ch), ...VOWELS.map((x) => x.ch)], en: ABC_T().map((x) => x.ch), num: NUMBERS.map((x) => String(x.n)), name: name.length > 1 ? [...name, name] : [...name] };
  const el = h(`<section class="screen trace">
    ${header('따라 쓰기', 'Writing', '#E8664A')}
    <div class="write-modes" role="group" aria-label="쓰기 방법 / Writing mode">
      <button type="button" class="chip is-on" data-write-mode="guided" aria-pressed="true">${bilingual('또박또박', 'Step by step')}</button>
      <button type="button" class="chip" data-write-mode="free" aria-pressed="false">${bilingual('자유 쓰기', 'Free writing')}</button>
      ${name ? `<button type="button" class="chip" data-write-mode="name" aria-pressed="false">${bilingual('내 이름', 'My name')}</button>` : ''}
    </div>
    <div class="guided-writing"></div>
    <div class="trace-free" hidden>
    <div class="seg" role="tablist">
      <button role="tab" aria-selected="true" data-set="ko">${bilingual('한글', 'Korean')}</button>
      <button role="tab" aria-selected="false" data-set="en">${bilingual('알파벳', 'Alphabet')}</button>
      <button role="tab" aria-selected="false" data-set="num">${bilingual('숫자', 'Numbers')}</button>
    </div>
    <div class="trace-main">
      <div class="trace-pad"><canvas class="trace-guide"></canvas><canvas class="trace-ink"></canvas><div class="trace-msg" aria-live="polite"></div></div>
      <div class="trace-tools">
        <button class="btn-pill btn-pill--ghost" data-clear>${ICON.erase}${bilingual('지우기', 'Clear')}</button>
        <button class="btn-pill" data-done>${ICON.check}${bilingual('다 썼어요', 'Done')}</button>
      </div>
    </div>
    <div class="trace-strip"></div>
    </div>
  </section>`);
  const lesson = $('.guided-writing', el), free = $('.trace-free', el);
  const cardFor = (kind, ch) => {
    if (kind === 'en') {
      const v = ABC_T().find(x => x.ch === ch);
      return { ko: v.ko, en: v.word, pic: pic(v.pic), sounds: [en(ch), ko(v.ko), en(v.word)] };
    }
    if (kind === 'num') {
      const v = NUMBERS.find(x => String(x.n) === ch);
      return { ko: v.native, en: v.en, pic: pic('🔢'), sounds: [ko(v.native), en(v.en)] };
    }
    const v = [...HANGUL_T(), ...VOWELS].find(x => x.ch === ch);
    const [word, english, icon] = v ? [v.word, v.en, v.pic] : SYLLABLE_WORDS[ch];
    return { ko: word, en: english, pic: pic(icon), sounds: [ko(v?.name || ch), ko(word), en(english)] };
  };
  const coach = mountGuidedWriting(lesson, { bi: bilingual, cardFor, pronounce: (kind, ch) => say(cardFor(kind, ch).sounds), store, sfx, reduced });
  $$('[data-write-mode]', el).forEach(b => { b.onclick = () => {
    const guided = b.dataset.writeMode === 'guided';
    $$('[data-write-mode]', el).forEach(x => { x.setAttribute('aria-pressed', x === b); x.classList.toggle('is-on', x === b); });
    clearTimeout(traceTimer);
    lesson.hidden = !guided; free.hidden = guided;
    if (guided) drawing = null;
    else {
      coach.hide();
      const mine = b.dataset.writeMode === 'name';
      $('.seg', free).hidden = mine;
      if (mine !== (set === 'name')) { set = mine ? 'name' : $('.seg [aria-selected=true]', free).dataset.set; cur = 0; strip(); drawGuide(); clearInk(); }
      if (mine) say([/[가-힣]/.test(name) ? ko(name) : en(name)]);
    }
    sfx.pop();
  }; });
  const pad = $('.trace-pad', el);
  const guide = $('.trace-guide', el);
  const ink = $('.trace-ink', el);
  const msg = $('.trace-msg', el);
  const gctx = guide.getContext('2d');
  const ictx = ink.getContext('2d');
  let W = 0, H = 0, dpr = 1, brush = 30;

  const FAMILY = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  // 글자의 실제 모양 크기를 재서, 판의 가운데에 크게 놓이도록 글꼴 크기와 위치를 계산
  const place = (ctx) => {
    const ch = sets[set][cur];
    const weight = set === 'ko' || set === 'name' ? 700 : 800;
    ctx.font = `${weight} 100px ${FAMILY}`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const m = ctx.measureText(ch);
    const L = m.actualBoundingBoxLeft, R = m.actualBoundingBoxRight;
    const A = m.actualBoundingBoxAscent, D = m.actualBoundingBoxDescent;
    const k = Math.min((H * 0.7) / (A + D), (W * 0.7) / (R + L));
    ctx.font = `${weight} ${100 * k}px ${FAMILY}`;
    return [ch, W / 2 - ((R - L) * k) / 2, H / 2 - ((D - A) * k) / 2];
  };
  const drawGuide = () => {
    if (!W || !H) return;
    gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gctx.clearRect(0, 0, W, H);
    const [ch, gx, gy] = place(gctx);
    gctx.fillStyle = '#E4E9EE';
    gctx.fillText(ch, gx, gy);
    gctx.setLineDash([8, 10]); gctx.lineWidth = 3; gctx.strokeStyle = '#AEB9C4';
    gctx.strokeText(ch, gx, gy);
    gctx.setLineDash([]);
  };
  // 이름 전체를 쓸 때는 글자가 작아지니 붓도 가늘게
  const pen = () => { const n = sets[set][cur].length; return n > 1 && set === 'name' ? Math.max(12, Math.min(brush, (W * 0.08) / n)) : brush; };
  const inkColor = () => (set === 'en' ? '#7C5CFF' : set === 'num' ? '#2FA36B' : '#FF6B35');
  const clearInk = () => { ictx.setTransform(dpr, 0, 0, dpr, 0, 0); ictx.clearRect(0, 0, W, H); msg.textContent = ''; msg.className = 'trace-msg'; };
  const resize = () => {
    const r = pad.getBoundingClientRect();
    if (!r.width) return;
    if (r.width === W && r.height === H) return;
    // 태블릿을 돌려도 쓴 글씨가 지워지지 않게: 옛 그림을 옮겨 두었다가 새 크기에 맞춰 다시 그려요
    const keep = W && H ? document.createElement('canvas') : null;
    if (keep) { keep.width = ink.width; keep.height = ink.height; keep.getContext('2d').drawImage(ink, 0, 0); }
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    [guide, ink].forEach((c) => { c.width = W * dpr; c.height = H * dpr; });
    brush = Math.max(18, H * 0.075);
    drawGuide();
    if (keep) { ictx.setTransform(1, 0, 0, 1, 0, 0); ictx.drawImage(keep, 0, 0, ink.width, ink.height); ictx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    else clearInk();
  };
  const strip = () => {
    $('.trace-strip', el).innerHTML = sets[set].map((ch, i) =>
      `<button class="chip ${i === cur ? 'is-on' : ''} ${store.get().traced.includes(ch) ? 'is-done' : ''}" data-i="${i}" lang="${set === 'en' ? 'en' : 'ko'}" aria-pressed="${i === cur}">${ch}</button>`).join('');
    $$('.trace-strip .chip', el).forEach((b) => (b.onclick = () => { clearTimeout(traceTimer); cur = +b.dataset.i; sfx.pop(); strip(); drawGuide(); clearInk(); say([set === 'name' ? (/[가-힣]/.test(name) ? ko : en)(sets.name[cur]) : set === 'ko' ? ko([...HANGUL_T(), ...VOWELS][cur].name) : set === 'num' ? ko(NUMBERS[cur].native) : en(ABC_T()[cur].ch)]); }));
  };

  // 손가락으로 그리기
  // 한 손가락만 그려요: 손바닥이나 두 번째 손가락이 닿아도 손가락 사이에 선이 생기지 않게
  let drawing = null, last = null;
  ink.addEventListener('pointerdown', (e) => {
    if (drawing != null) return;
    drawing = e.pointerId; ink.setPointerCapture(e.pointerId);
    const r = ink.getBoundingClientRect();
    last = [e.clientX - r.left, e.clientY - r.top];
    ictx.fillStyle = inkColor();
    ictx.beginPath(); ictx.arc(last[0], last[1], pen() / 2, 0, Math.PI * 2); ictx.fill();
  });
  ink.addEventListener('pointermove', (e) => {
    if (e.pointerId !== drawing) return;
    const r = ink.getBoundingClientRect();
    const p = [e.clientX - r.left, e.clientY - r.top];
    ictx.strokeStyle = inkColor();
    ictx.lineWidth = pen(); ictx.lineCap = 'round'; ictx.lineJoin = 'round';
    ictx.beginPath(); ictx.moveTo(...last); ictx.lineTo(...p); ictx.stroke();
    last = p;
  });
  const stop = (e) => { if (e.pointerId === drawing) drawing = null; };
  ink.addEventListener('pointerup', stop);
  ink.addEventListener('pointercancel', stop);
  ink.addEventListener('lostpointercapture', stop);

  // 얼마나 잘 따라 썼는지: 글자를 덮은 비율(coverage)과 글자 밖으로 나간 정도(precision)
  const score = () => {
    const w = ink.width, hh = ink.height;
    const layer = (pad) => {
      const c = document.createElement('canvas'); c.width = w; c.height = hh;
      const x = c.getContext('2d');
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const [ch, gx, gy] = place(x);
      x.lineJoin = 'round';
      x.fillText(ch, gx, gy);
      if (pad) { x.lineWidth = pad; x.strokeText(ch, gx, gy); }
      return x.getImageData(0, 0, w, hh).data;
    };
    const g = layer(0);              // 글자 모양
    const nd = layer(pen() * 1.6);   // 글자 주변(조금 벗어나도 인정)
    const id = ictx.getImageData(0, 0, w, hh).data;
    let glyph = 0, covered = 0, painted = 0, inside = 0;
    const step = 4 * Math.round(4 * dpr);
    for (let i = 3; i < id.length; i += step) {
      const isGlyph = g[i] > 128;
      const isInk = id[i] > 40;
      if (isGlyph) { glyph++; if (isInk) covered++; }
      if (isInk) { painted++; if (nd[i] > 40) inside++; }
    }
    return { coverage: glyph ? covered / glyph : 0, precision: painted ? inside / painted : 0, painted };
  };

  $('[data-clear]', el).onclick = () => { clearTimeout(traceTimer); sfx.pop(); clearInk(); };
  $('[data-done]', el).onclick = () => {
    const { coverage, precision, painted } = score();
    if (!painted) { msg.innerHTML = bilingual('손가락으로 글자를 따라 써 봐요', 'Trace the letter with your finger'); msg.className = 'trace-msg is-show'; return; }
    if (coverage > 0.35 && precision > 0.45) { // 만 4세 손힘에 맞춰 너그럽게
      sfx.correct();
      const ch = sets[set][cur];
      store.addUnique('traced', ch, 1);
      const whole = set === 'name' && cur === sets.name.length - 1;
      msg.innerHTML = whole ? bilingual('내 이름을 썼어요!', 'You wrote your name!') : bilingual('와, 멋지게 썼어요!', 'Wow, well done!');
      msg.className = 'trace-msg is-show is-good';
      if (whole) { confetti(); sfx.fanfare(); say([ko('내 이름을 썼어요!'), en('You wrote your name!')]); }
      else say([ko('와, 멋지게 썼어요!'), en('Well done!')]);
      clearTimeout(traceTimer);
      traceTimer = setTimeout(() => { cur = (cur + 1) % sets[set].length; strip(); drawGuide(); clearInk(); }, whole ? 3200 : 1600);
    } else {
      sfx.wrong();
      msg.innerHTML = bilingual('조금만 더 선을 따라가 볼까요?', 'Follow the lines a little more');
      msg.className = 'trace-msg is-show';
      say([ko('조금만 더 선을 따라가 볼까요?')]);
    }
  };
  $$('.seg [role=tab]', el).forEach((t) => (t.onclick = () => {
    $$('.seg [role=tab]', el).forEach((x) => x.setAttribute('aria-selected', x === t));
    clearTimeout(traceTimer); set = t.dataset.set; cur = 0; sfx.pop(); strip(); drawGuide(); clearInk();
  }));

  strip();
  const ro = new ResizeObserver(() => resize());
  ro.observe(pad);
  document.fonts?.ready.then(() => drawGuide());
  el._cleanup = () => { ro.disconnect(); coach.dispose(); clearTimeout(traceTimer); };
  return el;
};

// 8) 아기 놀이: 글을 몰라도 되는 아주 쉬운 놀이 (만 2~5세)
// - 누르면 바로 반응해요(원인과 결과). 틀려도 꾸중 소리 없이 이름을 알려 주고 다시 해 봐요.
// - 화면 글 대신 목소리와 큰 그림으로 안내해요. 누르는 곳은 아주 커요.
screens.baby = () => {
  const el = h(`<section class="screen baby">
    ${header('아기 놀이', 'Baby play', '#E86FA0')}
    <div class="seg seg--icons" role="tablist">
      <button role="tab" aria-selected="true" data-tab="egg"><span class="seg-ico" aria-hidden="true">${isTruck() ? '📦' : glyph('🥚')}</span>${isTruck() ? bilingual('상자 열기', 'Open') : bilingual('알 깨기', 'Hatch')}</button>
      <button role="tab" aria-selected="false" data-tab="color"><span class="seg-ico" aria-hidden="true">🎨</span>${bilingual('색깔', 'Colors')}</button>
      <button role="tab" aria-selected="false" data-tab="paint"><span class="seg-ico" aria-hidden="true">🖍️</span>${bilingual('색칠 놀이', 'Coloring')}</button>
      <button role="tab" aria-selected="false" data-tab="find"><span class="seg-ico" aria-hidden="true">🔍</span>${bilingual('어디 있지?', 'Where is it?')}</button>
      <button role="tab" aria-selected="false" data-tab="next"><span class="seg-ico" aria-hidden="true">🧩</span>${bilingual('다음은 누구?', "Who's next?")}</button>
    </div>
    <div class="tab-body baby-body"></div>
  </section>`);
  const body = $('.baby-body', el);
  let alive = 0;
  const later = (fn, ms) => { const my = alive; setTimeout(() => my === alive && fn(), ms); };
  const hop = (x) => { x.classList.remove('is-hop'); void x.offsetWidth; x.classList.add('is-hop'); };

  // 알 깨기: 세 번 콕콕 누르면 아기 공룡이 나와요
  const egg = () => {
    alive++;
    let taps = 0;
    const friends = EGG_FRIENDS();
    const d = friends[Math.floor(Math.random() * friends.length)];
    body.innerHTML = `
      <div class="egg-stage">
        <button class="egg${isTruck() ? ' egg--box' : ''}" aria-label="${isTruck() ? '상자를 콕 눌러요 (Tap the box)' : '알을 콕 눌러요 (Tap the egg)'}">
          <svg viewBox="0 0 200 240" aria-hidden="true">
            <ellipse cx="100" cy="226" rx="70" ry="9" fill="#1F2D3A" opacity=".12"/>
            ${isTruck()
              ? `<path class="egg-shell" d="M24 70 L176 70 L176 216 Q176 222 170 222 L30 222 Q24 222 24 216 Z" fill="#EBC793" stroke="#C99A5E" stroke-width="5" stroke-linejoin="round"/>
                 <path d="M24 70 L44 34 L196 34 L176 70 Z" fill="#F3D6A8" stroke="#C99A5E" stroke-width="5" stroke-linejoin="round"/>
                 <rect x="86" y="70" width="28" height="152" fill="${d.color}" opacity=".6"/><path d="M98 34 L126 34 L114 70 L86 70 Z" fill="${d.color}" opacity=".6"/>`
              : eggArt(d.color)}
            <path d="M60 120 h14" opacity=".0"/>
            <path class="crack crack-1" d="M96 40 l10 18 l-12 14 l12 16" fill="none" stroke="#8C6A57" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            <path class="crack crack-2" d="M40 140 l22 -6 l12 14 l20 -10 l18 12 l22 -10 l20 8 l24 -6" fill="none" stroke="#8C6A57" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <div class="egg-baby" aria-live="polite"></div>
      </div>
      <div class="baby-dots" aria-hidden="true"><i></i><i></i><i></i></div>`;
    say(isTruck() ? [ko('상자를 콕콕 눌러 봐요!'), en('Tap the box!')] : [ko('알을 콕콕 눌러 봐요!'), en('Tap the egg!')]);
    const btn = $('.egg', body);
    btn.onclick = () => {
      if (taps >= 3) return;
      taps++;
      $$('.baby-dots i', body)[taps - 1].classList.add('on');
      btn.classList.remove('is-wobble'); void btn.offsetWidth; btn.classList.add('is-wobble');
      btn.dataset.stage = taps;
      if (taps < 3) { sfx.tap(taps * 2); say([ko(taps === 1 ? '콕!' : '콕콕!')]); return; }
      sfx.fanfare();
      btn.classList.add('is-hatched');
      hatchBurst($('.egg-stage', body), isTruck() ? 'truck' : 'dino');
      const out = $('.egg-baby', body);
      out.innerHTML = `${art(d, { label: d.ko })}<p class="baby-name">${bilingual(d.ko, d.en)}</p>`;
      out.classList.add('is-out');
      store.addStars(1);
      say([ko(`짠! ${d.ko}!`), en(d.en)]);
      out.onclick = () => { if (isTruck()) sfx.engine(); else sfx.stomp(); hop(out); say([ko(d.ko), en(d.en)]); };
      later(() => {
        body.insertAdjacentHTML('beforeend', `<button class="btn-pill baby-again" data-again><span aria-hidden="true">${isTruck() ? '📦' : glyph('🥚')}</span>${bilingual('또 할래요', 'Again')}</button>`);
        $('[data-again]', body).onclick = egg;
      }, 1800);
    };
  };

  // 색깔: 큰 색 동그라미를 누르면 그 색 공룡이 나와요
  const COLORS = [
    { ko: '빨강', en: 'red', hex: '#E8553B', type: 'theropod', truck: 'dump' },
    { ko: '주황', en: 'orange', hex: '#F39A3D', type: 'hadro', truck: 'bulldozer' },
    { ko: '노랑', en: 'yellow', hex: '#F7C531', type: 'stego', truck: 'excavator' },
    { ko: '초록', en: 'green', hex: '#4CB860', type: 'sauropod', truck: 'loader' },
    { ko: '파랑', en: 'blue', hex: '#3D8FE0', type: 'ceratops', truck: 'mixer' },
    { ko: '보라', en: 'purple', hex: '#8A63F0', type: 'ptero', truck: 'tow' },
    { ko: '분홍', en: 'pink', hex: '#F07AAE', type: 'ankylo', truck: 'ladder' },
    { ko: '갈색', en: 'brown', hex: '#A0703F', type: 'mammal', truck: 'grader' },
    { ko: '검정', en: 'black', hex: '#4A4A55', type: 'pachy', truck: 'roller' },
    { ko: '하양', en: 'white', hex: '#F4F1EA', type: 'plesio', truck: 'crane' },
  ];
  const eunK = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c % 28 ? '은' : '는'); };
  // 첫 질문은 아이가 직접 눌러 본 두 색만. 새 색을 배우면 보기가 세 개까지 넓어져요.
  const color = () => {
    alive++;
    const gen = alive;
    const tried = new Set();
    let ask = null, phase = 'explore', previous = null;
    body.innerHTML = `
      <div class="color-show" aria-live="polite"><p class="color-hint">${bilingual('두 가지 색을 눌러 봐요', 'Tap two different colors')}</p></div>
      <div class="color-row">${COLORS.map((c, i) => `<button class="color-dot" data-i="${i}" style="--c:${c.hex}" aria-label="${c.ko}, ${c.en}"></button>`).join('')}</div>`;
    say([ko('두 가지 색을 눌러 봐요'), en('Tap two different colors!')]);
    const show = $('.color-show', body);
    const buttons = $$('.color-dot', body);
    const artOf = (c) => `<div class="color-dino">${isTruck() ? vehicleSVG(c.truck, { color: c.hex, accent: '#FFF3D6', label: `${c.ko} 중장비` }) : dinoSVG(c.type, { color: c.hex, accent: '#FFF3D6', label: c.ko })}</div>`;
    const askSay = () => say([ko(`${eunK(ask.ko)} 어디 있지?`), en(`Where is ${ask.en}?`)]);
    const explore = () => {
      if (gen !== alive) return;
      phase = 'explore';
      ask = null;
      buttons.forEach((b) => {
        b.hidden = false; b.disabled = false;
        b.classList.remove('is-on', 'is-wrong');
      });
      show.innerHTML = `<p class="color-hint">${bilingual('다른 색깔도 눌러 봐요', 'Try another color')}</p>`;
    };
    const question = () => {
      if (gen !== alive) return;
      phase = 'question';
      const candidates = shuffle([...tried].filter((c) => c !== previous));
      ask = candidates[0];
      previous = ask;
      const choices = [ask, ...shuffle([...tried].filter((c) => c !== ask)).slice(0, 2)];
      buttons.forEach((b, i) => {
        b.hidden = !choices.includes(COLORS[i]); b.disabled = false;
        b.classList.remove('is-on', 'is-wrong');
      });
      const visual = !store.get().sound;
      show.innerHTML = `<p class="color-ask">${visual ? bilingual('같은 색깔을 찾아요', 'Find the same color') :
        bilingual(`${eunK(ask.ko)} 어디 있지?`, `Where is ${ask.en}?`)}</p>
        ${visual ? artOf(ask) : `<button class="listen" data-replay aria-label="다시 듣기">${ICON.speaker}</button>`}
        <button type="button" class="btn-pill btn-pill--ghost color-explore" data-color-explore>${bilingual('다른 색깔 보기', 'Explore more colors')}</button>`;
      $('[data-color-explore]', show).onclick = explore;
      if (!visual) { $('[data-replay]', show).onclick = askSay; askSay(); }
    };
    buttons.forEach((b, i) => (b.onclick = () => {
      const c = COLORS[i];
      if (phase === 'feedback' || b.hidden) return;
      if (phase === 'question') {
        if (c !== ask) {
          sfx.wrong(); b.classList.add('is-wrong'); hop(b);
          say([ko(`이건 ${ieyo(c.ko)}.`), en(c.en)]);
          return;
        }
        phase = 'feedback';
        buttons.forEach((x) => { x.disabled = true; });
        sfx.correct(); store.addStars(1);
        b.classList.add('is-on');
        show.innerHTML = `${artOf(c)}<p class="baby-name" style="--c:${c.hex}">${bilingual(`맞아요! ${c.ko}`, `Yes! ${c.en}`)}</p>`;
        hop($('.color-dino', show));
        say([ko(`맞아요! ${c.ko}!`), en(c.en)]);
        later(question, 2400);
        return;
      }
      tried.add(c);
      buttons.forEach((x) => x.classList.toggle('is-on', x === b));
      sfx.pop();
      show.innerHTML = `${artOf(c)}<p class="baby-name" style="--c:${c.hex}">${bilingual(c.ko, c.en)}</p>`;
      hop($('.color-dino', show));
      say([ko(c.ko), en(c.en)]);
      if (tried.size >= 2) {
        phase = 'feedback';
        buttons.forEach((x) => { x.disabled = true; });
        later(question, 1700);
      }
    }));
  };

  // 어디 있지?: 두 그림 중 하나 고르기 (보기 2개, 목소리로 물어봐요)
  const find = () => {
    alive++;
    let lastA = null;
    const stage = tripStage(body, { len: 3, later });
    const round = () => {
      const pool = OPEN().length > 2 ? OPEN().filter((d) => d !== lastA) : OPEN();
      const [a] = shuffle(pool);
      const b = shuffle(OPEN().filter((d) => d !== a))[0];
      lastA = a;
      const opts = shuffle([a, b]);
      stage.slot.innerHTML = `
        <button class="find-ask" data-replay aria-label="다시 듣기">${ICON.speaker}<span>${bilingual(`${a.ko} 어디 있지?`, `Where is ${isTruck() ? 'the ' + a.en.toLowerCase() : a.en}?`)}</span></button>
        <div class="find-row">${opts.map((d, i) => `<button class="find-opt" data-i="${i}" aria-label="${d.ko}">${art(d)}</button>`).join('')}</div>`;
      const ask = () => say([ko(`${a.ko} 어디 있지?`), en(`Where is ${isTruck() ? 'the ' + a.en.toLowerCase() : a.en}?`)]);
      ask();
      $('[data-replay]', body).onclick = ask;
      let done = false;
      $$('.find-opt', body).forEach((btn) => (btn.onclick = () => {
        if (done) return;
        const d = opts[+btn.dataset.i];
        hop(btn);
        if (d === a) {
          done = true;
          btn.classList.add('is-right');
          sfx.correct(); store.addStars(1);
          say([ko(`맞아요! ${a.ko}!`), en(a.en)]);
          stage.win(round, 2200);
        } else {
          // 틀려도 괜찮아요: 고른 공룡의 이름을 알려 주고 다시 찾아요 (고른 그림은 잠가서 같은 걸 또 누르지 않게)
          btn.disabled = true; btn.classList.add('is-wrong');
          sfx.pop();
          say([ko(`이건 ${ieyo(d.ko)}. 다시 찾아볼까?`)]);
        }
      }));
    };
    round();
  };

  const paint = () => {
    alive++;
    mountColoring(body, {
      truck: isTruck(),
      announce: (k, e) => say([ko(k), en(e)]),
      tick: (n = 0) => sfx.tap(n),
      celebrate: () => { store.addStars(1); sfx.fanfare(); confetti(50); },
    });
  };
  // 다음은 누구?: 되풀이되는 줄을 보고 다음 친구를 골라요. 친구마다 다른 음이 나서 귀로도 규칙을 느껴요.
  // 0단계: 가나가나 / 1단계: 가나나, 가가나 / 2단계: 가나다
  const next = () => {
    alive++;
    let solved = 0, last = '';
    const step = skill('pattern', 2);
    const stage = tripStage(body, { later });
    const round = () => {
      const at = solved ? step.level() : 0; // 첫 문제는 늘 쉽게
      const rule = shuffle([['ABAB'], ['ABBAB', 'AABAA'], ['ABCAB']][at])[0];
      const unit = { ABAB: 'AB', ABBAB: 'ABB', AABAA: 'AAB', ABCAB: 'ABC' }[rule];
      // 색만 다른 친구는 같이 내지 않아요
      const seen = new Set();
      const cast = shuffle(OPEN()).filter((d) => { const k = d.type || d.id; return !seen.has(k) && seen.add(k); });
      const names = [...cast.filter((d) => d.id !== last), ...cast.filter((d) => d.id === last)].slice(0, 3);
      last = names[0].id;
      const who = (c) => names['ABC'.indexOf(c)];
      const answer = who(unit[rule.length % unit.length]);
      const opts = shuffle(names.slice(0, unit === 'ABC' ? 3 : 2));
      stage.slot.innerHTML = `
        <button class="find-ask" data-replay aria-label="규칙 다시 보기">${ICON.speaker}<span>${bilingual('다음은 누구일까요?', 'Who comes next?')}</span></button>
        <div class="pattern" role="img" aria-label="${[...rule].map((c) => who(c).ko).join(', ')}, 빈칸">${[...rule].map((c) => `<span class="pattern-cell pattern-cell--${c}">${art(who(c), { noShadow: true })}</span>`).join('')}<span class="pattern-cell is-hole"><b>?</b></span></div>
        <div class="find-row pattern-opts pattern-opts--${opts.length}">${opts.map((d, i) => `<button class="find-opt" data-i="${i}" aria-label="${d.ko}">${art(d)}</button>`).join('')}</div>`;
      const cells = $$('.pattern-cell', body), line = $('.pattern', body);
      let turn = 0, done = false, missed = false;
      const play = (wait) => {
        const my = ++turn;
        const go = (i) => {
          if (my !== turn || !line.isConnected) return;
          cells.forEach((x, k) => x.classList.toggle('is-lit', k === i));
          if (i === rule.length) return; // 빈칸에 불을 켜 두고 기다려요
          sfx.band('ABC'.indexOf(rule[i]));
          later(() => go(i + 1), 520);
        };
        later(() => go(0), wait);
      };
      const ask = () => { say([ko('다음은 누구일까요?'), en('Who comes next?')]); play(store.get().sound ? 2600 : 500); };
      ask();
      $('[data-replay]', body).onclick = () => { if (!done) ask(); };
      $$('.find-opt', body).forEach((btn) => (btn.onclick = () => {
        if (done) return;
        const d = opts[+btn.dataset.i];
        hop(btn);
        if (d === answer) {
          done = true; solved++; turn++; step.done(missed);
          btn.classList.add('is-right');
          cells.forEach((x) => x.classList.remove('is-lit'));
          const hole = cells[rule.length];
          hole.classList.replace('is-hole', 'is-filled');
          hole.innerHTML = art(answer, { noShadow: true });
          sfx.correct(); store.addStars(1);
          say([ko(`맞아요! ${d.ko}!`), en(d.en)]);
          stage.win(round, 2600);
        } else {
          missed = true;
          btn.disabled = true; btn.classList.add('is-wrong');
          sfx.pop();
          say([ko(`이건 ${ieyo(d.ko)}. 다시 찾아볼까?`)]);
          play(2600);
        }
      }));
    };
    round();
  };

  const tabs = { egg, color, paint, find, next };
  $$('.seg [role=tab]', el).forEach((t) => (t.onclick = () => {
    $$('.seg [role=tab]', el).forEach((x) => x.setAttribute('aria-selected', x === t));
    stopAll();
    sfx.pop();
    tabs[t.dataset.tab]();
  }));
  egg();
  el._cleanup = () => { alive++; }; // 떠나면 예약해 둔 다음 문제·도착 축하는 취소
  return el;
};

// 7) 스티커 모으기
// 9) 중장비: 보고 듣고(일하는 모습), '누가 할까요?' 고르기
const ieyo = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c % 28 ? '이에요' : '예요'); };
const WORK_MS = 2400;
const workTimers = new WeakMap();
const stopWork = (art) => {
  if (!art) return;
  clearTimeout(workTimers.get(art));
  workTimers.delete(art);
  art.classList.remove('is-work');
};
const work = (art) => {
  if (!art) return;
  stopWork(art);
  if (reduced()) return;
  void art.offsetWidth;
  art.classList.add('is-work');
  workTimers.set(art, setTimeout(() => stopWork(art), WORK_MS));
};
screens.trucks = () => {
  const el = h(`<section class="screen trucks">
    ${header('중장비 도감', 'Truck Book', '#E9A23B')}
    <div class="seg" role="tablist">
      <button role="tab" aria-selected="true" data-tab="look">${bilingual('중장비 보기', 'Look')}</button>
      <button role="tab" aria-selected="false" data-tab="who">${bilingual('누가 할까요?', 'Who does it?')}</button>
    </div>
    <div class="tab-body"></div>
  </section>`);
  const body = $('.tab-body', el);
  const n = openCount();
  let idx = Math.min(resume().idx?.trucks ?? 0, n - 1);

  const look = () => {
    body.innerHTML = `<div class="trucks-body"><article class="dino-card truck-card"></article></div>
      <nav class="book-strip truck-strip" role="tablist" aria-label="중장비 고르기">
        ${VEHICLES.map((v, i) => (i < n
          ? `<button class="strip-item" role="tab" data-i="${i}" aria-label="${v.ko}">${vehicleSVG(v.id, { ...v, noShadow: true, lite: true })}</button>`
          : `<button class="strip-item is-locked" data-locked aria-label="아직 못 만난 친구 (별을 모으면 만나요)">${vehicleSVG(v.id, { ...v, noShadow: true, silhouette: true })}<span class="lock-q" aria-hidden="true">?</span></button>`)).join('')}
      </nav>`;
    const card = $('.truck-card', body);
    let line = 0;
    const render = () => {
      stopWork($('.card-art', card));
      const v = VEHICLES[idx];
      saveIdx('trucks', idx);
      const lines = jobLines(v);
      card.style.setProperty('--tone', v.color);
      card.innerHTML = `
        <button class="card-art" aria-label="${v.ko} 일하는 모습 보기">${vehicleSVG(v.id, { ...v, label: v.ko })}</button>
        <div class="card-info">
          <h2 class="name">
            <button class="say say--ko" data-say="ko"><span lang="ko">${v.ko}</span>${ICON.speaker}</button>
            <button class="say say--en" data-say="en"><span lang="en">${v.en}</span>${ICON.speaker}</button>
          </h2>
          <p class="fact-text" aria-live="polite">${bilingual(lines[line].ko, lines[line].en)}</p>
          <button class="btn-pill work-btn" data-work><span aria-hidden="true">🔧</span>${bilingual('일해요!', 'Go to work!')}</button>
        </div>`;
      $$('.strip-item', body).forEach((b, i) => b.setAttribute('aria-selected', i === idx));
      let first = true;
      const go = () => {
        sfx.engine(); work($('.card-art', card));
        const l = lines[line];
        say(first ? [ko(`부릉부릉! 나는 ${ieyo(v.ko)}.`), ko(l.ko), en(l.en)] : [ko(l.ko), en(l.en)]);
        first = false;
        line = (line + 1) % lines.length;
        $('.fact-text', card).innerHTML = bilingual(lines[line].ko, lines[line].en);
      };
      $('.card-art', card).onclick = go;
      $('[data-work]', card).onclick = go;
      $('[data-say=ko]', card).onclick = () => say([ko(v.ko)]);
      $('[data-say=en]', card).onclick = () => say([en(v.en)]);
    };
    $$('.strip-item[data-i]', body).forEach((b) => (b.onclick = () => { idx = +b.dataset.i; line = 0; sfx.pop(); render(); }));
    $$('.strip-item[data-locked]', body).forEach((b) => (b.onclick = () => lockedNudge(b)));
    render();
  };

  const who = () => {
    let lastV = null;
    const stage = tripStage(body);
    const round = () => {
      const pool = OPEN();
      const fresh = pool.length > 1 ? pool.filter((o) => o !== lastV) : pool;
      const v = fresh[Math.floor(Math.random() * fresh.length)];
      lastV = v;
      const opts = shuffle([v, shuffle(pool.filter((o) => o !== v))[0]]);
      stage.slot.innerHTML = `
        <div class="who-body">
          <p class="quiz-q who-q">${bilingual(v.ask, v.enAsk)}</p>
          <button class="listen" data-replay aria-label="다시 듣기">${ICON.speaker}</button>
          <div class="find-row">${opts.map((o, i) => `<button class="find-opt who-opt" data-i="${i}" aria-label="${o.ko}">${vehicleSVG(o.id, { ...o, label: o.ko })}</button>`).join('')}</div>
        </div>`;
      const ask = () => say([ko(v.ask), en(v.enAsk)]);
      ask();
      $('[data-replay]', body).onclick = ask;
      let locked = false;
      $$('.who-opt', body).forEach((b) => (b.onclick = () => {
        if (locked) return;
        const o = opts[+b.dataset.i];
        if (o === v) {
          locked = true;
          b.classList.add('is-right'); sfx.engine(); work(b); store.addStars(1);
          laterTab(() => sfx.correct(), 500);
          say([ko(`맞아요! ${ieyo(v.ko)}.`), ko(v.job), en(v.en)]);
          stage.win(round, 3400);
        } else {
          // 틀려도 꾸중 없이, 고른 중장비 이름을 알려 줘요
          b.classList.add('is-wrong'); b.disabled = true; sfx.wrong();
          say([ko(`이건 ${ieyo(o.ko)}. 다시 골라 볼까요?`)]);
        }
      }));
    };
    round();
  };

  $$('.seg [role=tab]', el).forEach((t) => (t.onclick = () => {
    $$('.seg [role=tab]', el).forEach((x) => x.setAttribute('aria-selected', x === t));
    tabGen++; stopAll();
    sfx.pop();
    t.dataset.tab === 'look' ? look() : who();
  }));
  look();
  return el;
};

// 9) 공룡 키우기 · 건물 짓기: 다마고치처럼 날마다 돌보는 놀이
// - 친구에게는 '필요한 것' 게이지가 있고, 실제 시간이 지나면 조금씩 줄어요(앱을 꺼 둬도).
// - 게이지가 낮으면 말풍선으로 부르고(배고파요! 연료가 없어요!), 공룡은 똥을 싸기도 해요.
// - 정말 필요할 때 돌봐 주면 자라는 힘이 생겨요. 꽉 찼을 때는 "배불러요!" 하고 사양해요.
// - 만 4세용이라 아프거나 떠나는 일은 없어요. 오래 못 보면 시무룩할 뿐, 돌봐 주면 금방 웃어요.
// - 다른 놀이에서 모은 별도 자라는 힘이 돼요. 기록은 기기에 저장돼요.
const GROW_STAGES = [
  { at: 0, ko: '알', en: 'Egg', short: '알', ico: '🥚', size: 0 },
  { at: 4, ko: '아기 공룡', en: 'Baby', short: '아기', ico: '🐣', size: 0.5 },
  { at: 12, ko: '꼬마 공룡', en: 'Little one', short: '꼬마', ico: '🐾', size: 0.66 },
  { at: 24, ko: '어른 공룡', en: 'Grown-up', short: '어른', ico: '🌿', size: 0.84 },
  { at: 40, ko: '공룡 왕', en: 'Dino king', short: '왕', ico: '👑', size: 1 },
];
const FLOORS = 10, PER_FLOOR = 3;
const floorOf = (pts) => Math.min(FLOORS, Math.max(0, Math.floor(pts / PER_FLOOR)));
const floorPhase = (floors) => floors === 0 ? ['🗺️', '기초 공사', 'Lay the foundation']
  : floors < 4 ? ['🧱', '낮은 층 쌓기', 'Build the lower floors']
  : floors < FLOORS - 1 ? ['🏗️', '높은 층 올리기', 'Raise the upper floors']
  : floors < FLOORS ? ['🏠', '지붕 올리기', 'Raise the roof'] : ['🚩', '건물 완성!', 'Building complete!'];
const HOUR = 3600e3;
// 필요한 것들: 시간당 줄어드는 양(decay), 돌보면 채워지는 양(gain)
const NEEDS = {
  dino: [
    { id: 'food', ico: '🍖', ko: '배부름', en: 'Food', decay: 9, call: ['배고파요!', 'I am hungry!'] },
    { id: 'clean', ico: '🫧', ko: '깨끗함', en: 'Clean', decay: 5, call: ['몸이 근질근질해요!', 'I feel dirty!'] },
    { id: 'fun', ico: '💛', ko: '기분', en: 'Happy', decay: 8, call: ['심심해요, 놀아 줘요!', 'Play with me!'] },
    { id: 'sleep', ico: '💤', ko: '기운', en: 'Energy', decay: 6, call: ['졸려요…', 'I am sleepy!'] },
  ],
  truck: [
    { id: 'fuel', ico: '⛽', ko: '연료', en: 'Fuel', decay: 3, call: ['연료가 없어요!', 'I need fuel!'] },
    { id: 'maint', ico: '🔧', ko: '정비', en: 'Repair', decay: 2, call: ['삐걱삐걱, 정비가 필요해요!', 'I need a repair!'] },
    { id: 'parts', ico: '🛞', ko: '소모품', en: 'Parts', decay: 2, call: ['타이어가 닳았어요, 새로 바꿔 줘요!', 'I need new parts!'] },
  ],
};
const LOW = 35;
const clamp = (n) => Math.max(0, Math.min(100, n));
const freshNeeds = (truck) => Object.fromEntries(NEEDS[truck ? 'truck' : 'dino'].map((n) => [n.id, 80]));
const growState = (key, truck) => {
  const g = { care: 0, start: store.get().stars, done: 0, kind: null, ...(store.get()[key] || {}) };
  if (!g.needs) { g.needs = freshNeeds(truck); g.t = Date.now(); g.born = Date.now(); g.mess = 0; }
  g.needs = Object.fromEntries(Object.entries({ ...freshNeeds(truck), ...g.needs }).filter(([k]) => k in freshNeeds(truck)));
  if (truck) { g.mess = 0; g.sleeping = false; }
  // 앱을 꺼 둔 동안 지난 시간만큼 줄어요 (최대 이틀치)
  const hrs = Math.min(48, Math.max(0, (Date.now() - (g.t || Date.now())) / HOUR));
  if (!g.sleeping) NEEDS[truck ? 'truck' : 'dino'].forEach((n) => { g.needs[n.id] = clamp(g.needs[n.id] - n.decay * hrs); });
  else g.needs.sleep = clamp(g.needs.sleep + 60 * hrs);
  if (!truck && hrs > 3 && g.mess < 3) g.mess = Math.min(3, g.mess + Math.floor(hrs / 3));
  g.t = Date.now();
  return g;
};
const growPoints = (g) => g.care + Math.max(0, store.get().stars - g.start);

screens.grow = () => {
  const guided = adventurePhase === 'grow';
  const truck = isTruck();
  const key = truck ? 'build' : 'grow';
  const NEED = NEEDS[truck ? 'truck' : 'dino'];
  let g = growState(key, truck);
  if (!g.kind) {
    const pool = truck ? VEHICLES.filter((v) => ['excavator', 'mixer', 'crane', 'dump', 'loader', 'bulldozer'].includes(v.id)) : EGG_FRIENDS();
    g.kind = pool[Math.floor(Math.random() * pool.length)].id;
  }
  if (truck && !VEHICLES.some((v) => v.id === g.kind)) g.kind = 'excavator';
  const save = () => { g.t = Date.now(); store.set({ [key]: g }); };
  save();
  const pet = truck ? VEHICLES.find((v) => v.id === g.kind) : dinoById(g.kind);
  const inDen = !truck && pet.type === 'mammal'; // 기존 스밀로돈의 저장 기록은 그대로 보존
  const stageOf = (pts) => GROW_STAGES.reduce((k, st, i) => (pts >= st.at ? i : k), 0);
  const hatched = () => truck || growPoints(g) >= GROW_STAGES[1].at;
  const lowest = (limit = LOW) => NEED.filter((n) => g.needs[n.id] < limit).sort((a, b) => g.needs[a.id] - g.needs[b.id])[0];
  const mood = () => (g.sleeping ? 'sleep' : lowest() ? 'sad' : Object.values(g.needs).every((v) => v >= 70) ? 'happy' : 'ok');
  const prizes = () => Array.isArray(g.gardenBadges) ? g.gardenBadges : [];
  const habitatState = () => ({ flowers: prizes().length, stage: stageOf(growPoints(g)), sleeping: !!g.sleeping, inDen, mood: mood() });
  let lastHabitat = truck ? null : JSON.stringify(habitatState());
  const el = h(`<section class="screen grow${truck ? ' grow--truck' : ' grow--dino'}">
    ${truck ? header('건물 짓기', 'Build', '#E9A23B') : header('공룡 키우기', 'Raise a dino', '#6BB38A')}
    ${guided ? `<div class="adventure-progress adventure-actions">${bilingual(truck ? '2 / 2 · 중장비랑 일해 봐요' : '2 / 2 · 친구를 한 번 돌봐요', truck ? '2 / 2 · Work with your truck' : '2 / 2 · Care for your friend')}
      <a class="btn-pill btn-pill--ghost" href="#/" data-adventure-finish>${bilingual('오늘은 여기까지', 'Done for now')}${ICON.check}</a></div>` : ''}
    <div class="grow-body">
      <dialog class="grow-game" aria-labelledby="mission-title"></dialog>
      <div class="grow-stage"><button type="button" class="grow-quest"></button><button type="button" class="town-switch" hidden></button>
      ${truck ? '<span class="site-lights" aria-hidden="true"></span>' : `<span class="forest-visitor" aria-hidden="true">${butterfly('#ffa85d')}</span>`}${truck ? '' : habitatSVG(habitatState())}<div class="grow-pet">${truck ? '<div class="grow-build-art"></div><div class="grow-worker-slot"></div>' : ''}</div><p class="grow-bubble" hidden></p><div class="grow-mess"></div></div>
      <div class="grow-side">
        <p class="grow-title"></p>
        ${truck ? '' : `<div class="grow-actions" role="group" aria-label="공룡 돌보기 / Care for your dino"></div>
          <details class="dino-notebook"><summary>${bilingual('돌봄 일기', 'Care journal')}</summary>`}
        <div class="grow-guide"><span class="grow-guide-icon" aria-hidden="true"></span><div class="grow-guide-copy"><p class="grow-guide-title"></p><p class="grow-guide-tip"></p></div></div>
        <div class="need-list" role="list"></div>
        <div class="grow-progress"><span id="grow-progress-label" class="grow-progress-label"></span><div class="grow-meter" role="progressbar" aria-labelledby="grow-progress-label" aria-valuemin="0" aria-valuemax="100"><span></span></div><ol class="grow-milestones${truck ? ' grow-milestones--build' : ''}" role="list" aria-label="${truck ? '건물 층수 · Building floors' : '성장 단계 · Growth stages'}"></ol></div>
        ${truck ? '<div class="grow-actions"></div>' : '</details>'}
        <p class="grow-count"></p>
      </div>
    </div>
  </section>`);
  const stageEl = $('.grow-stage', el), petEl = $('.grow-pet', el), bubble = $('.grow-bubble', el), messEl = $('.grow-mess', el);
  const titleEl = $('.grow-title', el), needList = $('.need-list', el), meter = $('.grow-meter', el), progLabel = $('.grow-progress-label', el);
  const actions = $('.grow-actions', el), countEl = $('.grow-count', el), milestones = $('.grow-milestones', el);
  const guide = $('.grow-guide', el), guideIcon = $('.grow-guide-icon', guide), guideTitle = $('.grow-guide-title', guide), guideTip = $('.grow-guide-tip', guide);
  const buildArt = $('.grow-build-art', petEl), workerSlot = $('.grow-worker-slot', petEl);
  const fragments = new WeakMap();
  const setFragment = (node, key, html) => {
    if (fragments.get(node) !== key) { fragments.set(node, key); node.innerHTML = html(); }
  };
  const setHTML = (node, html) => setFragment(node, html, () => html);

  // 돌보기 버튼: 채우는 게이지(fill), 채우는 양(gain), 꽉 찼을 때 사양하는 말(full)
  const quest = $('.grow-quest', el);
  const nightSwitch = $('.town-switch', el);
  const dialog = $('.grow-game', el);
  const chapter = () => truck ? floorOf(growPoints(g)) : stageOf(growPoints(g));
  const updateQuest = () => {
    const won = prizes().includes(chapter());
    quest.hidden = !!g.sleeping || truck && chapter() === FLOORS;
    nightSwitch.hidden = !truck || chapter() !== FLOORS;
    setHTML(quest, `<span aria-hidden="true">${won ? '✓' : truck ? '🚧' : '🦋'}</span>` +
      (truck ? bilingual('장비 찾기', 'Find a truck') : bilingual('나비 찾기', 'Find a butterfly')));
    const lanterns = $('.site-lights', el);
    if (lanterns) setHTML(lanterns, prizes().map((_, i) => `<i style="--drop:${Math.round(Math.sin(i * Math.PI / 9) * 14)}px"></i>`).join(''));
    setHTML(nightSwitch, stageEl.classList.contains('town-night') ? bilingual('아침 보기','Daytime') : bilingual('불 켜기','Lights on'));
  };
  nightSwitch.onclick = () => {
    const lit = stageEl.classList.toggle('town-night');
    if (lit) sfx.sparkle(); else sfx.pop();
    updateQuest();
  };
  dialog.addEventListener('cancel', () => stopAll());
  quest.onclick = () => {
    const start = chapter();
    const colors = [
      ['빨간', 'Red', '#f96858'], ['파란', 'Blue', '#539ae6'], ['노란', 'Yellow', '#ffd842'],
      ['보라', 'Purple', '#af85ed'], ['초록', 'Green', '#70c982'],
    ].map(([ko, en, color]) => ({ ko, en, color, ask: ko + ' 나비는 어디 있을까?', enAsk: 'Find the ' + en.toLowerCase() + ' butterfly.' }));
    const pool = truck ? VEHICLES.filter(v => v.ask && v.enAsk) : colors;
    const round = shuffle(pool).slice(0, 3);
    let index = 0;
    const draw = () => {
      const target = round[index];
      const options = shuffle([target, ...shuffle(pool.filter(x => x !== target)).slice(0, start ? 2 : 1)]);
      dialog.innerHTML = `<div class="quest-head"><b>${index+1} / 3</b>
        <button data-close aria-label="닫기 · Close">×</button></div>
        <h2 id="mission-title">${!truck ? butterfly(target.color) : ''}${bilingual(target.ask, target.enAsk)}</h2>
        <div class="quest-picks">${options.map((o,i) => `
          <button data-pick="${i}">${truck ? art(o) : butterfly(o.color)}${bilingual(o.ko, o.en)}</button>`).join('')}</div>
        <div class="quest-reply" role="status"></div>`;
      $('[data-close]', dialog).onclick = () => { stopAll(); dialog.close(); };
      say([ko(target.ask), en(target.enAsk)]);
      const picks = $$('[data-pick]', dialog);
      const reply = $('.quest-reply', dialog);
      picks.forEach((button, i) => button.onclick = () => {
        if (button.disabled) return;
        if (options[i] !== target) {
          button.disabled = true;
          button.classList.add('is-wrong');
          sfx.wrong();
          picks[options.indexOf(target)].classList.add('quest-clue');
          reply.innerHTML = bilingual('테두리가 있는 그림을 찾아요', 'Try the outlined picture');
          return;
        }
        picks.forEach(b => { b.disabled = true; });
        button.classList.add('quest-right');
        sfx.correct();
        say([ko(truck ? target.job : target.ko + ' 나비'), en(truck ? target.enJob : target.en + ' butterfly')]);
        index++;
        const last = index === round.length;
        let next = ['다음 그림', 'Next'];
        if (last) {
          next = ['한 판 완성!', 'Well done!'];
          // 한 성장 단계 또는 공사 층마다 첫 완주만 기록해요.
          if (!prizes().includes(start) && start === chapter()) {
            g.gardenBadges = [...prizes(), start];
            if (!truck && start < GROW_STAGES.length - 1) g.care++;
            save();
            render(true);
            if (!truck && chapter() > start) levelUp(start);
            next = truck ? ['창문 불빛을 모았어요', 'Window light earned'] : ['꽃이 피었어요', 'A new flower!'];
          }
        }
        reply.innerHTML = `<button class="btn-pill">${bilingual(...next)}${ICON.next}</button>`;
        const proceed = $('button', reply);
        proceed.onclick = () => {
          proceed.disabled = true;
          if (last) { dialog.close(); confetti(35); }
          else draw();
        };
        proceed.focus();
      });
      if (dialog.open) picks[0].focus();
    };
    draw();
    dialog.showModal();
  };
  const ACT = truck
    ? [{ id: 'work', v: 'excavator', ko: '일하기', en: 'Work' },
      { id: 'fuel', ico: '⛽', fill: 'fuel', gain: 55, ko: '연료 넣기', en: 'Fuel up', say: ['꿀꺽꿀꺽, 연료 가득!', 'Full tank!'], full: ['연료가 가득해요!', 'My tank is full!'] },
      { id: 'fix', ico: '🔧', fill: 'maint', gain: 55, ko: '정비하기', en: 'Repair', say: ['뚝딱뚝딱, 다 고쳤어요!', 'All fixed!'], full: ['고칠 곳이 없어요!', 'Nothing to fix!'] },
      { id: 'parts', ico: '🛞', fill: 'parts', gain: 60, ko: '소모품 교체', en: 'New parts', say: ['새 타이어와 오일로 쌩쌩!', 'New parts, ready to go!'], full: ['아직 새것이에요!', 'My parts are still new!'] }]
    : [{ id: 'feed', ico: pet.diet === 'meat' ? '🍖' : pet.diet === 'fish' ? '🐟' : '🌿', fill: 'food', gain: 40, ko: '먹이 주기', en: 'Feed', say: ['냠냠! 맛있어요!', 'Yum!'], full: ['배불러요! 이제 그만!', 'I am full!'] },
      { id: 'bath', ico: '🫧', fill: 'clean', gain: 55, ko: '목욕하기', en: 'Bath', say: ['보글보글, 깨끗해요!', 'Splash!'], full: ['벌써 반짝반짝 깨끗해요!', 'I am already clean!'] },
      { id: 'play', ico: '⚽', fill: 'fun', gain: 35, ko: '놀아 주기', en: 'Play', say: ['헤헤, 신나요!', 'Hehe, fun!'], full: ['조금 쉬었다 놀래요!', 'Let me rest a bit!'] },
      { id: 'sleep', ico: '🌙', fill: 'sleep', ko: '재우기', en: 'Sleep', full: ['아직 안 졸려요!', 'I am not sleepy!'] }];
  const workPlan = floors => {
    if (!floors) return ['excavator', 'mixer', 'crane'];
    if (floors < 4) return ['dump', 'mixer', 'crane'];
    if (floors < 9) return ['forklift', 'pump', 'crane'];
    return ['forklift', 'ladder', 'crane'];
  };
  let workIdx = Number.isInteger(g.workStep) && g.workStep >= 0 && g.workStep < 3 ? g.workStep : 0;
  let activeWorker = null;
  const buildMotion = truck ? makeBuildMotion(stageEl) : null;
  const dinoMotion = truck ? null : setupDinoCare(stageEl, pet, bilingual, reduced);
  if (!truck) {
    petEl.setAttribute('role', 'button');
    petEl.setAttribute('tabindex', '0');
    petEl.setAttribute('aria-label', '공룡에게 인사하기 / Say hello to your dino');
    petEl.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); petEl.click(); }
    });
  }
  const nextWorker = () => VEHICLES.find(v => v.id === workPlan(chapter())[workIdx]);
  const structureGuide = truck ? mountBuildingGuide($('.grow-side', el), () =>
    chapter() === FLOORS ? 'roof' : constructionPart(nextWorker()?.id, chapter())) : null;
  let pendingFloor = null; // 작업 동작이 끝나기 전에 다른 버튼을 눌러도 '층 완성' 축하는 꼭 해요
  const stopGrowWork = () => {
    buildMotion?.stop();
    if (pendingFloor != null) { const b = pendingFloor; pendingFloor = null; levelUp(b); }
    stopWork($('.grow-truck', petEl));
    activeWorker = null;
  };
  // 익룡은 '하늘의 왕', 수장룡은 '바다의 왕' (공룡이 아니에요)
  const notDino = !truck && ['ptero', 'plesio', 'mosa', 'mammal'].includes(pet.type);
  const restingWords = () => inDen ? [ko('아기가 굴에서 쉬고 있어요!'), en('The cub is resting in its den!')] :
    [ko('알이 꿈틀꿈틀!'), en('The egg is wiggling!')];
  const stageLabel = (i) => {
    const x = GROW_STAGES[i];
    if (!notDino) return x;
    if (inDen && i === 0) return { ...x, ko: '굴 속 아기', en: 'Cub in the den', short: '굴', ico: '🪨' };
    if (i === 4) return pet.type === 'ptero' ? { ...x, ko: '하늘의 왕', en: 'Sky king' } : pet.type === 'mammal' ? { ...x, ko: '얼음 시대의 왕', en: 'Ice Age king' } : { ...x, ko: '바다의 왕', en: 'Sea king' };
    if (i === 1) return { ...x, ko: inDen ? '아기' : '아기 친구', ico: inDen ? '🐾' : x.ico };
    return i > 0 ? { ...x, ko: x.ko.replace(' 공룡', '') } : x;
  };
  const needsHTML = () => NEED.map((n) => {
    const v = Math.round(g.needs[n.id]);
    const pips = Math.ceil(v / 25);
    return `<div class="need${g.needs[n.id] < LOW ? ' is-low' : ''}" data-need="${n.id}" role="listitem" aria-label="${n.ko} ${pips}/4">
      <span class="need-ico" aria-hidden="true">${glyph(n.ico)}</span>${bilingual(n.ko, n.en)}
      <span class="need-pips" aria-hidden="true">${[0, 1, 2, 3].map((i) => `<i class="${i < pips ? 'on' : ''}"></i>`).join('')}</span></div>`;
  }).join('');

  const carePrompts = {
    food: ['먹이 버튼을 눌러 한 입 줘요.', 'Tap Feed to give your friend a bite.'],
    clean: ['목욕 버튼을 눌러 씻겨 줘요.', 'Tap Bath to wash your friend.'],
    fun: ['공 버튼을 눌러 같이 놀아요.', 'Tap Play to play together.'],
    sleep: ['달 버튼을 눌러 잠들게 해요.', 'Tap Sleep to help your friend rest.'],
    fuel: ['연료 넣기 버튼을 눌러요.', 'Tap Fuel up.'],
    maint: ['정비하기 버튼을 눌러요.', 'Tap Repair.'],
    parts: ['소모품 교체 버튼을 눌러요.', 'Tap New parts.'],
  };
  const renderGuide = (pts) => {
    let tip;
    if (truck) {
      const floors = floorOf(pts), [icon, phase, phaseEn] = floorPhase(floors);
      const need = lowest(), held = lowest(15);
      tip = floors === FLOORS ? ['complete', icon, '우리 건물이 완성됐어요!', 'We finished the building!',
        '한 채 더 짓고 싶으면 새 건물 버튼을 눌러요.', 'Tap Build a new one if you want to build again.', 'new']
        : need ? [held ? 'held' : 'slow', need.ico, held ? '잠깐, 공사를 쉬어요' : '천천히 짓고 있어요', held ? 'Work is on hold' : 'Work is going slowly',
          ...carePrompts[need.id], ACT.find((a) => a.fill === need.id).id]
        : ['work', icon, phase, phaseEn, nextWorker().ko + ' · ' + nextWorker().job, nextWorker().enJob, 'work'];
    } else if (g.sleeping) {
      tip = ['sleep', '💤', '친구가 자고 있어요', 'Your friend is sleeping',
        '기운이 차면 스스로 일어나요. 지금 깨우고 싶으면 달 버튼을 눌러요.', 'Your friend will wake up when rested. Tap Wake up to wake them now.', 'sleep'];
    } else if (!hatched()) {
      tip = inDen ? ['warm', '🪨', '굴에서 쉬는 아기', 'A cub resting in the den',
        '돌보기를 눌러 굴 속 아기를 돌봐요.', 'Tap Care to help the cub.', 'feed']
        : ['warm', '🥚', '알을 따뜻하게 해요', 'Keep the egg warm',
          '품어 주기를 눌러 알을 깨워요.', 'Tap Warm up to help the egg hatch.', 'feed'];
    } else {
      const need = lowest(70);
      if (g.mess && (!need || g.needs[need.id] >= LOW || need.id === 'clean')) {
        tip = ['mess', '🫧', '바닥을 깨끗하게 해요', 'Let’s tidy up',
          '바닥의 똥을 눌러 치워요.', 'Tap the poop on the ground to clean it up.', null];
      } else if (need) {
        const a = ACT.find((x) => x.fill === need.id);
        tip = ['care', a.ico, ...need.call, ...carePrompts[need.id], a.id];
      } else if (stageOf(pts) === GROW_STAGES.length - 1) {
        tip = ['complete', '👑', '친구가 다 자랐어요!', 'Your friend is all grown up!',
          '또 키우고 싶으면 새 알 버튼을 눌러요.', 'Tap Raise a new egg if you want to raise another.', 'new'];
      } else {
        tip = ['healthy', '⭐', '친구가 잘 지내요', 'Your friend is doing well',
          '다른 놀이에서 모은 별도 친구를 자라게 해요.', 'Stars from other games help your friend grow.', null];
      }
    }
    const [state, icon, titleKo, titleEn, tipKo, tipEn, action] = tip;
    guide.dataset.guide = state;
    setHTML(guideIcon, glyph(icon));
    setHTML(guideTitle, bilingual(titleKo, titleEn));
    setHTML(guideTip, bilingual(tipKo, tipEn));
    $$('[data-act], [data-new]', actions).forEach((b) =>
      b.classList.toggle('is-suggested', !!action && (b.dataset.act === action || action === 'new' && b.getAttribute('data-new') !== null)));
    messEl.classList.toggle('is-suggested', state === 'mess');
  };

  const renderActions = (doneNow = false) => {
    const early = [
      ['☀️', inDen ? '돌보기' : '품어 주기', inDen ? 'Care' : 'Warm up'],
      ['🪶', '간질간질', 'Tickle'], ['🎵', '노래하기', 'Sing'], ['💗', '토닥토닥', 'Pat'],
    ];
    const choices = hatched() ? ACT : ACT.map(({ id }, i) => ({
      id, ico: early[i][0], ko: early[i][1], en: early[i][2],
    }));
    const buttons = choices.map((a) => `<button type="button" class="grow-act${a.id === 'work' ? ' grow-act--work' : ''}" data-act="${a.id}"><span class="grow-act-ico" aria-hidden="true">${glyph(a.ico)}</span><span class="grow-act-label">${bilingual(a.ko, a.en)}</span></button>`).join('');
    const newButton = `<button type="button" class="btn-pill grow-new" data-new>${ICON.again}${truck ? bilingual('새 건물 짓기', 'Build a new one') : bilingual('새 알 키우기', 'Raise a new egg')}</button>`;
    setHTML(actions, `${truck && doneNow ? '' : buttons}${doneNow ? newButton : ''}`);
    const workIcon = $('[data-act=work] .grow-act-ico', actions);
    if (workIcon) {
      const next = nextWorker();
      setFragment(workIcon, next.id, () => vehicleSVG(next.id, { ...next, noShadow: true }));
    }
    const sleepLabel = $('[data-act=sleep] .grow-act-label', actions);
    if (sleepLabel && hatched()) setHTML(sleepLabel, g.sleeping ? bilingual('깨우기', 'Wake up') : bilingual('재우기', 'Sleep'));
    const fresh = $('[data-new]', actions);
    if (fresh) fresh.onclick = () => {
      // done은 이미 마치고 다음 새 판을 시작한 횟수예요. 현재 판은 표시만 더하고 여기서만 저장해요.
      g = { ...g, gardenBadges: [], workStep: 0, sleeping: false, care: 0, start: store.get().stars, done: g.done + 1 };
      if (!truck) {
        const pool = EGG_FRIENDS();
        Object.assign(g, { kind: pool[Math.floor(Math.random() * pool.length)].id, born: Date.now(), needs: freshNeeds(false), mess: 0 });
      }
      save(); sfx.pop(); route();
    };
  };
  const renderWorker = () => {
    const worker = activeWorker || pet;
    // 굴착기·지게차·사다리차의 도구가 오른쪽 차고가 아니라 현장 쪽을 향해요.
    const flip = !!activeWorker && ['excavator', 'forklift', 'ladder'].includes(worker.id);
    setFragment(workerSlot, `${worker.id}/${flip}`, () =>
      `<div class="grow-truck">${vehicleSVG(worker.id, { ...worker, flip, noShadow: true, label: worker.ko })}</div>`);
  };
  const milestone = (label, icon, index, currentStep, complete) => {
    const current = index === currentStep;
    return `<li class="grow-milestone${current ? ' is-current' : ''}${complete ? ' is-complete' : ''}"${current ? ' aria-current="step"' : ''}><span class="${truck ? 'grow-floor-number' : 'grow-milestone-icon'}" aria-hidden="true">${glyph(icon)}</span>${label}</li>`;
  };
  let lastFloors = null, lastBuild = null;
  const render = (bump) => {
    const pts = growPoints(g);
    updateQuest();
    stageEl.dataset.mood = mood();
    stageEl.classList.toggle('is-night', !!g.sleeping);
    setHTML(needList, needsHTML());
    // 부르는 말풍선: 필요한 게 바뀌었을 때에만 갱신해요.
    const low = lowest();
    bubble.hidden = !(g.sleeping || low && hatched());
    if (g.sleeping) setHTML(bubble, `<span aria-hidden="true">💤</span>${bilingual('쿨쿨…', 'Zzz…')}`);
    else if (!bubble.hidden) setHTML(bubble, `<span aria-hidden="true">${glyph(low.ico)}</span>${bilingual(low.call[0], low.call[1])}`);
    setHTML(messEl, Array.from({ length: g.mess || 0 }, (_, i) => `<button type="button" class="mess" data-mess="${i}" aria-label="똥 치우기 · Clean up">💩</button>`).join(''));
    const setProgress = (label, pct, detail) => {
      setHTML(progLabel, label);
      meter.firstElementChild.style.setProperty('--p', pct / 100);
      meter.setAttribute('aria-valuenow', pct);
      meter.setAttribute('aria-valuetext', detail);
    };
    if (truck) {
      const floors = floorOf(pts), doneNow = floors === FLOORS;
      const [, phase, phaseEn] = floorPhase(floors);
      const step = Math.floor(pts % PER_FLOOR);
      const buildKey = [floors, step, prizes().length].join('/');
      if (buildKey !== lastBuild) {
        lastBuild = buildKey;
        const newFloor = !reduced() && bump && lastFloors !== null && floors > lastFloors;
        buildArt.innerHTML = constructionSVG({ floors, step, lights: prizes().length, totalFloors: FLOORS, done: doneNow, newFloor: !!newFloor });
        lastFloors = floors;
      }
      renderWorker();
      setHTML(titleEl, doneNow ? bilingual(`${pet.ko}하고 건물 완성!`, 'Building finished!')
        : bilingual(`${floors}층 / ${FLOORS}층 완성`, `${floors} of ${FLOORS} floors built`));
      const pct = doneNow ? 100 : Math.round(((pts % PER_FLOOR) / PER_FLOOR) * 100);
      setProgress(doneNow ? bilingual('지붕까지 완성!', 'All the way to the roof!')
        : bilingual(`${phase} · ${floors + 1}층까지`, `${phaseEn} · To floor ${floors + 1}`), pct,
        doneNow ? `${FLOORS}층 완성 · All ${FLOORS} floors built` : `${floors + 1}층까지 ${pct}% · ${pct}% to floor ${floors + 1}`);
      setHTML(milestones, Array.from({ length: FLOORS }, (_, i) => {
        const n = i + 1, state = n <= floors ? ['완성', 'built'] : n === floors + 1 ? ['다음', 'next'] : ['미완성', 'not built'];
        return milestone(`<span class="grow-milestone-sr">${n}층 ${state[0]} · Floor ${n} ${state[1]}</span>`, n, n, floors + 1, n <= floors);
      }).join(''));
      const built = g.done + Number(doneNow);
      setHTML(countEl, built ? bilingual(`내가 지은 건물 ${built}채`, `${built} building${built === 1 ? '' : 's'} built`) : '');
      renderActions(doneNow);
      renderGuide(pts);
      return;
    }
    const nextHabitat = habitatState(), habitatKey = JSON.stringify(nextHabitat);
    if (lastHabitat !== habitatKey) {
      stageEl.replaceChild(h(habitatSVG(nextHabitat)), $('.grow-habitat', stageEl));
      lastHabitat = habitatKey;
    }
    const k = stageOf(pts), st = stageLabel(k), nx = k < GROW_STAGES.length - 1 ? stageLabel(k + 1) : null;
    stageEl.style.setProperty('--size', st.size);
    setFragment(petEl, k > 0 ? k : inDen ? 'den' : pts >= 2 ? 'cracked' : 'egg', () => k === 0 && inDen
      ? `<svg class="grow-egg grow-den" viewBox="0 0 200 240" role="img" aria-label="굴 속 아기 스밀로돈 · Smilodon cub">
          <path d="M15 212Q18 73 100 54Q183 74 185 212Z" fill="#967C69" stroke="#7B6554" stroke-width="5"/>
          <path d="M52 212Q53 112 100 110Q148 112 148 212Z" fill="#57443C"/>
          <path d="M41 213Q99 193 159 213" fill="none" stroke="#DFC395" stroke-width="8" stroke-linecap="round"/>
        </svg>`
      : k === 0
      ? `<svg class="grow-egg grow-egg--nest" viewBox="28 40 264 252" role="img" aria-label="둥지 속 알 · Egg in a nest">${nestBack}
          <g class="nest-egg"><g transform="translate(62 46) scale(.98)">${eggArt(pet.color)}
          ${pts >= 2 ? '<path d="M96 40 l10 18 l-12 14 l12 16" fill="none" stroke="#8C6A57" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</g></g>${nestFront}</svg>`
      : `<div class="grow-dino">${!nx ? `<span class="grow-crown" aria-hidden="true">${glyph('👑')}</span>` : ''}${dinoSVG(pet.type, { ...pet, label: pet.ko })}</div>`);
    const days = Math.max(1, Math.floor((Date.now() - (g.born || Date.now())) / (24 * HOUR)) + 1);
    setHTML(titleEl, bilingual(
      k === 0 ? `${iga(pet.ko)} ${inDen ? '굴에서 쉬고 있어요' : '알 속에 있어요'}` : `${pet.ko} · ${st.ko}`,
      k === 0 ? `${pet.en} is ${inDen ? 'resting in the den' : 'in the egg'}` : `${pet.en} · ${st.en}`)
      + `<span class="grow-age">${bilingual(`${days}일째`, `Day ${days}`)}</span>`);
    const pct = nx ? Math.round(((pts - st.at) / (nx.at - st.at)) * 100) : 100;
    setProgress(nx ? bilingual(`다음: ${nx.ko}`, `Next: ${nx.en}`) : bilingual('다 컸어요!', 'All grown up!'), pct,
      nx ? `${nx.ko}까지 ${pct}% · ${pct}% to ${nx.en}` : '다 컸어요! · All grown up!');
    setHTML(milestones, GROW_STAGES.map((_, i) => {
      const s = stageLabel(i);
      return milestone(bilingual(s.short, s.en), s.ico, i, k, i < k || !nx);
    }).join(''));
    setHTML(countEl, g.done ? bilingual(`내가 키운 친구 ${g.done}마리`, `${g.done} friend${g.done === 1 ? '' : 's'} raised`) : '');
    renderActions(!nx);
    renderGuide(pts);
    if (bump) { const a = $('.grow-dino, .grow-egg', petEl); if (a) hop(a); }
  };

  const hop = (b) => { b.classList.remove('is-hop'); void b.offsetWidth; b.classList.add('is-hop'); };
  const levelUp = (before) => {
    const pts = growPoints(g);
    const after = truck ? floorOf(pts) : stageOf(pts);
    if (after <= before) return false;
    sfx.fanfare();
    if (!truck && before === 0 && !inDen) hatchBurst(stageEl, 'dino'); else confetti(60);
    if (truck) say(after >= FLOORS ? [ko('와! 건물이 다 지어졌어요!'), en('The building is finished!')] : [ko(`${after}층 완성!`), en(`Floor ${after}!`)]);
    else say([ko(`와! ${iga(stageLabel(after).ko)} 됐어요!`), en(`Now a ${stageLabel(after).en.toLowerCase()}!`)]);
    return true;
  };
  let sleepTimer = 0;
  const wake = (quiet) => {
    clearInterval(sleepTimer); sleepTimer = 0;
    if (!g.sleeping) return;
    g.sleeping = false; save();
    if (!quiet) say(truck ? [ko('부릉! 다시 힘이 나요!'), en('Ready to work!')] : [ko('잘 잤다! 좋은 아침!'), en('Good morning!')]);
  };
  const sleepNow = (quiet) => {
    g.sleeping = true; save();
    if (!quiet) say(truck ? [ko('차고에서 푹 쉬어요.'), en('Time to rest.')] : [ko('잘 자, 좋은 꿈 꿔!'), en('Good night!')]);
    // 화면을 보는 동안 기운이 차올라요. 다 차면 스스로 일어나요.
    sleepTimer = setInterval(() => {
      const before = g.needs.sleep < LOW;
      g.needs.sleep = clamp(g.needs.sleep + 6);
      if (before && g.needs.sleep >= LOW) g.care += 1;
      if (g.needs.sleep >= 100) wake();
      save(); render(false);
    }, 1000);
  };

  actions.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const a = ACT.find((x) => x.id === b.dataset.act);
    if (truck) stopGrowWork(); // 새 동작과 이전 작업 포즈를 겹치지 않아요.
    else dinoMotion.stop();
    hop(b);
    const pts0 = growPoints(g);
    const before = truck ? floorOf(pts0) : stageOf(pts0);
    // 잠자는 중: 재우기/쉬기 버튼은 깨우기, 다른 돌보기는 "쉿"
    if (g.sleeping) {
      if (a.id === 'sleep' || a.id === 'rest') {
        wake(); render(false);
        dinoMotion?.begin('wake', { icon:'☀️' });
      } else {
        say([ko('쉿, 자고 있어요.'), en('Shh, sleeping.')]);
        dinoMotion?.begin(a.id, { refused:['쉿, 자고 있어요.', 'Shh, sleeping.'] });
      }
      return;
    }
    if (a.id === 'work') {
      const tiredNeed = lowest(15);
      if (tiredNeed) {
        sfx.wrong(); say([ko(tiredNeed.call[0]), en(tiredNeed.call[1])]); render(false);
        buildMotion.notice(tiredNeed.call);
        return;
      }
      sfx.engine();
      const w = nextWorker(), reduce = reduced();
      structureGuide.setJob(constructionPart(w.id, before));
      activeWorker = reduce ? null : w;
      g.needs.fuel = clamp(g.needs.fuel - 10); g.needs.maint = clamp(g.needs.maint - 8); g.needs.parts = clamp(g.needs.parts - 6);
      // 일을 잘할 수 있을 때(필요한 게 다 괜찮을 때) 한 일만 층이 올라가요
      g.care += NEED.every((n) => g.needs[n.id] >= LOW) ? 1 : 0.5;
      workIdx = (workIdx + 1) % 3;
      g.workStep = workIdx;
      save();
      const floors = chapter(), rise = floors > before;
      render(true);
      const workerEl = $('.grow-truck', petEl);
      if (activeWorker && workerEl) work(workerEl);
      const result = rise
        ? floors === FLOORS ? ['건물이 다 지어졌어요!', 'The building is finished!'] : [`${floors}층 완성!`, `Floor ${floors} is built!`]
        : ['이번 작업을 마쳤어요!', 'This job is done!'];
      pendingFloor = rise ? before : null;
      buildMotion.run({
        kind: 'work', id: w.id, worker: $('.truck', workerEl), art: $('.build-svg', buildArt), floors, result, reduced: reduce, rise,
        onArrive: () => { pendingFloor = null; if (!levelUp(before)) say([ko(w.job), en(w.enJob)]); },
        onEnd: () => { activeWorker = null; renderWorker(); },
      });
      return;
    }
    if (!hatched()) {
      // 알일 때: 따뜻하게 품어 주는 것도 돌보기예요
      sfx.pop(); g.care += 1; save();
      const grew = levelUp(before);
      render(true);
      if (!grew) {
        if (a.id === 'play') sfx.correct();
        else say(restingWords());
        dinoMotion?.begin('egg', { icon:a.ico, finish:inDen ? ['굴 속 아기가 움직여요.', 'The cub stirred!'] : undefined });
      }
      return;
    }
    if (a.id === 'sleep' || a.id === 'rest') {
      if (g.needs.sleep >= 85) { sfx.pop(); say([ko(a.full[0]), en(a.full[1])]); dinoMotion?.begin('sleep', { refused:a.full }); return; }
      sfx.pop(); sleepNow(); render(false); dinoMotion?.begin('sleep', { icon:'🌙' }); return;
    }
    const v = g.needs[a.fill];
    if (v >= 90) {
      sfx.pop(); say([ko(a.full[0]), en(a.full[1])]); render(false);
      if (truck) buildMotion.notice(a.full);
      else dinoMotion.begin(a.id, { refused:a.full });
      return;
    }
    if (truck) sfx.engine(); else sfx.pop();
    g.needs[a.fill] = clamp(v + a.gain);
    // 정말 필요했을 때 돌봐 주면 더 많이 자라요
    g.care += v < LOW ? 2 : v < 70 ? 1 : 0;
    if (a.id === 'feed') { g.fed = (g.fed || 0) + 1; if (g.fed % 3 === 0 && (g.mess || 0) < 3) g.mess = (g.mess || 0) + 1; g.needs.fun = clamp(g.needs.fun + 5); }
    if (a.id === 'play') g.needs.sleep = clamp(g.needs.sleep - 6);
    if (a.id === 'bath') g.mess = 0;
    save();
    if (truck) {
      const floors = chapter(), rise = floors > before;
      render(true);
      const result = rise
        ? floors === FLOORS ? ['건물이 다 지어졌어요!', 'The building is finished!'] : [`${floors}층 완성!`, `Floor ${floors} is built!`]
        : a.say;
      buildMotion.run({
        kind: a.id, worker: $('.grow-truck .truck', petEl), result, reduced: reduced(),
        rise, before: v, after: g.needs[a.fill],
        onArrive: () => { if (!levelUp(before)) say([ko(a.say[0]), en(a.say[1])]); },
      });
    } else {
      if (!levelUp(before)) say([ko(a.say[0]), en(a.say[1])]);
      render(false);
      const chip = `.need[data-need="${a.fill}"]`;
      const feedback = $(chip, needList);
      if (feedback) { feedback.classList.remove('is-up'); void feedback.offsetWidth; feedback.classList.add('is-up'); }
      dinoMotion.begin(a.id, { icon:a.ico });
    }
  });
  // 똥·흙 누르면 치워요 (깨끗함이 올라가요)
  messEl.addEventListener('click', (e) => {
    const m = e.target.closest('[data-mess]');
    if (!m) return;
    const box = m.getBoundingClientRect?.(), stageBox = stageEl.getBoundingClientRect?.();
    sfx.pop(); g.mess = Math.max(0, (g.mess || 0) - 1); g.needs.clean = clamp(g.needs.clean + 12); save();
    say(truck ? [ko('싹싹, 깨끗해요!'), en('All clean!')] : [ko('영차, 치웠어요!'), en('Cleaned up!')]);
    render(false);
    dinoMotion?.begin('clean', { icon:'✨', at:box && stageBox ? [box.left - stageBox.left + box.width / 2, box.top - stageBox.top + box.height / 2] : undefined });
  });
  petEl.addEventListener('click', () => {
    if (truck && ['ready', 'working'].includes(stageEl.dataset.buildPhase)) return;
    if (g.sleeping) { say([ko('쉿, 자고 있어요.'), en('Shh, sleeping.')]); return; }
    const a = $('.grow-dino, .grow-egg, .grow-truck', petEl);
    if (truck) sfx.engine(); else sfx.stomp();
    if (truck || !hatched()) a && hop(a);
    else dinoMotion.begin('hello', { icon:'💛' });
    const low = lowest();
    if (low && hatched()) say([ko(low.call[0]), en(low.call[1])]);
    else if (truck) { const worker = activeWorker || pet; say([ko(`부릉부릉! 나는 ${ieyo(worker.ko)}.`), en(worker.en)]); }
    else say(growPoints(g) < GROW_STAGES[1].at ? restingWords() : [ko(`안녕! 나는 ${pet.ko}!`), en(pet.en)]);
  });
  // 화면을 보고 있는 동안에도 조금씩 시간이 흘러요
  const live = setInterval(() => {
    if (g.sleeping) return;
    const hrs = (Date.now() - g.t) / HOUR;
    NEED.forEach((n) => { g.needs[n.id] = clamp(g.needs[n.id] - n.decay * hrs); });
    save(); render(false);
  }, 30000);
  el._cleanup = () => { pendingFloor = null; if (dialog.open) dialog.close(); clearInterval(live); clearInterval(sleepTimer); stopGrowWork(); structureGuide?.close(); dinoMotion?.stop(); };
  render(false);
  if (g.sleeping) sleepNow(true);
  // 들어오면 제일 필요한 걸 말해 줘요
  setTimeout(() => {
    const low = lowest();
    if (!dialog.open && low && hatched() && !g.sleeping && current === el) say([ko(low.call[0]), en(low.call[1])]);
  }, 900);
  return el;
};

// 10) 스티커: 모은 스티커를 풍경 판에 붙이며 노는 스티커북
// - 붙이기: 아래 서랍에서 스티커를 끌어 판에 붙여요. 붙인 스티커는 다시 끌어 옮기고, 누르면 이름을 말해요.
//   고른 스티커 옆 버튼으로 크게·작게·뒤집기·떼기(서랍으로 끌어도 떼져요). 판은 테마마다 기기에 저장돼요.
// - 모으기: 별 5개마다 새 스티커. 처음엔 3장을 선물로 줘요(아직 별이 없는 아이도 바로 놀 수 있게).
const BOARD_SCENES = {
  dino: [['jungle', '정글', 'Jungle'], ['lagoon', '바닷가', 'Beach'], ['volcano', '화산', 'Volcano'], ['nest', '둥지', 'Nest'], ['dusk', '밤', 'Night']],
  truck: [['construction', '공사장', 'Site'], ['city', '도시', 'City'], ['harbor', '항구', 'Harbor'], ['quarry', '채석장', 'Quarry'], ['tower', '빌딩', 'Towers']],
};
const BOARD_MAX = 40;
screens.stickers = () => {
  const s = store.get();
  const theme = isTruck() ? 'truck' : 'dino';
  const owned = stickerCount();
  const into = s.stars % STARS_PER_STICKER;
  const boardKey = `board_${theme}`;
  let board = { scene: BOARD_SCENES[theme][0][0], items: [], ...(store.get()[boardKey] || {}) };
  const saveBoard = () => store.set({ [boardKey]: board });
  const el = h(`<section class="screen stickers">
    ${header('스티커 놀이', 'Stickers', '#4F7FAF')}
    <div class="seg" role="tablist">
      <button role="tab" aria-selected="true" data-tab="play">${bilingual('붙이기', 'Stick')}</button>
      <button role="tab" aria-selected="false" data-tab="book">${bilingual('모으기', 'Collect')}</button>
    </div>
    <div class="tab-body"></div>
  </section>`);
  const body = $('.tab-body', el);
  const name = (d) => { if (isTruck()) sfx.engine(); else sfx.stomp(); say([ko(d.ko), en(d.en)]); };
  const hop = (b) => { b.classList.remove('is-hop'); void b.offsetWidth; b.classList.add('is-hop'); };
  // 끌던 스티커(손가락을 따라다니는 그림)는 화면·탭을 떠나면 꼭 치워요
  let stopDrag = () => {};

  const book = () => {
    stopDrag();
    body.innerHTML = `
      <div class="sticker-progress">
        <p>${stickerCount() >= CAST().length ? bilingual(`모든 ${THEME_WORD().obj} 모았어요!`, 'You collected every one!') : bilingual(`별 5개를 모으면 새 ${THEME_WORD().ko} 스티커가 나와요`, 'Collect 5 stars for a new sticker')}</p>
        <div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="${STARS_PER_STICKER}" aria-valuenow="${into}">
          ${Array.from({ length: STARS_PER_STICKER }, (_, i) => `<span class="${i < into || stickerCount() >= CAST().length ? 'on' : ''}">${ICON.star}</span>`).join('')}
        </div>
      </div>
      <div class="sticker-grid">
        ${CAST().map((d, i) => i < owned
          ? `<button class="sticker" data-i="${i}" style="--tone:${d.color}">${art(d, { label: d.ko })}${bilingual(d.ko, d.en)}</button>`
          : `<div class="sticker is-locked" aria-label="아직 못 모은 스티커">${art(d, { silhouette: true })}<span class="lock-q" aria-hidden="true">?</span></div>`).join('')}
      </div>`;
    $$('.sticker[data-i]', body).forEach((b) => (b.onclick = () => { hop(b); name(CAST()[+b.dataset.i]); }));
  };

  const play = () => {
    stopDrag();
    body.innerHTML = `
      <div class="sb">
        <div class="sb-scenes" role="radiogroup" aria-label="배경 고르기">
          ${BOARD_SCENES[theme].map(([id, k, e]) => `<button role="radio" class="sb-scene" data-scene="${id}" aria-checked="${board.scene === id}" style="--bg:url('${new URL(`css/scenes/${id}.svg`, location.href).href}')">${bilingual(k, e)}</button>`).join('')}
        </div>
        <div class="sb-board" aria-label="스티커 판"><p class="sb-empty">${bilingual('아래 스티커를 끌어서 붙여 봐요!', 'Drag a sticker onto the picture!')}</p></div>
        <div class="sb-tools" hidden>
          <button class="btn-round" data-tool="smaller" aria-label="작게">−</button>
          <button class="btn-round" data-tool="bigger" aria-label="크게">+</button>
          <button class="btn-round" data-tool="flip" aria-label="뒤집기">⇋</button>
          <button class="btn-round" data-tool="remove" aria-label="떼기">✕</button>
        </div>
        <div class="sb-tray" aria-label="내 스티커">
          ${CAST().map((d, i) => i < owned
            ? `<button class="sb-item" data-i="${i}" aria-label="${d.ko} 스티커">${art(d, { noShadow: true })}</button>`
            : `<div class="sb-item is-locked" aria-hidden="true">${art(d, { noShadow: true, silhouette: true })}</div>`).join('')}
        </div>
        ${stickerCount() < CAST().length ? `<p class="sb-more">${bilingual(`별 ${STARS_PER_STICKER - into}개를 더 모으면 새 스티커!`, `${STARS_PER_STICKER - into} more stars for a new sticker`)}</p>` : ''}
      </div>`;
    const boardEl = $('.sb-board', body), tray = $('.sb-tray', body), tools = $('.sb-tools', body);
    let selected = null;
    const setScene = () => { boardEl.style.setProperty('--board', `url('${new URL(`css/scenes/${board.scene}.svg`, location.href).href}')`); };
    const draw = () => {
      $$('.sb-stuck', boardEl).forEach((x) => x.remove());
      board.items.forEach((it, k) => {
        const d = CAST().find((x) => x.id === it.id);
        if (!d) return;
        const b = h(`<button class="sb-stuck" data-k="${k}" aria-label="${d.ko}" style="left:${it.x}%;top:${it.y}%;--s:${it.s};--f:${it.f ? -1 : 1}">${art(d, { noShadow: true })}</button>`);
        boardEl.appendChild(b);
      });
      $('.sb-empty', boardEl).hidden = board.items.length > 0;
      select(selected);
    };
    const select = (k) => {
      selected = k != null && board.items[k] ? k : null;
      $$('.sb-stuck', boardEl).forEach((b) => b.classList.toggle('is-selected', +b.dataset.k === selected));
      tools.hidden = selected == null;
      if (selected != null) {
        const b = $(`.sb-stuck[data-k="${selected}"]`, boardEl);
        const r = b.getBoundingClientRect(), pr = body.getBoundingClientRect();
        tools.style.left = `${Math.min(pr.width - 260, Math.max(0, r.left - pr.left + r.width / 2 - 130))}px`;
        tools.style.top = `${Math.max(0, r.top - pr.top - 64)}px`;
      }
    };
    // 끌기: 서랍의 스티커(새로 붙이기)와 판 위 스티커(옮기기·떼기)를 함께 처리해요
    let drag = null;
    stopDrag = () => {
      if (!drag) return;
      const dd = drag; drag = null;
      dd.ghost.remove(); dd.from.classList.remove('is-dragging'); boardEl.classList.remove('is-over');
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', cancel);
    };
    const cancel = (e) => { if (drag && e.pointerId === drag.id) stopDrag(); };
    const pos = (e) => { const r = boardEl.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom }; };
    const start = (e, src) => {
      // 아래 칸의 스티커를 손가락으로 밀면 칸이 옆으로 넘어가요(브라우저가 끌기를 가져가면 pointercancel로 멈춰요)
      const inTray = e.pointerType !== 'mouse' && src.closest('.sb-tray');
      if (!inTray) e.preventDefault();
      // 한 번에 하나만 끌어요 (두 번째 손가락은 무시)
      if (drag) return;
      const ghost = h(`<div class="sb-ghost">${src.innerHTML}</div>`);
      document.body.appendChild(ghost);
      drag = { ...src.dataset, id: e.pointerId, ghost, sx: e.clientX, sy: e.clientY, moved: false, from: src };
      move(e);
      src.setPointerCapture?.(e.pointerId);
      // 스티커가 판에서 다시 그려져도 손을 떼는 순간을 놓치지 않게 창에서 들어요
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', cancel);
    };
    const move = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) drag.moved = true;
      drag.ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -60%)${drag.k != null ? ` scale(${board.items[+drag.k]?.s || 1})` : ''}`;
      if (drag.k != null && drag.moved) drag.from.classList.add('is-dragging');
      boardEl.classList.toggle('is-over', pos(e).inside);
    };
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const p = pos(e), dd = drag;
      stopDrag();
      if (dd.i != null) {
        const d = CAST()[+dd.i];
        if (!dd.moved) { hop(dd.from); name(d); return; }
        if (!p.inside) return;
        if (board.items.length >= BOARD_MAX) { sfx.wrong(); say([ko('판이 꽉 찼어요! 하나를 떼어 볼까요?'), en('The page is full!')]); return; }
        board.items.push({ id: d.id, x: +p.x.toFixed(1), y: +p.y.toFixed(1), s: 1, f: false });
        saveBoard(); sfx.sparkle(); say([ko(d.ko), en(d.en)]); draw(); select(board.items.length - 1);
        $(`.sb-stuck[data-k="${board.items.length - 1}"]`, boardEl)?.classList.add('is-new');
        return;
      }
      const k = +dd.k, it = board.items[k];
      dd.from.classList.remove('is-dragging');
      if (!dd.moved) { hop(dd.from); select(k); name(CAST().find((x) => x.id === it.id)); return; }
      if (!p.inside) { board.items.splice(k, 1); saveBoard(); sfx.pop(); select(null); draw(); return; }
      it.x = +Math.min(100, Math.max(0, p.x)).toFixed(1); it.y = +Math.min(100, Math.max(0, p.y)).toFixed(1);
      // 옮긴 스티커는 맨 앞으로
      board.items.splice(k, 1); board.items.push(it);
      saveBoard(); sfx.pop(); draw(); select(board.items.length - 1);
    };
    tray.addEventListener('pointerdown', (e) => { const b = e.target.closest('.sb-item[data-i]'); if (b) start(e, b); });
    boardEl.addEventListener('pointerdown', (e) => { const b = e.target.closest('.sb-stuck'); if (b) start(e, b); else select(null); });
    tools.addEventListener('click', (e) => {
      const t = e.target.closest('[data-tool]');
      if (!t || selected == null) return;
      const it = board.items[selected];
      sfx.pop();
      if (t.dataset.tool === 'bigger') it.s = Math.min(2, +(it.s + 0.25).toFixed(2));
      if (t.dataset.tool === 'smaller') it.s = Math.max(0.5, +(it.s - 0.25).toFixed(2));
      if (t.dataset.tool === 'flip') it.f = !it.f;
      if (t.dataset.tool === 'remove') { board.items.splice(selected, 1); selected = null; }
      saveBoard(); draw();
    });
    $$('.sb-scene', body).forEach((b) => (b.onclick = () => {
      board.scene = b.dataset.scene; saveBoard(); sfx.pop();
      $$('.sb-scene', body).forEach((x) => x.setAttribute('aria-checked', x === b));
      setScene();
    }));
    setScene(); draw();
  };

  $$('.seg [role=tab]', el).forEach((t) => (t.onclick = () => {
    $$('.seg [role=tab]', el).forEach((x) => x.setAttribute('aria-selected', x === t));
    sfx.pop();
    t.dataset.tab === 'play' ? play() : book();
  }));
  play();
  el._cleanup = () => stopDrag();
  return el;
};

/* ---------- 화면 전환(라우터) ---------- */
const root = document.getElementById('app');
let current = null;
let lastTileRect = null;

document.addEventListener('pointerdown', (e) => {
  const tile = e.target.closest('.tile');
  lastTileRect = tile ? tile.getBoundingClientRect() : null;
});

function route() {
  clearSceneFx();
  stampHistory();
  let name = (location.hash.replace(/^#\/?/, '') || 'home').split('/')[0];
  // 다른 테마의 도감은 숨겨요: 주소로 들어와도 지금 테마 도감을 보여 줘요
  if (isTruck() && name === 'book') name = 'trucks';
  if (!isTruck() && name === 'trucks') name = 'book';
  if (adventurePhase !== name) adventurePhase = null;
  if (name === 'quiz' && !adventurePhase) name = 'hangul'; // 퀴즈 메뉴는 한글 놀이로 들어갔어요
  const make = screens[name] || screens.home;
  const menu = MENU.find((m) => m.id === name);
  const label = isTruck() && name === 'grow' ? '건물 짓기' : isTruck() && name === 'trucks' ? '중장비 도감' : menu?.ko;
  document.title = name === 'flight' ? '하늘 여행 · Sky ride' : name === 'globe' ? '공룡 지구 · Dino Earth' : name === 'english' ? '영어 그림책 · English storybook' : name === 'quiz' ? '짧은 모험 · Little adventure' : menu ? `${label} · ${BRAND().ko}` : `${BRAND().ko} · ${BRAND().en}`;
  tabGen++;
  // 앞 화면의 창과 나레이션은 새 화면을 만들기 전에 정리해요(뒤에 하면 새 놀이의 첫 물음까지 끊겨요)
  [...openSheets].forEach((c) => c(true));
  stopAll();
  const next = make();
  if (name !== 'home' && name !== 'flight' && name !== 'globe') next.prepend(ambient(isTruck() ? 'truck' : 'dino'));
  // 놀이 중에 생긴 새 친구 축하는 첫 화면으로 돌아오면 보여 줘요
  if (pendingSticker && name === 'home') setTimeout(() => current === next && flushCelebration(), 900);
  const forward = name !== 'home';

  if (current) {
    const prev = current;
    prev._cleanup?.();
    // 화면을 떠날 때 몸(body)에 붙은 끌기 그림이 남지 않게
    $$('.sb-ghost').forEach((g) => g.remove());
    prev.classList.add(forward ? 'leave-fwd' : 'leave-back');
    prev.setAttribute('aria-hidden', 'true');
    prev.inert = true;
    const done = () => prev.remove();
    if (reduced()) setTimeout(done, 200); else prev.addEventListener('animationend', done, { once: true });
    setTimeout(done, 700);
  }

  // 누른 타일 위치에서 화면이 커지며 나타나게 (공간 연결감)
  if (forward && lastTileRect) {
    next.style.transformOrigin = `${lastTileRect.left + lastTileRect.width / 2}px ${lastTileRect.top + lastTileRect.height / 2}px`;
  }
  next.classList.add(forward ? 'enter-fwd' : 'enter-back');
  if (!current) next.classList.add('enter-first');
  root.appendChild(next);
  // 이어 하기: 지난번에 고른 탭으로 열고, 탭을 바꾸면 기억해요
  // 짧은 모험은 처음부터 하는 놀이라 이어 하기에 남기지 않아요(남기면 한글 놀이에서 보던 탭이 바뀌어요)
  const keep = adventurePhase ? 'home' : name;
  if (resume().route !== keep) saveResume({ route: keep });
  // 주소로 탭을 바로 열 수도 있어요: #/hangul/quiz, #/hangul/match, #/numbers/band. 옛 #/quiz는 낱말 퀴즈예요.
  const [hashName, hashTab] = location.hash.replace(/^#\/?/, '').split('/');
  const asked = hashName === 'quiz' && name === 'hangul' ? 'quiz' : hashTab;
  if (asked && next.querySelector(`.seg [data-tab="${asked}"]`)) saveResume({ tabs: { ...(resume().tabs || {}), [name]: asked } });
  const tab = adventurePhase ? null : resume().tabs?.[name];
  const tabBtn = tab && next.querySelector(`.seg [data-tab="${tab}"]`);
  if (tabBtn && tabBtn.getAttribute('aria-selected') !== 'true') tabBtn.click();
  // 낮은 화면에서는 놀이 고르기가 한 줄로 밀려요: 고른 놀이가 줄 안에 보이게
  const showTab = (t) => { const seg = t?.closest('.seg'); if (seg && seg.scrollWidth > seg.clientWidth) seg.scrollLeft = t.offsetLeft - seg.offsetLeft - (seg.clientWidth - t.offsetWidth) / 2; };
  showTab(tabBtn);
  next.addEventListener('click', (e) => {
    const t = e.target.closest('.seg [data-tab]');
    showTab(t);
    if (t) saveResume({ tabs: { ...(resume().tabs || {}), [name]: t.dataset.tab } });
  });
  current = next;
  lastTileRect = null;
  $$('.sheet-wrap').forEach((s) => s.remove());
  root.inert = false;
  (next.querySelector('h1, .brand') || next).focus?.({ preventScroll: true });
  if (forward) sfx.pop();
}

// 별이 쌓여 새 스티커가 열리면 축하
let lastStickers = Math.floor(store.get().stars / STARS_PER_STICKER);
let pendingSticker = null;
function flushCelebration() {
  if (!pendingSticker || adventurePhase) return;
  const d = pendingSticker;
  pendingSticker = null;
  delete document.documentElement.dataset.pendingSticker;
  sfx.fanfare();
  confetti(90);
  openSheet(`<div class="detail celebrate" style="--tone:${d.color}">
    <p class="celebrate-title">${bilingual('새 스티커를 얻었어요!', 'You got a new sticker!')}</p>
    <div class="celebrate-art">${art(d, { label: d.ko })}</div>
    <p class="celebrate-name">${bilingual(d.ko, d.en)}</p>
    <a class="btn-pill" href="#/stickers">${ICON.star}${bilingual('스티커 보러 가기', 'See my stickers')}</a>
  </div>`, () => say([ko(`새 스티커! ${d.ko}`), en(d.en)]));
}
// 별을 받으면: 누른 자리에서 반짝 터지고, 별이 포물선을 그리며 위쪽 별 칸으로 날아가 쏙 들어가요
let lastTap = null, lastStars = store.get().stars;
addEventListener('pointerdown', (e) => { lastTap = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);
const starFly = (n) => {
  const counter = $$('.star-count').find((c) => c.offsetParent) || null;
  if (!counter) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bump = () => { counter.classList.remove('is-bump'); void counter.offsetWidth; counter.classList.add('is-bump'); };
  if (reduce) { bump(); return; }
  const cr = counter.getBoundingClientRect();
  const to = { x: cr.left + cr.height / 2, y: cr.top + cr.height / 2 };
  const from = lastTap && Date.now() - lastTap.t < 3000 ? lastTap : { x: innerWidth / 2, y: innerHeight * .55 };
  const layer = document.createElement('div');
  layer.className = 'star-fly'; layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1600);
  // 반짝 터짐
  const COLORS = ['#FFC93C', '#FF8FA3', '#7FD1AE', '#8DB7FF', '#FFB36B'];
  for (let i = 0; i < 10; i++) {
    const dot = document.createElement('i');
    dot.className = 'star-spark';
    dot.style.left = `${from.x}px`; dot.style.top = `${from.y}px`; dot.style.background = COLORS[i % COLORS.length];
    layer.appendChild(dot);
    const ang = (i / 10) * Math.PI * 2, d = 46 + (i % 3) * 14;
    dot.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(ang) * d}px), calc(-50% + ${Math.sin(ang) * d}px)) scale(1)`, opacity: 1, offset: .55 },
      { transform: `translate(calc(-50% + ${Math.cos(ang) * d * 1.2}px), calc(-50% + ${Math.sin(ang) * d * 1.2 + 12}px)) scale(.2)`, opacity: 0 }], { duration: 650, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'both' });
  }
  // 날아가는 별 (최대 3개)
  const dx = to.x - from.x, dy = to.y - from.y;
  for (let i = 0; i < Math.min(3, n); i++) {
    const st = document.createElement('span');
    st.className = 'star-flyer'; st.innerHTML = ICON.star;
    st.style.left = `${from.x}px`; st.style.top = `${from.y}px`;
    layer.appendChild(st);
    const lift = Math.min(160, 60 + Math.abs(dx) * .15);
    const a = st.animate([
      { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 0 },
      { transform: 'translate(-50%,-50%) scale(1.5) rotate(40deg)', opacity: 1, offset: .18 },
      { transform: `translate(calc(-50% + ${dx * .45}px), calc(-50% + ${dy * .2 - lift}px)) scale(1.2) rotate(200deg)`, offset: .55 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.6) rotate(360deg)`, opacity: 1 }],
      { duration: 900, delay: 120 + i * 110, easing: 'cubic-bezier(0.45, 0, 0.25, 1)', fill: 'both' });
    a.onfinish = () => { st.style.visibility = 'hidden'; bump(); };
  }
};
store.subscribe((s, { external }) => {
  $$('[data-stars]').forEach((b) => (b.textContent = s.stars));
  if (external) {
    // 다른 탭의 별은 표시만 하고 새 스티커 축하는 그 탭에서만 해요.
    $$('[data-sound]').forEach((b) => { b.innerHTML = s.sound ? ICON.speaker : ICON.mute; });
    $$('[data-music]').forEach((b) => {
      b.innerHTML = s.music !== false ? ICON.music : ICON.musicOff;
      b.setAttribute('aria-pressed', s.music !== false);
    });
    music.sync();
  }
  if (!external && s.stars > lastStars) starFly(s.stars - lastStars);
  lastStars = s.stars;
  const k = Math.floor(s.stars / STARS_PER_STICKER);
  if (!external && k > lastStickers && FREE_STICKERS + k <= CAST().length) {
    pendingSticker = CAST()[FREE_STICKERS + k - 1];
    document.documentElement.dataset.pendingSticker = pendingSticker.id; // 자동 업데이트가 이 축하를 건너뛰지 않게
    // 퀴즈를 푸는 중이면 라운드가 끝날 때 보여 주고, 아니면 칭찬 소리가 끝난 뒤 보여 줘요(그새 다른 화면으로 가면 다음에)
    const at = current;
    if (current?.classList.contains('home') || current?.classList.contains('stickers') || current?.querySelector('.quiz-end')) setTimeout(() => current === at && flushCelebration(), 1900);
  }
  lastStickers = k;
});

// 정답을 맞히면 왼쪽 아래에서 친구가 올라와 같이 기뻐해요
const correctSound = sfx.correct.bind(sfx);
sfx.correct = () => { correctSound(); const c = OPEN(); const d = c[Math.floor(Math.random() * c.length)]; buddyCheer(mascotSVG(d)); };
// 빈 곳을 콕 누르면 발자국과 나뭇잎이 톡톡 (놀이 버튼·그림판·스티커 판은 빼고)
document.addEventListener('pointerdown', (e) => { if (tapFun(e, isTruck() ? 'truck' : 'dino', current)) sfx.pop(); });
window.addEventListener('hashchange', route);

// 쉬는 시간: 화면을 옮길 때(늦어도 3분 뒤) 잠깐 쉬자고 말해요. 다른 창이 열려 있으면 기다려요.
const rest = restClock(() => store.get().restMin || 0);
const restNow = (moving) => {
  if (openSheets.size || !rest.due(moving)) return;
  rest.reset();
  const friend = OPEN()[Math.floor(Math.random() * OPEN().length)];
  openSheet(`<div class="detail rest-card">
    <div class="end-art">${art(friend, { label: friend.ko })}</div>
    <h2>${bilingual('우리 잠깐 쉬어요', "Let's take a little break")}</h2>
    <ul class="rest-ideas"><li><span aria-hidden="true">🪟</span>${bilingual('창밖 보기', 'Look outside')}</li><li><span aria-hidden="true">💧</span>${bilingual('물 마시기', 'Drink water')}</li><li><span aria-hidden="true">🙆</span>${bilingual('기지개 켜기', 'Stretch')}</li></ul>
    <button class="btn-pill" data-rested>${bilingual('다 쉬었어요', 'All rested')}</button></div>`, (sh, close) => {
    say([ko('우리 잠깐 쉬어요. 창밖을 보고, 물도 한 모금 마셔요.'), en("Let's take a little break.")]);
    $('[data-rested]', sh).onclick = () => { rest.reset(); close(); };
  });
};
document.addEventListener('pointerdown', () => rest.touch(), true);
setInterval(() => { rest.tick(!document.hidden); restNow(false); }, 15000);
window.addEventListener('hashchange', () => setTimeout(() => restNow(true), 400));
// 앱을 다시 열면 지난번 화면에서 이어 해요
if (!location.hash && resume().route && resume().route !== 'home') history.replaceState(null, '', `#/${resume().route}`);
// 브라우저가 저장 공간을 비울 때도 기록이 지워지지 않게 요청해요
navigator.storage?.persist?.().catch(() => {});
route();
if (store.get().locked) applyLock(true);

// 오프라인 사용 + 자동 업데이트
initAutoUpdate();
