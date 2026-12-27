import { glyph } from './icons.js';
// Layered scenery shared by the playroom and flight. No external image requests.
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
const cloud = '<path fill="#fffef3" d="M0 0Q-5-15 12-15C8-40 49-47 54-20Q80-27 82-10Q101-12 101 0Z"/>';
const tree = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse rx="22" ry="4" fill="#467a64" opacity=".22"/>
  <path d="M-4 0L-2-45H3L5 0Z" fill="#845640"/>
  <path d="M0-18C-44-17-19-81 0-85C20-82 44-16 0-18" fill="#217761"/>
  <path d="M-9-23C-35-30-12-80 0-85C18-70 14-27-9-23" fill="#53ae73"/>
  <path d="M-9-61l5-8m-10 20 4-6" stroke="#aed976" stroke-width="4" stroke-linecap="round"/></g>`;
const house = (x,y,c) => `<g transform="translate(${x} ${y})">
  <rect x="-22" y="-36" width="46" height="36" rx="3" fill="#ffefbb"/>
  <path d="M-29-34L0-56 30-34Z" fill="${c}"/>
  <path d="M-6 0v-15a6 6 0 0112 0V0" fill="#784e46"/>
  <path d="M-16-24v8m32-8v8" stroke="#5096aa" stroke-width="7"/></g>`;
const mill = `<g transform="translate(460 260)">
  <path d="M-23 0L-12-84H12L23 0" fill="#fff6ce"/>
  <path d="M-19-79L0-104 19-79Z" fill="#e56345"/>
  <path d="M-6 0v-16a6 6 0 0112 0V0" fill="#886042"/>
  <g transform="translate(0 -75)"><g class="wind-vanes">${repeat(4,i=>`<path transform="rotate(${90*i})" d="M-2 0V-66H14L9-21H2V0" fill="#fff9db" stroke="#a26d49" stroke-width="2"/>`)}</g>
  <circle r="7" fill="#bf5e37"/></g></g>`;

export const landscape = truck => `<div class="valley" aria-hidden="true">
  <div class="sun-disc"></div>
  <svg class="sky-clouds" viewBox="0 0 600 400" preserveAspectRatio="none">
    ${repeat(6,i=>`<g transform="translate(${i*122-55} ${[120,66,164,112,62,138][i]}) scale(${i%2?.86:1.2})" opacity=".88">${cloud}</g>`)}
  </svg>
  <svg class="far-hills" viewBox="0 0 600 400" preserveAspectRatio="none">
    <path d="M0 246Q90 99 186 218L293 104Q310 84 328 110L454 236Q551 114 600 156V400H0Z" fill="#77b6b0"/>
    <path d="M252 148L294 103Q310 85 328 110L369 151 330 139 315 154 291 135Z" fill="#fcf5db"/>
    <path d="M0 200Q95 161 200 228T420 221T600 206V400H0Z" fill="#589e7c"/>
    <path d="M0 214Q175 195 304 258T600 210V400H0Z" fill="#97ca73"/>
    ${truck ? house(95,237,'#db6863')+house(152,246,'#527aa3')+mill : tree(87,240,1.2)+tree(134,244,.77)+tree(455,250,1.2)+tree(498,239,.7)}
    <path d="M0 251Q169 234 268 268T600 239V400H0Z" fill="#c1dd72"/>
    <path d="M325 252Q206 269 328 285T223 322L422 315Q477 292 355 279T340 251Z" fill="${truck?'#ffe5ae':'#79ced5'}"/>
    <path d="M0 300Q140 265 305 308T600 266V400H0Z" fill="#84c56a"/>
  </svg>
  <svg class="near-hills" viewBox="0 0 600 400" preserveAspectRatio="none">
    ${tree(20,307,1.74)+tree(68,309,.94)+tree(564,301,1.42)+tree(603,310,2)}
    <path d="M0 291Q230 327 600 300V400H0Z" fill="#b7d965"/>
    <path d="M0 328Q143 303 330 329T600 320V400H0Z" fill="${truck?'#eeb871':'#f0d28a'}"/>
    <path d="M0 345Q150 319 300 343T600 336V400H0Z" fill="#ffe5a6"/>
    ${repeat(30,i=>`<ellipse cx="${(i*113)%600}" cy="${348+i*7%44}" rx="${3+i%6}" ry="2" fill="#dca463" opacity=".52"/>`)}
    <path d="M0 342Q90 358 147 400H0ZM600 332Q514 352 469 400H600Z" fill="#5ba858"/>
    ${repeat(16,i=>`<g transform="translate(${i<8?i*14:600-(i-8)*14} ${353+i%8*5+(i%2)*10})">
      <path d="M0 9q-13-8-9-17Q0-4 0 9Q3-8 10-9Q11 3 0 9" fill="#277f5a"/>
      <circle cy="-7" r="5" fill="${i%3?'#fffbe2':'#ff8668'}"/><circle cy="-7" r="2" fill="#ffb831"/></g>`)}
  </svg></div>`;

export const balloon = `<svg viewBox="0 0 140 170" aria-hidden="true" class="air-balloon">
  <path d="M43 100l10 49m44-49-10 49" stroke="#72473f" stroke-width="4"/>
  <path d="M52 123C-22 68 2 5 70 5S162 68 88 123Z" fill="#ff624d" stroke="#fff8dc" stroke-width="6"/>
  <path d="M57 122C10 63 23 7 70 7S130 63 83 122Z" fill="#ffde70"/>
  <path d="M65 122C43 54 57 7 70 7S97 54 75 122Z" fill="#f45748"/>
  <path d="M12 67Q27 88 41 70Q54 92 70 72Q87 92 100 70Q115 88 128 67" fill="none" stroke="#fff1cc" stroke-width="5"/>
  <path d="M50 143h40l-5 22H55Z" fill="#ae6238" stroke="#fff3d3" stroke-width="4"/>
  <path d="M50 145h40" stroke="#ffbb50" stroke-width="7" stroke-linecap="round"/></svg>`;

export function emblem(id) {
  const symbol = {hangul:'가',abc:'A',numbers:'3',quiz:'?',trace:'✎',stickers:'★',baby:'♥',grow:'↑',book:'☰'}[id];
  return `<span class="play-symbol" aria-hidden="true">${symbol}</span>`;
}

// Match the first written syllable, English initial, then count the cargo.
export const cargo = [
  ['apple','사과','Apple','🍎'], ['ball','공','Ball','⚽'], ['cat','고양이','Cat','🐱'],
  ['duck','오리','Duck','🦆'], ['elephant','코끼리','Elephant','🐘'], ['fish','물고기','Fish','🐟'],
  ['grape','포도','Grapes','🍇'], ['hat','모자','Hat','🎩'],
].map(([id, ko, en, icon]) => ({ id, ko, en, icon }));

export function tripPlan(stamps, shuffle, saved) {
  const fresh = cargo.filter(item => !stamps.includes(item.id));
  const resume = cargo.find(o=>o.id===saved?.id && [1,2].includes(saved.step) &&
    Number.isInteger(saved.count) && saved.count>=1 && saved.count<=5);
  const item = resume || shuffle(fresh.length ? fresh : cargo)[0];
  const count = resume ? saved.count : shuffle([1,2,3,4,5])[0];
  const stage = (answer, pool, size) => ({
    answer, options:shuffle([answer,...shuffle([...new Set(pool)].filter(v=>v!==answer)).slice(0,size-1)]),
  });
  return { item, count, step:resume ? saved.step : 0, stops:[
    stage(item.ko[0],cargo.map(o=>o.ko[0]),2),
    stage(item.en[0],cargo.map(o=>o.en[0]),3),
    stage(String(count),['1','2','3','4','5'],3),
  ] };
}

// A saved landing revision survives completion, when skyTrip itself is cleared.
function flightSnapshot({skyTrip, skyTripRevision}) {
  return {
    revision: Number.isSafeInteger(skyTripRevision) && skyTripRevision >= 0 ? skyTripRevision : 0,
    id: skyTrip?.id,
    count: skyTrip?.count,
    step: skyTrip?.step,
  };
}

const flightStamps = ({skyStamps}) => cargo.filter(o => Array.isArray(skyStamps) && skyStamps.includes(o.id)).map(o => o.id);

export function flightLandingPatch(state, expected, {item, count}, step) {
  const current = flightSnapshot(state);
  if (current.revision !== expected.revision || current.id !== expected.id ||
      current.count !== expected.count || current.step !== expected.step) return null;
  const last = step === 2;
  return {
    stars: state.stars + 1,
    skyTripRevision: current.revision + 1,
    skyTrip: last ? null : {id:item.id, count, step:step + 1},
    ...(last ? {skyStamps:[...new Set([...flightStamps(state), item.id])]} : {}),
  };
}

const pad = `<svg viewBox="0 0 180 90" aria-hidden="true">
  <path d="M10 28L32 66 69 76 98 87 136 67 158 62 171 28" fill="#b86d4d"/>
  <path d="M10 28L32 66 60 72 49 28M96 39L98 87 122 60 132 34" fill="#db9462"/>
  <path d="M5 24Q8 2 90 2T175 24Q179 50 141 41Q118 62 96 46Q60 67 42 43Q9 56 5 24" fill="#399260"/>
  <ellipse cx="90" cy="23" rx="85" ry="21" fill="#addb57"/>
  <ellipse cx="90" cy="23" rx="61" ry="14" fill="#e8f595"/>
  <path d="M17 27l-5-14 10 7 3-12 5 17m114-2 5-14 4 12 9-6-4 12" fill="#4aa760"/>
  <circle cx="19" cy="13" r="5" fill="#fff"/><circle cx="155" cy="13" r="5" fill="#ff8266"/></svg>`;

export function startFlight(el, { store, shuffle, bi, pilot, speak, sfx, celebrate, reduced }) {
  const find = sel => el.querySelector(sel);
  const field = find('.flight-field');
  const ship = find('.ship');
  const guide = find('.flight-guide');
  const docks = find('.docks');
  const album = find('.flight-album');
  const labels = [['첫 글자를 찾아요','Find the first syllable'],['첫 알파벳을 찾아요','Find the first letter'],['몇 개일까요?','How many?']];
  let plan, index, expected, locked, dragging, timer;
  let closed = false;
  ship.innerHTML = balloon + `<span class="pilot">${pilot}</span>`;
  function read() {
    const {item, count} = plan;
    speak(index === 2 ? [['하나','둘','셋','넷','다섯'][count-1],['one','two','three','four','five'][count-1]] : [item.ko,item.en]);
  }
  function position(x=0,y=0) {
    ship.style.translate = `${x}px ${y}px`;
  }
  function draw() {
    const {item, count, stops} = plan;
    locked = false;
    field.dataset.sky = index;
    position();
    ship.hidden = false;
    docks.hidden = false;
    guide.hidden = false;
    album.hidden = true;
    const word = index === 0 ? item.ko : item.en;
    guide.innerHTML = `<span class="air-clue">${index === 2
      ? glyph(item.icon.repeat(count))
      : glyph(item.icon) + ' <strong><b>' + word[0] + '</b>' + word.slice(1) + '</strong>'}</span>
      ${bi(...labels[index])}`;
    find('.air-route').innerHTML = stops.map((_,i)=>`<span class="${i<index?'past':i===index?'here':''}">${i<index?'★':i+1}</span>`).join('');
    docks.innerHTML = stops[index].options.map((v,i)=>`<button class="dock" data-value="${v}" style="--i:${i}"><strong>${v}</strong>${pad}</button>`).join('');
    find('.air-info').innerHTML = bi('섬을 누르거나 열기구를 끌어요','Tap an island or drag the balloon');
    // Wait for the router to finish cancelling the previous screen's speech.
    queueMicrotask(()=>{ if (!locked && el.isConnected) read(); });
  }
  function begin(state, readyPlan) {
    // Read the latest values even when a storage event has not arrived yet.
    if (!state) store.update(s => { state = s; return null; });
    expected = flightSnapshot(state);
    plan = readyPlan || tripPlan(flightStamps(state),shuffle,state.skyTrip);
    index = plan.step;
    draw();
  }
  function end(earned = true) {
    const {item} = plan;
    field.dataset.sky = '3';
    ship.hidden = docks.hidden = guide.hidden = true;
    const stamps = flightStamps(store.get());
    album.innerHTML = `<h2>${bi('하늘 여행 도장 ' + stamps.length + ' / ' + cargo.length, 'Sky stamps')}</h2>
      <div class="air-stamps">${cargo.map(o=>stamps.includes(o.id)?
        `<button class="${earned && o===item?'new-stamp':''}" data-stamp="${o.id}"><span>${glyph(o.icon)}</span>${bi(o.ko,o.en)}</button>`:
        '<span class="empty-stamp" aria-hidden="true">?</span>').join('')}</div>
      <div class="air-actions"><button class="btn-pill" data-fly>${bi('또 떠나요','Fly again')}</button>
      <a class="btn-pill btn-pill--ghost" href="#/grow">${bi('돌보러 가기','Visit my friend')}</a></div>`;
    album.hidden = false;
    find('[data-fly]').onclick = () => { begin(); guide.focus(); };
    find('[data-fly]').focus({preventScroll:true});
    album.querySelectorAll('[data-stamp]').forEach((btn, i) => btn.onclick = () => {
      const word = cargo.find(o=>o.id===btn.dataset.stamp);
      btn.classList.remove('is-hop'); void btn.offsetWidth; btn.classList.add('is-hop');
      (sfx.tap ? sfx.tap(i) : sfx.pop());
      speak([word.ko,word.en]);
    });
    find('.air-info').innerHTML = bi('도장을 눌러 이름을 들어요','Tap a stamp to listen');
    if (earned) celebrate();
  }
  async function land(dock) {
    if (locked || !dock) return;
    const answer = plan.stops[index].answer;
    if (dock.dataset.value !== answer) {
      position();
      dock.classList.remove('is-nope'); void dock.offsetWidth; dock.classList.add('is-nope');
      find(`[data-value="${answer}"]`).classList.add('beacon');
      find('.air-info').innerHTML = bi(answer+' 섬을 찾아요','Try island '+answer);
      (sfx.wrong ? sfx.wrong() : sfx.pop());
      return;
    }
    locked = true;
    let attempted = false, patch, latest;
    const commit = () => {
      attempted = true;
      if (closed) return;
      // The store refreshes inside this lock, before comparing or writing.
      store.update(state => {
        latest = state;
        patch = flightLandingPatch(state, expected, plan, index);
        return patch;
      });
    };
    const locks = globalThis.navigator?.locks;
    if (locks) {
      try { await locks.request('dino-words-v1:sky-flight', commit); }
      catch (error) { if (!attempted) commit(); else throw error; }
    } else commit(); // Older browsers still reject stale sequential landings.
    if (closed) return;
    if (!patch) {
      const freshPlan = tripPlan(flightStamps(latest), shuffle, latest.skyTrip);
      if (freshPlan.step) {
        begin(latest, freshPlan);
        guide.focus({preventScroll:true});
      } else end(false);
      find('.air-info').innerHTML = bi('다른 화면의 여행 기록을 불러왔어요','Updated from another screen');
      return;
    }
    expected = flightSnapshot(patch);
    const a = ship.getBoundingClientRect(), b = dock.getBoundingClientRect();
    const offset = getComputedStyle(ship).translate.split(' ').map(parseFloat);
    position(b.left+b.width/2-a.left-a.width/2+(offset[0]||0), b.top-a.bottom+8+(offset[1]||0));
    dock.classList.add('landed');
    sfx.correct();
    const last = index === 2;
    find('.air-info').innerHTML = bi('도착했어요! 별 하나','You landed! One star');
    timer = setTimeout(()=>{
      if (last) end();
      else { index++; draw(); guide.focus({preventScroll:true}); }
    },reduced()?500:1250);
  }
  docks.onclick = e => { if (!dragging) land(e.target.closest('.dock')); };
  guide.onclick = read;
  ship.onclick = () => { if (!locked) read(); };
  const hit = e => {
    const direct = document.elementFromPoint(e.clientX,e.clientY)?.closest('.dock');
    if (direct) return direct;
    // Let a basket just above the shore land even when the finger is higher up.
    const box = ship.getBoundingClientRect();
    return document.elementFromPoint(box.left+box.width/2,box.bottom)?.closest('.dock');
  };
  ship.onpointerdown = e => {
    if (locked || dragging || e.button !== 0) return;
    dragging = {id:e.pointerId,x:e.clientX,y:e.clientY};
    ship.setPointerCapture(e.pointerId);
    ship.classList.add('in-hand');
    sfx.pop();
  };
  ship.onpointermove = e => {
    if (dragging?.id !== e.pointerId) return;
    position(e.clientX-dragging.x,e.clientY-dragging.y);
    const dock = hit(e);
    docks.querySelectorAll('.dock').forEach(b=>b.classList.toggle('over',b===dock));
  };
  function release(e) {
    if (dragging?.id !== e.pointerId) return;
    const dock = e.type === 'pointerup' && Math.hypot(e.clientX-dragging.x,e.clientY-dragging.y)>6 ? hit(e) : null;
    dragging = null;
    ship.classList.remove('in-hand');
    docks.querySelectorAll('.over').forEach(b=>b.classList.remove('over'));
    if (dock && docks.contains(dock)) land(dock);
    else position();
  }
  ship.onpointerup = ship.onpointercancel = ship.onlostpointercapture = release;
  begin();
  return () => { closed = locked = true; clearTimeout(timer); };
}
