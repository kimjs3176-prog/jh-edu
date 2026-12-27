const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8');
const scenes = () => fs.readFileSync(path.join(__dirname, '../js/grow-scenes.js'), 'utf8').replace(/^export\s+/gm, '');
const icons = () => fs.readFileSync(path.join(__dirname, '../js/icons.js'), 'utf8').replace(/^export\s+/gm, '');
const between = (a, b) => {
  const start = source.indexOf(a), end = source.indexOf(b, start + a.length);
  assert.ok(start >= 0 && end > start, `Cannot locate ${a}`);
  return source.slice(start, end);
};

// Small deterministic DOM/clock doubles. The production screen constructors and
// their actual click handlers run below; visual layout stays in browser tests.
function domNode(tag = 'div', attrs = '') {
  const props = Object.fromEntries([...attrs.matchAll(/([\w-]+)(?:="([^"]*)")?/g)]
    .map(([, k, v]) => [k, v || '']));
  const classes = new Set((props.class || '').split(/\s+/).filter(Boolean));
  const node = {
    tag, props, kids: [], isConnected: true, style: { setProperty() {} }, offsetWidth: 1,
    dataset: Object.fromEntries(Object.keys(props).filter((k) => k.startsWith('data-')).map((k) => [k.slice(5), props[k]])),
    hidden: 'hidden' in props, disabled: 'disabled' in props, focused: false,
    classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c), contains: (c) => classes.has(c),
      toggle: (c, yes) => (yes ?? !classes.has(c)) ? classes.add(c) : classes.delete(c) },
    setAttribute: (k, v) => { props[k] = String(v); },
    getAttribute: (k) => props[k] ?? null,
    addEventListener(k, f) { if (k === 'click') this.onclick = f; },
    click: function () { if (!this.disabled) this.onclick?.({ target: this, currentTarget: this }); },
    focus() { this.focused = true; },
    closest() { return this; },
    insertAdjacentHTML(where, html) {
      const kids = parse(html).kids;
      if (where === 'afterbegin') this.kids.unshift(...kids);
      else this.kids.push(...kids);
    },
    replaceChild(next, previous) {
      const i = this.kids.indexOf(previous);
      if (i < 0) throw new Error('child not found');
      previous.isConnected = false;
      this.kids[i] = next;
      return previous;
    },
    querySelectorAll(sel) {
      const simple = (n, clause) => {
        const t = clause.match(/^[a-z][\w-]*/i)?.[0];
        if (t && n.tag !== t) return false;
        return [...clause.matchAll(/\.([\w-]+)|\[([\w-]+)(?:="?([^"\]]+)"?)?\]/g)]
          .every(([, c, a, v]) => c ? n.classList.contains(c) :
            n.getAttribute(a) != null && (v == null || n.getAttribute(a) === v));
      };
      const result = [];
      const clauses = sel.split(',').map((part) => part.trim().split(/\s+/));
      const walk = (p, ancestors) => p.kids.forEach((n) => {
        if (clauses.some((chain) => {
          if (!simple(n, chain.at(-1))) return false;
          let j = ancestors.length - 1;
          for (let i = chain.length - 2; i >= 0; i--) {
            while (j >= 0 && !simple(ancestors[j], chain[i])) j--;
            if (j-- < 0) return false;
          }
          return true;
        })) result.push(n);
        walk(n, [...ancestors, n]);
      });
      walk(this, []);
      return result;
    },
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; },
    get firstElementChild() { return this.kids[0]; },
    set innerHTML(html) { this.kids = parse(html).kids; this.html = html; },
    get innerHTML() { return this.html || ''; },
  };
  return node;
}

function parse(html) {
  const top = domNode();
  const stack = [top];
  for (const [token, ending, tag, attr] of html.matchAll(/<(\/?)([\w-]+)((?:"[^"]*"|[^">])*)>/g)) {
    if (ending) { if (stack.length > 1 && stack.at(-1).tag === tag) stack.pop(); continue; }
    const n = domNode(tag, attr);
    stack.at(-1).kids.push(n);
    if (!token.endsWith('/>') && !/^(?:input|br|img|hr|meta|link)$/i.test(tag)) stack.push(n);
  }
  return top;
}

const dinos = [
  { id: 'trex', type: 'theropod', ko: '티라노사우루스', en: 'Tyrannosaurus', color: '#789', diet: 'meat' },
  { id: 'tri', type: 'ceratops', ko: '트리케라톱스', en: 'Triceratops', color: '#734', diet: 'plant' },
  { id: 'smilo', type: 'mammal', ko: '스밀로돈', en: 'Smilodon', color: '#369', diet: 'meat' },
];
const words = [
  { ko: '나무', en: 'Tree', pic: '🌳' }, { ko: '별', en: 'Star', pic: '⭐' },
  { ko: '해', en: 'Sun', pic: '☀️' }, { ko: '달', en: 'Moon', pic: '🌙' },
  { ko: '돌', en: 'Stone', pic: '🪨' },
];

function harness(state = {}, fraction = 0, { truck = false, reduced = false } = {}) {
  const data = { stars: 0, sound: true, ...state };
  const timers = [], calls = [], learned = [], stopped = new Set();
  let timerSeq = 0;
  const fn = () => {};
  const vehicles = [
    ...['forklift','pump','ladder'].map(id => ({id,ko:id,en:id})),
    { id: 'excavator', ko: '굴착기', en: 'Excavator', job:'긴 팔로 땅을 파요.', enJob:'It digs.' }, { id: 'mixer', ko: '레미콘', en: 'Mixer', job: '콘크리트를 부어요.', enJob: 'It pours concrete.' },
    { id: 'crane', ko: '크레인', en: 'Crane' }, { id: 'dump', ko: '덤프트럭', en: 'Dump truck' },
  ];
  const friendly = Object.assign(Object.create(Math), { random: () => fraction });
  const helper = vm.createContext({
    screens: {}, data, dinos, words, Math: friendly, adventurePhase: null,
    location: { hash: '#/' },
    store: { get: () => data, set: (patch) => Object.assign(data, patch), addStars: (n) => { data.stars += n; } },
    setTimeout: (run, ms) => {
      const id = ++timerSeq;
      timers.push({ run: () => { if (!stopped.has(id)) run(); }, ms });
      return id;
    },
    setInterval: () => 1,
    clearInterval: fn, clearTimeout: (id) => stopped.add(id),
    $: (s, root) => root?.querySelector(s), $$: (s, root) => root?.querySelectorAll(s) || [],
    h: (html) => parse(html).firstElementChild,
    header: () => '<header></header>',
    // Stage double: the scenery, walker and arrival party are checked in the browser.
    tripStage: (body, { len = 5 } = {}) => {
      body.innerHTML = `<div class="trip"><div class="trip-route">${'<span></span>'.repeat(len)}</div><div class="trip-slot"></div><div class="trip-end"></div></div>`;
      const end = body.querySelector('.trip-end');
      return { root: { isConnected: true }, slot: body.querySelector('.trip-slot'), set() {}, reset() {},
        finish: (html, mount) => { end.innerHTML = html; mount?.(end); }, arrive: (next) => next(),
        win: (next, ms) => timers.push({ run: next, ms }) };
    },
    bilingual: (k, e) => `<span lang="ko">${k}</span><span lang="en">${e}</span>`,
    ko: (x) => x, en: (x) => x, say: (x) => { if (data.sound) calls.push(x); },
    sfx: new Proxy({}, { get: () => fn }),
    // Mock film timing only; the real SVG choreography runs in the browser suite.
    setupDinoCare: () => ({ begin() {}, stop() {} }),
    constructionPart: () => "foundation", mountBuildingGuide: () => ({ setJob: fn, close: fn }),
    makeBuildMotion: () => {
      let version = 0;
      return {
        stop: () => { version++; }, notice: fn,
        run: ({ reduced, onArrive, onEnd }) => {
          if (reduced) { onArrive?.(); onEnd?.(); return; }
          const ticket = ++version;
          for (const [ms, callback] of [[1670, onArrive], [2400, onEnd]]) {
            timers.push({ ms, run: () => { if (ticket === version) callback?.(); } });
          }
        },
      };
    },
    ICON: { check: '', star: '', again: '', speaker: '', next: '', back: '' },
    isLockedNow: () => !!data.locked,
    isTruck: () => truck, reduced: () => reduced, OPEN: () => truck ? vehicles : dinos,
    DINOS: dinos, VEHICLES: vehicles, HANGUL_T: () => [],
    openCount: () => dinos.length,
    ABC_T: () => [{ ch: 'A', word: 'Apple', ko: '사과', pic: '🍎' }, { ch: 'B', word: 'Bus', ko: '버스', pic: '🚌' }],
    quizPool: () => words, pickRound: (pool, n) => pool.slice(0, n), masteredCount: () => 0, MASTERED_BOX: 3,
    letterTrip: (kind, pool) => ({ next: () => pool()[0], answer() {} }), knownLetters: () => 0, letterItem: (kind, ch) => ({ en: `${kind}:${ch}` }), pickLetter: (kind, pool) => pool[0],
    boxOf: (word) => data.mastery?.[word.en]?.box ?? -1,
    record: (word, outcome) => { learned.push([word.en, outcome]); return 0; },
    flushCelebration: fn, confetti: fn, hatchBurst: fn, stopAll: fn, tabGen: 0,
    current: null, laterTab: (run, ms) => timers.push({ run, ms }), route: fn,
    art: (d) => `<svg data-kind="${d.id}"></svg>`,
    dinoSVG: (_type, opts) => `<svg data-kind="${opts?.id || ''}"></svg>`,
    vehicleSVG: (id) => `<svg data-kind="${id}"></svg>`, mascotSVG: () => '<svg></svg>',
    pic: (p) => `<span>${p}</span>`, iga: (w) => `${w}이`, ieyo: (w) => `${w}예요`,
    dinoById: (id) => dinos.find((d) => d.id === id),
  });
  vm.runInContext([
    icons(), scenes(),
    between('const EGG_FRIENDS =', '// 탭이나 화면을 바꾸면'),
    between('const shuffle =', 'const dinoById ='),
    between('const soundChoice =', 'function header('),
    between('screens.abc =', '// 4-2) 숫자 놀이'),
    between('screens.quiz =', '// 6)'),
    between('screens.baby =', '// 7) 스티커 모으기'),
    between('const WORK_MS =', 'screens.trucks ='),
    between('const GROW_STAGES =', '// 10)'),
  ].join('\n'), helper);
  return { ...helper, data, timers, calls, learned, setAdventure: () => vm.runInContext("adventurePhase = 'quiz'", helper) };
}

test('color starts after two different colors and scores a repeated tap only once', () => {
  const game = harness();
  const screen = game.screens.baby();
  screen.querySelector('[data-tab=color]').click();
  const dots = screen.querySelectorAll('.color-dot');
  dots[0].click();
  dots[0].click(); // tapping one color twice is still exploration
  assert.equal(game.timers.length, 0);
  dots[1].click();
  assert.deepEqual(game.timers.map((x) => x.ms), [1700]);
  game.timers.shift().run();
  assert.deepEqual(dots.filter((x) => !x.hidden).map((x) => x.dataset.i), ['0', '1']);
  assert.match(screen.querySelector('.color-show').innerHTML, /주황/);
  dots[1].click();
  dots[1].onclick(); // even a second event already dispatched is ignored
  assert.equal(game.data.stars, 1);
  assert.deepEqual(game.timers.map((x) => x.ms), [2400]);
  game.timers.shift().run();
  assert.match(screen.querySelector('.color-show').innerHTML, /빨강/);
  screen.querySelector('[data-color-explore]').click();
  assert.equal(dots.filter((x) => !x.hidden).length, 10);
  dots[2].click();
  game.timers.shift().run();
  assert.equal(dots.filter((x) => !x.hidden).length, 3);
});

test('word quiz remains answerable in silence without inflating word mastery', () => {
  const game = harness({ sound: false });
  const screen = game.screens.quiz();
  assert.match(screen.querySelector('.quiz-prompt').kids[0].kids[0].getAttribute('aria-label'), /나무/);
  assert.equal(screen.querySelector('[data-replay]'), null);
  screen.querySelectorAll('.opt').find((x) => x.getAttribute('aria-label') === '나무').click();
  assert.equal(game.data.stars, 1);
  assert.equal(game.learned.length, 0);
  assert.equal(screen.querySelector('[data-enable-sound]').disabled, true);
});

test('ABC offers matching the same letter shapes or explicitly turning sound on', () => {
  const game = harness({ sound: false });
  const screen = game.screens.abc();
  screen.querySelector('[data-tab=find]').click();
  assert.match(screen.querySelector('.trip-slot').innerHTML, /Find the matching capital letter/);
  const enable = screen.querySelector('[data-enable-sound]');
  assert.ok(enable);
  enable.click();
  assert.equal(game.data.sound, true);
  assert.equal(screen.querySelector('[data-replay]').focused, true);
  assert.ok(game.calls.flat().includes('A'));
});

test('an existing Smilodon keeps care, stars and age but starts in a den instead of an egg', () => {
  const now = Date.now();
  const game = harness({ stars: 10, grow: { kind: 'smilo', care: 1, start: 10, born: now - 86400000,
    t: now, needs: { food: 80, clean: 80, fun: 80, sleep: 80 }, mess: 0 } });
  const savedBorn = game.data.grow.born;
  const screen = game.screens.grow();
  assert.ok(screen.querySelector('.grow-den'));
  assert.match(screen.querySelector('.grow-title').innerHTML, /굴에서 쉬고 있어요/);
  assert.equal(game.data.grow.care, 1);
  assert.equal(game.data.grow.kind, 'smilo');
  assert.equal(game.data.grow.born, savedBorn);
  assert.equal(game.data.stars, 10);
});

test('egg play and new grow pets exclude Smilodon even on the last random pick', () => {
  const hatch = harness({}, 0.999);
  const b = hatch.screens.baby();
  const egg = b.querySelector('.egg');
  egg.click(); egg.click(); egg.click();
  assert.match(b.querySelector('.egg-baby').innerHTML, /Triceratops/);
  assert.doesNotMatch(b.querySelector('.egg-baby').innerHTML, /Smilodon/);
  const grow = harness({}, 0.999);
  grow.screens.grow();
  assert.equal(grow.data.grow.kind, 'tri');
});

test('guided mode shows two questions, waits for an explicit Next, and leads to care', () => {
  const game = harness({ sound: false });
  game.setAdventure();
  const screen = game.screens.quiz();
  assert.equal(screen.querySelectorAll('.trip-route span').length, 2); // 두 걸음짜리 여정
  assert.equal(screen.querySelector('.seg'), null); // 모험 화면에는 놀이 탭이 없어요
  for (let i = 0; i < 2; i++) {
    const name = screen.querySelector('.quiz-prompt').kids[0].kids[0].getAttribute('aria-label');
    screen.querySelectorAll('.opt').find((x) => x.getAttribute('aria-label') === name).click();
    assert.equal(game.timers.length, 0);
    screen.querySelector('[data-adventure-advance]').click();
  }
  screen.querySelector('[data-adventure-grow]').click();
  assert.equal(game.location.hash, '#/grow');
  assert.ok(game.screens.grow().querySelector('[data-adventure-finish]'));
});


test('work animates the newly rendered worker and double taps cancel stale completion', () => {
  const game = harness({ build: { kind: 'dump' } }, 0, { truck:true });
  const screen = game.screens.grow();
  const actions = screen.querySelector('.grow-actions');
  const press = () => actions.onclick({ target:actions.querySelector('[data-act=work]') });
  assert.ok(screen.querySelector('.grow-truck svg[data-kind=dump]'));
  const initial = screen.querySelector('.grow-truck');
  press();
  const first = screen.querySelector('.grow-truck');
  assert.notEqual(first, initial);
  assert.ok(first.classList.contains('is-work'));
  assert.ok(first.querySelector('svg[data-kind=excavator]'));
  assert.doesNotMatch(game.calls.flat().join(' '), /땅을 파요/); // 발표는 자재가 현장에 닿은 뒤
  const priorTimers=game.timers.slice();
  press();
  const second=screen.querySelector('.grow-truck');
  assert.notEqual(second, first);
  assert.ok(second.classList.contains('is-work'));
  assert.ok(second.querySelector('svg[data-kind=mixer]'));
  priorTimers.forEach((job) => job.run());
  assert.ok(second.classList.contains('is-work'));
  assert.ok(second.querySelector('svg[data-kind=mixer]'));
  assert.doesNotMatch(game.calls.flat().join(' '), /땅을 파요/);
  game.timers.slice(priorTimers.length).forEach((job) => job.run());
  assert.match(game.calls.flat().join(' '), /콘크리트를 부어요/);
  assert.ok(!second.classList.contains('is-work'));
  assert.ok(screen.querySelector('.grow-truck svg[data-kind=dump]'));
  assert.equal(game.data.build.care, 2);
});

test('reduced motion skips the work animation without changing the build reward', () => {
  const game=harness({ build: { kind: 'dump' } }, 0, { truck:true, reduced:true });
  const screen=game.screens.grow();
  const actions=screen.querySelector('.grow-actions');
  actions.onclick({ target:actions.querySelector('[data-act=work]') });
  assert.ok(!screen.querySelector('.grow-truck').classList.contains('is-work'));
  assert.ok(screen.querySelector('.grow-truck svg[data-kind=dump]'));
  assert.equal(game.data.build.care, 1);
});

test('돌보기 안내는 지금 부족한 먹이를 안내하고 실제 돌봄 후 표시가 갱신된다', () => {
  const now = Date.now();
  const game = harness({ grow: { kind: 'tri', care: 4, start: 0, born: now, t: now,
    needs: { food: 12, clean: 82, fun: 81, sleep: 86 }, mess: 0 } }, 0, { reduced: true });
  const screen = game.screens.grow();
  const actions = screen.querySelector('.grow-actions');
  assert.equal(screen.querySelector('.grow-guide').dataset.guide, 'care');
  assert.match(screen.querySelector('.grow-guide-tip').innerHTML, /먹이 버튼/);
  assert.ok(actions.querySelector('[data-act=feed]').classList.contains('is-suggested'));
  assert.equal(screen.querySelectorAll('.grow-milestone').length, 5);
  assert.match(screen.querySelector('.grow-milestones').innerHTML, /aria-current="step"[^<]*><span[^>]*>[^<]*<\/span><span lang="ko">아기<\/span>/);
  actions.onclick({ target: actions.querySelector('[data-act=feed]') });
  assert.ok(game.data.grow.needs.food >= 50);
  assert.equal(game.data.grow.care, 6); // 기존 돌보기 보상은 그대로
  actions.onclick({ target: actions.querySelector('[data-act=feed]') });
  assert.equal(screen.querySelector('.grow-guide').dataset.guide, 'healthy');
  assert.ok(!actions.querySelector('[data-act=feed]').classList.contains('is-suggested'));
});

test('건물 완공을 한 번만 세며 새 건물을 시작해도 이전 완공 수는 유지된다', () => {
  const game = harness({ build: { kind: 'dump', care: 30, start: 0, done: 2 } }, 0, { truck: true });
  const screen = game.screens.grow();
  assert.match(screen.querySelector('.grow-count').innerHTML, /건물 3채/);
  assert.equal(game.data.build.done, 2);
  assert.equal(screen.querySelectorAll('.grow-milestone.is-complete').length, 10);
  assert.equal(screen.querySelector('.grow-meter').getAttribute('aria-valuenow'), '100');
  assert.equal(screen.querySelector('.grow-guide').dataset.guide, 'complete');
  assert.ok(screen.querySelector('.build-roof'));
  screen.querySelector('[data-new]').click();
  assert.equal(game.data.build.done, 3);
  assert.equal(game.data.build.care, 0);
  const next = game.screens.grow();
  assert.match(next.querySelector('.grow-count').innerHTML, /건물 3채/);
  assert.equal(next.querySelectorAll('.grow-milestone.is-complete').length, 0);
  assert.ok(next.querySelector('.build-blueprint'));
});

test('연료가 부족하면 연료 보충을 안내하고, 일하기를 눌러도 공정이 앞서가지 않는다', () => {
  const now = Date.now();
  const game = harness({ build: { kind: 'dump', care: 3, start: 0, t: now,
    needs: { fuel: 8, maint: 80, parts: 80 } } }, 0, { truck: true });
  const screen = game.screens.grow();
  const actions = screen.querySelector('.grow-actions');
  assert.equal(screen.querySelector('.grow-guide').dataset.guide, 'held');
  assert.ok(actions.querySelector('[data-act=fuel]').classList.contains('is-suggested'));
  const before = screen.querySelector('.build-svg');
  actions.onclick({ target: actions.querySelector('[data-act=work]') });
  assert.equal(game.data.build.care, 3);
  assert.equal(screen.querySelector('.build-svg'), before);
  assert.equal(screen.querySelectorAll('.grow-milestone.is-complete').length, 1);
});

test('공정별 첫 장비와 직전 작업 다음 장비를 골라 준다', () => {
  for (const [care,workStep,expected] of [
    [0,0,'excavator'],[3,0,'dump'],[12,1,'pump'],[27,0,'forklift'],[27,1,'ladder'],[27,2,'crane'],
  ]) {
    const game = harness({ build: { kind:'dump', care, workStep } }, 0, { truck:true });
    const screen = game.screens.grow();
    assert.ok(screen.querySelector('.grow-act--work svg[data-kind=' + expected + ']'),expected);
  }
});
