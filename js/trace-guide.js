import { glyph } from './icons.js';
// Handwriting paths in a 100 × 100 practice square. Each inner array is one pen stroke.
const circle = [[50, 20], [36, 22], [24, 32], [20, 50], [24, 68], [37, 78], [50, 80], [63, 78], [76, 68], [80, 50], [76, 32], [64, 22], [50, 20]];
const C = [[78, 29], [65, 19], [49, 17], [32, 24], [21, 36], [17, 50], [21, 65], [32, 77], [49, 83], [65, 80], [78, 70]];
const compose = (left, right) => [
  ...left.map(stroke => stroke.map(([x, y]) => [7 + x * .48, 9 + y * .82])),
  ...right.map(stroke => stroke.map(([x, y]) => [51 + x * .44, 3 + y * .94])),
];
const ko = {
  'ㄱ': [[[22, 25], [76, 25], [76, 78]]],
  'ㄴ': [[[23, 24], [23, 76], [77, 76]]],
  'ㄷ': [[[23, 25], [77, 25]], [[23, 25], [23, 76], [77, 76]]],
  'ㅁ': [[[23, 25], [23, 76]], [[23, 25], [77, 25], [77, 76]], [[23, 76], [77, 76]]],
  'ㅅ': [[[50, 23], [38, 52], [20, 77]], [[48, 37], [62, 61], [80, 77]]],
  'ㅇ': [circle],
  'ㅏ': [[[37, 18], [37, 82]], [[37, 49], [68, 49]]],
  'ㅗ': [[[50, 27], [50, 68]], [[20, 68], [80, 68]]],
  'ㅡ': [[[20, 50], [80, 50]]],
  'ㅣ': [[[50, 18], [50, 82]]],
};
for (const [syllable, consonant] of [['가', 'ㄱ'], ['나', 'ㄴ'], ['다', 'ㄷ'], ['아', 'ㅇ']]) {
  ko[syllable] = compose(ko[consonant], ko['ㅏ']);
}

export const GUIDED = {
  ko,
  en: {
    A: [[[22, 82], [50, 18]], [[50, 18], [78, 82]], [[33, 57], [67, 57]]],
    B: [[[29, 19], [29, 81]], [[29, 19], [54, 19], [68, 24], [74, 32], [70, 41], [59, 48], [29, 48], [57, 48], [71, 54], [78, 64], [74, 74], [62, 81], [29, 81]]],
    C: [C],
    D: [[[29, 19], [29, 81]], [[29, 19], [49, 19], [65, 25], [76, 36], [80, 50], [76, 64], [65, 75], [49, 81], [29, 81]]],
    I: [[[28, 20], [72, 20]], [[50, 20], [50, 80]], [[28, 80], [72, 80]]],
    L: [[[28, 19], [28, 81], [76, 81]]],
    O: [[[50, 18], [35, 20], [23, 33], [18, 50], [23, 67], [35, 80], [50, 82], [65, 80], [77, 67], [82, 50], [77, 33], [65, 20], [50, 18]]],
    T: [[[21, 22], [79, 22]], [[50, 22], [50, 81]]],
  },
  num: {
    '1': [[[50, 20], [50, 80]]],
    '2': [[[26, 32], [34, 22], [47, 18], [60, 20], [73, 29], [74, 41], [65, 53], [48, 65], [27, 80], [76, 80]]],
    '3': [[[27, 24], [41, 19], [58, 19], [71, 25], [75, 35], [68, 44], [53, 48], [44, 48], [62, 49], [74, 57], [77, 68], [67, 79], [52, 82], [37, 80], [25, 73]]],
    '4': [[[55, 19], [24, 59], [76, 59]], [[60, 20], [60, 81]]],
    '5': [[[74, 20], [33, 20], [29, 48], [43, 44], [58, 45], [70, 51], [75, 62], [70, 74], [58, 81], [43, 82], [27, 75]]],
  },
};

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function resample(points, divisions) {
  const cumulative = [0];
  for (let i = 1; i < points.length; i++) cumulative.push(cumulative[i - 1] + distance(points[i], points[i - 1]));
  const length = cumulative.at(-1);
  if (!length) return { length, samples: points };
  let j = 1;
  const samples = Array.from({ length: divisions + 1 }, (_, i) => {
    const along = length * i / divisions;
    while (cumulative[j] < along && j < points.length - 1) j++;
    const a = points[j - 1], b = points[j];
    const t = (along - cumulative[j - 1]) / (cumulative[j] - cumulative[j - 1] || 1);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  });
  return { length, samples };
}

export function closeToStart(point, stroke) {
  const start = stroke[0], end = stroke.at(-1);
  const fromStart = distance(point, start);
  // Short syllable strokes keep a large target without accepting the other end.
  return fromStart <= 15 && (distance(start, end) <= 8 || fromStart <= distance(point, end) + 2);
}

// Big target and no time limit. Assess sequence/shape, not drawing speed or pixel-perfection.
export function assessStroke(stroke, drawn) {
  if (!drawn.length || !closeToStart(drawn[0], stroke)) return 'start';
  const ref = resample(stroke, 20);
  const ink = resample(drawn, 24);
  if (ink.length < ref.length * .6 || distance(drawn.at(-1), stroke.at(-1)) > 16) return 'end';
  if (distance(stroke[0], stroke.at(-1)) > 8 && !closeToStart(drawn.at(-1), stroke.slice().reverse())) return 'end';
  if (ink.length > ref.length * 2.6) return 'path';
  let checkpoint = 0, good = 0;
  for (const p of ink.samples) {
    if (ref.samples.some(q => distance(p, q) <= 13)) good++;
    // A closed loop or corner still needs its ordered intermediate landmarks.
    while (checkpoint < 5 && distance(p, ref.samples[checkpoint * 4 + 4]) <= 14) checkpoint++;
  }
  return good >= 20 && checkpoint === 5 ? 'ok' : 'path';
}

export function traceFrame(width, height) {
  const size = Math.min(width, height) * .92;
  const x = (width - size) / 2, y = (height - size) / 2;
  return {
    toBoard: ([u, v]) => [x + size * u / 100, y + size * v / 100],
    toGuide: ([u, v]) => [(u - x) * 100 / size, (v - y) * 100 / size],
    size,
  };
}

// Mounted on the writing page only. Keep the original free-practice canvas and grading separate.
export function mountGuidedWriting(root, { bi, cardFor, pronounce, store, sfx, reduced }) {
  const $ = sel => root.querySelector(sel);
  const $$ = sel => [...root.querySelectorAll(sel)];
  root.innerHTML = `
    <div class="write-languages" role="group" aria-label="글자 종류 / Kinds of letters">
      <button type="button" class="chip is-on" data-language="ko" aria-pressed="true">${bi('한글', 'Korean')}</button>
      <button type="button" class="chip" data-language="en" aria-pressed="false">${bi('알파벳', 'Alphabet')}</button>
      <button type="button" class="chip" data-language="num" aria-pressed="false">${bi('숫자', 'Numbers')}</button>
    </div>
    <div class="write-card">
      <button type="button" class="write-example chip" data-write-word></button>
      <p class="write-instruction" aria-live="polite" aria-atomic="true"></p>
    </div>
    <div class="write-paper"><canvas aria-label="손가락으로 쓰는 연습장 / Finger writing pad" role="img"></canvas></div>
    <div class="write-feedback" role="status"></div>
    <div class="write-actions">
      <button type="button" class="btn-pill btn-pill--ghost" data-write-demo>✦ ${bi('시범 보기', 'Show me')}</button>
      <button type="button" class="btn-pill btn-pill--ghost" data-write-reset>↺ ${bi('처음부터', 'Start over')}</button>
      <button type="button" class="btn-pill" data-write-next hidden>→ ${bi('다음 글자', 'Next letter')}</button>
    </div>
    <div class="write-letters" role="group" aria-label="연습할 글자 / Practice letters"></div>`;
  const canvas = $('canvas'), ctx = canvas.getContext('2d');
  const feedback = $('.write-feedback'), instruction = $('.write-instruction'), word = $('[data-write-word]');
  const demo = $('[data-write-demo]'), next = $('[data-write-next]'), row = $('.write-letters');
  const first = { ko: 'ㅡ', en: 'L', num: '1' };
  let group = 'ko', ch = first.ko, accepted = [], input = null, animation = 0;
  let width = 0, height = 0, dpr = 1, frame;
  const path = () => GUIDED[group][ch];
  const active = () => path()[accepted.length];
  const keys = () => (group === 'ko' ? ['ㅡ', 'ㅣ', ...Object.keys(GUIDED.ko).filter(key => key !== 'ㅡ' && key !== 'ㅣ')] :
    group === 'en' ? ['L', 'I', ...Object.keys(GUIDED.en).filter(key => key !== 'L' && key !== 'I')] : Object.keys(GUIDED.num));
  const halt = () => { if (animation) cancelAnimationFrame(animation); animation = 0; };
  const pen = (pts, color, weight, dash = []) => {
    if (!pts.length) return;
    ctx.strokeStyle = color; ctx.lineWidth = weight; ctx.lineJoin = ctx.lineCap = 'round'; ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(...pts[0]);
    for (const p of pts.slice(1)) ctx.lineTo(...p);
    ctx.stroke(); ctx.setLineDash([]);
  };
  const circleAt = (point, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(...point, r, 0, Math.PI * 2); ctx.fill(); };
  const draw = (demoDot = null, showEnd = false, nudge = false) => {
    if (!frame) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, width, height);
    for (const pts of path()) pen(pts.map(frame.toBoard), '#dec19a', Math.max(12, frame.size * .073));
    for (const pts of accepted) pen(pts.map(frame.toBoard), '#35746a', Math.max(9, frame.size * .045));
    const stroke = active();
    if (!stroke) return;
    const pts = stroke.map(frame.toBoard), start = pts[0], near = pts[1];
    pen(pts, '#865f4b', 2, [3, 6]);
    if (input) {
      const ink = input.points.map(frame.toBoard);
      if (ink.length === 1) circleAt(ink[0], 5, '#b64b1e');
      else pen(ink, '#b64b1e', Math.max(9, frame.size * .045));
    } else {
      const angle = Math.atan2(near[1] - start[1], near[0] - start[0]);
      // The first segment may be short (a circle). Show the tangent after the start marker.
      const [x, y] = [start[0] + Math.cos(angle) * 22, start[1] + Math.sin(angle) * 22];
      pen([[x - 8 * Math.cos(angle - .62), y - 8 * Math.sin(angle - .62)], [x, y], [x - 8 * Math.cos(angle + .62), y - 8 * Math.sin(angle + .62)]], '#874424', 2.5);
      if (nudge) circleAt(start, 20, 'rgba(255, 209, 63, 0.55)');
      circleAt(start, 12, '#874424');
      ctx.fillStyle = '#fffdf6'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(accepted.length + 1), ...start);
    }
    if (demoDot) { circleAt(demoDot, 10, '#fffdf6'); circleAt(demoDot, 6, '#b64b1e'); }
    if (showEnd) { circleAt(pts.at(-1), 9, '#fffdf6'); circleAt(pts.at(-1), 5, '#35746a'); }
  };
  const label = () => {
    const count = accepted.length, total = path().length;
    instruction.innerHTML = count === total
      ? bi('획을 모두 썼어요!', 'All strokes finished!')
      : bi(`${count + 1}번째 획 · 숫자 점에서 시작해요`, `Stroke ${count + 1} of ${total} · Start at the numbered dot`);
    demo.hidden = !active();
    next.hidden = !!active();
  };
  const alert = (ko, en, good = false) => {
    feedback.innerHTML = bi(ko, en);
    feedback.classList.toggle('is-good', good);
  };
  const menu = () => {
    const x = cardFor(group, ch);
    word.innerHTML = `<span class="write-glyph" aria-hidden="true">${ch}</span>${glyph(x.pic)}${bi(x.ko, x.en)}`;
    word.setAttribute('aria-label', `${x.ko} 듣기 / Listen to ${x.en}`);
    row.innerHTML = keys().map(value => `<button type="button" class="chip ${store.get().traced.includes(value) ? 'is-done' : ''} ${value === ch ? 'is-on' : ''}" data-write-letter="${value}" aria-pressed="${value === ch}" lang="${group === 'en' ? 'en' : 'ko'}">${value}</button>`).join('');
    $$('[data-write-letter]').forEach(button => {
      button.onclick = () => {
        const focus = button === document.activeElement;
        ch = button.dataset.writeLetter; reset(); menu(); pronounce(group, ch);
        if (focus) $(`[data-write-letter="${ch}"]`)?.focus({ preventScroll: true });
      };
    });
  };
  const reset = () => {
    halt(); input = null; accepted = [];
    alert('한 획씩 천천히 따라 써요.', 'Follow one stroke at a time.');
    label(); draw();
  };
  $$('[data-language]').forEach(b => {
    b.onclick = () => {
      group = b.dataset.language; ch = first[group];
      $$('[data-language]').forEach(x => { x.setAttribute('aria-pressed', x === b); x.classList.toggle('is-on', x === b); });
      reset(); menu(); sfx.pop();
    };
  });
  word.onclick = () => pronounce(group, ch);
  $('[data-write-reset]').onclick = reset;
  next.onclick = () => {
    ch = keys()[(keys().indexOf(ch) + 1) % keys().length];
    reset(); menu(); word.focus({ preventScroll: true });
  };
  const point = e => {
    const box = canvas.getBoundingClientRect();
    return frame.toGuide([e.clientX - box.left, e.clientY - box.top]);
  };
  canvas.addEventListener('pointerdown', e => {
    if (!frame || input || !active() || (e.pointerType === 'mouse' && e.button !== 0)) return;
    halt();
    const start = point(e);
    if (!closeToStart(start, active())) {
      sfx.pop();
      alert('먼저 숫자가 있는 점을 짚어 봐요.', 'Start on the numbered dot.'); draw(null, false, true); return;
    }
    canvas.setPointerCapture(e.pointerId);
    input = { id: e.pointerId, points: [start] }; draw();
  });
  canvas.addEventListener('pointermove', e => {
    if (input?.id !== e.pointerId) return;
    if (input.points.length < 3000) input.points.push(point(e));
    draw();
  });
  canvas.addEventListener('pointerup', e => {
    if (input?.id !== e.pointerId) return;
    const pts = input.points.concat([point(e)]); input = null;
    const outcome = assessStroke(active(), pts);
    if (outcome !== 'ok') {
      sfx.wrong?.();
      if (outcome === 'end') alert('획의 끝까지 천천히 이어 봐요.', 'Keep going to the end of the stroke.');
      else alert('화살표를 보고 같은 방향으로 이어 봐요.', 'Follow the arrow in the same direction.');
      draw(null, outcome === 'end', false); return;
    }
    accepted.push(pts);
    if (!active()) {
      store.addUnique('traced', ch, 1);
      alert('또박또박 잘 썼어요!', 'You wrote it carefully!', true);
      sfx.correct(); pronounce(group, ch); menu();
    } else {
      alert('좋아요! 다음 숫자 점부터 써 봐요.', 'Good! Start at the next numbered dot.', true);
      (sfx.tap ? sfx.tap(accepted.length - 1) : sfx.pop());
    }
    label(); draw();
  });
  const cancel = e => { if (input?.id === e.pointerId) { input = null; draw(); } };
  canvas.addEventListener('pointercancel', cancel);
  canvas.addEventListener('lostpointercapture', cancel);
  demo.onclick = () => {
    if (!frame || !active() || input) return;
    halt();
    if (reduced()) { draw(null, true); return; }
    const dots = resample(active(), 24).samples.map(frame.toBoard), start = performance.now();
    const tick = now => {
      const i = Math.min(dots.length - 1, Math.floor((now - start) / 1450 * (dots.length - 1)));
      draw(dots[i]);
      animation = i < dots.length - 1 ? requestAnimationFrame(tick) : 0;
    };
    animation = requestAnimationFrame(tick);
  };
  const size = () => {
    const box = canvas.getBoundingClientRect(); if (!box.width || !box.height) return;
    width = box.width; height = box.height; dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * dpr; canvas.height = height * dpr;
    halt(); input = null; frame = traceFrame(width, height); draw();
  };
  const observer = new ResizeObserver(size);
  observer.observe(canvas);
  menu(); reset();
  return { dispose() { observer.disconnect(); halt(); }, hide() { halt(); input = null; } };
}
