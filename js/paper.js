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
function measure(raw) {
  if (areaOf(raw) < 0) raw.reverse();
  // 긴 직선에도 점을 고르게 두어요: 그늘이 각지지 않아요
  const p = [];
  raw.forEach((a, i) => {
    const b = raw[(i + 1) % raw.length], n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 3.5));
    for (let k = 0; k < n; k++) p.push({ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n });
  });
  const N = p.length;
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

// 윤곽 안쪽 띠를 온몸에서 한 번만 재요: (dx, dy) 쪽을 보는 가장자리만 부드럽게 두꺼워져요
// 돌려주는 값: [{ ids: 윤곽 점 번호, rim: 바깥 점, core: 안쪽 점 }]
function bands(base, dx, dy, max, share, bias) {
  const key = `${dx},${dy},${max},${share}`;
  const kept = base.bands || (base.bands = {});
  if (kept[key]) return kept[key];
  const N = base.length, gap = (i, j) => Math.hypot(base[i].x - base[j].x, base[i].y - base[j].y);
  let w = base.map((a) => Math.min(max * Math.max(0, (a.nx * dx + a.ny * dy - bias) / (1 - bias)), a.w * share));
  // 굽은 곳에서 울퉁불퉁하지 않게 이웃과 고르고, 끝은 서서히 가늘어져요
  for (let r = 0; r < 3; r++) w = w.map((v, i) => Math.min(v * 1.25, (w[(i + N - 1) % N] + v * 2 + w[(i + 1) % N]) / 4));
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < N; i++) { const j = (i + N - 1) % N; w[i] = Math.min(w[i], w[j] + gap(i, j) * .4); }
    for (let i = N - 1; i >= 0; i--) { const j = (i + 1) % N; w[i] = Math.min(w[i], w[j] + gap(i, j) * .4); }
  }
  const start = w.findIndex((v) => v <= .15), out = [];
  let ids = [];
  const flush = () => {
    if (ids.length > 2) {
      let core = ids.map((i) => ({ x: base[i].x - base[i].nx * w[i], y: base[i].y - base[i].ny * w[i] }));
      for (let r = 0; r < 3; r++) core = core.map((q, k) => { const a = core[k - 1], b = core[k + 1]; return a && b ? { x: (a.x + q.x * 2 + b.x) / 4, y: (a.y + q.y * 2 + b.y) / 4 } : q; });
      out.push({ ids, rim: ids.map((i) => base[i]), core });
    }
    ids = [];
  };
  if (start >= 0) { for (let k = 0; k < N; k++) { const i = (start + k) % N; if (w[i] > .15) ids.push(i); else flush(); } flush(); }
  return (kept[key] = out);
}

// 볼록한 관절 원으로 도형을 오려요 (Sutherland–Hodgman)
const discClip = (poly, { x, y, r }) => {
  const K = 20;
  for (let k = 0; k < K && poly.length; k++) {
    const t = 2 * Math.PI * k / K, nx = Math.cos(t), ny = Math.sin(t), side = (q) => (q.x - x) * nx + (q.y - y) * ny - r, out = [];
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length], sa = side(a), sb = side(b);
      if (sa <= 0) out.push(a);
      if ((sa <= 0) !== (sb <= 0)) { const u = sa / (sa - sb); out.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }); }
    });
    poly = out;
  }
  return poly;
};
const discsOf = (p) => [...new Set(p.map((a) => a.cap).filter(Boolean))];
// 조각이 가진 원래 윤곽의 구간: [시작 번호, 길이]
function spans(p) {
  const N = p.length, M = p.base.length, first = p.findIndex((a, i) => !a.cap && p[(i + N - 1) % N].cap);
  if (first < 0) return null; // 나누지 않은 몸
  const out = [];
  for (let k = 0; k < N; k++) {
    const a = p[(first + k) % N], prev = p[(first + k + N - 1) % N];
    if (a.cap) continue;
    if (prev.cap) out.push([a.o, 0]);
    else { const l = out[out.length - 1]; l[1] = ((a.o - l[0]) % M + M) % M; }
  }
  return out;
}

// 온몸의 띠에서 이 조각 몫만: 가진 구간 + 관절 원에 겹치는 부분. 그래서 이은 자리가 보이지 않아요
function band(p, dx, dy, max, share, bias = .12) {
  const runs = bands(p.base, dx, dy, max, share, bias), own = spans(p), M = p.base.length;
  const shape = (rim, core) => [...rim, ...[...core].reverse()];
  if (!own) return runs.map(({ rim, core }) => path(shape(rim, core))).join('');
  const mix = (a, b, u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
  let out = '';
  for (const { ids, rim, core } of runs) {
    for (const [from, len] of own) {
      const at = ids.map((i) => ((i - from) % M + M) % M); // 구간 시작에서 잰 자리
      let R = [], C = [];
      const flush = () => { if (R.length > 1) out += path(shape(R, C)); R = []; C = []; };
      ids.forEach((_, k) => {
        const v = at[k], q = k ? at[k - 1] : v;
        if (k && v < q) { // 구간의 시작(번호 0)을 막 지났어요
          const u = 1 - v / 1;
          flush();
          if (u > 0 && u < 1) { R.push(mix(rim[k - 1], rim[k], u)); C.push(mix(core[k - 1], core[k], u)); }
        }
        if (v <= len) { R.push(rim[k]); C.push(core[k]); }
        else if (R.length) { const u = len - q; if (k && u > 0 && u < 1) { R.push(mix(rim[k - 1], rim[k], u)); C.push(mix(core[k - 1], core[k], u)); } flush(); }
      });
      flush();
    }
    for (const disc of discsOf(p)) {
      let a = -1;
      for (let k = 0; k <= ids.length; k++) {
        const near = k < ids.length && Math.hypot(rim[k].x - disc.x, rim[k].y - disc.y) < disc.r + max + 4;
        if (near && a < 0) a = k;
        if (!near && a >= 0) { if (k - a > 1) { const q = discClip(shape(rim.slice(a, k), core.slice(a, k)), disc); if (q.length > 2) out += path(q); } a = -1; }
      }
    }
  }
  return out;
}

// 윤기: 빛을 가장 잘 받는 도톰한 자리에 길쭉한 반짝임 하나
const gloss = (p) => {
  let best = null, score = 0;
  p.forEach((a, i) => {
    if (a.cap || a.w < 11) return;
    const v = (a.nx * -.45 + a.ny * -.89 - .6) * Math.min(a.w, 34);
    if (v > score) { score = v; best = i; }
  });
  if (best == null) return '';
  const a = p[best], deep = Math.min(a.w * .3, 8), x = a.x - a.nx * deep, y = a.y - a.ny * deep;
  const rx = Math.min(a.w * .42, 10), ry = Math.max(1.5, rx * .34), turn = Math.atan2(a.nx, -a.ny) * 180 / Math.PI;
  return `<ellipse cx="${num(x)}" cy="${num(y)}" rx="${num(rx)}" ry="${num(ry)}" transform="rotate(${num(turn)} ${num(x)} ${num(y)})" fill="#fff" opacity=".42" stroke="none"/>`
    + `<circle cx="${num(x + rx * 1.5 * -a.ny)}" cy="${num(y + rx * 1.5 * a.nx)}" r="${num(ry * .55)}" fill="#fff" opacity=".4" stroke="none"/>`;
};
// 찰흙 인형 같은 덩어리감: 아래쪽은 세 겹 그늘, 바닥에서 올라오는 따뜻한 빛, 위쪽은 두 겹 빛과 윤기
const shadeOf = (p) => {
  const lay = (d, fill, o) => d ? `<path d="${d}" fill="${fill}" opacity="${o}" stroke="none"/>` : '';
  return lay(band(p, .28, .96, 19, .62), '#3A1F5A', .07) + lay(band(p, .28, .96, 12, .46), '#3A1F5A', .1) + lay(band(p, .28, .96, 6, .28), '#3A1F5A', .13)
    + lay(band(p, .1, .99, 2.1, .1, .55), '#FFE2A8', .5)
    + lay(band(p, -.45, -.89, 7, .3), '#FFFBE6', .12) + lay(band(p, -.45, -.89, 4.2, .2), '#FFFBE6', .38) + gloss(p);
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

// 등을 따라 줄무늬나 점무늬: 역시 온몸에서 한 번만 놓고 조각에 나눠 줘요
function marksOf(base, kind) {
  const kept = base.marks || (base.marks = {});
  if (kept[kind]) return kept[kind];
  let len = 6, n = 0;
  const out = [];
  base.forEach((a, i) => {
    const b = base[i + 1];
    if (!b || a.ny > -.55 || a.w < 9) return;
    len += Math.hypot(b.x - a.x, b.y - a.y);
    if (len < (kind === 'stripe' ? 12 : 10)) return;
    len = 0; n++;
    const tx = -a.ny, ty = a.nx, at = (along, deep) => `${num(a.x + tx * along - a.nx * deep)} ${num(a.y + ty * along - a.ny * deep)}`;
    let d;
    if (kind === 'stripe') {
      const L = Math.min(a.w * .42, 16) * (n % 2 ? 1 : .66);
      d = `M${at(-2.7, 0)}Q${at(-1.4, L * .6)} ${at(4, L)}Q${at(4, L * .5)} ${at(2.7, 0)}Z`;
    } else {
      const s = Math.min(a.w * .1, [3.6, 2.2, 2.9][n % 3]), q = Math.min(a.w * [.2, .36, .13][n % 3], 13) + 2, x = a.x - a.nx * q, y = a.y - a.ny * q, X = s * 1.35, k = .55;
      d = `M${num(x - X)} ${num(y)}C${num(x - X)} ${num(y - s * k)} ${num(x - X * k)} ${num(y - s)} ${num(x)} ${num(y - s)}C${num(x + X * k)} ${num(y - s)} ${num(x + X)} ${num(y - s * k)} ${num(x + X)} ${num(y)}C${num(x + X)} ${num(y + s * k)} ${num(x + X * k)} ${num(y + s)} ${num(x)} ${num(y + s)}C${num(x - X * k)} ${num(y + s)} ${num(x - X)} ${num(y + s * k)} ${num(x - X)} ${num(y)}Z`;
    }
    out.push({ o: i, x: a.x, y: a.y, d });
  });
  return (kept[kind] = out);
}
function marks(p, kind, color, own, bare) {
  const parts = spans(p), M = p.base.length;
  let out = '';
  for (const m of marksOf(p.base, kind)) {
    if (bare.some(([from, len]) => ((m.o - from) % M + M) % M <= len)) continue; // 얼굴에는 무늬가 없어요
    if (own && (!parts || parts.some(([from, len]) => ((m.o - from) % M + M) % M <= len))) { out += m.d; continue; }
    for (const disc of discsOf(p)) {
      if (Math.hypot(m.x - disc.x, m.y - disc.y) > disc.r + 18) continue;
      const q = discClip(points(m.d), disc);
      if (q.length > 2) out += path(q);
    }
  }
  return out ? `<path d="${out}" fill="${color}" stroke="none" opacity=".8"/>` : '';
}

// 그늘은 큰 그림(form)에서 처음 쓸 때만 계산해요: 작은 목록 그림은 기다리지 않아요
const lazy = [];
const later = (make) => { let kept; lazy.push(() => (kept ??= make())); return `<!--${lazy.length - 1}-->`; };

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
    got.bare = [...got.head, ...(got.jaw ? [got.jaw] : [])].flatMap((h) => spans(h.p) || []);
    return got;
  });
  const draw = (o, key) => ({ at: o.at, html: once(`draw:${d}:${JSON.stringify(cuts)}:${key}:${fill}:${belly}:${spot}:${mark}:${bellyShare}`, () => {
    const under = band(o.p, 0, 1, 22, bellyShare, .3);
    return `<path data-form d="${path(o.p)}" fill="${fill}"/>${under ? `<path d="${under}" fill="${belly}" stroke="none"/>` : ''}${mark ? marks(o.p, mark, spot, !/head|jaw/.test(key), cutUp.bare) : ''}`
      + later(() => shadeOf(o.p));
  }) });
  return { body: draw(cutUp.body, 'body'), jaw: cutUp.jaw && draw(cutUp.jaw, 'jaw'),
    tail: cutUp.tail.map((o, i) => draw(o, `tail${i}`)), head: cutUp.head.map((o, i) => draw(o, `head${i}`)) };
}

// 색칠한 층에만: 숨겨 둔 그늘을 켜고, 나머지 도형에도 윤곽을 따라 빛과 그늘을 얹어요
export const form = (html) => html.replace(/<!--(\d+)-->/g, (_, i) => lazy[i]()).replace(/<(path|rect)\b([^>]*)\/>/g, (all, tag, at) => {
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
