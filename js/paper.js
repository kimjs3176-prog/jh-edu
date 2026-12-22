// 종이 인형 도구: 한 덩어리 윤곽을 관절에서 나누고(split), 윤곽을 따라 빛·그늘을 입혀요(form).
// 나눈 자리는 두 조각 모두 둥글게 겹치므로 꼬리·목이 돌아가도 틈이 벌어지지 않아요.
// 같은 윤곽은 한 번만 계산해요.
const num = (v) => String(Math.round(v * 10) / 10);
const cache = new Map();
const once = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};

// 경로(M L H V C Q Z, 대·소문자)의 첫 윤곽을 점으로 펴요
export function points(d) {
  const t = d.match(/[a-z]|-?(?:\d*\.\d+|\d+)/gi) || [];
  const out = [];
  let i = 0, cmd = '', x = 0, y = 0;
  const n = () => +t[i++];
  const add = (px, py) => { const l = out[out.length - 1]; if (!l || Math.hypot(l.x - px, l.y - py) > .05) out.push({ x: px, y: py }); };
  while (i < t.length) {
    if (/[a-z]/i.test(t[i])) cmd = t[i++];
    const C = cmd.toUpperCase(), rel = cmd !== C, ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === 'Z') break;
    if (C === 'M') { if (out.length) break; x = ox + n(); y = oy + n(); add(x, y); cmd = rel ? 'l' : 'L'; }
    else if (C === 'L') { x = ox + n(); y = oy + n(); add(x, y); }
    else if (C === 'H') { x = ox + n(); add(x, y); }
    else if (C === 'V') { y = oy + n(); add(x, y); }
    else if (C === 'C' || C === 'Q') {
      const a = [ox + n(), oy + n()], b = C === 'C' ? [ox + n(), oy + n()] : null, e = [ox + n(), oy + n()];
      const c1 = b ? a : [x + (a[0] - x) * 2 / 3, y + (a[1] - y) * 2 / 3];
      const c2 = b || [e[0] + (a[0] - e[0]) * 2 / 3, e[1] + (a[1] - e[1]) * 2 / 3];
      const steps = Math.max(3, Math.min(12, Math.ceil((Math.hypot(c1[0] - x, c1[1] - y) + Math.hypot(c2[0] - c1[0], c2[1] - c1[1]) + Math.hypot(e[0] - c2[0], e[1] - c2[1])) / 4)));
      for (let k = 1; k <= steps; k++) {
        const u = k / steps, v = 1 - u;
        add(v * v * v * x + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * e[0],
          v * v * v * y + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * e[1]);
      }
      [x, y] = e;
    } else return []; // 모르는 명령은 건드리지 않아요
  }
  if (out.length > 1 && Math.hypot(out[0].x - out[out.length - 1].x, out[0].y - out[out.length - 1].y) < .05) out.pop();
  return out;
}

const areaOf = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a.x * b.y - b.x * a.y; }, 0) / 2;

// 각 점의 바깥 방향(nx, ny)과 그 자리의 두께(w)
function measure(p) {
  const N = p.length;
  if (areaOf(p) < 0) p.reverse();
  const edge = p.map((a, i) => { const b = p[(i + 1) % N], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [(b.y - a.y) / l, -(b.x - a.x) / l]; });
  p.forEach((a, i) => {
    let nx = 0, ny = 0;
    for (let k = -2; k <= 1; k++) { const e = edge[(i + k + N) % N], q = k === -1 || k === 0 ? 2 : 1; nx += e[0] * q; ny += e[1] * q; }
    const l = Math.hypot(nx, ny) || 1;
    a.nx = nx / l; a.ny = ny / l;
  });
  p.forEach((a, i) => {
    let best = 60;
    for (let k = 0; k < N; k++) {
      if (k === i || (k + 1) % N === i) continue;
      const b = p[k], c = p[(k + 1) % N], ex = c.x - b.x, ey = c.y - b.y, den = -a.nx * ey + a.ny * ex;
      if (Math.abs(den) < 1e-6) continue;
      const s = ((b.x - a.x) * ey - (b.y - a.y) * ex) / den, u = ((b.x - a.x) * -a.ny + (b.y - a.y) * a.nx) / den;
      if (s > .5 && u >= 0 && u <= 1 && s < best) best = s;
    }
    a.w = best;
  });
  // 두께가 갑자기 바뀌지 않게: 그늘과 배 색이 뚝 끊기지 않아요
  for (let k = 1; k < N * 2; k++) for (const [i, j] of [[k % N, (k - 1) % N], [(N * 2 - k) % N, (N * 2 - k + 1) % N]]) p[i].w = Math.min(p[i].w, p[j].w + Math.hypot(p[i].x - p[j].x, p[i].y - p[j].y) * .7);
  p.forEach((a, i) => { a.o = i; });
  p.base = p;
  return p;
}

// 눈에 안 보이는 만큼만 점을 솎아요: 그림이 가벼워져요
const thin = (p, tol = .16) => {
  if (p.length < 5) return p;
  const keep = new Set([0, p.length - 1]), todo = [[0, p.length - 1]];
  while (todo.length) {
    const [i, j] = todo.pop(), a = p[i], b = p[j], l = Math.hypot(b.x - a.x, b.y - a.y);
    let far = tol, at = -1;
    for (let k = i + 1; k < j; k++) { const q = p[k], v = l < .01 ? Math.hypot(q.x - a.x, q.y - a.y) : Math.abs((b.x - a.x) * (a.y - q.y) - (a.x - q.x) * (b.y - a.y)) / l; if (v > far) { far = v; at = k; } }
    if (at > 0) { keep.add(at); todo.push([i, at], [at, j]); }
  }
  return p.filter((_, i) => keep.has(i));
};
// 점들을 매끄러운 곡선으로 이어요. 뾰족한 모서리는 그대로 살려요
const path = (all) => {
  const p = thin(all);
  const N = p.length;
  if (N < 3) return '';
  const sharp = p.map((b, i) => {
    const a = p[(i + N - 1) % N], c = p[(i + 1) % N], ux = b.x - a.x, uy = b.y - a.y, vx = c.x - b.x, vy = c.y - b.y;
    return ux * vx + uy * vy < .8 * Math.hypot(ux, uy) * Math.hypot(vx, vy);
  });
  let ox = 0, oy = 0;
  const step = (v) => { const r = `${v}`; return r[0] === '-' ? r : ` ${r}`; };
  const rel = (x, y) => `${step(Math.round((x - ox) * 10) / 10)}${step(Math.round((y - oy) * 10) / 10)}`;
  const mid = (i) => { const a = p[i % N], b = p[(i + 1) % N]; return [(a.x + b.x) / 2, (a.y + b.y) / 2]; };
  const go = ([x, y]) => { const r = rel(x, y); ox = Math.round((ox + Math.round((x - ox) * 10) / 10) * 10) / 10; oy = Math.round((oy + Math.round((y - oy) * 10) / 10) * 10) / 10; return r; };
  let d = `M${go(mid(0))}`;
  for (let i = 1; i <= N; i++) { const k = i % N, a = [p[k].x, p[k].y]; d += sharp[k] ? `l${go(a)}l${go(mid(k))}` : `q${rel(...a)}${go(mid(k))}`; }
  return `${d}Z`;
};

// 관절 원 안으로: 조각 경계를 넘어간 그늘은 둥근 겹침 부분까지만 이어져요
const inside = (q, o) => {
  if (!o) return q;
  const l = Math.hypot(q.x - o.x, q.y - o.y);
  return l <= o.r ? q : { x: o.x + (q.x - o.x) * o.r / l, y: o.y + (q.y - o.y) * o.r / l };
};
// 조각의 윤곽을 원래 몸의 윤곽에서 이어지는 줄로: [{ closed, list: [{ p, disc }] }]
function strips(p) {
  const N = p.length, first = p.findIndex((a, i) => !a.cap && p[(i + N - 1) % N].cap);
  if (first < 0) return [{ closed: true, list: p.map((a) => ({ p: a })) }];
  const out = [], base = p.base, M = base.length;
  let run = null;
  for (let k = 0; k <= N; k++) {
    const i = (first + k) % N, a = p[i];
    if (!a.cap && k < N) { if (!run) run = { from: p[(i + N - 1) % N].cap, list: [] }; run.list.push({ p: a }); continue; }
    if (!run) continue;
    const to = p[k === N ? (first + N - 1) % N : i].cap || a.cap;
    const more = (start, step, disc) => { const r = []; for (let n = 0, j = start; n < 40; n++, j += step) { const q = base[((j % M) + M) % M]; if (Math.hypot(q.x - disc.x, q.y - disc.y) > disc.r * 1.6) break; r.push({ p: q, disc }); } return r; };
    const A = run.list[0].p, B = run.list[run.list.length - 1].p;
    out.push({ closed: false, list: [...more(Math.ceil(A.o) - 1, -1, run.from).reverse(), ...run.list, ...more(Math.floor(B.o) + 1, 1, to)] });
    run = null;
  }
  return out;
}

// 윤곽 안쪽 띠: (dx, dy) 쪽을 보는 가장자리만 부드럽게 두꺼워져요
function band(p, dx, dy, max, share, bias = .12) {
  let out = '';
  for (const { closed, list } of strips(p)) {
    const N = list.length, w = list.map(({ p: a }) => Math.min(max * Math.max(0, (a.nx * dx + a.ny * dy - bias) / (1 - bias)), a.w * share));
    // 끝이 뭉툭하게 끊기지 않게 서서히 가늘어져요
    const ease = (i, j) => { w[i] = Math.min(w[i], w[j] + Math.hypot(list[i].p.x - list[j].p.x, list[i].p.y - list[j].p.y) * .45); };
    for (let r = 0; r < (closed ? 2 : 1); r++) {
      for (let i = closed ? 0 : 1; i < N; i++) ease(i, (i + N - 1) % N);
      for (let i = closed ? N - 1 : N - 2; i >= 0; i--) ease(i, (i + 1) % N);
    }
    const start = closed ? w.findIndex((v) => v <= .15) : 0;
    if (start < 0) continue;
    let run = [];
    const flush = () => {
      if (run.length > 2) out += path([...run.map((i) => inside(list[i].p, list[i].disc)),
        ...run.reverse().map((i) => { const { p: a, disc } = list[i]; return inside({ x: a.x - a.nx * w[i], y: a.y - a.ny * w[i] }, disc); })]);
      run = [];
    };
    for (let k = 0; k < N; k++) { const i = (start + k) % N; if (w[i] > .15) run.push(i); else flush(); }
    flush();
  }
  return out;
}

const shadeOf = (p) => {
  const lay = (d, fill, o) => d ? `<path d="${d}" fill="${fill}" opacity="${o}" stroke="none"/>` : '';
  return lay(band(p, .28, .96, 13, .5), '#4A1F4A', .08) + lay(band(p, .28, .96, 6.5, .3), '#4A1F4A', .12)
    + lay(band(p, -.45, -.89, 4.4, .22), '#FFFBE6', .4);
};

// 선(x, y를 지나고 angle 쪽을 보는)으로 윤곽을 둘로 나눠요
function cut(p, [x, y, angle]) {
  const t = angle * Math.PI / 180, nx = Math.cos(t), ny = Math.sin(t), N = p.length;
  const side = (a) => (a.x - x) * nx + (a.y - y) * ny, along = (a) => -(a.x - x) * ny + (a.y - y) * nx;
  let lo = null, hi = null;
  for (let i = 0; i < N; i++) {
    const a = p[i], b = p[(i + 1) % N], sa = side(a), sb = side(b);
    if ((sa > 0) === (sb > 0) || a.cap || b.cap) continue;
    const u = sa / (sa - sb), q = { ...a, o: a.o + u * (((b.o - a.o) % p.base.length + p.base.length) % p.base.length), x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, i, out: sb > 0 }, v = along(q);
    if (v < 0) { if (!lo || v > lo.v) lo = Object.assign(q, { v }); } else if (!hi || v < hi.v) hi = Object.assign(q, { v });
  }
  if (!lo || !hi) throw new Error(`관절 자리를 찾지 못했어요: ${x}, ${y}`);
  const [A, B] = lo.out ? [lo, hi] : [hi, lo]; // A에서 바깥 조각으로 들어가 B에서 나와요
  const walk = (from, to) => { const r = [from]; for (let k = (from.i + 1) % N; ; k = (k + 1) % N) { if (from.i === to.i && r.length === 1) break; r.push(p[k]); if (k === to.i) break; } r.push(to); return r; };
  const cx = (A.x + B.x) / 2, cy = (A.y + B.y) / 2, r = Math.hypot(A.x - B.x, A.y - B.y) * .46;
  const disc = { x: cx, y: cy, r };
  const cap = (from) => { const s = Math.atan2(from.y - cy, from.x - cx); return Array.from({ length: 9 }, (_, k) => { const a = s + Math.PI * (k + 1) / 10; return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, cap: disc }; }); };
  const keep = (list) => Object.assign(list, { base: p.base });
  return { far: keep([...walk(A, B), ...cap(B)]), near: keep([...walk(B, A), ...cap(A)]), at: [+num(cx), +num(cy)] };
}

// 등을 따라 줄무늬나 점무늬
function marks(p, kind, color) {
  let len = 6, n = 0, out = '';
  p.forEach((a, i) => {
    const b = p[i + 1];
    if (!b || a.cap || b.cap || a.ny > -.55 || a.w < 9) return;
    len += Math.hypot(b.x - a.x, b.y - a.y);
    if (len < (kind === 'stripe' ? 11 : 9)) return;
    len = 0; n++;
    const tx = -a.ny, ty = a.nx;
    if (kind === 'stripe') {
      const L = Math.min(a.w * .42, 16) * (n % 2 ? 1 : .66), h = 2.7, ex = a.x - a.nx * L + tx * 4, ey = a.y - a.ny * L + ty * 4;
      out += `M${num(a.x - tx * h)} ${num(a.y - ty * h)}Q${num(a.x - a.nx * L * .6 - tx * 1.4)} ${num(a.y - a.ny * L * .6 - ty * 1.4)} ${num(ex)} ${num(ey)}Q${num(a.x - a.nx * L * .5 + tx * 4)} ${num(a.y - a.ny * L * .5 + ty * 4)} ${num(a.x + tx * h)} ${num(a.y + ty * h)}Z`;
    } else {
      const s = Math.min(a.w * .1, [3.6, 2.2, 2.9][n % 3]), q = Math.min(a.w * [.2, .36, .13][n % 3], 13) + 2, cx = a.x - a.nx * q, cy = a.y - a.ny * q;
      out += `M${num(cx - s * 1.35)} ${num(cy)}a${num(s * 1.35)} ${num(s)} 0 1 0 ${num(s * 2.7)} 0a${num(s * 1.35)} ${num(s)} 0 1 0 ${num(-s * 2.7)} 0Z`;
    }
  });
  return out ? `<path d="${out}" fill="${color}" stroke="none" opacity=".8"/>` : '';
}

/* 몸 윤곽을 관절로 나눠요. cuts: { tail: [[x, y, 각도], …], head: […], jaw: [x, y, 각도] }
   돌려주는 조각마다 { html, at(돌아가는 축) }. 배 색·등무늬·그늘은 조각이 이어지도록 온몸에서 잰 두께로 그려요. */
export function split(d, cuts, { fill, belly, spot, mark = 'spot', bellyShare = .36 }) {
  const cutUp = once(`cut:${d}:${JSON.stringify(cuts)}`, () => {
    let body = measure(points(d));
    const got = {};
    for (const key of ['tail', 'head']) {
      let list = [];
      for (const c of cuts[key] || []) {
        const from = list.length ? list[list.length - 1].p : body, r = cut(from, c);
        if (list.length) list[list.length - 1].p = r.near; else body = r.near;
        list.push({ p: r.far, at: r.at });
      }
      got[key] = list;
    }
    if (cuts.jaw) {
      const h = got.head[got.head.length - 1], r = cut(h.p, cuts.jaw);
      h.p = r.near; got.jaw = { p: r.far, at: r.at };
    }
    got.body = { p: body };
    return got;
  });
  const draw = (o, key) => ({ at: o.at, html: once(`draw:${d}:${JSON.stringify(cuts)}:${key}:${fill}:${belly}:${spot}:${mark}:${bellyShare}`, () => {
    const under = band(o.p, 0, 1, 22, bellyShare, .3);
    return `<path data-form d="${path(o.p)}" fill="${fill}"/>${under ? `<path d="${under}" fill="${belly}" stroke="none"/>` : ''}${/head|jaw/.test(key) || !mark ? '' : marks(o.p, mark, spot)}`
      + `<!--${shadeOf(o.p)}-->`;
  }) });
  return { body: draw(cutUp.body, 'body'), jaw: cutUp.jaw && draw(cutUp.jaw, 'jaw'),
    tail: cutUp.tail.map((o, i) => draw(o, `tail${i}`)), head: cutUp.head.map((o, i) => draw(o, `head${i}`)) };
}

// 색칠한 층에만: 숨겨 둔 그늘을 켜고, 나머지 도형에도 윤곽을 따라 빛과 그늘을 얹어요
export const form = (html) => html.replace(/<!--([\s\S]*?)-->/g, '$1').replace(/<(path|rect)\b([^>]*)\/>/g, (all, tag, at) => {
  if (/\bdata-form|fill="(?:none|url)|stroke="none"|opacity=/.test(at)) return all;
  const v = (k) => +(at.match(new RegExp(`\\b${k}="([^"]*)"`))?.[1] || 0);
  let d = at.match(/\sd="([^"]*)"/)?.[1];
  if (tag === 'rect') {
    const x = v('x'), y = v('y'), w = v('width'), h = v('height'), r = Math.min(v('rx'), w / 2, h / 2);
    d = `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
  }
  const shade = once(`form:${d}`, () => {
    const p = points(d);
    return p.length < 3 || Math.abs(areaOf(p)) < 70 ? '' : shadeOf(measure(p));
  });
  if (!shade) return all;
  const turn = at.match(/\stransform="[^"]*"/)?.[0];
  return `<g>${all}${turn ? `<g${turn}>${shade}</g>` : shade}</g>`;
});
// 스티커 테두리와 외곽선 층에는 안쪽 무늬가 필요 없어요
export const flat = (html) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/<path\b[^>]*stroke="none"[^>]*\/>/g, '').replace(/ data-form/g, '');
// 작은 목록 그림: 무늬는 두고 그늘만 빼서 가볍게
export const plain = (html) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/ data-form/g, '');
