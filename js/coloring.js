// Original, inline storybook drawings: no request, font or asset is needed to color a page.
import { glyph } from './icons.js';
import { store } from './store.js';

export const PAINT_COLORS = [
  ['red', '빨강', 'Red', '#E26B63'], ['orange', '주황', 'Orange', '#F6A45B'],
  ['yellow', '노랑', 'Yellow', '#F8D36B'], ['green', '초록', 'Green', '#80BB75'],
  ['blue', '파랑', 'Blue', '#73AADF'], ['purple', '보라', 'Purple', '#A98CD9'],
  ['pink', '분홍', 'Pink', '#EE94B0'], ['brown', '갈색', 'Brown', '#B98460'],
];
const UNPAINTED = '#FFF8E9';
const ink = '#65516B';
const part = (id, ko, en, glyph, tag, art) => ({ id, ko, en, glyph, tag, art });
const body = (d) => part('body', '몸', 'Body', '🦕', 'path', { d });
const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#fffaf3" stroke="${ink}" stroke-width="1.7"/><circle cx="${x+.8}" cy="${y+.4}" r="2.2" fill="${ink}"/>`;
const ground = '<path d="M0 178 Q62 156 131 179 T266 181 Q320 169 360 176V230H0Z" fill="#E1ECC9"/><path d="M0 198Q76 173 166 203t194-4v31H0Z" fill="#F2E2C5"/><path d="M13 211l13-2m7 2 9-2m262 4 13-1m8-3 11 2" stroke="#B69B80" stroke-width="1.8" fill="none"/>';
const littleCloud = '<path d="M37 58 Q32 48 44 43 Q47 27 61 35 Q70 26 82 37 Q96 37 98 52 Q106 53 102 62Z" fill="#FFFBF4" opacity=".8"/>';
const grass = '<path d="M24 183q-8-17-15-18m15 18q-3-21 9-27m-5 25 13-10m273 16q-8-21-17-21m17 21q-5-18 6-27m-2 25 13-11" fill="none" stroke="#7FA371" stroke-width="2.6" stroke-linecap="round"/>';
// Each dinosaur page has its own full-bleed scene. Decorative layers never catch a paint tap.
const scene = {
  meadow: `<path d="M0 130Q58 103 122 140T251 136Q315 113 360 132V201H0Z" fill="#DFE8BA"/>
    <path d="M0 155Q67 134 143 156T271 158Q322 138 360 146V201H0Z" fill="#BFD8AA"/>
    <path d="M0 178Q67 160 142 181T264 178Q320 164 360 177V230H0Z" fill="#E8EDC3"/>
    <path d="M19 174Q12 139 20 112L30 115Q25 144 35 173Z" fill="#AC846B" stroke="#896B60" stroke-width="2"/>
    <path d="M15 184q-6-14-12-15m12 15q5-12 15-15m305 24q-7-10-13-9m13 9q-1-12 6-18" stroke="#77976D" fill="none" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M18 217l9-4m8 4 8-4m244 2 9-3m9 4 9-4" fill="none" stroke="#C79C71" stroke-width="2" stroke-linecap="round"/>
    <path d="M56 197v-13m-7 7 7 2 7-4m261 24v-12m-5 4 5 2 5-3" stroke="#829974" fill="none" stroke-width="2"/>
    <circle cx="56" cy="181" r="5" fill="#EF9D98"/><circle cx="324" cy="200" r="4" fill="#D6A6C9"/>`,
  waterside: `<path d="M32 55Q26 48 36 45Q40 34 51 41Q62 33 71 43Q83 42 85 51Q97 56 88 60H34Z" fill="#F6FAED"/><path d="M0 137Q45 111 86 128T169 127Q234 101 292 130T360 125V183H0Z" fill="#B9D8CA"/>
    <path d="M0 162Q53 148 98 161T191 153Q263 139 307 156L360 154V203H0Z" fill="#A9CAB1"/>
    <path d="M0 188Q61 167 140 191Q233 171 280 173Q323 171 360 183V230H0Z" fill="#E6E7BE"/>
    <path d="M346 151Q339 129 340 100Q336 78 342 65L352 67Q346 117 358 147Q355 151 346 151Z" fill="#AF8D6A" stroke="#8C7864" stroke-width="2"/>
    <path d="M347 110q-12 6-23 15" fill="none" stroke="#8C7864" stroke-width="4" stroke-linecap="round"/>
    <path d="M18 209q-4-9-14-12m14 12q1-10 9-15m320 23q-3-11-11-15m11 15q3-10 11-12" stroke="#7B9C75" fill="none" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M122 217l8-3 10 3m22 2 8-4 9 2" fill="none" stroke="#B89A76" stroke-width="2" stroke-linecap="round"/>`,
  twilight: `<path d="M0 134Q42 112 79 137T173 138Q220 108 277 132T360 129V199H0Z" fill="#C6B8DC"/>
    <path d="M0 160Q52 138 103 159T187 157Q272 128 326 153L360 154V206H0Z" fill="#ADAAC9"/>
    <path d="M0 182Q60 163 131 185T251 185Q313 161 360 174V230H0Z" fill="#CAC8BC"/>
    <path d="M20 180v-14m305 24v-12" stroke="#777B9C" stroke-width="3"/><path d="m20 121 12 23h-6l13 25H3l13-25h-6zm305 6 15 25h-8l17 29h-48l17-29h-8z" stroke="#777B9C" stroke-width="2" stroke-linejoin="round" fill="#9197B4"/>
    <path d="M22 209q-3-10-11-14m11 14q2-8 10-12m277 13q-4-11-13-13m13 13q1-10 11-15" stroke="#838A92" fill="none" stroke-width="2.4" stroke-linecap="round"/>
    <g fill="#FFF4DC"><circle cx="110" cy="35" r="2"/><circle cx="155" cy="58" r="2.5"/><circle cx="224" cy="26" r="2"/>
    <circle cx="316" cy="95" r="2.5"/><path d="m122 90 3 5 5 2-5 2-3 5-2-5-5-2 5-2zm217-55 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/></g>`,
};
const farFeet = d => `<path d="${d}" fill="#DED5C2" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
const star = (x, y) => part('star', '별', 'Star', '⭐', 'path', {
  d: `M${x} ${y-24}l7 15 17 3-12 12 3 17-15-8-15 8 3-17-12-12 17-3Z`,
});
const wheel = (x, id, ko, en) => part(id, ko, en, '⚙️', 'circle', { cx:x, cy:171, r:19 });
const hubs = (a, b) => `<g fill="#AAA3BD" stroke="${ink}" stroke-width="2"><circle cx="${a}" cy="171" r="6"/><circle cx="${b}" cy="171" r="6"/></g>`;

export const PAINT_PAGES = {
  dino: [
    {
      id: 'dino-garden', ko: '트리케라톱스의 꽃밭', en: 'Triceratops’ garden', icon: '🌼',
      sky: '#FCE8C7', scene: scene.meadow + farFeet('M119 161h17l3 31q-7 7-19 3l-3-21zm63-5h17l5 35q-8 6-19 2l-5-19z'), hint: ['꽃을 노랑으로 칠해 볼까요?', 'Try painting the flower yellow.'],
      parts: [
        part('sun', '해', 'Sun', '☀️', 'circle', { cx:77, cy:57, r:24 }),
        part('tree', '나뭇잎', 'Tree leaves', '🌳', 'path', { d:'M8 126Q0 120 5 109Q2 97 14 95Q13 83 26 82Q39 81 43 93Q58 92 58 104Q65 115 53 123Q35 132 8 126Z' }),
        part('garden-cloud', '구름', 'Cloud', '☁️', 'path', { d:'M262 52Q255 46 264 39Q265 30 275 31Q287 22 298 35Q311 34 312 45Q323 50 314 56H265Z' }),
        body('M89 157 Q105 120 148 119 Q191 109 219 130 Q242 177 203 184 L184 183 L181 199 Q170 206 154 199L152 179 129 177 123 197Q108 203 98 194l3-28 Q81 175 63 162Q56 155 65 153Z'),
        part('frill', '목 장식', 'Frill', '🍃', 'path', { d:'M180 133Q164 117 166 102 Q172 92 180 94 Q180 76 193 78 Q200 66 216 78 Q233 72 239 89 Q251 90 254 100 L242 126 Q223 148 190 143Z' }),
        part('head', '얼굴', 'Face', '🙂', 'path', { d:'M193 114Q199 94 219 96Q231 79 245 80 Q243 92 239 101 Q250 103 255 110 Q267 99 275 102 L267 118Q283 126 274 139 Q265 149 244 149L212 148Q193 140 193 114Z' }),
        part('flower', '꽃', 'Flower', '🌼', 'path', { d:'M306 122Q302 105 312 104Q320 103 323 117Q331 106 338 111Q347 119 333 128Q347 132 341 142Q334 150 323 137Q319 155 308 148Q301 145 309 134Q292 135 292 126Q293 117 306 122Z' }),
      ],
      front: `${eye(239,121)}<path d="M251 136q8 4 13-1 M101 191q2-4 6-5m3 7q1-4 4-5m39 9q2-4 6-5m3 7q1-4 4-5 M320 147q-2 20 4 33m-3-12q10-6 16-3m-17 7q-10-5-15-1" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/><circle cx="320" cy="129" r="5" fill="#E4AC62"/>`,
    },
    {
      id: 'dino-pond', ko: '긴 목 공룡의 연못', en: 'Long-neck by the pond', icon: '💧',
      sky: '#DCEEE7', scene: scene.waterside, hint: ['연못을 파랑으로 칠해 볼까요?', 'Try painting the pond blue.'],
      parts: [
        part('pond', '연못', 'Pond', '💧', 'path', { d:'M194 199Q199 182 225 178Q247 171 271 177Q291 171 307 181Q336 180 343 195Q348 210 314 216Q284 222 246 217Q210 220 195 208Q189 205 194 199Z' }),
        part('leaf', '잎', 'Leaf', '🍃', 'path', { d:'M313 132 Q294 111 319 92 Q334 85 342 70Q348 104 325 125Z' }),
        part('pond-reeds', '갈대', 'Reeds', '🌾', 'path', { d:'M320 180Q304 163 306 154Q314 159 320 171Q314 150 322 140Q326 153 324 169Q333 151 340 154Q339 169 325 182Z' }),
        part('lily', '연잎', 'Lily pad', '🍃', 'path', { d:'M295 198l8-5q11 4 5 10-12 7-24 3-10-6 3-12Z' }),
        body('M48 154 Q83 134 100 138 Q120 114 164 121 Q188 123 194 140 Q198 129 197 107 L194 75 Q189 49 202 42 Q223 28 249 42 Q263 55 258 66 Q251 74 227 70 L231 117 Q237 159 213 177 L211 198 Q201 202 190 198 L187 176 L148 179 L143 202 Q130 207 119 201 L119 173 Q74 176 48 154Z'),
        part('groundflower', '꽃', 'Flower', '🌸', 'path', { d:'M75 191q-13-6-7-14 8-7 14 4 5-13 14-6 7 10-5 15 14 8 7 15-8 5-14-6-6 12-14 6-5-6 5-14Z' }),
      ],
      front: `${eye(233,51)}<path d="M241 62q6 3 9 0m66 71 21-42m-78 111q9-4 23 0m25-17q8-3 17 0m-102 14q2-5 8-7m-80 15q1-4 6-6" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/><circle cx="84" cy="192" r="4" fill="#E3AA69"/>`,
    },
    {
      id: 'dino-night', ko: '별 아래 아기 공룡', en: 'Baby dino under the stars', icon: '🌙',
      sky: '#E7DBF4', scene: scene.twilight + farFeet('M169 171q23 0 30-4l8 23q-8 6-19 2l-7-8-12 0z'), hint: ['밤하늘의 별을 반짝이게 칠해 봐요.', 'Give the night star a bright color.'],
      parts: [
        part('moon', '달', 'Moon', '🌙', 'path', { d:'M65 32 Q52 63 93 67 Q81 94 53 84 Q25 74 38 48 Q47 33 65 32Z' }),
        star(284, 50),
        part('night-bush', '덤불', 'Bush', '🌿', 'path', { d:'M278 198q-8-5-4-12 3-5 10-3-3-8 4-12 6-4 12 3 4-7 12-3 7 4 4 10 10-2 12 6 1 6-5 11Z' }),
        part('egg', '알', 'Egg', '🥚', 'path', { d:'M79 140 Q93 134 113 161 Q126 179 116 198 Q108 210 87 207 Q65 205 61 191 Q55 169 79 140Z' }),
        body('M133 177 Q144 138 178 143 Q186 140 187 131 Q178 114 182 97 Q185 71 220 74 Q254 72 265 94 Q273 112 255 123 L227 122 Q238 159 215 174Q206 187 192 188L185 201Q176 207 163 201L165 185Q140 194 121 186Q112 181 113 176Q124 171 133 177Z'),
        part('spots', '등무늬', 'Spots', '🔵', 'path', { d:'M151 156 a7 7 0 1 1 0 14 7 7 0 0 1 0-14M174 151a6 6 0 1 1 0 12 6 6 0 0 1 0-12' }),
      ],
      front: `${eye(238,96)}<path d="M245 110q8 4 13-2m-92 86q2-4 5-4m3 5q2-4 5-4 M73 180l10 6 8-8 12 9" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`,
    },
  ],
  truck: [
    {
      id: 'truck-garden', ko: '정원의 굴착기', en: 'The garden excavator', icon: '🌱',
      sky: '#F4E5C7', hint: ['굴착기 몸을 주황으로 칠해 볼까요?', 'Try painting the excavator orange.'],
      parts: [
        part('sun', '해', 'Sun', '☀️', 'circle', { cx:76, cy:54, r:23 }),
        part('arm', '삽 팔', 'Excavator arm', '🔧', 'path', { d:'M215 114L228 81Q231 75 239 78L295 127L286 140L241 101L230 128Z' }),
        part('bucket', '삽', 'Bucket', '🥄', 'path', { d:'M281 132q18-11 29-2l-2 32-28 10-17-15 12-3Z' }),
        part('truck', '차체', 'Vehicle body', '🚜', 'path', { d:'M93 106H128V83Q128 74 139 74H183Q191 74 195 83l11 27 16 7v49H85v-48Q85 109 93 106Z' }),
        part('glass', '창문', 'Window', '🪟', 'path', { d:'M141 87h39l10 23h-49Z' }),
        wheel(109, 'wheel-left', '왼쪽 바퀴', 'Left wheel'),
        wheel(195, 'wheel-right', '오른쪽 바퀴', 'Right wheel'),
      ],
      front: hubs(109,195),
    },
    {
      id: 'truck-bridge', ko: '다리 위의 덤프트럭', en: 'Dump truck on the bridge', icon: '🌉',
      sky: '#DCEFE9', hint: ['트럭의 짐칸을 초록으로 칠해 봐요.', 'Try a green truck bed.'],
      back: '<path d="M9 207q62-29 132-11t210-3" fill="none" stroke="#A2CEDF" stroke-width="15" opacity=".7"/>',
      parts: [
        part('cloud', '구름', 'Cloud', '☁️', 'path', { d:'M225 61Q216 48 231 42Q233 27 248 36Q261 24 274 39Q289 39 288 54Q296 56 290 65Z' }),
        part('bed', '짐칸', 'Truck bed', '📦', 'path', { d:'M74 84H196L182 132H99Z' }),
        part('truck', '차체', 'Vehicle body', '🚚', 'path', { d:'M85 138h107v-28q0-8 10-8h38l19 32v30H85Z' }),
        part('glass', '창문', 'Window', '🪟', 'path', { d:'M205 114h28l11 19h-39Z' }),
        wheel(113, 'wheel-left', '왼쪽 바퀴', 'Left wheel'),
        wheel(231, 'wheel-right', '오른쪽 바퀴', 'Right wheel'),
      ],
      front: `${hubs(113,231)}<path d="M43 193h274" stroke="#956F6A" stroke-width="4" stroke-linecap="round"/>`,
    },
    {
      id: 'truck-rescue', ko: '달빛 속 사다리차', en: 'Ladder truck in moonlight', icon: '🚒',
      sky: '#E6DFF2', hint: ['사다리차를 무슨 색으로 칠할까요?', 'What color will the ladder truck be?'],
      parts: [
        star(81,57),
        part('ladder', '사다리', 'Ladder', '🪜', 'path', { d:'M106 108L234 52L240 66L117 122Z' }),
        part('truck', '차체', 'Vehicle body', '🚒', 'path', { d:'M80 119h109v-14h51l25 28v31H80Z' }),
        part('glass', '창문', 'Window', '🪟', 'path', { d:'M205 114h29l15 17h-44Z' }),
        wheel(115, 'wheel-left', '왼쪽 바퀴', 'Left wheel'),
        wheel(230, 'wheel-right', '오른쪽 바퀴', 'Right wheel'),
      ],
      front: `${hubs(115,230)}<path d="M127 100l7 13m19-24 7 13m19-24 7 13m18-23 7 12" stroke="${ink}" stroke-width="2" />`,
    },
  ],
};

const record = (x) => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
const findColor = (id) => PAINT_COLORS.find((c) => c[0] === id);
const bi = (ko, en) => `<span class="bi"><span class="bi-ko" lang="ko">${ko}</span><span class="bi-en" lang="en">${en}</span></span>`;
export function paintValue(state, pageId, partId) {
  const value = record(record(record(state.coloring).pages)[pageId])[partId];
  return findColor(value) ? value : null;
}

export function paintProgress(state, page) {
  const total = page?.parts?.length || 0;
  const done = total ? page.parts.filter((p) => paintValue(state, page.id, p.id)).length : 0;
  return { done, total };
}

// Merge only the affected region (not a stale copy of the whole album).
export function paintPatch(state, pageId, partId, next, expected) {
  if (!Object.values(PAINT_PAGES).flat().some((p) => p.id === pageId && p.parts.some((x) => x.id === partId))) return null;
  if (next !== null && !findColor(next)) return null;
  const previous = paintValue(state, pageId, partId);
  if (previous === next || (expected !== undefined && previous !== expected)) return null;
  const album = record(state.coloring);
  const pages = record(album.pages);
  const selected = { ...record(pages[pageId]) };
  if (next === null) delete selected[partId]; else selected[partId] = next;
  return { coloring: { ...album, pages: { ...pages, [pageId]: selected } } };
}

function paintShape(p) {
  const attrs = Object.entries(p.art).map(([k, v]) => `${k}="${v}"`).join(' ');
  return `<${p.tag} ${attrs} data-paint-shape="${p.id}" fill="${UNPAINTED}"/>`;
}
function picture(page) {
  return `<svg class="paint-picture" viewBox="0 0 360 230" aria-hidden="true" focusable="false">
    <rect width="360" height="230" fill="${page.sky}"/>${page.scene ?? (littleCloud + ground + grass + (page.back || ''))}
    <g stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${page.parts.map(paintShape).join('')}</g>
    <g class="paint-front">${page.front || ''}</g>
  </svg>`;
}

export function mountColoring(container, { truck = false, announce = () => {}, tick = () => {}, celebrate = () => {} } = {}) {
  const theme = truck ? 'truck' : 'dino';
  const pages = PAINT_PAGES[theme];
  let current = pages.find((p) => p.id === record(record(store.get().coloring).active)[theme]) || pages[0];
  let tool = PAINT_COLORS[0][0], undos = [];
  const root = document.createElement('section');
  root.className = 'paint-studio';
  root.setAttribute('aria-label', '색칠 놀이 / Coloring');
  root.innerHTML = `
    <header class="paint-header"><div><p class="paint-eyebrow">🎨 ${bi('이야기 그림책', 'Storybook studio')}</p>
    <h2 class="paint-title" tabindex="-1"></h2></div>
    <div class="paint-header-actions"><span class="paint-progress" aria-live="polite"></span>
    <button type="button" class="paint-hint-btn"><span aria-hidden="true">💡</span>${bi('색칠 힌트', 'Color idea')}</button></div></header>
    <p class="paint-instructions">${bi('색을 고르고 그림을 톡 눌러요.', 'Pick a color, then tap the picture.')}</p>
    <div class="paint-book" aria-label="그림 고르기 / Choose a picture">${pages.map((p) => `<button type="button" data-paint-page="${p.id}" aria-pressed="false"><span aria-hidden="true">${glyph(p.icon)}</span>${bi(p.ko, p.en)}</button>`).join('')}</div>
    <div class="paint-work"><div class="paint-page"></div>
    <div class="paint-tools">
      <h3>${bi('물감 고르기', 'Pick a color')}</h3>
      <div class="paint-palette">${PAINT_COLORS.map(([id, ko, en, hex]) => `<button type="button" data-paint-tool="${id}" aria-pressed="false"><i aria-hidden="true" style="--swatch:${hex}"></i>${bi(ko,en)}</button>`).join('')}
        <button type="button" data-paint-tool="erase" aria-pressed="false"><span aria-hidden="true">🧽</span>${bi('지우개','Eraser')}</button></div>
      <button type="button" data-paint-undo disabled>↶ ${bi('한 번 이전으로', 'Undo')}</button>
    </div></div>
    <p class="paint-message" role="status" aria-live="polite"></p>
    <h3 class="paint-parts-title">${bi('버튼으로도 칠해요', 'Paint with buttons too')}</h3>
    <div class="paint-parts"></div>`;
  container.replaceChildren(root);
  const q = (selector) => root.querySelector(selector);
  const all = (selector) => [...root.querySelectorAll(selector)];
  const say = (ko, en) => { q('.paint-message').innerHTML = bi(ko,en); announce(ko,en); };

  function refresh() {
    const state = store.get();
    all('[data-paint-shape]').forEach((el) => {
      const id = el.dataset.paintShape;
      const color = findColor(paintValue(state, current.id, id));
      el.setAttribute('fill', color?.[3] || UNPAINTED);
      const button = q(`[data-paint-area="${id}"]`);
      button.querySelector('i').style.setProperty('--swatch', color?.[3] || UNPAINTED);
    });
    const { done, total } = paintProgress(state, current);
    const prog = q('.paint-progress');
    if (prog) {
      prog.classList.toggle('is-complete', done === total && total > 0);
      prog.textContent = `${done === total && total > 0 ? '★ ' : ''}${done} / ${total}`;
      prog.setAttribute('aria-label', `${total}곳 가운데 ${done}곳 칠했어요`);
    }
    q('[data-paint-undo]').disabled = !undos.length;
  }
  function pageView() {
    q('.paint-title').innerHTML = bi(current.ko,current.en);
    q('.paint-page').innerHTML = picture(current);
    q('.paint-parts').innerHTML = current.parts.map(({ id, ko, en, glyph }) =>
      `<button type="button" data-paint-area="${id}"><i aria-hidden="true"></i><span aria-hidden="true">${glyph}</span>${bi(ko,en)}</button>`).join('');
    all('[data-paint-page]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.paintPage === current.id));
    all('[data-paint-tool]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.paintTool === tool));
    q('.paint-message').textContent = '';
    refresh();
  }
  function apply(id) {
    const p = current.parts.find((x) => x.id === id);
    if (!p) return;
    const next = tool === 'erase' ? null : tool;
    const before = paintProgress(store.get(), current);
    let previous;
    let changed = false;
    store.update((state) => {
      previous = paintValue(state,current.id,id);
      const patch = paintPatch(state,current.id,id,next);
      changed = Boolean(patch);
      return patch;
    });
    if (!changed) { refresh(); return; }
    undos.push({ id, previous, next });
    if (undos.length > 24) undos.shift();
    refresh();
    const shape = q(`[data-paint-shape="${id}"]`);
    if (shape && next) {
      shape.classList.remove('is-painted');
      void shape.getBoundingClientRect();
      shape.classList.add('is-painted');
    }
    const after = paintProgress(store.get(), current);
    if (next && before.done < before.total && after.done === after.total) {
      celebrate();
      say('다 칠했어요! 멋진 그림이에요!', 'All colored! What a lovely picture!');
      return;
    }
    tick(after.done - 1);
    const color = findColor(next);
    if (color) say(`${p.ko} · ${color[1]}`, `${p.en} · ${color[2]}`);
    else say(`${p.ko}의 색을 지웠어요.`, `Color removed: ${p.en}.`);
  }
  // Artwork taps already have their own feedback; don't trigger the global background effect.
  root.addEventListener('pointerdown', (event) => {
    if (event.target.closest('.paint-picture')) event.stopPropagation();
  });
  q('.paint-hint-btn').onclick = () => say(...current.hint);
  root.addEventListener('click', (event) => {
    const pageBtn = event.target.closest('[data-paint-page]');
    if (pageBtn) {
      const next = pages.find((p) => p.id === pageBtn.dataset.paintPage);
      if (!next || next === current) return;
      current = next;
      undos = [];
      store.update((state) => {
        const album = record(state.coloring);
        return { coloring: { ...album, active: { ...record(album.active), [theme]: next.id } } };
      });
      pageView(); tick();
      return;
    }
    const toolBtn = event.target.closest('[data-paint-tool]');
    if (toolBtn) {
      tool = toolBtn.dataset.paintTool;
      all('[data-paint-tool]').forEach((b) => b.setAttribute('aria-pressed', b === toolBtn));
      tick();
      const c = findColor(tool);
      if (c) say(c[1],c[2]); else say('지우개','Eraser');
      return;
    }
    const undo = event.target.closest('[data-paint-undo]');
    if (undo && undos.length) {
      const last = undos.pop();
      let changed = false;
      store.update((state) => {
        const patch = paintPatch(state,current.id,last.id,last.previous,last.next);
        changed = Boolean(patch);
        return patch;
      });
      refresh();
      if (changed) { tick(); say('한 번 되돌렸어요.','Undone.'); }
      else say('다른 화면의 색칠을 유지했어요.','Kept the color from another screen.');
      if (undo.disabled) q('[data-paint-tool][aria-pressed="true"]').focus({ preventScroll:true });
      return;
    }
    const region = event.target.closest('[data-paint-shape], [data-paint-area]');
    if (region) apply(region.dataset.paintShape || region.dataset.paintArea);
  });
  pageView();
}
