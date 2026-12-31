// 오프라인 캐시 + 자동 업데이트. 배포할 때 VERSION을 올려 주세요.
// 같은 도메인에 사는 다른 GitHub Pages 앱/테스트 설치의 캐시와 섞이지 않도록 설치 경로별로 나눠요.
const VERSION = 95;
const SCOPE = new URL(self.registration.scope);
const INDEX = new URL('index.html', SCOPE).href;
const PREFIX = `jh-edu:${SCOPE.pathname}:`;
const STATIC_PREFIX = `${PREFIX}static-v`;
const CACHE = `${STATIC_PREFIX}${VERSION}`;
const VOICE_CACHE = `${PREFIX}voice-v1`;
const LEGACY_VOICE_CACHE = 'dino-voice-v1';
const ASSETS = [
  './', './index.html', './manifest.webmanifest', './css/app.css', './css/coloring.css', './css/dino-care-motion.css', './css/visual-upgrade.css', './css/joints.css', './css/games.css', './css/build-motion.css', './css/build-structure.css', './css/scenes/volcano.svg', './css/scenes/forest.svg', './css/scenes/lagoon.svg', './css/scenes/construction.svg',
  ...['far-dino', 'far-truck', 'near-dino', 'near-truck', 'clouds'].map((n) => `./css/scenes/valley/${n}.webp`),
  ...['earth.webp', 'earth-normal.webp', 'earth-shine.webp', 'earth-height.webp', 'clouds.webp', 'landmarks.glb'].map((n) => `./css/globe/${n}`),
  './css/scenes/story-forest.webp', './css/scenes/story-town.webp',
  ...['jungle', 'nest', 'canyon', 'river', 'dusk', 'city', 'quarry', 'harbor', 'firetown', 'warehouse', 'roadworks', 'bridge', 'tower'].map((n) => `./css/scenes/${n}.svg`),
  ...Object.entries({ dino: 4, truck: 5, explore: 5 }).flatMap(([id, count]) =>
    Array.from({ length: count }, (_, i) => `./css/storybook/${id}-${i + 1}.webp`)),
  './js/app.js', './js/globe.js', './js/globe-land.js', './js/dino3d.js', './css/dino3d/dinos.glb', './js/vendor/three.globe.min.js', './js/trace-guide.js', './js/coloring.js', './js/dino-care-motion.js', './js/build-motion.js', './js/build-structure.js', './js/valley.js', './js/band.js', './js/grow-scenes.js', './js/english.js', './js/data.js', './js/dinos.js', './js/trucks.js', './js/paper.js', './js/audio.js', './js/store.js', './js/learning.js', './js/report.js', './js/rest.js', './js/update.js', './js/fun.js', './js/icons.js', './audio/index.json',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(ASSETS.map((u) => new Request(new URL(u, SCOPE), { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys
      .filter((k) => k !== CACHE && k.startsWith(STATIC_PREFIX) && /^\d+$/.test(k.slice(STATIC_PREFIX.length)))
      .map((k) => caches.delete(k))))
    .then(pruneVoices)
    .then(dropLegacy)
    .then(() => self.clients.claim()));
});

// 옛 버전(VERSION 41까지)이 쓰던 저장 공간 정리: 앱 파일 캐시(dino-words-vNN)와 목소리 캐시(dino-voice-v1).
// 지금 쓰는 녹음은 먼저 새 목소리 보관함으로 옮겨서, 지운 뒤에도 인터넷 없이 들려요.
const LEGACY_STATIC = /^dino-words-v\d+$/;
const dropLegacy = () => caches.keys().then(async (keys) => {
  if (keys.includes(LEGACY_VOICE_CACHE)) {
    const ids = await read(CACHE, new URL('audio/index.json', SCOPE).href).then((r) => (r ? r.json() : [])).catch(() => []);
    const keep = new Set(Array.isArray(ids) ? ids : []);
    const [oldC, newC] = await Promise.all([caches.open(LEGACY_VOICE_CACHE), caches.open(VOICE_CACHE)]);
    for (const q of await oldC.keys()) {
      const u = new URL(q.url);
      const m = u.pathname.startsWith(SCOPE.pathname) && /\/audio\/([^/]+)\.mp3$/.exec(u.pathname);
      if (!m || !keep.has(m[1]) || await newC.match(q.url)) continue;
      const res = await oldC.match(q);
      if (res) await newC.put(q.url, res).catch(() => {});
    }
  }
  await Promise.all(keys.filter((k) => k === LEGACY_VOICE_CACHE || LEGACY_STATIC.test(k)).map((k) => caches.delete(k)));
}).catch(() => {});

// 다시 녹음해서 더 안 쓰는 목소리 파일은 이 설치의 보관함에서 지워요(저장 공간이 계속 늘지 않게)
const pruneVoices = () => read(CACHE, new URL('audio/index.json', SCOPE).href).then((r) => (r ? r.json() : null)).then((ids) => {
  if (!Array.isArray(ids) || !ids.length) return;
  const keep = new Set(ids);
  return caches.open(VOICE_CACHE).then((c) => c.keys().then((reqs) => Promise.all(reqs
    .filter((q) => { const m = /\/audio\/([^/]+)\.mp3$/.exec(new URL(q.url).pathname); return m && !keep.has(m[1]); })
    .map((q) => c.delete(q)))));
}).catch(() => {});

const read = (cacheName, req) => caches.match(req, { cacheName }).catch(() => undefined);
// 캐시 쓰기 실패(저장 공간 부족 등)는 온라인 플레이를 막지 않아요. 응답 전에 복제하고 쓰기를 작업에 남겨요.
const save = (name, req, res) => {
  if (res.status === 206 || !(res.ok || res.type === 'opaque')) return;
  const copy = res.clone();
  return caches.open(name).then((c) => c.put(req, copy));
};

// 파일 이름이 음성 해시라 같은 URL은 내용이 바뀌지 않아요.
// 기존 설치의 음성은 URL이 정확히 같은 경우에만 읽어 현재 설치 캐시에 옮겨요. 공용 옛 캐시는 건드리지 않아요.
function voice(e) {
  const url = e.request.url;
  const result = read(VOICE_CACHE, url).then(async (hit) => {
    if (hit) return { res: hit, store: false };
    const old = await read(LEGACY_VOICE_CACHE, url);
    return { res: old || await fetch(url), store: true };
  });
  e.waitUntil(result.then(({ res, store }) => store && save(VOICE_CACHE, url, res)).catch(() => {}));
  return result.then(({ res }) => res).catch(() => Response.error());
}

// 느린 인터넷에서는 3초 뒤에 캐시를 시도해요. 홈 문서는 페이지 이동에만 대신 응답해요.
function networkFirst(e) {
  const req = e.request;
  const network = fetch(req, { cache: 'no-cache' });
  const fallback = async () => (await read(CACHE, req)) || (req.mode === 'navigate' ? read(CACHE, INDEX) : undefined);
  e.waitUntil(network.then((res) => save(CACHE, req, res)).catch(() => {}));
  return new Promise((resolve) => {
    let done = false;
    const finish = (res) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(res);
    };
    const timer = setTimeout(async () => {
      const hit = await fallback();
      if (hit) finish(hit);
    }, 3000);
    // 서버가 오류(404·500 등)를 주면 저장해 둔 파일로 대신해요
    network.then(async (res) => finish(res.ok ? res : (await fallback()) || res), async () => finish((await fallback()) || Response.error()));
  });
}

function externalAsset(e) {
  const req = e.request;
  const result = read(CACHE, req).then(async (hit) => (hit
    ? { res: hit, store: false }
    : { res: await fetch(req), store: true }));
  e.waitUntil(result.then(({ res, store }) => store && save(CACHE, req, res)).catch(() => {}));
  return result.then(({ res }) => res).catch(() => Response.error());
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin === SCOPE.origin) {
    if (!url.pathname.startsWith(SCOPE.pathname)) return;
    const asset = url.pathname.slice(SCOPE.pathname.length);
    e.respondWith(/^audio\/[^/]+\.mp3$/.test(asset) ? voice(e) : networkFirst(e));
  } else if (url.protocol === 'https:' || url.protocol === 'http:') {
    e.respondWith(externalAsset(e));
  }
});
