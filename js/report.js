// 부모님용 '아이의 배움': 놀이에서 남은 기록을 한눈에 보여 줘요. 기록은 이 기기에만 있어요.
import { boxOf, letterItem } from './learning.js';
import { REST_CHOICES } from './rest.js';

// 분야마다 맞혀 본 것과 헷갈리는 것을 세요. 상자가 1 이상이면 도움 없이 맞힌 적이 있고, 0이면 최근에 틀렸어요.
export function summarize({ hangul, abc, numbers, words }) {
  const area = (id, ko, route, list) => ({
    id, ko, route, total: list.length,
    known: list.filter((x) => boxOf(x.item) >= 1).length,
    tricky: list.filter((x) => boxOf(x.item) === 0),
  });
  return [
    area('han', '한글 글자', '#/hangul/find', hangul.map((x) => ({ item: letterItem('han', x.ch), label: x.ch, say: x.name, lang: 'ko' }))),
    area('abc', '알파벳', '#/abc/find', abc.map((x) => ({ item: letterItem('abc', x.ch), label: x.ch, say: x.ch, lang: 'en' }))),
    area('num', '수 세기', '#/numbers/count', numbers.map((x) => ({ item: letterItem('num', x.n), label: `${x.n}`, say: x.native, lang: 'ko' }))),
    area('word', '낱말', '#/hangul/quiz', words.map((w) => ({ item: w, label: w.ko, say: w.ko, lang: 'ko' }))),
  ];
}

const HINT = {
  han: '책이나 간판에서 이 글자를 같이 찾아보세요.',
  abc: '이 글자로 시작하는 물건을 같이 찾아보세요.',
  num: '간식을 나눌 때 하나씩 짚으며 같이 세어 보세요.',
  word: '이 낱말이 나오는 그림책을 같이 읽어 보세요.',
};
// 아이 이름: 한글·영어 글자만 다섯 자까지. 치는 중인 낱자(ㄱ, ㅏ)는 빼요.
export const cleanName = (text) => [...String(text || '').normalize('NFC')].filter((c) => /[가-힣A-Za-z]/.test(c)).slice(0, 5).join('');

const share = (n, total) => (total ? n / total : 1);

export const trickyList = (areas) => areas.flatMap((a) => a.tricky.slice(0, 4).map((x) => ({ ...x, area: a.id }))).slice(0, 10);

export function reportHTML(areas, { traced = 0, stars = 0, rest = 0, name = '' } = {}) {
  const tricky = trickyList(areas);
  const focus = [...areas].sort((a, b) => share(b.tricky.length, b.total) - share(a.tricky.length, a.total))[0];
  const least = [...areas].sort((a, b) => share(a.known, a.total) - share(b.known, b.total))[0];
  const started = areas.some((a) => a.known || a.tricky.length);
  const help = tricky.length
    ? `<h3 class="report-sub">요즘 헷갈려해요</h3>
      <div class="report-tricky">${tricky.map((x, i) => `<button type="button" class="report-chip report-chip--${x.area}" data-tricky="${i}" lang="${x.lang}" aria-label="${x.label} 듣기">${x.label}</button>`).join('')}</div>
      <p class="report-tip">${HINT[focus.id]} 놀이에서도 곧 다시 나와요.</p>
      <a class="btn-pill" href="${focus.route}">${focus.ko} 놀이로 가기</a>`
    : `<p class="report-tip">${started
      ? '지금은 헷갈리는 것이 없어요. 새 글자와 낱말을 만나러 가 볼까요?'
      : '소리를 켜고 듣고 찾기, 낱말 퀴즈, 몇 마리일까를 하면 여기에 기록이 쌓여요.'}</p>
      <a class="btn-pill" href="${least.route}">${least.ko} 놀이로 가기</a>`;
  return `<div class="report">
    <h2 class="report-title">아이의 배움</h2>
    <p class="report-note">도움 없이 맞혀 본 것을 세었어요. 모은 별 ${stars}개, 따라 쓴 글자 ${traced}개</p>
    <ul class="report-areas">${areas.map((a) => `<li class="report-area report-area--${a.id}">
      <span class="report-name">${a.ko}</span><span class="report-n"><b>${a.known}</b> / ${a.total}</span>
      <span class="report-bar" role="progressbar" aria-label="${a.ko}" aria-valuemin="0" aria-valuemax="${a.total}" aria-valuenow="${a.known}"><i style="width:${Math.round(share(a.known, a.total) * 100)}%"></i></span>
    </li>`).join('')}</ul>
    ${help}
    <div class="report-set"><div class="report-rest report-kid"><label for="kid-name">아이 이름</label>
      <input id="kid-name" data-kid-name value="${cleanName(name)}" maxlength="8" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="예: 하늘" aria-describedby="kid-note">
      <span id="kid-note" class="report-kid-note">따라 쓰기에 나와요. 이 기기에만 남아요.</span></div>
    <div class="report-rest"><span id="rest-label">쉬는 시간 알림</span>
      <span class="report-rest-choices" role="group" aria-labelledby="rest-label">${REST_CHOICES.map((m) => `<button type="button" data-rest="${m}" aria-pressed="${m === rest}">${m ? `${m}분` : '끔'}</button>`).join('')}</span></div></div>
  </div>`;
}
