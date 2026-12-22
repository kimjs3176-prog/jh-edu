// 화면을 살아 있게 하는 작은 재미들
// 1) 배경 생물: 구름이 흘러가고, 가끔 익룡(새)이 날아가고, 꼬마 공룡(작은 중장비)이 땅 위를 지나가요.
// 2) 빈 곳을 콕: 누른 자리에 발자국·나뭇잎·꽃(톱니·볼트)이 톡톡 튀어요.
// 3) 색종이: 라운드를 끝내거나 새 스티커·레벨 업처럼 큰일이 있을 때 위에서 쏟아져요.
// 모두 배경 뒤쪽이거나 잠깐이라 놀이를 가리지 않고, '동작 줄이기'에서는 움직이지 않아요.
import { glyph } from './icons.js';
import { DINOS, VEHICLES } from './data.js';
import { dinoSVG } from './dinos.js';
import { vehicleSVG } from './trucks.js';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick = (a) => a[Math.floor(Math.random() * a.length)];

const CLOUD = '<svg viewBox="0 0 120 50" aria-hidden="true"><path d="M18 44 C4 44 2 28 16 26 C14 12 32 6 42 16 C48 2 74 2 80 18 C92 10 108 18 104 30 C118 32 116 44 104 44 Z" fill="#fff"/></svg>';
const BIRDS = '<svg viewBox="0 0 80 30" aria-hidden="true"><g fill="none" stroke="#6B5F7A" stroke-width="3" stroke-linecap="round"><path class="amb-wing" d="M4 14 Q12 4 20 14 Q28 4 36 14"/><path class="amb-wing amb-wing--b" d="M44 22 Q50 14 56 22 Q62 14 68 22"/></g></svg>';

// 작은 친구들: 걸어갈 공룡(네 발로 걷는 친구 위주), 지나갈 중장비
const WALKERS = ['tri', 'stego', 'ankylo', 'brachio', 'diplo', 'para', 'proto', 'iguano', 'smilo'];
const DRIVERS = ['dump', 'mixer', 'roller', 'loader', 'tow', 'bulldozer'];

export function ambient(theme) {
  const el = document.createElement('div');
  el.className = `ambient ambient--${theme}`;
  el.setAttribute('aria-hidden', 'true');
  const clouds = [0, 1, 2].map((i) => `<div class="amb-cloud amb-cloud--${i}">${CLOUD}</div>`).join('');
  let extra = '';
  if (theme === 'truck') {
    const vid = pick(DRIVERS), v = VEHICLES.find((x) => x.id === vid);
    extra = `<div class="amb-flyer amb-birds">${BIRDS}</div>
      <div class="amb-walker amb-walker--truck">${vehicleSVG(v.id, { ...v, noShadow: true, lite: true })}</div>
      <span class="amb-balloon" style="--x:12%">🎈</span><span class="amb-balloon amb-balloon--b" style="--x:84%">🎈</span>`;
  } else {
    const pt = DINOS.find((d) => d.id === 'ptera');
    const wid = pick(WALKERS), w = DINOS.find((d) => d.id === wid);
    extra = `<div class="amb-flyer">${dinoSVG(pt.type, { ...pt, lite: true })}</div>
      <div class="amb-walker">${dinoSVG(w.type, { ...w, lite: true })}</div>
      <span class="amb-bfly" style="--x:10%;--y:62%">🦋</span><span class="amb-bfly amb-bfly--b" style="--x:86%;--y:52%">🦋</span>`;
  }
  el.innerHTML = clouds + extra;
  return el;
}

// 빈 곳을 콕 누르면 톡톡
const SKIP = 'button, a, input, select, textarea, label, canvas, [role="button"], [role="tab"], [data-i], [data-act], .tile, .letter, .number, .opt, .hero, .card-art, .sheet-wrap, .sb-board, .sb-tray, .grow-stage, .trace-pad, .chip, .strip-item';
let lastPop = 0, tapLayer = null, tapTimer = 0;
export function tapFun(e, theme, screen) {
  if (!screen || !screen.contains(e.target) || e.target.closest(SKIP)) return false;
  const now = Date.now();
  if (now - lastPop < 220) return false;
  lastPop = now;
  tapLayer?.remove();
  clearTimeout(tapTimer);
  const layer = tapLayer = document.createElement('div');
  layer.className = 'tap-fun';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  tapTimer = setTimeout(() => { layer.remove(); tapLayer = null; }, 970);
  const x = e.clientX, y = e.clientY;
  const stamp = document.createElement('span');
  stamp.className = 'tap-stamp';
  stamp.innerHTML = theme === 'truck' ? '🚧' : glyph('🐾');
  stamp.style.left = `${x}px`; stamp.style.top = `${y}px`;
  layer.appendChild(stamp);
  if (reduced()) {
    stamp.style.transform = 'translate(-50%,-50%)';
    stamp.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 0 }], { duration: 320, fill: 'both' });
    return true;
  }
  stamp.animate([{ transform: 'translate(-50%,-50%) scale(.5) rotate(-15deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.15) rotate(0deg)', opacity: 1, offset: .2 },
    { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,-50%) scale(.9)', opacity: 0 }], { duration: 900, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'both' });
  const bits = theme === 'truck' ? ['⚙️', '🔩', '✨', '⭐'] : ['🍃', '🌸', '🌼', '✨'];
  for (let i = 0; i < 3; i++) {
    const b = document.createElement('span');
    b.className = 'tap-bit';
    b.innerHTML = glyph(bits[i % bits.length]);
    b.style.left = `${x}px`; b.style.top = `${y}px`;
    layer.appendChild(b);
    const ang = -Math.PI / 2 + (i - 1) * .54, d = 34 + i * 8;
    b.animate([{ transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 0 },
      { transform: `translate(calc(-50% + ${Math.cos(ang) * d}px), calc(-50% + ${Math.sin(ang) * d}px)) scale(1) rotate(${(Math.random() - .5) * 120}deg)`, opacity: 1, offset: .45 },
      { transform: `translate(calc(-50% + ${Math.cos(ang) * d * 1.15}px), calc(-50% + ${Math.sin(ang) * d + 40}px)) scale(.7) rotate(${(Math.random() - .5) * 240}deg)`, opacity: 0 }],
    { duration: 720, delay: i * 34, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'both' });
  }
  return true;
}

// 색종이 쏟아지기
const CONFETTI = ['#FF6B6B', '#FFC93C', '#6CC46A', '#4DA3FF', '#B07CFF', '#FF8FC8', '#FF9F43'];
let confettiLayer = null, confettiTimer = 0;
export function confetti(n = 70) {
  if (reduced()) return;
  confettiLayer?.remove();
  clearTimeout(confettiTimer);
  const layer = confettiLayer = document.createElement('div');
  layer.className = 'confetti';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  confettiTimer = setTimeout(() => { layer.remove(); confettiLayer = null; }, 2400);
  const W = innerWidth, H = innerHeight;
  for (let i = 0; i < Math.min(n, 52); i++) {
    const c = document.createElement('i');
    const x = Math.random() * W, drift = (Math.random() - .5) * 160, spin = (Math.random() - .5) * 1080;
    c.style.left = `${x}px`;
    c.style.background = CONFETTI[i % CONFETTI.length];
    // 종이 조각 사이에 동그라미와 별이 섞여 내려요
    if (i % 4 === 0) c.style.borderRadius = '50%';
    c.style.width = `${8 + Math.random() * 8}px`; c.style.height = `${10 + Math.random() * 10}px`;
    if (i % 4 === 2) { c.className = 'is-star'; c.style.width = c.style.height = `${18 + Math.random() * 10}px`; }
    layer.appendChild(c);
    c.animate([{ transform: 'translate(0, -40px) rotate(0deg)', opacity: 1 },
      { transform: `translate(${drift * .6}px, ${H * .55}px) rotate(${spin * .6}deg)`, opacity: 1, offset: .6 },
      { transform: `translate(${drift}px, ${H + 40}px) rotate(${spin}deg)`, opacity: .9 }],
    { duration: 1350 + Math.random() * 660, delay: Math.random() * 320, easing: 'cubic-bezier(0.3, 0.1, 0.6, 1)', fill: 'both' });
  }
}

// 인사를 다시 눌러도 그 친구의 음표는 한 겹만 보여요.
const noteFx = new WeakMap();
export function clearNotes(el) {
  const before = noteFx.get(el);
  if (before) { clearTimeout(before.timer); before.layer.remove(); noteFx.delete(el); }
}
export function notes(el) {
  if (!el) return;
  clearNotes(el);
  if (reduced()) return;
  const r = el.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'tap-fun';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  noteFx.set(el, { layer, timer: setTimeout(() => clearNotes(el), 930) });
  ['🎵', '🎶', '✨'].forEach((t, i) => {
    const n = document.createElement('span');
    n.className = 'tap-bit';
    n.textContent = t;
    n.style.left = `${r.left + r.width * (0.39 + i * 0.13)}px`;
    n.style.top = `${r.top + r.height * 0.23}px`;
    layer.appendChild(n);
    const sway = (i - 1) * 12;
    n.animate([{ transform: 'translate(-50%,-50%) scale(.8)', opacity: 0 },
      { transform: `translate(calc(-50% + ${sway}px), calc(-50% - 22px)) scale(1)`, opacity: 1, offset: .28 },
      { transform: `translate(calc(-50% + ${sway * 1.6}px), calc(-50% - 58px)) scale(.88)`, opacity: 0 }],
    { duration: 680, delay: i * 92, easing: 'ease-out', fill: 'both' });
  });
}

// 정답 친구: 왼쪽 아래에서 쏙 올라와 만세하고 들어가요
const CHEERS = [['최고!', 'Great!'], ['잘했어!', 'Well done!'], ['멋져요!', 'Awesome!'], ['짝짝짝!', 'Yay!'], ['맞았어!', 'Right!']];
let buddyEl = null, buddyTimer = 0, buddyOutTimer = 0, cheerIdx = 0;
function clearBuddy() {
  clearTimeout(buddyTimer); clearTimeout(buddyOutTimer);
  buddyEl?.remove();
  buddyEl = null;
}
export function clearSceneFx() {
  clearBuddy();
  clearTimeout(confettiTimer); confettiLayer?.remove(); confettiLayer = null;
  clearTimeout(tapTimer); tapLayer?.remove(); tapLayer = null;
}
export function buddyCheer(artHTML) {
  clearBuddy();
  const el = buddyEl = document.createElement('div');
  el.className = 'buddy';
  el.setAttribute('aria-hidden', 'true');
  const [k, e] = CHEERS[cheerIdx++ % CHEERS.length];
  el.innerHTML = `<p class="buddy-say"><span>${k}</span><small>${e}</small></p><div class="buddy-art">${artHTML}</div>`;
  // 중장비 친구는 춤 대신 저마다의 일(삽 뜨기·짐 붓기·사다리 올리기…)을 짧게 해 보여요
  if (!reduced() && el.querySelector('.buddy-art .truck')) el.querySelector('.buddy-art').classList.add('is-work');
  document.body.appendChild(el);
  el.classList.add('is-in');
  buddyTimer = setTimeout(() => {
    el.classList.remove('is-in'); el.classList.add('is-out');
    buddyOutTimer = setTimeout(clearBuddy, reduced() ? 0 : 240);
  }, reduced() ? 1500 : 1480);
}

// 알이 깨질 때: 빛이 번쩍, 껍데기 조각이 사방으로, 색종이까지
export function hatchBurst(stage, theme) {
  if (!stage) return;
  stage.querySelector('.hatch-fx')?.remove();
  const fx = document.createElement('div');
  fx.className = 'hatch-fx';
  fx.setAttribute('aria-hidden', 'true');
  fx.innerHTML = '<div class="hatch-rays"></div>';
  stage.appendChild(fx);
  setTimeout(() => fx.remove(), 2200);
  if (reduced()) return;
  const color = theme === 'truck' ? ['#EBC793', '#D9A866'] : ['#FFF6DC', '#FFE3A3'];
  for (let i = 0; i < 7; i++) {
    const s = document.createElement('i');
    s.className = `hatch-shell${theme === 'truck' ? ' hatch-shell--box' : ''}`;
    s.style.background = color[i % 2];
    fx.appendChild(s);
    const ang = -Math.PI / 2 + (i - 3) * .38, d = 62 + Math.random() * 50;
    const dx = Math.cos(ang) * d, dy = Math.sin(ang) * d;
    s.animate([{ transform: 'translate(-50%,-50%) rotate(0deg) scale(.6)', opacity: 1 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${(Math.random() - .5) * 360}deg) scale(1)`, opacity: 1, offset: .45 },
      { transform: `translate(calc(-50% + ${dx * 1.25}px), calc(-50% + ${dy + 128}px)) rotate(${(Math.random() - .5) * 720}deg) scale(.9)`, opacity: 0 }],
    { duration: 1100, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)', fill: 'both' });
  }
  confetti(38);
}
