// 학습 엔진: 간격 반복(라이트너 상자)과 문제 고르기
// 근거: 간격 효과(Cepeda et al., 2006), 인출 연습(Roediger & Butler, 2011) —
// michaelseth/claude-education-skills 의 spaced-practice-scheduler, retrieval-practice-generator 참고
import { store } from './store.js';

const DAY = 24 * 60 * 60 * 1000;
// 상자 0~4: 맞힐수록 다시 나오는 간격이 늘어나요 (바로 → 1일 → 2일 → 4일 → 7일)
export const INTERVALS = [0, 1, 2, 4, 7].map((d) => d * DAY);
export const MASTERED_BOX = 3;

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const keyOf = (item) => item.en;
const mastery = () => store.get().mastery || {};

// result: 'right'(한 번에 맞힘) | 'hinted'(힌트 받고 맞힘) | 'wrong'(정답을 보여 줌)
export function record(item, result) {
  const key = keyOf(item);
  let box;
  store.update((s) => {
    const m = s.mastery || {};
    const cur = m[key] || { box: 0, seen: 0 };
    box = result === 'right' ? Math.min(4, cur.box + 1) : result === 'hinted' ? cur.box : 0;
    return { mastery: { ...m, [key]: { box, due: Date.now() + INTERVALS[box], seen: cur.seen + 1 } } };
  });
  return box;
}

// 아직 본 적 없으면 -1
export const boxOf = (item) => mastery()[keyOf(item)]?.box ?? -1;

export function masteredCount(pool) {
  const m = mastery();
  return pool.filter((p) => (m[keyOf(p)]?.box ?? -1) >= MASTERED_BOX).length;
}

// 한 판의 문제 고르기:
// 1) 복습할 때가 된 낱말(틀린 것부터, 최대 size-2개) 2) 새 낱말 3) 남은 자리는 곧 복습할 낱말
// 첫 문제는 이미 아는 낱말로 시작해 자신감을 줍니다(성공 경험 먼저: Bandura, 1997)
export function pickRound(pool, size) {
  const m = mastery();
  const now = Date.now();
  const seen = (p) => m[keyOf(p)];
  const due = shuffle(pool.filter((p) => seen(p) && seen(p).due <= now)).sort((a, b) => seen(a).box - seen(b).box);
  const fresh = shuffle(pool.filter((p) => !seen(p)));
  const later = pool.filter((p) => seen(p) && seen(p).due > now).sort((a, b) => seen(a).due - seen(b).due);

  // 복습은 최대 size-2 자리(틀린 낱말이 먼저), 새 낱말은 최소 2개 남겨 둬요
  const out = due.slice(0, Math.max(1, size - 2));
  for (const p of [...fresh, ...due.slice(out.length), ...later]) {
    if (out.length >= size) break;
    if (!out.includes(p)) out.push(p);
  }
  const mixed = shuffle(out);
  const known = (p) => (seen(p)?.box ?? -1) >= 1;
  const warm = mixed.findIndex(known);
  if (warm > 0) mixed.unshift(...mixed.splice(warm, 1));
  // 아직 복습할 때가 아니어도, 아는 낱말이 하나라도 있으면 첫 문제로 빌려 와요
  if (warm === -1) {
    const opener = later.find(known);
    if (opener) {
      // 자리를 만들 때는 새 낱말 하나를 빼요 (복습해야 할 낱말은 빼지 않음)
      if (mixed.length >= size) {
        const drop = mixed.map((p, i) => (seen(p) ? -1 : i)).filter((i) => i >= 0).pop();
        if (drop !== undefined) mixed.splice(drop, 1); else mixed.pop();
      }
      mixed.unshift(opener);
    }
  }
  return mixed;
}

// 글자 놀이(한글 자음 'han', 알파벳 'abc')도 낱말처럼 기억해요. 낱말 퀴즈의 기록과 섞이지 않게 앞에 이름표를 붙여요.
export const letterItem = (kind, ch) => ({ en: `${kind}:${ch}` });
export const knownLetters = (kind, pool) => pool.filter((x) => boxOf(letterItem(kind, x.ch)) >= 1).length;

// 다음 글자 고르기: 헷갈렸던 글자가 가장 자주, 그다음 새 글자와 복습할 때가 된 글자, 잘 아는 글자는 가끔.
// skip에 든 글자(이번 여행에서 이미 나온 글자)는 다시 묻지 않아요.
export function pickLetter(kind, pool, skip = [], random = Math.random) {
  const m = mastery(), now = Date.now();
  let list = pool.filter((x) => !skip.includes(x.ch));
  if (!list.length) list = pool;
  const weight = (x) => {
    const r = m[letterItem(kind, x.ch).en];
    if (!r) return 3;
    return r.box === 0 ? 8 : r.due <= now ? 3 : 1;
  };
  let roll = random() * list.reduce((n, x) => n + weight(x), 0);
  return list.find((x) => (roll -= weight(x)) < 0) || list[list.length - 1];
}

// 한 번의 글자 여행: 물어본 글자는 되풀이하지 않고, 틀린 글자는 두 문제 뒤에 한 번 더 만나요.
export function letterTrip(kind, getPool, len = 5) {
  let asked = [], again = [], turn = 0;
  return {
    next() {
      const pool = getPool();
      if (turn && turn % len === 0) { asked = asked.slice(-1); again = []; }
      turn++;
      const back = again.find((r) => r.at <= turn && pool.some((x) => x.ch === r.ch));
      let x = back && pool.find((o) => o.ch === back.ch);
      if (back) again = again.filter((r) => r !== back);
      x ||= pickLetter(kind, pool, asked);
      asked.push(x.ch);
      return x;
    },
    // 처음에 바로 맞히면 상자가 올라가고, 틀리면 곧 다시 나와요
    answer(x, missed) {
      record(letterItem(kind, x.ch), missed ? 'wrong' : 'right');
      if (missed) again.push({ ch: x.ch, at: turn + 2 });
    },
  };
}

// 놀이 단계: 다섯 문제마다 돌아봐요. 거의 다 한 번에 맞히면 한 단계 위로, 네 번 넘게 틀리면 한 단계 아래로.
// 다음에 다시 들어와도 그 단계에서 이어 가요.
export function skill(id, top) {
  let n = 0, missed = 0;
  const level = () => Math.max(0, Math.min(top, store.get().levels?.[id] || 0));
  return {
    level,
    done(miss) {
      n++; if (miss) missed++;
      if (n % 5) return;
      const next = missed <= 1 ? level() + 1 : missed >= 4 ? level() - 1 : level();
      missed = 0;
      store.update((s) => ({ levels: { ...s.levels, [id]: Math.max(0, Math.min(top, next)) } }));
    },
  };
}
