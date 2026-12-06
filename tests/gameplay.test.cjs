const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8');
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
    insertAdjacentHTML(_where, html) { this.kids.push(...parse(html).kids); },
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
    { id: 'excavator', ko: '굴착기', en: 'Excavator' }, { id: 'mixer', ko: '레미콘', en: 'Mixer' },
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
    bilingual: (k, e) => `<span lang="ko">${k}</span><span lang="en">${e}</span>`,
    ko: (x) => x, en: (x) => x, say: (x) => { if (data.sound) calls.push(x); },
    sfx: new Proxy({}, { get: () => fn }),
    ICON: { check: '', star: '', again: '', speaker: '', next: '', back: '' },
    isLockedNow: () => !!data.locked,
    isTruck: () => truck, reduced: () => reduced, OPEN: () => truck ? vehicles : dinos,
    DINOS: dinos, VEHICLES: vehicles, HANGUL_T: () => [],
    openCount: () => dinos.length,
    ABC_T: () => [{ ch: 'A', word: 'Apple', ko: '사과', pic: '🍎' }, { ch: 'B', word: 'Bus', ko: '버스', pic: '🚌' }],
    quizPool: () => words, pickRound: (pool, n) => pool.slice(0, n), masteredCount: () => 0, MASTERED_BOX: 3,
    boxOf: (word) => data.mastery?.[word.en]?.box ?? -1,
    record: (word, outcome) => { learned.push([word.en, outcome]); return 0; },
    flushCelebration: fn, confetti: fn, hatchBurst: fn,
    current: null, laterTab: (run, ms) => timers.push({ run, ms }), route: fn,
    art: (d) => `<svg data-kind="${d.id}"></svg>`,
    dinoSVG: (_type, opts) => `<svg data-kind="${opts?.id || ''}"></svg>`,
    vehicleSVG: (id) => `<svg data-kind="${id}"></svg>`, mascotSVG: () => '<svg></svg>',
    pic: (p) => `<span>${p}</span>`, iga: (w) => `${w}이`, ieyo: (w) => `${w}예요`,
    dinoById: (id) => dinos.find((d) => d.id === id),
  });
  vm.runInContext([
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
  assert.match(screen.querySelector('.tab-body').innerHTML, /Find the matching capital letter/);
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
  assert.equal(screen.querySelectorAll('.dots li').length, 2);
  assert.equal(screen.querySelector('.seg').hidden, true);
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
  assert.match(game.calls.flat().join(' '), /땅을 파요/);
  const priorTimers=game.timers.slice();
  press();
  const second=screen.querySelector('.grow-truck');
  assert.notEqual(second, first);
  assert.ok(second.classList.contains('is-work'));
  assert.ok(second.querySelector('svg[data-kind=mixer]'));
  priorTimers.forEach((job) => job.run());
  assert.ok(second.classList.contains('is-work'));
  assert.ok(second.querySelector('svg[data-kind=mixer]'));
  game.timers.slice(priorTimers.length).forEach((job) => job.run());
  assert.ok(!second.classList.contains('is-work'));
  assert.ok(second.querySelector('svg[data-kind=dump]'));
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
