const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const SOURCE = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const OFFLINE = async () => { throw new Error('offline'); };
const scope = 'https://example.test/jh-edu/';
const url = (name) => new URL(name, scope).href;
const documentResponse = () => new Response('<main>말놀이</main>', { headers: { 'Content-Type': 'text/html' } });

function boot({ fetch = OFFLINE, scopeUrl = scope, deferTimers = false } = {}) {
  const handlers = new Map();
  const registry = new Map();
  const reads = [];
  const deleted = [];
  const timers = new Map();
  let timerId = 0;
  let waiting = false;
  let claimed = false;
  const key = (req) => typeof req === 'string' ? req : req.url;
  const entries = (cache) => {
    if (!registry.has(cache)) registry.set(cache, new Map());
    return registry.get(cache);
  };
  const ctx = vm.createContext({
    URL, Response, Request, fetch,
    setTimeout: deferTimers ? (fn, ms) => { timers.set(++timerId, { fn, ms }); return timerId; } : setTimeout,
    clearTimeout: deferTimers ? (id) => { timers.delete(id); } : clearTimeout,
    self: {
      registration: { scope: scopeUrl },
      addEventListener: (name, run) => handlers.set(name, run),
      skipWaiting: () => { waiting = true; },
      clients: { claim: () => { claimed = true; } },
    },
    caches: {
      keys: async () => [...registry.keys()],
      delete: async (name) => { deleted.push(name); return registry.delete(name); },
      match: async (req, { cacheName } = {}) => {
        reads.push([key(req), cacheName]);
        const hit = cacheName ? registry.get(cacheName)?.get(key(req))
          : [...registry.values()].map((map) => map.get(key(req))).find(Boolean);
        return hit?.clone();
      },
      open: async (name) => ({
        addAll: async (requests) => {
          for (const req of requests) entries(name).set(req.url, new Response('precache simulation'));
        },
        put: async (req, res) => { entries(name).set(key(req), res.clone()); },
        keys: async () => [...entries(name).keys()].map((u) => new Request(u)),
        match: async (req) => entries(name).get(key(req))?.clone(),
        delete: async (req) => entries(name).delete(key(req)),
      }),
    },
  });
  const constants = vm.runInContext(SOURCE + '\n({ ASSETS, CACHE, STATIC_PREFIX, VOICE_CACHE, LEGACY_VOICE_CACHE, INDEX })', ctx);
  const dispatch = (type, request) => {
    const jobs = [];
    let response;
    handlers.get(type)({
      request,
      respondWith: (p) => { response = p; },
      waitUntil: (p) => { jobs.push(p); },
    });
    return { response, done: Promise.all(jobs) };
  };
  return {
    ...constants, entries, deleted, reads, timers, dispatch,
    get waiting() { return waiting; },
    get claimed() { return claimed; },
  };
}

test('설치가 정해진 하위 경로에만 사전 캐시하고, 배포에 필요한 파일이 모두 있다', async () => {
  const h = boot();
  const nested = boot({ scopeUrl: 'https://example.test/pilot/jh-edu/' });
  assert.notEqual(nested.CACHE, h.CACHE);
  assert.notEqual(nested.VOICE_CACHE, h.VOICE_CACHE);
  const allowed = new Set(['index.html', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'icons', 'audio', 'LICENSES.md']);
  for (const entry of h.ASSETS) {
    const rel = entry.slice(2);
    if (!rel) continue;
    assert(allowed.has(rel.split('/')[0]), `배포 준비에 없음: ${rel}`);
    assert(fs.statSync(path.join(ROOT, rel)).size > 0, rel);
  }
  assert(h.ASSETS.includes('./css/scenes/story-forest.webp'));
  assert(h.ASSETS.includes('./css/scenes/story-town.webp'));
  assert(h.ASSETS.includes('./js/grow-scenes.js'));
  await nested.dispatch('install').done;
  assert(nested.waiting);
  assert.deepEqual([...nested.entries(nested.CACHE).keys()], Array.from(h.ASSETS, (entry) => new URL(entry, 'https://example.test/pilot/jh-edu/').href));
});

test('활성화는 현재 설치의 이전 정적 캐시와 옛 버전 캐시(dino-words-vNN, dino-voice-v1)만 제거한다', async () => {
  const h = boot();
  const previous = h.STATIC_PREFIX + '1';
  for (const name of [
    previous, h.CACHE, h.VOICE_CACHE, h.LEGACY_VOICE_CACHE, 'dino-words-v41',
    'jh-edu:/test/:static-v1', 'unrelated-site-cache', h.STATIC_PREFIX + 'custom',
  ]) h.entries(name);
  await h.dispatch('activate').done;
  assert.deepEqual([...h.deleted].sort(), [previous, h.LEGACY_VOICE_CACHE, 'dino-words-v41'].sort());
  assert(h.claimed);
});

test('옛 목소리 캐시를 지우기 전에 지금 쓰는 녹음만 새 보관함으로 옮긴다', async () => {
  const h = boot();
  h.entries(h.CACHE).set(url('audio/index.json'), new Response(JSON.stringify(['keep1'])));
  const old = h.entries(h.LEGACY_VOICE_CACHE);
  old.set(url('audio/keep1.mp3'), new Response('voice-keep'));
  old.set(url('audio/gone1.mp3'), new Response('voice-gone'));
  old.set('https://example.test/other-app/audio/keep1.mp3', new Response('other'));
  await h.dispatch('activate').done;
  const moved = h.entries(h.VOICE_CACHE);
  assert.deepEqual([...moved.keys()], [url('audio/keep1.mp3')]);
  assert.equal(await moved.get(url('audio/keep1.mp3')).text(), 'voice-keep');
  assert(h.deleted.includes(h.LEGACY_VOICE_CACHE));
});

test('오프라인에서 페이지 이동에만 홈을 대체 응답하며, 다른 앱의 캐시는 읽지 않는다', async () => {
  const h = boot();
  h.entries(h.CACHE).set(h.INDEX, documentResponse());
  h.entries('unrelated-site-cache').set(url('missing.js'), new Response('foreign cache'));
  h.entries(h.CACHE).set(url('css/app.css'), new Response('main {}', { headers: { 'Content-Type': 'text/css' } }));
  const fetchInScope = (name, mode) => h.dispatch('fetch', { url: url(name), method: 'GET', mode }).response;
  const navigated = await fetchInScope('?from=home', 'navigate');
  assert.equal(await navigated.text(), '<main>말놀이</main>');
  const resource = await fetchInScope('missing.js', 'cors');
  assert.equal(resource.type, 'error');
  const css = await fetchInScope('css/app.css', 'no-cors');
  assert.equal(css.headers.get('Content-Type'), 'text/css');
  assert.equal(await css.text(), 'main {}');
  assert(h.reads.every(([, cache]) => cache === h.CACHE));
});

test('느린 네트워크에서 캐시로 먼저 열리고 배경 응답은 다음 이용을 위해 저장된다', async () => {
  let deliver;
  const h = boot({
    deferTimers: true,
    fetch: () => new Promise((r) => { deliver = r; }),
  });
  const target = url('js/app.js');
  h.entries(h.CACHE).set(target, new Response('old script'));
  const event = h.dispatch('fetch', { url: target, method: 'GET', mode: 'cors' });
  assert.equal(h.timers.size, 1);
  const [{ fn, ms }] = h.timers.values();
  assert.equal(ms, 3000);
  await fn();
  assert.equal(await (await event.response).text(), 'old script');
  deliver(new Response('new script'));
  await event.done;
  assert.equal(await h.entries(h.CACHE).get(target).text(), 'new script');
});

test('동일한 URL의 기존 음성은 오프라인에서도 읽고 현재 설치로 복사한다', async () => {
  const h = boot();
  const target = url('audio/test.mp3');
  h.entries(h.LEGACY_VOICE_CACHE).set(target, new Response('saved narration'));
  h.entries(h.LEGACY_VOICE_CACHE).set('https://example.test/other/audio/test.mp3', new Response('foreign narration'));
  const e = h.dispatch('fetch', { url: target, method: 'GET', mode: 'no-cors' });
  await e.done;
  assert.equal(await (await e.response).text(), 'saved narration');
  assert.equal(await h.entries(h.VOICE_CACHE).get(target).text(), 'saved narration');
  assert.equal(h.entries(h.VOICE_CACHE).size, 1);
  assert.equal(h.entries(h.LEGACY_VOICE_CACHE).size, 2);
  const absent = h.dispatch('fetch', { url: url('audio/never-heard.mp3'), method: 'GET' });
  assert.equal((await absent.response).type, 'error');
});

test('같은 도메인의 다른 설치 요청을 가로채지 않는다', () => {
  const h = boot();
  for (const externalPath of ['/jh-edu-pilot/js/app.js', '/other/audio/test.mp3']) {
    const e = h.dispatch('fetch', { url: 'https://example.test' + externalPath, method: 'GET', mode: 'cors' });
    assert.equal(e.response, undefined);
  }
  const e = h.dispatch('fetch', { url: url('api'), method: 'POST', mode: 'cors' });
  assert.equal(e.response, undefined);
});
