// 오프라인 캐시 + 자동 업데이트
// - 앱 파일(같은 주소): 인터넷이 되면 최신 파일을 먼저 받고(네트워크 우선), 안 되면 캐시로 열어요.
// - 글꼴 같은 외부 파일: 캐시 우선.
// - 새 버전을 배포할 때 VERSION 만 올리면, 앱이 알아서 새 버전으로 바뀌어요.

const VERSION = 42;
const CACHE = `dino-words-v${VERSION}`;
const ASSETS = [
  './', './index.html', './manifest.webmanifest', './css/app.css', './css/scenes/volcano.svg', './css/scenes/forest.svg', './css/scenes/lagoon.svg', './css/scenes/construction.svg',
  ...['jungle', 'nest', 'canyon', 'river', 'dusk', 'city', 'quarry', 'harbor', 'firetown', 'warehouse', 'roadworks', 'bridge', 'tower'].map((n) => `./css/scenes/${n}.svg`),
  './js/app.js', './js/data.js', './js/dinos.js', './js/trucks.js', './js/audio.js', './js/store.js', './js/learning.js', './js/update.js', './js/fun.js', './audio/index.json',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== VOICE_CACHE).map((k) => caches.delete(k))))
      .then(pruneVoices)
      .then(() => self.clients.claim()),
  );
});

// 다시 녹음해서 더 안 쓰는 목소리 파일은 보관함에서 지워요(저장 공간이 계속 늘지 않게)
const pruneVoices = () => caches.match('./audio/index.json').then((r) => (r ? r.json() : null)).then((ids) => {
  if (!Array.isArray(ids) || !ids.length) return;
  const keep = new Set(ids);
  return caches.open(VOICE_CACHE).then((c) => c.keys().then((reqs) => Promise.all(reqs
    .filter((q) => { const m = /\/audio\/([^/]+)\.mp3$/.exec(new URL(q.url).pathname); return m && !keep.has(m[1]); })
    .map((q) => c.delete(q)))));
}).catch(() => {});

// 미리 녹음한 목소리(audio/*.mp3)는 파일 이름이 말의 해시라서 바뀌지 않아요:
// 한 번 들은 말은 따로 오래 보관하고(앱이 업데이트돼도 남아요) 인터넷 없이도 들려요.
const VOICE_CACHE = 'dino-voice-v1';
const voice = (req) => caches.open(VOICE_CACHE).then((c) => c.match(req.url).then((hit) => hit
  || fetch(req.url).then((res) => { if (res.ok) c.put(req.url, res.clone()); return res; })));

const put = (req, res) => {
  if (res.ok || res.type === 'opaque') {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(req, copy));
  }
  return res;
};

// 느린 인터넷에서는 3초만 기다리고 캐시로 열어요
const networkFirst = (req) => new Promise((resolve) => {
  let done = false;
  const fallback = () => caches.match(req).then((hit) => hit || caches.match('./index.html'));
  const timer = setTimeout(() => fallback().then((r) => { if (r && !done) { done = true; resolve(r); } }), 3000);
  fetch(req, { cache: 'no-cache' }).then((res) => { put(req, res); if (!done) { done = true; clearTimeout(timer); resolve(res); } })
    .catch(() => fallback().then((r) => { if (!done) { done = true; clearTimeout(timer); resolve(r || Response.error()); } }));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin === self.location.origin && /\/audio\/[^/]+\.mp3$/.test(url.pathname)) { e.respondWith(voice(e.request)); return; }
  if (url.origin === self.location.origin) { e.respondWith(networkFirst(e.request)); return; }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => put(e.request, res))));
});
