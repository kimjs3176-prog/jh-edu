import { sfx, stopAll } from './audio.js';
import { store } from './store.js';
import { confetti, notes } from './fun.js';

// 한 음씩 길어지는 세 마디. 같은 건반이 연달아 나오지 않도록 해요.
export function melody(random = Math.random, length = 4) {
  const notes = [Math.floor(random() * 3)];
  while (notes.length < length) notes.push((notes.at(-1) + 1 + Math.floor(random() * 2)) % 3);
  return notes;
}

// 노래 길이는 네 음에서 시작해요. 틀리지 않고 마치면 다음 노래가 한 음 길어지고(여섯 음까지), 많이 헷갈리면 짧아져요(세 음까지).
export const nextLength = (length, misses) => Math.max(3, Math.min(6, misses === 0 ? length + 1 : misses > length ? length - 1 : length));
const songLength = () => Math.max(3, Math.min(6, store.get().bandNotes || 4));

export function mountBand(body, friends, bi) {
  stopAll();
  const names = [['도', 'Do'], ['미', 'Mi'], ['솔', 'Sol']];
  body.innerHTML = `<div class="band">
    <div class="band-score" role="status" aria-atomic="true"></div>
    <div class="band-keys">${friends.map((svg, i) => `
      <button class="band-key" data-note="${i}" aria-label="${i+1} ${names[i].join(' ')}">
        <span aria-hidden="true">${svg}</span>
        <strong><b>${i+1}</b>${bi(...names[i])}</strong>
      </button>`).join('')}</div>
    <div class="band-controls"><button class="btn-pill" data-play></button>
    <button class="btn-pill btn-pill--ghost" data-free>${bi('자유 연주','Free play')}</button></div>
  </div>`;
  const score = body.querySelector('.band-score');
  const play = body.querySelector('[data-play]');
  const free = body.querySelector('[data-free]');
  const keys = [...body.querySelectorAll('.band-key')];
  let phase, tune, size, cursor, timer, flash, misses = 0;
  function clear() {
    clearTimeout(timer);
    clearTimeout(flash);
    keys.forEach(key => key.classList.remove('ring', 'hint'));
  }
  function sound(i) {
    clearTimeout(flash);
    keys.forEach(key => key.classList.remove('ring'));
    void keys[i].offsetWidth;
    keys[i].classList.add('ring');
    notes(keys[i]);
    sfx.band(i);
    flash = setTimeout(() => keys[i].classList.remove('ring'), 480);
  }
  function show(title, subtitle, preview = -1) {
    const track = tune ? tune.slice(0, size).map((note, i) =>
      `<b class="${i === preview ? 'lit' : i < cursor ? 'played' : ''}">${i === preview || i < cursor ? note+1 : '·'}</b>`).join('') : '';
    score.innerHTML = bi(title, subtitle) + (tune ? `<div class="band-track">${track}</div>` : '');
  }
  function mode(next) {
    phase = next;
    play.disabled = next === 'listen' || next === 'win';
    free.hidden = next === 'free';
    keys.forEach(k => k.disabled = play.disabled);
  }
  free.onclick = () => {
    clear();
    tune = null;
    mode('free');
    show('친구를 눌러 연주해요', 'Tap a friend to play');
    play.innerHTML = bi('따라 하기', 'Play the game');
  };
  function listen() {
    clear();
    mode('listen');
    cursor = 0;
    let beat = 0;
    play.innerHTML = bi('다시 듣기', 'Replay');
    function step() {
      if (beat === size) {
        mode('answer');
        show('내 차례예요!', 'Your turn!');
        return;
      }
      show('순서를 기억해요', 'Watch and listen', beat);
      sound(tune[beat++]);
      timer = setTimeout(step, 850);
    }
    step();
  }
  play.onclick = () => {
    if (phase === 'free' || phase === 'done') {
      tune = melody(Math.random, songLength());
      size = 2;
      misses = 0;
    }
    listen();
  };
  keys.forEach((key, i) => key.onclick = () => {
    sound(i);
    if (phase !== 'answer') return;
    const target = keys[tune[cursor]];
    if (i !== tune[cursor]) {
      if (!target.classList.contains('hint')) misses++; // 같은 자리에서 여러 번 눌러도 한 번만 세요
      target.classList.add('hint');
      show(`${tune[cursor]+1}번을 눌러 봐요`, `Try number ${tune[cursor]+1}`);
      return;
    }
    target.classList.remove('hint');
    cursor++;
    if (cursor < size) return show('다음 소리는?', 'What comes next?');
    if (size === tune.length) {
      const length = nextLength(tune.length, misses);
      const longer = length > tune.length;
      store.addStars(2);
      store.set({ bandNotes: length });
      // 다 같이 연주: 내가 만든 노래를 친구들이 처음부터 신나게 들려줘요
      mode('win');
      let beat = 0;
      const encore = () => {
        if (beat < size) {
          show('다 같이 연주해요!', 'All together!', beat);
          sound(tune[beat++]);
          timer = setTimeout(encore, 420);
          return;
        }
        mode('done');
        show('연주 완성! 별 2개', 'Great show! Two stars');
        if (longer) score.insertAdjacentHTML('beforeend', `<p class="band-next">${bi('다음 노래는 한 음 더 길어요', 'The next song is longer')}</p>`);
        play.innerHTML = bi('한 번 더', 'Play again');
        clearTimeout(flash); // 마지막 음의 불빛 타이머가 셋 중 하나를 먼저 끄지 않게
        keys.forEach((k) => k.classList.add('ring'));
        flash = setTimeout(() => keys.forEach((k) => k.classList.remove('ring')), 900);
        sfx.fanfare();
        confetti();
      };
      timer = setTimeout(encore, 900);
      return;
    }
    mode('win');
    show('한 음 더 해 볼까요?', 'One more note!');
    timer = setTimeout(() => { size++; listen(); }, 1450);
  });
  free.onclick();
  return clear;
}
