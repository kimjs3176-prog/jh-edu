// 동화책 공사장: 기존 차량 그림의 도구 끝에서 자재가 나와 공사 현장에 닿아요.
// 저장과 공정 계산은 호출부가 맡고, 이 모듈은 화면에 붙은 한 장면만 관리해요.
const NS = 'http://www.w3.org/2000/svg';
const jobs = {
  excavator: { tool: ['.vt-bucket', 183, 105], icon: 'soil', action: ['흙을 퍼 올려요', 'Scooping soil'], type: 'dig' },
  dump: { tool: ['.vt-bed', 22, 51], icon: 'soil', action: ['자갈을 쏟아요', 'Unloading gravel'], type: 'dump' },
  mixer: { tool: ['.vt-spin', 118, 84], icon: 'concrete', action: ['콘크리트를 부어요', 'Pouring concrete'], type: 'pour' },
  crane: { tool: ['.vt-payload', 36, 77], icon: 'beam', action: ['들보를 들어 옮겨요', 'Lifting the beam'], type: 'lift' },
  forklift: { tool: ['.vt-payload', 175, 110], icon: 'crate', action: ['벽돌을 나르고 있어요', 'Delivering bricks'], type: 'carry' },
  pump: { tool: ['.vt-pump', 40, 58], icon: 'concrete', action: ['호스로 콘크리트를 보내요', 'Pumping concrete'], type: 'pour' },
  ladder: { tool: ['.vt-ladder', 181, 24], icon: 'check', action: ['높은 층을 살펴봐요', 'Checking the upper floor'], type: 'inspect' },
};
const service = {
  fuel: { ready: ['주유 호스를 연결해요', 'Connecting the fuel hose'], action: ['연료가 들어가요', 'Fuel is flowing'] },
  fix: { ready: ['공구를 꺼내요', 'Getting the wrench'], action: ['볼트를 조여요', 'Tightening the bolt'] },
  parts: { ready: ['새 부품을 가져와요', 'Bringing new parts'], action: ['타이어와 오일을 바꿔요', 'Changing the tire and oil'] },
};
const ink = '#775845';
const drawings = {
  soil: '<path d="M-16 7-11-3-4-3 0-10 8-6 16 3 12 9H-12Z" fill="#C79C71"/><path d="M-12 4l4-2m7 1 4-6m4 8 4-1" fill="none" stroke="#F1D6A8"/>',
  concrete: '<path d="M0-12Q4-5 8 0A9 9 0 1 1-8 0Q-4-5 0-12Z" fill="#9CB2B5"/><path d="M-4 3q-1 3 2 4" fill="none" stroke="#E8F0E3"/>',
  beam: '<path d="M-17-5-12-10H18L14-5V6H-17Z" fill="#DFAD67"/><path d="M-17-5h31l4-5m-4 5V6M-12 1H8" fill="none"/><path d="M-15-3 0-13 13-6" stroke="#667477" fill="none"/>',
  crate: '<path d="M-17-10h33V9h-33zM-19 9h38v4h-38z" fill="#D99475"/><path d="M-17-1h33m-23-9v9M6-1V9" fill="none" stroke="#FADDAD"/>',
  check: '<circle r="12" fill="#DDE9BF"/><path d="m-6 0 4 4 8-9" fill="none" stroke="#43785F" stroke-width="3"/>',
  tire: '<circle r="12" fill="#555F69"/><circle r="7" fill="#A7AA9F"/><circle r="3.5" fill="#FFF1D3"/><path d="M-10-4-6-2m16-2-4 2m2 10-3-3m-10 3 3-3" stroke="#E7DBBC"/>',
  oil: '<path d="M-9-5h10L7-11l6 4-7 6v13H-9Z" fill="#CF896C"/><path d="M-5-1h6v8h-6z" fill="#F5DB97"/>',
  nozzle: '<path d="M-9 12V2Q-9-3-4-3H1l6-8 5 4-6 9v9H0V4h-4v8Z" fill="#81AA88"/><path d="M1 2 7-6" fill="none" stroke="#E0EDC8"/>',
  wrench: '<path d="M-10 11Q-14 7-10 4L1-4Q-1-12 7-13L5-7 9-5 13-10Q17 0 6 2L-6 12Q-8 14-10 11Z" fill="#A5C3C8"/><circle cx="-8" cy="8" r="1.3" fill="#FFEDCD"/>',
};
const make = (root, tag, attrs = {}) => {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  root.append(node);
  return node;
};
const at = ([x, y], scale = 1, angle = 0) => `translate(${x}px,${y}px) rotate(${angle}deg) scale(${scale})`;
const add = ([x, y], dx, dy) => [x + dx, y + dy];
const mid = ([x, y], [ex, ey], t) => [x + (ex - x) * t, y + (ey - y) * t];
const pathThrough = (a, b, c) => `M${a.join(' ')} Q${b.join(' ')} ${c.join(' ')}`;

export function makeBuildMotion(stage) {
  const status = document.createElement('p');
  status.className = 'build-command-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-atomic', 'true');
  stage.append(status);
  const names = ['ko', 'en'].map(lang => {
    const span = document.createElement('span');
    span.className = `bi-${lang}`;
    span.lang = lang;
    status.append(span);
    return span;
  });
  let layer = null, frame = null, token = 0;
  const timers = new Set(), animations = new Set();
  const show = (state, words) => {
    stage.dataset.buildPhase = state;
    names.forEach((n, i) => { n.textContent = words[i]; });
  };
  const stop = () => {
    token++;
    for (const timer of timers) clearTimeout(timer);
    timers.clear();
    for (const animation of animations) animation.cancel();
    animations.clear();
    layer?.remove();
    layer = null;
    names.forEach(n => { n.textContent = ''; });
    delete stage.dataset.buildPhase;
    delete stage.dataset.buildAction;
    delete stage.dataset.buildRise;
  };
  const later = (ms, fn) => {
    const active = token;
    const timer = setTimeout(() => { timers.delete(timer); if (active === token && stage.isConnected) fn(); }, ms);
    timers.add(timer);
  };
  const animate = (node, frames, duration, delay = 0, easing = 'ease-in-out') => {
    const animation = node.animate(frames, { duration, delay, easing, fill: 'both' });
    animations.add(animation);
  };
  const place = (node, x, y) => {
    const matrix = node?.getScreenCTM();
    if (!matrix) return [frame.width * .5, frame.height * .75];
    const p = new DOMPoint(x, y).matrixTransform(matrix);
    return [p.x - frame.left, p.y - frame.top];
  };
  const glyph = (kind) => {
    const node = make(layer, 'g', { class: `build-motion-prop build-motion-${kind}`, fill: 'none', stroke: ink, 'stroke-width': 1.65, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    node.innerHTML = drawings[kind];
    return node;
  };
  const trace = (d, color, width, attrs) => make(layer, 'path', {
    d, fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', ...attrs,
  });
  const mark = (p, color, size = 11, delay = 0) => {
    const [cx, cy] = p;
    const halo = make(layer, 'circle', { cx, cy, r: size, fill: 'none', stroke: color, 'stroke-width': 2.5, 'stroke-dasharray': '4 4' });
    animate(halo, [{ opacity: 0 }, { opacity: 1, offset: .24 }, { opacity: 0 }], 640, delay);
  };
  const sparkle = (p, delay = 0) => {
    for (const [dx, dy] of [[-16, -3], [1, -19], [15, -7]]) {
      const flower = make(layer, 'path', { d: 'M-6 0H6M0-6V6', fill: 'none', stroke: '#FFDF8A', 'stroke-width': 3, 'stroke-linecap': 'round' });
      animate(flower, [
        { transform: at(p, .3), opacity: 0 }, { opacity: 1, offset: .35 },
        { transform: at(add(p, dx, dy), 1), opacity: 0 },
      ], 430, delay, 'ease-out');
    }
  };
  const fly = (kind, poses, duration, delay = 0) => {
    const node = glyph(kind);
    animate(node, poses.map(([p, scale, angle, opacity, offset]) => ({
      transform: at(p, scale, angle), opacity, offset,
    })), duration, delay);
    return node;
  };
  const stagePoint = (art, worker, from, type, floors) => {
    if (type === 'dig') {
      const direction = from[0] > frame.width * .64 ? -1 : 1;
      return place(art, direction === -1 ? 235 : 157, 261);
    }
    if (!floors || type === 'dump') return place(art, 225, 251);
    const row = art?.querySelector(`.floor[data-floor="${floors}"] rect`);
    const y = row ? Number(row.getAttribute('y')) : 232;
    return place(art || worker, type === 'inspect' ? 251 : type === 'carry' ? 225 : 190, y);
  };
  const flow = (from, to, color) => {
    const curve = pathThrough(from, add(mid(from, to, .5), 0, 28), to);
    const bed = trace(curve, '#FFF0CD', 7, { opacity: '.78' });
    const stream = trace(curve, color, 4, { pathLength: 1, 'stroke-dasharray': 1 });
    animate(bed, [{ opacity: 0 }, { opacity: .9, offset: .2 }, { opacity: 0 }], 900);
    animate(stream, [{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: .65 }, { strokeDashoffset: 0, opacity: 0 }], 900);
  };
  const transfer = (job, art, worker, floors) => {
    const [part, x, y] = job.tool;
    // The top paint layer's articulated group gives us its actual pose halfway through the job.
    const from = place(worker?.querySelector(`.dino-paper ${part}`) || worker, x, y);
    const to = stagePoint(art, worker, from, job.type, floors);
    mark(from, '#FFF0A3');
    if (job.type === 'pour') {
      flow(from, to, '#849DA2');
      for (let i = 0; i < 3; i++) {
        fly('concrete', [[from, .43, 0, 0, 0], [mid(from, to, .46), .54, 0, 1, .45], [to, .3, 0, 0, 1]], 600, 110 * i);
      }
    } else if (job.type === 'dig' || job.type === 'dump') {
      const pickup = job.type === 'dig' ? to : from;
      const drop = job.type === 'dig' ? add(from, -18, 6) : to;
      for (let i = 0; i < 3; i++) {
        fly(job.icon, [
          [add(pickup, i * 7, 1), .48, -10, 0, 0],
          [add(mid(pickup, drop, .56), i * 7, -35 + i * 6), .68, i * 42, 1, .53],
          [add(drop, i * 7, i * 3), .42, i * 65, 0, 1],
        ], 650, 110 * i);
      }
    } else {
      const crest = add(mid(from, to, .56), 0, job.type === 'lift' ? -Math.min(41, frame.height * .14) : -20);
      const guide = trace(pathThrough(from, crest, to), '#FFF5C9', 2, { 'stroke-dasharray': '4 6' });
      animate(guide, [{ opacity: 0 }, { opacity: .95, offset: .24 }, { opacity: 0 }], 910);
      fly(job.icon, [[from, .62, -9, 0, 0], [crest, 1, 0, 1, .48], [to, .79, 0, 1, .82], [to, .54, 0, 0, 1]], 900);
    }
    return to;
  };
  const maintain = (kind, worker, before, after) => {
    const wheel = worker?.querySelector('.dino-paper .vt-wheel');
    const box = wheel?.getBBox();
    const hub = box ? place(wheel, box.x + box.width / 2, box.y + box.height / 2) : place(worker, 52, 119);
    const panel = place(worker, 54, 95);
    const side = Math.max(1, Math.min(frame.width - 18, panel[0]));
    const supply = [Math.max(20, side - Math.min(84, frame.width * .18)), panel[1] - 23];
    if (kind === 'fuel') {
      const hose = trace(pathThrough(supply, add(mid(supply, panel, .5), -4, 38), panel), '#547763', 4, { pathLength: 1, 'stroke-dasharray': 1 });
      animate(hose, [{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, offset: .4 }, { opacity: 1, offset: .83 }, { opacity: 0 }], 1320);
      fly('nozzle', [[supply, .8, -66, 0, 0], [add(panel, -7, -3), .83, 58, 1, .38], [add(panel, -7, -3), .83, 58, 1, .85], [panel, .58, 0, 0, 1]], 1320);
    } else if (kind === 'fix') {
      fly('wrench', [[supply, .8, -45, 0, 0], [panel, 1, 0, 1, .25], [panel, 1, 38, 1, .43],
        [panel, 1, -18, 1, .57], [panel, 1, 34, 1, .74], [panel, .8, 32, 0, 1]], 1160);
      sparkle(panel, 540);
    } else {
      const ground = [Math.max(18, hub[0] - Math.min(78, frame.width * .17)), hub[1]];
      fly('tire', [[ground, .8, -230, 0, 0], [mid(ground, hub, .65), .89, -64, 1, .52], [hub, .93, 0, 1, .83], [hub, .76, 0, 0, 1]], 1010);
      fly('oil', [[supply, .7, 0, 0, 0], [add(panel, -7, -17), .8, 42, 1, .56], [panel, .65, 68, 0, 1]], 900, 290);
    }
    const x = side - 21, y = Math.max(75, panel[1] - 50);
    make(layer, 'rect', { x, y, width: 42, height: 8, rx: 4, fill: '#FFF5DC', stroke: ink, 'stroke-width': 1.3 });
    const gauge = make(layer, 'rect', { x: x + 2, y: y + 2, width: 38, height: 4, rx: 2, fill: '#629275' });
    gauge.style.transformOrigin = `${x + 2}px ${y}px`;
    animate(gauge, [{ transform: `scaleX(${before / 100})` }, { transform: `scaleX(${after / 100})` }], 690, 310);
    return kind === 'parts' ? hub : panel;
  };

  const run = ({ kind, worker, art, id, floors = 0, result, reduced, rise, before, after, onArrive, onEnd }) => {
    stop();
    stage.dataset.buildAction = kind;
    if (reduced || typeof stage.animate !== 'function') {
      show('done', result);
      onArrive?.();
      onEnd?.();
      later(2100, stop);
      return;
    }
    if (rise) stage.dataset.buildRise = '';
    const job = jobs[id] || jobs.excavator;
    const wording = kind === 'work' ? { ready: ['공사 준비!', 'Ready to work!'], action: job.action } : service[kind];
    show('ready', wording.ready);
    frame = stage.getBoundingClientRect();
    layer = make(stage, 'svg', { class: 'build-motion-layer', viewBox: `0 0 ${frame.width} ${frame.height}`,
      preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' });
    const arrive = kind === 'work' ? 1670 : 1540;
    let target;
    later(kind === 'work' ? 680 : 260, () => {
      show('working', wording.action);
      target = kind === 'work' ? transfer(job, art, worker, floors) : maintain(kind, worker, before, after);
    });
    later(arrive, () => {
      show('done', result);
      delete stage.dataset.buildRise;
      if (target) { mark(target, '#FFF0A3', 15); sparkle(target); }
      onArrive?.();
    });
    later(2400, () => { onEnd?.(); });
    later(3150, stop);
  };
  const notice = result => {
    stop();
    show('notice', result);
    later(2100, stop);
  };
  return { run, notice, stop };
}
