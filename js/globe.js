// 공룡 지구: 지구를 돌려서 친구들의 뼈가 발견된 곳으로 여행해요.
// Three.js는 이 화면에 들어올 때만 불러와요(첫 화면이 무거워지지 않게).
// WebGL을 못 쓰는 기기에서는 같은 그림을 펼친 지도로 보여 줘요.
import { glyph } from './icons.js';
import { LAND } from './globe-land.js';

// 뼈(화석)가 처음 또는 많이 발견된 곳. 지금 지도의 위치예요.
export const PLACES = [
  { id: 'korea', ko: '우리나라', en: 'Korea', lat: 35.2, lon: 128.3, dinos: [] },
  { id: 'mongolia', ko: '몽골 고비 사막', en: 'Gobi Desert, Mongolia', lat: 44, lon: 103, dinos: ['raptor', 'ovi', 'proto', 'galli'] },
  { id: 'canada', ko: '캐나다 앨버타', en: 'Alberta, Canada', lat: 51, lon: -112, dinos: ['styraco', 'coryth', 'lambeo', 'para'] },
  { id: 'us-north', ko: '미국 북쪽 들판', en: 'Northern plains, USA', lat: 45, lon: -104, dinos: ['trex', 'tri', 'ankylo', 'pachy', 'nodo', 'ptera'] },
  { id: 'us-west', ko: '미국 서쪽 바위산', en: 'Rocky Mountains, USA', lat: 38.5, lon: -109.5, dinos: ['stego', 'brachio', 'diplo', 'allo', 'dilo'] },
  { id: 'texas', ko: '미국 텍사스', en: 'Texas, USA', lat: 30, lon: -100, dinos: ['quetzal', 'smilo'] },
  { id: 'argentina', ko: '아르헨티나', en: 'Argentina', lat: -43, lon: -68, dinos: ['carno'] },
  { id: 'england', ko: '영국', en: 'England', lat: 51, lon: -1.5, dinos: ['iguano', 'plesio'] },
  { id: 'egypt', ko: '이집트 사막', en: 'Egypt', lat: 28, lon: 29, dinos: ['spino'] },
  { id: 'new-jersey', ko: '미국 뉴저지 바닷가', en: 'New Jersey coast, USA', lat: 39.5, lon: -74.5, dinos: ['mosa'] },
  { id: 'tanzania', ko: '탄자니아', en: 'Tanzania', lat: -9.7, lon: 39, dinos: ['kentro'] },
];

export const LINES = {
  intro: { ko: '지구를 돌려 보고, 가고 싶은 곳을 눌러요.', en: 'Spin the Earth and tap a place.' },
  found: { ko: '이 친구들의 뼈를 여기서 찾았어요!', en: 'Their bones were found here!' },
  one: { ko: '이 친구의 뼈를 여기서 찾았어요!', en: 'Its bones were found here!' },
  korea: { ko: '우리나라에는 공룡 발자국이 많아요!', en: 'Korea has many dinosaur footprints!' },
  all: { ko: '지구를 한 바퀴 다 돌았어요!', en: 'You traveled all around the world!' },
};
export const lineFor = (p) => (p.id === 'korea' ? LINES.korea : p.dinos.length === 1 ? LINES.one : LINES.found);

const RAD = Math.PI / 180;
// 위도·경도 → 공 위의 점. Three.js 공의 그림 붙이는 방향(경도 -180°가 그림 왼쪽 끝)에 맞췄어요.
export const toVec = (lat, lon, r = 1) => {
  const t = (90 - lat) * RAD, p = (lon + 180) * RAD;
  return [-r * Math.sin(t) * Math.cos(p), r * Math.cos(t), r * Math.sin(t) * Math.sin(p)];
};
// 그곳이 화면 한가운데(카메라 쪽)에 오게 하는 지구의 돌림 각도
export const facing = (lat, lon) => ({ yaw: -(lon + 90) * RAD, pitch: Math.max(-1, Math.min(1, lat * RAD)) });
// 가까운 쪽으로 돌도록: from에서 가장 가까운, to와 같은 방향의 각도
export const nearAngle = (from, to) => {
  const T = Math.PI * 2;
  let d = (to - from) % T;
  if (d > Math.PI) d -= T;
  if (d < -Math.PI) d += T;
  return from + d;
};
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

// 지구 그림(펼친 지도). 바다·땅·사막·숲·얼음을 색종이처럼 단순하게 칠해요.
export function paintEarth(canvas) {
  const W = canvas.width, H = canvas.height, c = canvas.getContext('2d');
  const X = (lon) => (lon + 180) / 360 * W, Y = (lat) => (90 - lat) / 180 * H;
  const sea = c.createLinearGradient(0, 0, 0, H);
  sea.addColorStop(0, '#7CCBEF'); sea.addColorStop(0.5, '#3E9FDB'); sea.addColorStop(1, '#6CC0EA');
  c.fillStyle = sea; c.fillRect(0, 0, W, H);
  const land = new Path2D();
  for (const r of LAND) {
    for (let i = 0; i < r.length; i += 2) land[i ? 'lineTo' : 'moveTo'](X(r[i] / 5), Y(r[i + 1] / 5));
    land.closePath();
  }
  c.lineJoin = 'round';
  c.strokeStyle = '#BFE6F7'; c.lineWidth = W / 170; c.stroke(land); // 얕은 바다
  c.fillStyle = '#86CB6C'; c.fill(land);
  c.save(); c.clip(land);
  const blob = (lat, lon, rLon, rLat, color) => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color); g.addColorStop(0.6, color); g.addColorStop(1, color.slice(0, 7) + '00');
    c.save(); c.translate(X(lon), Y(lat)); c.scale(rLon / 360 * W, rLat / 180 * H);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fill(); c.restore();
  };
  // 숲(짙은 초록)
  [[-5, -62, 22, 14], [0, 22, 14, 9], [14, 103, 12, 12], [58, 95, 60, 9], [56, -100, 38, 8], [58, 35, 30, 8]].forEach((b) => blob(...b, '#5BB164'));
  // 사막(모래색)
  [[23, 10, 30, 10], [24, 46, 12, 9], [42, 100, 16, 6], [-25, 133, 15, 9], [35, -111, 9, 7], [-23, 18, 7, 8], [-44, -69, 5, 9], [29, 66, 8, 6]].forEach((b) => blob(...b, '#EBD493'));
  // 얼음(흰색)
  blob(74, -41, 22, 13, '#F6FCFF');
  const ice = c.createLinearGradient(0, 0, 0, H);
  ice.addColorStop(0, '#F6FCFF'); ice.addColorStop(Y(70) / H, '#F6FCFF'); ice.addColorStop(Y(61) / H, '#F6FCFF00');
  ice.addColorStop(Y(-60) / H, '#F6FCFF00'); ice.addColorStop(Y(-66) / H, '#F6FCFF'); ice.addColorStop(1, '#F6FCFF');
  c.fillStyle = ice; c.fillRect(0, 0, W, H);
  c.restore();
  c.strokeStyle = '#F4E7B4'; c.lineWidth = W / 700; c.stroke(land); // 모래사장
  // 북극 바다의 얼음, 남극 끝: 공에 붙이면 맨 위아래가 늘어나 보여서 한 색으로 덮어요
  const cap = c.createLinearGradient(0, 0, 0, H);
  cap.addColorStop(0, '#F6FCFF'); cap.addColorStop(Y(79) / H, '#F6FCFF'); cap.addColorStop(Y(69) / H, '#F6FCFF00');
  cap.addColorStop(Y(-80) / H, '#F6FCFF00'); cap.addColorStop(Y(-84) / H, '#F6FCFF'); cap.addColorStop(1, '#F6FCFF');
  c.fillStyle = cap; c.fillRect(0, 0, W, H);
  return canvas;
}

// 구름 그림(투명 바탕)
function paintClouds(canvas) {
  const W = canvas.width, H = canvas.height, c = canvas.getContext('2d');
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  c.fillStyle = '#fff';
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W, y = H * (0.16 + rnd() * 0.68), w = W * (0.02 + rnd() * 0.035);
    c.globalAlpha = 0.75;
    for (let j = 0; j < 5; j++) {
      c.beginPath(); c.ellipse(x + (j - 2) * w * 0.55, y + (j % 2 ? -1 : 1) * w * 0.12, w * (0.55 - Math.abs(j - 2) * 0.1), w * (0.34 - Math.abs(j - 2) * 0.06), 0, 0, Math.PI * 2); c.fill();
    }
  }
  return canvas;
}

// 미리 구워 둔 그림(tools/earth, C++)과 장소 모형(tools/blender/landmarks.py). 못 읽으면 null이고, 색칠한 지구와 핀으로 대신해요.
const ART = new URL('../css/globe/', import.meta.url).href;
const loadImage = async (name) => { const i = new Image(); i.src = ART + name; await i.decode(); return i; };
const loadEarth = () => Promise.all(['earth', 'earth-normal', 'earth-shine', 'earth-height', 'clouds'].map((n) => loadImage(n + '.webp'))).catch(() => null);
const loadModels = () => fetch(ART + 'landmarks.glb').then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => b && readGlb(b)).catch(() => null);
// 모형 파일(GLB)에서 꼭짓점·방향·색·차례만 꺼내요 → { korea: { position, normal, color, index }, … }
export function readGlb(buf) {
  const v = new DataView(buf), len = v.getUint32(12, true), base = 20 + len + 8;
  const j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, len)));
  const TYPE = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, SIZE = { SCALAR: 1, VEC3: 3, VEC4: 4 };
  const get = (i) => {
    const a = j.accessors[i], w = j.bufferViews[a.bufferView], at = base + (w.byteOffset || 0) + (a.byteOffset || 0), A = TYPE[a.componentType], size = SIZE[a.type];
    return { array: new A(buf.slice(at, at + a.count * size * A.BYTES_PER_ELEMENT)), size, normalized: !!a.normalized };
  };
  return Object.fromEntries(j.nodes.filter((n) => n.mesh != null).map((n) => {
    const { attributes: t, indices } = j.meshes[n.mesh].primitives[0];
    return [n.name, { position: get(t.POSITION), normal: get(t.NORMAL), color: get(t.COLOR_0), index: get(indices) }];
  }));
}

const PIN = { todo: 0xff6b4a, done: 0xffc83d };

export function mountGlobe(root, { store, bi, speak, sfx, reduced, art, dino, guide, celebrate }) {
  let alive = true, current = null, stop3d = () => {}, flyTo = null;
  const visited = () => store.get().globe || [];
  root.innerHTML = `
    <div class="globe-stage">
      <canvas class="globe-canvas" role="img" aria-label="돌릴 수 있는 지구 (A globe you can spin)"></canvas>
      <div class="globe-flat" hidden></div>
    </div>
    <aside class="globe-card" aria-live="polite"></aside>
    <div class="globe-places" role="group" aria-label="가 볼 곳 (Places to visit)">
      ${PLACES.map((p) => `<button type="button" class="globe-chip" data-place="${p.id}" aria-pressed="false">
        <i aria-hidden="true"></i>${bi(p.ko, p.en)}</button>`).join('')}
    </div>`;
  const q = (s) => root.querySelector(s), qa = (s) => [...root.querySelectorAll(s)];
  const stage = q('.globe-stage'), canvas = q('.globe-canvas'), flat = q('.globe-flat'), card = q('.globe-card');

  const chips = () => qa('.globe-chip').forEach((b) => {
    b.setAttribute('aria-pressed', b.dataset.place === current?.id);
    b.classList.toggle('is-done', visited().includes(b.dataset.place));
  });
  const welcome = () => {
    card.innerHTML = `<div class="globe-guide" aria-hidden="true">${guide}</div><p class="globe-line">${bi(LINES.intro.ko, LINES.intro.en)}</p>`;
  };
  const arrive = (p) => {
    if (!alive || current !== p) return;
    const line = lineFor(p);
    card.innerHTML = `<h2 class="globe-place" tabindex="-1">${bi(p.ko, p.en)}</h2>
      <p class="globe-line">${bi(line.ko, line.en)}</p>
      <div class="globe-dinos">${p.dinos.length ? p.dinos.map((id) => {
        const d = dino(id);
        return `<button type="button" class="globe-dino" data-dino="${id}" style="--tone:${d.color}">${art(d)}${bi(d.ko, d.en)}</button>`;
      }).join('') : '<span class="globe-foot" aria-hidden="true">' + glyph('🐾') + '</span>'}</div>`;
    card.classList.remove('is-in'); void card.offsetWidth; card.classList.add('is-in');
    const first = !visited().includes(p.id);
    if (first) { store.addUnique('globe', p.id, 1); sfx.correct(); } else sfx.pop();
    chips();
    const done = first && PLACES.every((x) => visited().includes(x.id));
    speak([[p.ko, p.en], [line.ko, line.en], ...(done ? [[LINES.all.ko, LINES.all.en]] : [])]);
    if (done) celebrate();
  };
  const select = (p) => {
    if (!p || !alive) return;
    current = p; chips();
    const chip = q(`.globe-chip[data-place="${p.id}"]`);
    chip?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced() ? 'auto' : 'smooth' });
    qa('.globe-pin').forEach((b) => b.setAttribute('aria-pressed', b.dataset.place === p.id));
    if (flyTo) flyTo(p, () => arrive(p)); else arrive(p);
  };
  root.addEventListener('click', (e) => {
    const place = e.target.closest('[data-place]');
    if (place) { select(PLACES.find((p) => p.id === place.dataset.place)); return; }
    const b = e.target.closest('[data-dino]');
    if (b) {
      const d = dino(b.dataset.dino);
      b.classList.remove('is-hop'); void b.offsetWidth; b.classList.add('is-hop');
      sfx.pop(); speak([[d.ko, d.en]]);
    }
  });

  // WebGL이 안 되면: 펼친 지도 위에 누를 수 있는 점
  const showFlat = () => {
    if (!alive) return;
    root.dataset.mode = 'flat';
    canvas.hidden = true; flat.hidden = false;
    const map = document.createElement('canvas'); map.width = 1024; map.height = 512; map.setAttribute('aria-hidden', 'true');
    flat.append(paintEarth(map));
    loadImage('earth.webp').then((i) => map.getContext('2d').drawImage(i, 0, 0, map.width, map.height), () => {});
    flat.insertAdjacentHTML('beforeend', PLACES.map((p) => `<button type="button" class="globe-pin" data-place="${p.id}" aria-pressed="${p.id === current?.id}"
      aria-label="${p.ko} (${p.en})" style="left:${(p.lon + 180) / 3.6}%;top:${(90 - p.lat) / 1.8}%"></button>`).join(''));
  };

  const start3d = (T, maps, models) => {
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = T.SRGBColorSpace;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(35, 1, 0.1, 50);
    const tilt = new T.Group(), spin = new T.Group();
    scene.add(tilt); tilt.add(spin);
    scene.add(new T.HemisphereLight(0xf2f8ff, 0x6f8fd0, maps ? 1.6 : 1.5));
    const sun = new T.DirectionalLight(0xfff0cf, maps ? 2.3 : 1.7); sun.position.set(-2.5, 2, 3); scene.add(sun);
    const trash = [];
    const keep = (x) => { trash.push(x); return x; };
    const tex = (cv) => { const t = keep(new T.CanvasTexture(cv)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
    const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
    const add = (parent, geo, mat) => { const m = new T.Mesh(geo, mat); parent.add(m); return m; };
    let earth, clouds, shadow = null;
    if (maps) {
      const [color, normal, shine, height, cloud] = maps;
      const data = (img) => { const t = tex(img); t.colorSpace = ''; t.wrapS = T.RepeatWrapping; return t; };
      const skin = tex(color); skin.wrapS = T.RepeatWrapping; skin.anisotropy = 8;
      earth = add(spin, keep(new T.SphereGeometry(1, 192, 120)), keep(new T.MeshPhongMaterial({
        map: skin, normalMap: data(normal), normalScale: new T.Vector2(1.1, 1.1), specularMap: data(shine), specular: 0x9fc4e6, shininess: 26,
        displacementMap: data(height), displacementScale: 0.05,
      })));
      // 구름과 땅에 비친 구름 그림자
      const puff = tex(cloud); puff.wrapS = T.RepeatWrapping;
      shadow = add(spin, keep(new T.SphereGeometry(1.028, 64, 40)), keep(new T.MeshBasicMaterial({ map: puff, color: 0x0b2350, transparent: true, opacity: 0.2, depthWrite: false })));
      clouds = add(spin, keep(new T.SphereGeometry(1.06, 64, 40)), keep(new T.MeshLambertMaterial({ map: puff, transparent: true, opacity: 0.92, depthWrite: false })));
      shadow.renderOrder = 1; clouds.renderOrder = 2;
      // 공기층: 가장자리로 갈수록 빛나고, 해가 비추는 쪽이 더 밝아요
      const air = (side, body) => keep(new T.ShaderMaterial({
        side, transparent: true, depthWrite: false, uniforms: { sun: { value: sun.position.clone().normalize() } },
        vertexShader: 'varying vec3 n; varying vec3 e; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); e = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
        fragmentShader: `uniform vec3 sun; varying vec3 n; varying vec3 e; void main() { float d = dot(normalize(n), normalize(e)); float lit = .45 + .55 * smoothstep(-.5, .8, dot(normalize(n), sun)); ${body} }`,
      }));
      add(scene, keep(new T.SphereGeometry(1.115, 64, 40)), air(T.BackSide, 'float g = pow(clamp(-d / .45, 0., 1.), 2.6); gl_FragColor = vec4(.45, .78, 1., g * lit * .85);'));
      add(scene, keep(new T.SphereGeometry(1.062, 64, 40)), air(0, 'float g = pow(1. - clamp(d, 0., 1.), 3.2); gl_FragColor = vec4(.62, .87, 1., g * lit * .8);')).renderOrder = 3;
    } else {
      const big = renderer.capabilities.maxTextureSize >= 2048;
      earth = add(spin, keep(new T.SphereGeometry(1, 64, 48)), keep(new T.MeshLambertMaterial({ map: tex(paintEarth(big ? mk(2048, 1024) : mk(1024, 512))) })));
      clouds = add(spin, keep(new T.SphereGeometry(1.025, 48, 32)), keep(new T.MeshLambertMaterial({ map: tex(paintClouds(mk(1024, 512))), transparent: true, depthWrite: false })));
      add(scene, keep(new T.SphereGeometry(1.09, 48, 32)), keep(new T.MeshBasicMaterial({ color: 0x9fdcff, transparent: true, opacity: 0.16, side: T.BackSide })));
    }
    // 가 볼 곳마다: 색 받침 + 장소 모형(모형이 없으면 막대 핀) + 손가락으로 누르기 쉬운 투명한 큰 공
    const stemG = keep(new T.CylinderGeometry(0.008, 0.008, 0.09, 8)), headG = keep(new T.SphereGeometry(0.034, 20, 14)), hitG = keep(new T.SphereGeometry(0.085, 10, 8));
    const discG = keep(new T.CylinderGeometry(0.052, 0.06, 0.02, 32)), rimG = keep(new T.CylinderGeometry(0.066, 0.07, 0.014, 32));
    // 구름이 모형을 가리지 않게 구름 다음에 그려요(transparent + renderOrder)
    const stemM = keep(new T.MeshLambertMaterial({ color: 0xffffff, transparent: true })), hitM = keep(new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    const clay = keep(new T.MeshLambertMaterial({ vertexColors: true, transparent: true, color: new T.Color(1.55, 1.55, 1.55) }));
    const LEAN = 0.72; // 가운데에 왔을 때 지붕만 보이지 않게, 모형을 북쪽으로 살짝 눕혀요
    const pins = PLACES.map((p) => {
      const g = new T.Group(), mat = keep(new T.MeshLambertMaterial({ color: PIN.todo, transparent: true })), part = models?.[p.id];
      if (part) {
        const geo = keep(new T.BufferGeometry());
        for (const k of ['position', 'normal', 'color']) geo.setAttribute(k, new T.BufferAttribute(part[k].array, part[k].size, part[k].normalized));
        geo.setIndex(new T.BufferAttribute(part.index.array, 1));
        const model = new T.Mesh(geo, clay); model.scale.setScalar(0.082); model.position.y = 0.034; model.rotation.x = -LEAN;
        const rim = new T.Mesh(rimG, stemM), disc = new T.Mesh(discG, mat); rim.position.y = 0.012; disc.position.y = 0.018;
        g.add(rim, disc, model);
      } else {
        const stem = new T.Mesh(stemG, stemM), head = new T.Mesh(headG, mat); stem.position.y = 0.045; head.position.y = 0.105;
        g.add(stem, head);
      }
      const hit = new T.Mesh(hitG, hitM); hit.position.y = 0.08; hit.userData.place = p; g.add(hit);
      const up = new T.Vector3(...toVec(p.lat, p.lon, 1)), east = new T.Vector3(0, 1, 0).cross(up).normalize();
      g.position.copy(up);
      g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(east, up, east.clone().cross(up)));
      g.traverse((o) => { o.renderOrder = 4; });
      spin.add(g);
      return { p, g, mat, hit, up, size: 1 };
    });
    const paintPins = () => pins.forEach((x) => x.mat.color.setHex(visited().includes(x.p.id) ? PIN.done : PIN.todo));

    let yaw = facing(20, 128).yaw, pitch = 0.35, zoom = 4.1, fit = 1, fly = null, idle = !reduced(), raf = 0, last = performance.now();
    if (current) ({ yaw, pitch } = facing(current.lat, current.lon));
    const size = () => {
      const w = stage.clientWidth, hgt = stage.clientHeight;
      if (!w || !hgt) return;
      renderer.setSize(w, hgt, false);
      camera.aspect = w / hgt; fit = 1 / Math.min(1, camera.aspect); camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(size); ro.observe(stage); size();
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      let want = current ? 3.7 : 4.1;
      if (fly) {
        const k = Math.min(1, (now - fly.t0) / fly.ms), e = ease(k);
        yaw = fly.y0 + (fly.y1 - fly.y0) * e; pitch = fly.p0 + (fly.p1 - fly.p0) * e;
        want += Math.sin(Math.PI * k) * 0.6; // 떠날 때 살짝 멀어졌다가 다가가요
        if (k >= 1) { const f = fly; fly = null; f.done(); }
      } else if (idle) yaw += dt * 0.12;
      zoom = reduced() ? want : zoom + (want - zoom) * Math.min(1, dt * 5);
      if (!reduced()) clouds.rotation.y += dt * 0.012;
      if (shadow) shadow.rotation.y = clouds.rotation.y + 0.02;
      // 고른 곳은 커지고, 바로 옆 모형은 비켜 주듯 작아져요
      const here = pins.find((x) => x.p === current);
      pins.forEach((x) => {
        const to = x === here ? (models ? 2.1 : 1.6) : models && here && x.up.dot(here.up) > 0.94 ? 0.62 : 1;
        x.size = reduced() ? to : x.size + (to - x.size) * Math.min(1, dt * 6);
        x.g.scale.setScalar(x === here && !reduced() ? x.size * (1 + Math.sin(now / 420) * 0.035) : x.size);
      });
      tilt.rotation.x = pitch; spin.rotation.y = yaw;
      camera.position.z = zoom * fit;
      renderer.render(scene, camera);
      root.dataset.yaw = yaw.toFixed(3);
    };
    flyTo = (p, done) => {
      idle = false; paintPins();
      const to = facing(p.lat, p.lon);
      fly = { t0: performance.now(), ms: reduced() ? 1 : 1200, y0: yaw, y1: nearAngle(yaw, to.yaw), p0: pitch, p1: to.pitch, done: () => { paintPins(); done(); paintPins(); } };
    };
    // 손가락으로 돌리기, 살짝 누르면 핀 고르기
    let drag = null;
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    const down = (e) => {
      if (drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
      canvas.setPointerCapture(e.pointerId); idle = false;
    };
    const move = (e) => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
      if (fly || drag.moved < 6) return;
      const k = 2.4 / Math.min(stage.clientWidth, stage.clientHeight);
      yaw += dx * k; pitch = Math.max(-1.2, Math.min(1.2, pitch + dy * k));
    };
    const up = (e) => {
      if (drag?.id !== e.pointerId) return;
      const tap = drag.moved < 10; drag = null;
      if (!tap || e.type === 'pointercancel') return;
      const b = canvas.getBoundingClientRect();
      ndc.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height * 2 - 1));
      ray.setFromCamera(ndc, camera);
      const hitAt = ray.intersectObjects([earth, ...pins.map((x) => x.hit)], false)[0];
      if (hitAt?.object.userData.place) select(hitAt.object.userData.place);
    };
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    paintPins();
    raf = requestAnimationFrame(frame);
    root.dataset.mode = '3d';
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); flyTo = null;
      trash.forEach((x) => x.dispose());
      renderer.dispose(); renderer.forceContextLoss?.();
    };
  };

  welcome(); chips();
  speak([[LINES.intro.ko, LINES.intro.en]]);
  Promise.all([import('./vendor/three.globe.min.js'), loadEarth(), loadModels()]).then(([T, maps, models]) => {
    if (!alive) return;
    try { stop3d = start3d(T, maps, models); } catch { stop3d(); showFlat(); }
  }, showFlat);

  return () => { alive = false; stop3d(); };
}
