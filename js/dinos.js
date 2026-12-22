// 공룡 일러스트(SVG)를 코드로 직접 그립니다. 외부 이미지 없이 오프라인에서도 동작합니다.
// 몸통·목·꼬리·머리를 하나의 곡선 윤곽으로 그리고, 다리·배·무늬·눈을 얹는 방식이에요.
// type: sauropod | theropod | ceratops | stego | ankylo | ptero | pachy | hadro | plesio | mosa | mammal
// variant: allo·carno·dilo(theropod) raptor·galli·ovi(theropod 날쌘 몸) brachio(sauropod)
//          styraco·proto(ceratops) kentro(stego) nodo(ankylo) coryth·iguano·lambeo(hadro) quetzal(ptero)
// opts: { color, accent, sail, variant, silhouette, flip, noShadow, label, par }

import { split, form, flat, plain } from './paper.js';

const shade = (hex, amt) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
};

const INK = '#283039';
const CREAM = '#FFF3D6';
const PAPER_EDGE = '#FFF7E7';

// 눈동자는 짙게, 눈 가장자리는 따뜻한 종이색으로. 작은 낱말 그림에서도 표정이 보여요.
// dino-eye / dino-pupil은 기존 깜빡임과 시선 움직임에 쓰여요.
const eye = (x, y, r0 = 7.5) => {
  const r = r0 * 1.16;
  return `
  <g class="dino-eye">
    <ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.08}" fill="#FFFBF0"/>
    <g class="dino-pupil" stroke="none">
      <ellipse cx="${x + r * 0.15}" cy="${y + r * 0.08}" rx="${r * 0.72}" ry="${r * 0.8}" fill="#7A4632"/>
      <ellipse cx="${x + r * 0.17}" cy="${y + r * 0.36}" rx="${r * 0.5}" ry="${r * 0.42}" fill="#D08A4E"/>
      <ellipse cx="${x + r * 0.2}" cy="${y + r * 0.02}" rx="${r * 0.5}" ry="${r * 0.58}" fill="${INK}"/>
      <circle cx="${x - r * 0.06}" cy="${y - r * 0.32}" r="${r * 0.27}" fill="#fff"/>
      <circle cx="${x + r * 0.46}" cy="${y + r * 0.34}" r="${r * 0.13}" fill="#fff" opacity=".9"/>
    </g>
    <path d="M${x - r * 1.04} ${y - r * .1} Q${x + r * .06} ${y - r * 1.82} ${x + r * 1.02} ${y - r * .22}" fill="none" stroke="${INK}" stroke-width="${r * .2}" stroke-linecap="round"/>
  </g>`;
};
// 사냥꾼의 눈: 작고 가는 눈, 흰자와 반짝임 없이 가라앉은 호박색, 실처럼 좁은 동공, 위아래로 좁힌 눈꺼풀
const fierceEye = (x, y, r0, skin) => {
  const r = r0 * 1.04, at = (dx, dy) => `${(x + r * dx).toFixed(1)} ${(y + r * dy).toFixed(1)}`;
  return `
  <g class="dino-eye">
    <ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .92}" fill="#E0A630" stroke="${INK}" stroke-width="${(r * .16).toFixed(1)}"/>
    <g class="dino-pupil" stroke="none">
      <ellipse cx="${x + r * .16}" cy="${y + r * .12}" rx="${r * .6}" ry="${r * .64}" fill="#B87420"/>
      <ellipse cx="${x + r * .2}" cy="${y + r * .12}" rx="${r * .19}" ry="${r * .62}" fill="${INK}"/>
    </g>
    <path d="M${at(-1.3, -.86)} Q${at(-.8, -1.5)} ${at(.1, -1.24)} Q${at(1.15, -1.1)} ${at(1.42, .2)} Q${at(.3, -.5)} ${at(-1.3, -.86)} Z" fill="${skin}" stroke="none"/>
    <path d="M${at(-1.1, .3)} Q${at(-.1, 1.02)} ${at(1.08, .5)} Q${at(.7, 1.16)} ${at(0, 1.14)} Q${at(-.8, 1.1)} ${at(-1.1, .3)} Z" fill="${skin}" stroke="none"/>
    <path d="M${at(-1.3, -.86)} Q${at(.3, -.5)} ${at(1.42, .2)}" fill="none" stroke="${INK}" stroke-width="${(r * .27).toFixed(1)}" stroke-linecap="round"/>
  </g>`;
};
// 눈 위의 뼈 능선
const ridge = (x, y, r, fill) => `<path d="M${x - r * 1.5} ${y - r * 1.05} Q${x - r * .5} ${y - r * 1.75} ${x + r * .6} ${y - r * 1.2} Q${x + r * 1.4} ${y - r * .75} ${x + r * 1.65} ${y + r * .02} Q${x + r * .4} ${y - r * .75} ${x - r * 1.5} ${y - r * 1.05} Z" fill="${fill}" stroke="none"/>`;
const cheek = (x, y) => `<g stroke="none">
    <ellipse cx="${x}" cy="${y}" rx="5.5" ry="3.2" fill="#EF8D81" opacity=".58"/>
    <path d="M${x - 2.9} ${y - .4} q2.7 -1.7 5.6 -.2 q-2 1.5 -5.6 .2Z" fill="#FFBAA0" opacity=".55"/>
  </g>`;
const line = (d, w = 2.4) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const nostril = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="1.2" fill="${INK}" opacity=".6" stroke="none"/>`;
// 발가락 3개
const toes = (x, y, w) => `<g fill="${CREAM}" stroke="none">${[0.2, 0.52, 0.84].map((t) => `<path d="M${x + w * t - 2.8} ${y + 1.8} Q${x + w * t - 2.4} ${y - 3.6} ${x + w * t + .8} ${y - 3} Q${x + w * t + 3.6} ${y - 1.6} ${x + w * t + 3} ${y + 1.8} Z"/>`).join('')}</g>`;
// 기둥 다리 (위가 넓고 아래가 둥근 다리)
const leg = (x, top, w, h, fill) => {
  const b = top + h;
  return knee(`M${x - 2} ${top} C${x + w * 0.2} ${top - 4} ${x + w + 2} ${top - 2} ${x + w + 2} ${top + 6}
    C${x + w + 1} ${top + h * 0.5} ${x + w} ${b - 6} ${x + w} ${b - 3} C${x + w} ${b + 1} ${x} ${b + 1} ${x} ${b - 3}
    C${x} ${b - 10} ${x - 3} ${top + h * 0.4} ${x - 2} ${top} Z`, x + w / 2, top + h * .54, fill, toes(x, b - 1.5, w));
};
// 움직이는 부위: 축(x, y)을 기준으로 CSS가 돌려요 (pt-rock 몸 흔들기, pt-la/pt-lb 다리 앞뒤 박자, pt-knee 무릎, pt-ankle 발목, pt-arm 팔, pt-head/pt-head2 목·머리, pt-jaw 턱, pt-tail/pt-tail2 꼬리 두 마디, pt-wf/pt-wb 날개, pt-tipf/pt-tipb 날개 끝, pt-fa/pt-fb 지느러미)
const pt = (cls, x, y, s) => `<g class="pt ${cls}" style="transform-origin:${x}px ${y}px">${s}</g>`;
const on = (cls, o, s = '') => pt(cls, o.at[0], o.at[1], o.html + s);
// 다리를 무릎에서 나눠요: 정강이(발 포함)를 먼저, 허벅지를 그 위에
const knee = (d, x, y, fill, foot = '') => {
  const s = split(d, { tail: [[x, y, 90]] }, { fill, belly: fill, spot: fill, mark: '', bellyShare: 0 });
  return on('pt-knee', s.tail[0], foot) + s.body.html;
};
// 입 안과 혀: 턱이 벌어질 때 보여요
const mouth = (d, x, y) => `<path d="${d}" fill="#7E3140"/><ellipse cx="${x}" cy="${y}" rx="8" ry="2.6" fill="#F0958C" stroke="none"/>`;

function body(type, c, a, o) {
  const dark = shade(c, -36);
  const belly = shade(c, 46);
  const spot = shade(c, -26);
  const cutBody = (d, cuts, mark, bellyShare) => split(d, cuts, { fill: c, belly, spot, mark, bellyShare });

  switch (type) {
    case 'theropod': {
      const sail = o.sail
        ? `<path d="M58 66 C60 34 78 12 100 14 C116 16 124 34 120 58 Z" fill="${a}"/>
           <g stroke="${shade(a, -45)}" stroke-width="2" stroke-linecap="round" opacity=".55" fill="none">
             <path d="M70 64 C70 46 74 32 80 24"/><path d="M86 60 C88 42 92 28 98 18"/><path d="M102 58 C106 44 110 32 112 24"/></g>`
        : '';
      const v = o.variant;
      const horns = v === 'allo'
        ? `<path d="M152 22 L156 10 L162 20 Z M164 19 L170 8 L174 19 Z" fill="${a}"/>`
        : v === 'carno' // 카르노타우루스: 눈 위의 굵은 황소 뿔
          ? `<path d="M150 24 C142 16 142 6 148 2 C152 9 158 15 162 21 Z M166 20 C168 11 174 5 182 4 C180 11 177 17 174 22 Z" fill="${CREAM}"/>`
          : v === 'dilo' // 딜로포사우루스: 머리 위 두 줄 볏
            ? `<path d="M134 34 C128 8 156 -2 184 20 C166 10 150 14 146 30 Z" fill="${a}"/><path d="M148 26 C146 4 174 -2 194 28 C180 14 162 12 156 24 Z" fill="${shade(a, 30)}"/>`
            : '';
      const bumps = v === 'carno'
        ? `<g fill="${a}" stroke="none">${[[40, 84], [60, 76], [80, 68], [100, 63], [118, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2"/>`).join('')}</g>`
        : '';
      const mark = v === 'carno' ? '' : ['allo', 'dilo'].includes(v) || !v && !o.sail ? 'stripe' : 'spot';
      const b = cutBody('M4 90 C28 80 58 62 88 58 C104 56 116 50 124 40 C130 26 142 17 160 17 C178 17 193 24 193 36 C193 45 188 50 180 52 L150 54 C157 57 168 57 177 60 C175 67 160 71 146 69 C140 77 136 88 128 96 C118 108 100 113 86 111 C70 109 56 102 44 98 C30 96 16 96 4 90 Z',
        { tail: [[54, 87, 180], [28, 90, 180]], head: [[124, 62, -28]], jaw: [153, 62, 0] }, mark);
      return `
        ${pt('pt-rock', 92, 86, sail)}
        <g class="pt pt-la" style="transform-origin:76px 90px">${knee('M74 88 C60 92 56 110 62 118 L64 136 C64 140 76 140 78 138 L76 122 C84 114 88 98 82 88 Z', 69, 118, dark, `<path d="M66 136 h16 c4 0 4 5 0 5 h-16 z" fill="${dark}"/>`)}</g>
        <g class="pt pt-rock" style="transform-origin:92px 86px">${on('pt-tail', b.tail[0], on('pt-tail2', b.tail[1]))}
        <g class="pt pt-head" style="transform-origin:${b.head[0].at[0]}px ${b.head[0].at[1]}px">${horns}${mouth('M148 52 L177 53 L174 61 L149 62 Z', 164, 60)}${on('pt-jaw', b.jaw)}${b.head[0].html}
        <path d="M152 54.5 L180 52.5" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        <g fill="#FFFDF4" stroke="none"><path d="M154.5 54 q.6 3.6 2.6 5.4 q2 -2 2.4 -5.8 z"/><path d="M162.5 53.6 q.6 3.6 2.6 5.4 q2 -2 2.4 -5.8 z"/><path d="M170.5 53 q.6 3.4 2.5 5 q1.9 -1.9 2.3 -5.4 z"/></g>
        ${fierceEye(164, 34, 7.6, shade(c, -20))}${ridge(164, 34, 7.6, spot)}
        ${nostril(187, 32)}</g>
        ${b.body.html}${bumps}</g>
        <g class="pt pt-lb" style="transform-origin:100px 86px">${knee('M92 82 C114 78 122 102 110 116 L112 134 C112 139 100 140 98 138 L96 120 C82 114 78 92 92 82 Z', 103, 117, c, `<path d="M98 135 h18 c4 0 4 5 0 5 h-18 z" fill="${c}"/>${toes(99, 139, 16)}`)}</g>
        <g class="pt pt-rock" style="transform-origin:92px 86px"><g class="pt pt-arm" style="transform-origin:134px 87px"><path d="M133 81.5 C142 81.5 148 89 147 97.5 C145.5 100 142 99.5 141 96.5 C140 93 137.5 92 133 92 C126 92 126 81.5 133 81.5 Z" fill="${dark}"/></g></g>`;
    }

    case 'raptor': {
      // 벨로키랍토르: 칠면조만 한 날렵한 몸, 수평으로 뻗은 단단한 꼬리, 길고 낮은 주둥이,
      // 깃털 달린 짧은 팔, 두 번째 발가락의 낫 모양 발톱 (화석 골격 비례를 바탕으로 새로 그림)
      const hind = (x, fill) => `
        ${pt('pt-knee', x - 1, 104, `
        ${pt('pt-ankle', x - 6, 124, `<path d="M${x - 2} 135 C${x - 8} 132 ${x - 7} 125 ${x - 2} 124 C${x - 4} 128 ${x - 3} 131 ${x + 1} 134 Z" fill="${CREAM}"/>
        <path d="M${x - 10} 122 C${x - 8} 120 ${x - 3} 120 ${x - 2} 123 L${x} 136 C${x} 139 ${x - 5} 139 ${x - 6} 136 Z" fill="${fill}"/>
        <path d="M${x - 6} 135 h16 c3.5 0 3.5 5 0 5 h-16 c-2 0 -2 -5 0 -5 z" fill="${fill}"/>${toes(x - 3, 139, 13)}`)}
        <path d="M${x - 2} 102 C${x + 8} 104 ${x + 8} 114 ${x - 2} 126 C${x - 5} 129 ${x - 10} 127 ${x - 9} 123 C${x - 6} 116 ${x - 6} 108 ${x - 2} 102 Z" fill="${fill}"/>`)}
        <path d="M${x - 6} 78 C${x - 16} 88 ${x - 12} 106 ${x + 2} 110 C${x + 12} 104 ${x + 12} 86 ${x + 4} 78 Z" fill="${fill}"/>`;
      const beak = o.variant === 'galli' || o.variant === 'ovi';
      const crest = o.variant === 'ovi'
        ? `<path d="M158 34 C154 16 168 8 180 16 C184 22 182 30 176 34 Z" fill="${a}"/><path d="M164 30 C164 22 170 18 176 20" fill="none" stroke="${shade(a, 40)}" stroke-width="2.2" stroke-linecap="round"/>`
        : '';
      const tailTuft = o.variant === 'galli' ? '' : `
        <path d="M2 70 C8 62 16 60 24 63 L22 68 C16 66 10 68 6 72 Z" fill="${a}"/>
        <path d="M4 73 C10 70 18 70 24 70 L24 74 C16 74 10 76 6 78 Z" fill="${a}"/>`;
      const headTuft = beak ? '' : `
        <path d="M146 37 C140 38 134 44 131 52 L135 51 C134 46 138 43 141 42 C138 47 138 52 139 55 C142 48 144 42 146 37 Z" fill="${a}"/>
        <path d="M152 31 C148 26 142 24 136 26 C141 28 144 31 146 35 Z" fill="${a}"/>`;
      // 이빨 없는 부리: 위·아래 부리를 주둥이 끝에 씌우고, 입선은 부리 안에서만 살짝 웃게
      const beakCol = o.variant === 'galli' ? '#EBCB8B' : shade(a, 10);
      const mouth = beak
        ? `<path d="M171 37.5 C180 34.5 189 36.5 194 41 C196.5 43.5 195.5 46.5 192.5 46.8 C187 47.4 179 47.8 171 48.2 C169 45 169 40.5 171 37.5 Z" fill="${beakCol}"/>
        <path d="M173 48.6 C181 48.4 187 48 191.5 47.4 C189 50.6 184 52.2 176 52 C172.5 51.6 171.5 49.6 173 48.6 Z" fill="${shade(beakCol, -18)}"/>
        <path d="M175 48.4 C182 48.6 187 48.2 191 47.2" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`
        : `<path d="M163 49.5 L188 47.5" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        <g fill="#fff" stroke="none"><path d="M168 49.2 l1.6 3 l1.6 -3.2 z"/><path d="M175 48.6 l1.6 3 l1.6 -3.2 z"/><path d="M182 48 l1.5 2.8 l1.5 -3 z"/></g>`;
      const b = cutBody('M3 70 C32 62 62 61 82 63 C96 58 112 58 124 62 C134 58 140 46 146 38 C152 30 164 28 176 31 C184 33 192 37 195 42 C196 46 193 48 188 48 L162 50 C155 52 151 57 149 63 C145 73 137 80 127 86 C114 93 97 95 84 90 C66 82 36 77 3 70 Z', { tail: [[64, 70, 180], [36, 69, 180]], head: [[143, 53, -45]] }, 'stripe', .3);
      return `
        ${pt('pt-la', 96, 80, hind(98, dark))}
        <g class="pt pt-rock" style="transform-origin:104px 80px">${on('pt-tail', b.tail[0], on('pt-tail2', b.tail[1], tailTuft))}
        ${on('pt-head', b.head[0], `${headTuft}${crest}${mouth}
        ${o.variant === 'raptor' ? fierceEye(168, 38, 6.2, shade(c, -20)) + ridge(168, 38, 6.2, spot) : `${eye(168, 38, 6)}
        <path d="M160 30 C165 26.5 171 27 175 30" fill="none" stroke="${spot}" stroke-width="2.6" stroke-linecap="round"/>`}
        ${nostril(189, 40)}${beak ? cheek(164, 46.5) : ''}`)}
        ${b.body.html}
        <g class="pt pt-arm" style="transform-origin:127px 77px"><path d="M126 80 C133 88 137 95 135 101 C130 97 126 91 122 84 Z" fill="${a}"/><path d="M130 82 C137 88 141 94 140 100 C135 97 130 92 126 85 Z" fill="${shade(a, 18)}"/>
        <path d="M127 74 C135 78 141 84 145 91 C147 94 145 96 142 94 C138 89 133 85 125 81 Z" fill="${c}"/>
        <path d="M143 93 l4 3 M141 95 l2 4" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/></g></g>
        ${pt('pt-lb', 110, 80, hind(112, c))}`;
    }

    case 'pachy': {
      // 파키케팔로사우루스: 두 발로 서고, 머리 위가 두껍고 둥근 돔
      const b = cutBody('M2 90 C28 79 56 68 80 66 C96 60 112 60 124 66 C132 58 138 50 142 42 C146 30 160 20 174 21 C189 22 197 34 195 48 C194 56 190 62 184 64 C178 67 168 66 161 64 C155 70 148 78 138 86 C126 96 104 102 86 98 C66 93 36 93 2 90 Z', { tail: [[56, 81, 180], [30, 84, 180]], head: [[145, 61, -38]] }, 'stripe', .32);
      return `
        <g class="pt pt-la" style="transform-origin:76px 94px">${knee('M74 92 C60 96 56 112 62 120 L64 136 C64 140 76 140 78 138 L76 124 C84 116 88 102 82 92 Z', 69, 120, dark, `<path d="M66 136 h16 c4 0 4 5 0 5 h-16 z" fill="${dark}"/>`)}</g>
        <g class="pt pt-rock" style="transform-origin:92px 90px">${on('pt-tail', b.tail[0], on('pt-tail2', b.tail[1]))}
        ${on('pt-head', b.head[0], `<path d="M147 38 C151 24 166 17 178 21.5 C188 24 194 31 194.5 39 C184 33 162 32 147 38 Z" fill="${shade(c, 30)}"/>
        <g fill="${CREAM}"><circle cx="146" cy="42" r="3.6"/><circle cx="153.5" cy="38" r="3.4"/><circle cx="194" cy="42" r="3"/><circle cx="188" cy="37" r="2.8"/></g>
        ${eye(174, 47, 6.5)}
        ${line('M170 60.5 C175 63 181 62 185 59', 2.2)}
        ${nostril(191, 53)}${cheek(163, 57)}`)}
        ${b.body.html}</g>
        <g class="pt pt-lb" style="transform-origin:100px 88px">${knee('M92 84 C114 80 122 104 110 118 L112 135 C112 139 100 140 98 138 L96 122 C82 116 78 94 92 84 Z', 103, 119, c, `<path d="M98 135 h18 c4 0 4 5 0 5 h-18 z" fill="${c}"/>${toes(99, 139, 16)}`)}</g>
        <g class="pt pt-rock" style="transform-origin:92px 90px"><g class="pt pt-arm" style="transform-origin:135px 89px"><path d="M135 83.5 C144 83.5 150 91 149 99.5 C147.5 102 144 101.5 143 98.5 C142 95 139.5 94 135 94 C128 94 128 83.5 135 83.5 Z" fill="${dark}"/></g></g>`;
    }

    case 'hadro': {
      // 파라사우롤로푸스: 머리 뒤로 길게 뻗은 관 모양 볏, 오리 같은 부리
      const ig = o.variant === 'iguano';
      // 오리주둥이 공룡 모두: 몸에 붙은 굵은 허벅지의 뒷다리 + 가는 앞다리 (이구아노돈만 앞발 엄지 가시)
      const hind = (dx, fill) => knee(`M${78 + dx} 80 C${102 + dx} 76 ${110 + dx} 100 ${98 + dx} 114 L${100 + dx} 134 C${100 + dx} 139 ${88 + dx} 140 ${86 + dx} 138 L${84 + dx} 118 C${70 + dx} 112 ${64 + dx} 90 ${78 + dx} 80 Z`, 91 + dx, 116, fill,
        `<path d="M${86 + dx} 135 h18 c4 0 4 5 0 5 h-18 z" fill="${fill}"/>${toes(87 + dx, 139, 16)}`);
      const arm = (dx, fill, spikeOn) => knee(`M${137 + dx} 100 C${144 + dx} 97 ${151 + dx} 101 ${150 + dx} 108 L${150 + dx} 132 C${150 + dx} 137 ${140 + dx} 137 ${140 + dx} 133 L${139 + dx} 114 C${134 + dx} 110 ${132 + dx} 103 ${137 + dx} 100 Z`, 144.5 + dx, 115, fill,
        `<path d="M${138 + dx} 133 h15 c3.5 0 3.5 5 0 5 h-15 z" fill="${fill}"/>${toes(139 + dx, 137, 13)}
        ${spikeOn ? `<path d="M${148 + dx} 124 C${155 + dx} 121 ${161 + dx} 114 ${164 + dx} 104 C${158 + dx} 110 ${153 + dx} 114 ${148 + dx} 115 Z" fill="${CREAM}"/>` : ''}`);
      const crest = `${o.variant === 'coryth'
          ? `<path d="M156 42 C150 26 160 14 174 16 C186 18 190 30 184 40 Z" fill="${a}"/><path d="M162 32 C164 24 172 20 180 24" fill="none" stroke="${shade(a, 40)}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`
          : o.variant === 'iguano' ? ''
          : o.variant === 'lambeo'
          // 람베오사우루스: 앞으로 솟은 손도끼 모양 볏 + 뒤로 뻗은 작은 가시
          ? `<path d="M159 30 C151 28 143 25 136 21 C133 20 132 24 135 26 C143 32 151 37 158 40 Z" fill="${shade(a, -18)}"/>
             <path d="M155 44 C150 32 152 20 160 13 C166 9 176 9 182 13 C186 17 185 23 180 27 L174 36 C170 40 167 43 165 47 Z" fill="${a}"/>
             <path d="M160 34 C160 26 164 19 172 16" fill="none" stroke="${shade(a, 40)}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`
          : `<path d="M163 42 C150 32 132 24 112 21 C106 20 104 26 109 28 C128 31 146 38 156 50 Z" fill="${a}"/>
        <path d="M152 37 C140 30 126 26 114 24" fill="none" stroke="${shade(a, 40)}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`}`;
      const b = cutBody('M4 100 C20 94 40 82 62 76 C84 68 112 66 130 72 C140 75 146 66 150 56 C154 44 160 36 170 34 C180 33 190 38 194 46 C197 52 193 57 186 57 C180 59 172 59 166 57 C160 62 158 70 155 80 C150 96 136 108 112 112 C88 114 64 108 50 104 C34 104 18 104 4 100 Z', { tail: [[52, 92, 180], [26, 99, 180]], head: [[152, 68, -70]] }, ig ? 'spot' : 'stripe', .34);
      return `
        ${pt('pt-la', 66, 84, hind(-20, dark))}${pt('pt-lb', 130, 102, arm(-14, dark, false))}
        <g class="pt pt-rock" style="transform-origin:105px 100px">${on('pt-tail', b.tail[0], on('pt-tail2', b.tail[1]))}
        ${pt('pt-head', b.head[0].at[0], b.head[0].at[1], `${crest}${b.head[0].html}
        <path d="M181 41 C188 40 194 44 195.5 49 C195 54 190 56.8 184 56.6 C180 53 179.5 45 181 41 Z" fill="${shade(c, 24)}"/>
        <path d="M178 51 C183 53.4 189 53 194.5 50.6" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        ${eye(171, 43.5, 5.8)}
        ${nostril(189, 45)}${cheek(164, 52)}`)}
        ${b.body.html}</g>
        ${pt('pt-lb', 86, 84, hind(0, c))}${pt('pt-la', 140, 102, arm(-4, c, ig))}`;
    }

    case 'sauropod': {
      const crest = o.variant === 'brachio'
        ? `<path d="M166 16 C166 6 176 2 182 8 C184 12 182 16 178 18 Z" fill="${c}"/>`
        : '';
      const b = cutBody('M2 116 C22 108 40 88 62 76 C80 64 106 62 124 70 C134 74 141 66 145 52 C150 36 152 22 160 16 C168 10 186 11 189 20 C192 28 186 32 176 32 C169 32 165 36 165 44 C165 60 160 80 150 94 C140 108 116 113 96 111 C76 109 60 103 50 98 C36 104 20 116 2 116 Z', { tail: [[50, 91, 180], [27, 105, 160]], head: [[153, 64, -80], [159, 36, -70]] }, 'spot', .3);
      return `
        ${pt('pt-lb', 129, 98, leg(122, 96, 14, 42, dark))}${pt('pt-la', 65, 96, leg(58, 94, 15, 44, dark))}
        <g class="pt pt-rock" style="transform-origin:100px 96px">${on('pt-tail', b.tail[0], on('pt-tail2', b.tail[1]))}
        ${on('pt-head', b.head[0], `<g fill="${a}" opacity=".85" stroke="none"><ellipse cx="151" cy="50" rx="3.4" ry="2.2" transform="rotate(-70 151 50)"/><ellipse cx="155" cy="38" rx="2.8" ry="1.8" transform="rotate(-70 155 38)"/></g>
        ${pt('pt-head2', b.head[1].at[0], b.head[1].at[1], `${crest}${b.head[1].html}
        ${eye(175, 20.5, 6.5)}
        ${line('M176 28.5 C180 31 184 30.6 187 27.6', 2)}
        ${nostril(187, 19)}${cheek(169, 29.5)}`)}`)}
        ${b.body.html}<g fill="${a}" opacity=".85" stroke="none"><ellipse cx="88" cy="76" rx="7" ry="4"/><ellipse cx="108" cy="74" rx="5.5" ry="3.4"/><ellipse cx="71" cy="84" rx="5" ry="3"/><ellipse cx="124" cy="79" rx="4" ry="2.6"/></g></g>
        ${pt('pt-la', 143, 100, leg(136, 98, 15, 40, c))}${pt('pt-lb', 82, 98, leg(74, 96, 16, 42, c))}`;
    }

    case 'ceratops': {
      const v = o.variant;
      // 스티라코사우루스: 목방패 둘레의 긴 가시 / 프로토케라톱스: 뿔 없는 작은 방패
      const frill = v === 'proto'
        ? `<path d="M136 88 C126 70 136 52 154 52 C170 54 178 64 174 76 C166 86 150 92 136 88 Z" fill="${a}"/>
           <g fill="${shade(a, 34)}" stroke="none"><circle cx="146" cy="62" r="3.6"/><circle cx="160" cy="58" r="3.6"/></g>`
        : `${v === 'styraco' ? `<g fill="${CREAM}"><path d="M124 70 L100 56 L128 60 Z"/><path d="M130 50 L114 26 L140 42 Z"/><path d="M146 40 L142 10 L158 38 Z"/><path d="M164 38 L172 10 L176 42 Z"/><path d="M178 50 L198 30 L186 60 Z"/></g>` : ''}
        <path d="M128 90 C114 62 130 34 156 36 C178 38 186 58 178 74 C170 86 150 96 128 90 Z" fill="${a}"/>
        <g fill="${shade(a, 34)}" stroke="none"><circle cx="134" cy="52" r="4.5"/><circle cx="148" cy="41" r="4.5"/><circle cx="164" cy="40" r="4.5"/><circle cx="176" cy="50" r="4"/></g>`;
      const browHorns = v ? '' : `
        <path d="M156 74 C160 58 170 46 186 38 C178 52 172 64 168 76 Z" fill="${CREAM}"/>
        <path d="M168 78 C174 62 184 52 198 46 C190 60 184 70 178 80 Z" fill="${CREAM}"/>`;
      const noseHorn = v === 'proto' ? ''
        : v === 'styraco' ? `<path d="M180 86 C182 70 188 60 198 52 C196 64 192 76 188 88 Z" fill="${CREAM}"/>`
        : `<path d="M181 84 C185 78 189 74 195 72 C193 78 191 84 187 88 Z" fill="${CREAM}"/>`;
      const b = cutBody('M8 104 C22 96 40 82 60 74 C84 64 114 66 128 78 C136 86 138 96 134 104 C128 114 110 118 92 118 C72 118 52 112 40 108 C30 106 18 106 8 104 Z', { tail: [[44, 95, 180], [24, 101, 180]] }, v === 'proto' ? 'spot' : 'stripe', .3);
      return `
        ${pt('pt-lb', 111, 106, leg(104, 104, 15, 34, dark))}${pt('pt-la', 52, 104, leg(44, 102, 16, 36, dark))}
        <g class="pt pt-rock" style="transform-origin:100px 100px"><g class="pt pt-head" style="transform-origin:140px 92px">${frill}
        <path d="M140 84 C142 70 150 64 156 62" fill="none" stroke="${shade(a, -30)}" stroke-width="2" opacity=".5"/></g></g>
        <g class="pt pt-rock" style="transform-origin:100px 100px">${on('pt-tail', b.tail[0], on('pt-tail2', b.tail[1]))}${b.body.html}</g>
        ${pt('pt-la', 126, 108, leg(118, 106, 16, 32, c))}${pt('pt-lb', 66, 106, leg(58, 104, 17, 34, c))}${pt('pt-rock', 100, 100, pt('pt-head', 140, 92, browHorns))}
        <g class="pt pt-rock" style="transform-origin:100px 100px"><g class="pt pt-head" style="transform-origin:140px 92px"><path d="M140 82 C146 68 168 66 182 76 C192 84 194 96 186 102 C176 106 160 106 150 102 C142 98 138 90 140 82 Z" fill="${c}"/>
        <path d="M183 87 C191 88 196 96 190 103 C186 102 184 96 183 87 Z" fill="${dark}"/>
        ${noseHorn}
        ${eye(163, 83, 7)}
        ${line('M162 97 C166 100 171 100 175 97', 2.2)}
        ${nostril(184, 86)}${cheek(156, 95)}</g></g>`;
    }

    case 'mammal': {
      // 스밀로돈(검치호랑이): 공룡이 아니라 빙하 시대의 고양이과 동물. 짧은 꼬리, 튼튼한 앞다리, 아래로 긴 송곳니 두 개
      const ear = (x, y) => `<path d="M${x - 8} ${y + 10} C${x - 8} ${y - 2} ${x - 2} ${y - 10} ${x + 4} ${y - 10} C${x + 8} ${y - 4} ${x + 9} ${y + 4} ${x + 7} ${y + 10} Z" fill="${c}"/>
        <path d="M${x - 3} ${y + 7} C${x - 3} ${y} ${x} ${y - 5} ${x + 3} ${y - 5} C${x + 5} ${y - 1} ${x + 5} ${y + 3} ${x + 4} ${y + 7} Z" fill="${shade(a, 10)}" stroke="none"/>`;
      const b = cutBody('M34 88 C35 73 52 66 78 67 C102 69 128 61 146 68 C158 75 160 98 151 106 C140 114 118 110 98 108 C76 110 54 112 44 106 C37 101 33 96 34 88 Z', {}, 'stripe', .3);
      return `
        ${pt('pt-lb', 131, 100, leg(123, 92, 15, 48, dark))}${pt('pt-la', 50, 96, leg(42, 90, 15, 50, dark))}
        ${pt('pt-tail', 40, 82, `<path d="M42 77 C30 72 17 74 12 83 C10 89 17 94 22 90 C27 85 36 87 46 91 Z" fill="${c}"/><path d="M12.6 82 C10 89 17 94 22 90 C21 85 17 82 12.6 82 Z" fill="${dark}" stroke="none"/>`)}
        <g class="pt pt-rock" style="transform-origin:100px 96px">
        ${b.body.html}</g>
        ${pt('pt-la', 146, 98, leg(138, 90, 16, 50, c))}${pt('pt-lb', 66, 96, knee('M52 82 C64 74 82 80 84 94 C85 104 81 110 79 116 L79 137 C79 141 63 141 63 137 L62 118 C52 112 44 92 52 82 Z', 71, 116, c, toes(63, 138.5, 16)))}
        <g class="pt pt-rock" style="transform-origin:100px 96px"><g class="pt pt-head" style="transform-origin:150px 84px">
        ${ear(158, 46)}${ear(176, 44)}
        <path d="M146 74 C144 57 157 48 172 48 C187 48 197 59 195 72 C199 76 199 83 193 87 C185 92 172 92 161 90 C152 88 147 83 146 74 Z" fill="${c}"/>
        <path d="M178 76 C186 72 196 74 197 80 C198 87 190 92 180 90 C174 88 173 80 178 76 Z" fill="${belly}"/>
        <path d="M180 88 C181 98 182 106 186 114 C188 106 188 96 186 88 Z" fill="${CREAM}"/>
        <path d="M188 87 C189 96 190 103 193 110 C195 103 195 94 193 87 Z" fill="${CREAM}"/>
        <path d="M192 74 C195 73 198 75 197 78 C195 80 192 79 192 74 Z" fill="${INK}" stroke="none"/>
        ${fierceEye(170, 66.5, 6.4, shade(c, -20))}
        ${line('M184 84 C186 86 189 86 191 84', 1.8)}
        <g stroke="${shade(c, -30)}" stroke-width="1.6" stroke-linecap="round" opacity=".6" fill="none"><path d="M156 62 l-4 -6"/><path d="M162 58 l-2 -7"/></g>
        ${cheek(166, 80)}</g></g>`;
    }

    case 'stego': {
      const spike = (x, y, h, tilt) => `<path transform="rotate(${tilt} ${x} ${y})" d="M${x - 5} ${y} C${x - 3} ${y - h * 0.5} ${x - 1} ${y - h} ${x} ${y - h} C${x + 1} ${y - h} ${x + 3} ${y - h * 0.5} ${x + 5} ${y} Z"/>`;
      const plate = (x, y, h, tilt) => `<path transform="rotate(${tilt} ${x} ${y})" d="M${x} ${y} C${x - 9} ${y - h * 0.45} ${x - 6} ${y - h} ${x} ${y - h} C${x + 6} ${y - h} ${x + 9} ${y - h * 0.45} ${x} ${y} Z"/>`;
      const b = cutBody('M4 104 C20 100 40 86 60 78 C84 64 116 62 136 76 C148 84 156 92 160 98 C168 95 182 96 186 104 C190 112 180 117 170 115 C160 114 152 112 146 112 C130 118 110 120 90 118 C70 116 54 110 44 106 C30 106 16 106 4 104 Z', { tail: [[46, 95, 180], [28, 101, 180]], head: [[157, 105, 0]] }, 'spot', .3);
      return `
        <g class="pt pt-rock" style="transform-origin:105px 100px">${o.variant === 'kentro'
          // 켄트로사우루스: 앞쪽은 작은 판, 허리부터 꼬리까지 뾰족한 가시
          ? `<g fill="${a}">${plate(116, 68, 24, 10)}${plate(134, 78, 18, 22)}${spike(98, 66, 30, -4)}${spike(78, 72, 28, -14)}${spike(58, 82, 24, -26)}${spike(40, 94, 20, -40)}</g>
             <path d="M120 104 L116 122 L128 108 Z" fill="${CREAM}"/>`
          : `<g fill="${a}">${plate(58, 82, 22, -24)}${plate(76, 72, 30, -14)}${plate(96, 66, 36, -2)}${plate(116, 68, 30, 10)}${plate(134, 78, 22, 22)}</g>
        <g fill="${shade(a, 30)}" stroke="none" opacity=".6"><path d="M96 62 C93 52 94 42 96 36 C98 42 99 52 96 62 Z"/><path d="M76 68 C73 60 74 52 76 48 C78 52 79 60 76 68 Z"/></g>`}</g>
        ${pt('pt-lb', 130, 108, leg(124, 106, 13, 32, dark))}${pt('pt-la', 62, 102, leg(54, 100, 16, 38, dark))}
        <g class="pt pt-rock" style="transform-origin:105px 100px">${on('pt-tail', b.tail[0], pt('pt-tail2', b.tail[1].at[0], b.tail[1].at[1], `<path d="M13 103 L0 86 L21 100 Z M25 101 L18 82 L33 98 Z" fill="${CREAM}"/>${b.tail[1].html}`))}
        ${on('pt-head', b.head[0], `${eye(175, 103.5, 5.8)}
        ${line('M175 111.4 C179 113.6 182 113.4 185 110.6', 2)}
        ${nostril(186, 103)}${cheek(167, 111)}`)}${b.body.html}</g>
        ${pt('pt-la', 143, 110, leg(136, 108, 14, 30, c))}${pt('pt-lb', 76, 104, leg(68, 102, 17, 36, c))}`;
    }

    case 'ankylo': {
      const nodo = o.variant === 'nodo'; // 노도사우루스: 꼬리 곤봉 없이 어깨에 큰 가시
      const b = cutBody('M30 108 C40 80 80 70 110 72 C140 74 156 86 160 100 C166 98 180 98 186 106 C190 116 180 120 168 118 C150 120 130 122 100 122 C70 122 46 118 30 114 Z', { head: [[159, 109, 0]] }, '', .28);
      return `
        ${pt('pt-lb', 129, 114, leg(122, 112, 14, 26, dark))}${pt('pt-la', 57, 112, leg(50, 110, 15, 28, dark))}
        <g class="pt pt-tail" style="transform-origin:36px 111px"><path d="M36 106 C24 106 14 108 8 108 L8 115 C16 117 26 117 38 116 Z" fill="${c}"/>
        ${nodo ? '' : `<path d="M-2 111 C-2 102 8 98 14 102 C20 105 20 117 14 120 C8 124 -2 120 -2 111 Z" fill="${a}"/>`}</g>
        <g class="pt pt-rock" style="transform-origin:105px 105px">${on('pt-head', b.head[0], `${nodo ? '' : ''}<path d="M160 100 L156 88 L167 98 Z M172 99 L175 87 L179 101 Z" fill="${a}"/>
        ${eye(174, 106.5, 5.8)}
        ${line('M172 114.4 C175 116.6 179 116.4 183 113.6', 2)}
        ${nostril(186, 107)}${cheek(166, 114)}`)}${b.body.html}
        <g fill="${CREAM}"><path d="M40 112 L32 120 L46 116 Z"/><path d="M64 118 L58 128 L72 120 Z"/><path d="M96 121 L92 131 L104 122 Z"/><path d="M128 120 L126 130 L136 120 Z"/></g>
        <g fill="${a}" stroke="${shade(a, -40)}" stroke-width="1.2">
          <ellipse cx="56" cy="94" rx="7" ry="5"/><ellipse cx="74" cy="84" rx="8" ry="5.5"/><ellipse cx="96" cy="79" rx="8.5" ry="5.5"/>
          <ellipse cx="118" cy="80" rx="8" ry="5.5"/><ellipse cx="138" cy="88" rx="7" ry="5"/>
          <ellipse cx="66" cy="104" rx="5.5" ry="4"/><ellipse cx="86" cy="97" rx="6" ry="4"/><ellipse cx="108" cy="95" rx="6" ry="4"/><ellipse cx="128" cy="100" rx="5.5" ry="4"/>
        </g></g>
        ${pt('pt-la', 143, 116, leg(136, 114, 15, 24, c))}${pt('pt-lb', 72, 114, leg(64, 112, 16, 26, c))}
        <g class="pt pt-rock" style="transform-origin:105px 105px">${nodo ? `<g fill="${CREAM}"><path d="M146 92 L156 70 L156 96 Z"/><path d="M134 86 L138 64 L146 88 Z"/><path d="M150 104 L166 92 L158 108 Z"/></g>` : ''}</g>`;
    }

    case 'ptero': {
      const wing = (d, x, ang, fill) => split(d, { tail: [[x, 68, ang]] }, { fill, belly: fill, spot: fill, mark: '', bellyShare: 0 });
      const wb = wing('M112 76 C138 58 168 44 197 40 C182 56 170 76 160 94 C144 86 126 84 112 88 Z', 152, 0, shade(a, -14));
      const wf = wing('M96 76 C70 58 40 44 3 40 C18 56 30 76 40 94 C56 86 76 84 96 88 Z', 50, 180, a);
      return `
        <g class="pt pt-fly" style="transform-origin:104px 90px">${pt('pt-wb', 112, 80, on('pt-tipb', wb.tail[0], '<path d="M197 40 C180 52 168 66 160 80" fill="none" stroke="' + shade(a, -50) + '" stroke-width="1.6" opacity=".5"/>') + wb.body.html)}
        ${pt('pt-wf', 96, 80, on('pt-tipf', wf.tail[0], '<path d="M3 40 C20 52 32 66 40 80" fill="none" stroke="' + shade(a, -50) + '" stroke-width="1.6" opacity=".5"/>') + wf.body.html)}
        <path d="M90 82 C90 68 118 68 118 84 C118 98 110 108 104 110 C98 108 90 98 90 82 Z" fill="${c}"/>
        <path d="M96 88 C98 100 102 104 104 106 C108 102 112 96 112 88 C106 92 100 92 96 88 Z" fill="${belly}"/>
        <path d="M100 108 l-4 9 M108 108 l4 9" fill="none" stroke="${dark}" stroke-width="3.4" stroke-linecap="round"/>
        <g class="pt pt-head" style="transform-origin:106px 80px">${o.variant === 'quetzal'
          // 케찰코아틀루스: 머리 위 둥근 볏과 아주 긴 부리
          ? `<path d="M108 62 C104 46 112 34 124 30 C124 42 120 54 116 64 Z" fill="${shade(c, -26)}"/>
        <path d="M98 72 C98 58 118 55 123 66 L190 72 C178 77 140 79 121 80 C108 81 98 81 98 72 Z" fill="${c}"/>
        <path d="M123 73 L186 73" fill="none" stroke="${shade(c, -50)}" stroke-width="1.5" opacity=".6"/>`
          : `<path d="M104 62 C96 50 84 42 70 40 C82 50 92 60 100 70 Z" fill="${shade(c, -26)}"/>
        <path d="M98 72 C98 58 118 55 123 66 L160 71 C152 76 134 78 121 79 C108 81 98 81 98 72 Z" fill="${c}"/>
        <path d="M123 72 L158 72" fill="none" stroke="${shade(c, -50)}" stroke-width="1.5" opacity=".6"/>`}
        ${eye(112, 67, 6)}${cheek(106, 76)}</g></g>`;
    }

    case 'plesio': {
      // 플레시오사우루스: 바다에 사는 목이 긴 친구, 지느러미 네 개
      const b = cutBody('M6 94 C28 90 50 80 76 76 C100 72 124 74 138 80 C146 70 150 56 154 44 C158 30 166 22 178 22 C190 22 197 30 195 38 C193 44 186 46 178 45 C172 46 168 52 166 60 C162 78 156 94 140 104 C120 116 88 118 66 112 C46 106 26 100 6 94 Z', { tail: [[46, 89, 180], [25, 92, 180]], head: [[156, 66, -72], [160, 42, -75]] }, 'spot', .34);
      return `
        <g class="pt pt-fa" style="transform-origin:62px 100px"><path d="M66 104 C54 118 40 126 24 128 C34 118 46 106 58 98 Z" fill="${dark}"/></g>
        <g class="pt pt-fb" style="transform-origin:125px 102px"><path d="M122 104 C128 118 138 128 152 132 C146 120 136 108 128 100 Z" fill="${dark}"/></g>
        <g class="pt pt-rock" style="transform-origin:100px 95px">${on('pt-tail', b.tail[0], on('pt-tail2', b.tail[1]))}
        ${on('pt-head', b.head[0], on('pt-head2', b.head[1], `${line('M179 41 C184 43.6 190 42.6 194.5 39', 2)}
        ${eye(178, 31, 6)}
        ${nostril(192, 31)}${cheek(171, 40)}`))}${b.body.html}</g>
        <g class="pt pt-fb" style="transform-origin:76px 100px"><path d="M82 105 C71 121 56 130 38 134 C46 120 57 107 69 98 C77 92 88 97 82 105 Z" fill="${c}"/></g>
        <g class="pt pt-fa" style="transform-origin:133px 100px"><path d="M126 105 C136 119 150 128 166 132 C159 119 149 107 139 98 C131 92 120 97 126 105 Z" fill="${c}"/></g>`;
    }

    case 'mosa': {
      // 모사사우루스: 바다도마뱀. 길고 힘센 몸, 큰 턱, 물갈퀴 넷, 아래쪽이 긴 꼬리지느러미 (공룡이 아니에요)
      const b = cutBody('M16 82 C36 79 58 68 86 63 C108 60 126 61 140 66 C152 59 170 60 184 67 C194 71 199 77 197 81 C196 84 192 84 188 84 L150 86 C160 91 176 91 189 89 C187 97 172 102 152 101 C138 110 116 114 94 111 C64 107 40 98 16 92 Z',
        { tail: [[66, 87, 180], [34, 88, 180]], head: [[137, 85, 0]], jaw: [153.5, 94, 0] }, 'stripe', .4);
      const fin = (x, y, k, fill) => `<path d="M${x} ${y} C${x + 3 * k} ${y + 15} ${x + 13 * k} ${y + 27} ${x + 31 * k} ${y + 33} C${x + 33 * k} ${y + 22} ${x + 27 * k} ${y + 8} ${x + 18 * k} ${y - 2} C${x + 14 * k} ${y - 9} ${x - 1 * k} ${y - 9} ${x} ${y} Z" fill="${fill}"/>`;
      return `
        ${pt('pt-fb', 78, 100, fin(72, 98, 1, dark))}${pt('pt-fa', 130, 102, fin(122, 101, .95, dark))}
        <g class="pt pt-rock" style="transform-origin:100px 88px">
        ${pt('pt-tail', b.tail[0].at[0], b.tail[0].at[1], `${b.tail[0].html}${pt('pt-tail2', b.tail[1].at[0], b.tail[1].at[1], `
          <path d="M26 81 C19 74 13 65 9 53 C1 66 -1 78 3 87 C-3 99 -2 115 9 130 C12 116 18 104 30 93 Z" fill="${a}"/>
          <path d="M20 82 C14 76 11 70 9 63 M18 90 C11 99 8 108 8 118 M14 87 L4 88" fill="none" stroke="${shade(a, -40)}" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>${b.tail[1].html}`)}`)}
        ${pt('pt-head', b.head[0].at[0], b.head[0].at[1], `${mouth('M148 84 L188 83 L184 91 L149 93 Z', 170, 90)}${on('pt-jaw', b.jaw, `<g fill="#FFFDF4" stroke="none"><path d="M158 91 l2.4 -4 l2.4 4.2 z"/><path d="M168 91.4 l2.4 -4 l2.4 4 z"/><path d="M178 91 l2.2 -3.8 l2.4 3.4 z"/></g>`)}${b.head[0].html}
        <path d="M151 86 L191 83.6" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        <g fill="#FFFDF4" stroke="none"><path d="M155 85.6 q.6 3.6 2.4 5 q1.8 -1.8 2.2 -5.2 z"/><path d="M164 85 q.6 3.6 2.4 5 q1.8 -1.8 2.2 -5.2 z"/><path d="M173 84.6 q.6 3.6 2.4 5 q1.8 -1.8 2.2 -5.2 z"/><path d="M182 84 q.6 3 2.2 4.4 q1.6 -1.6 2 -4.6 z"/></g>
        ${fierceEye(163, 74, 6.8, shade(c, -20))}${ridge(163, 74, 6.8, spot)}
        ${nostril(190, 74)}`)}
        ${b.body.html}
        <path d="M84 64 C90 52 104 47 119 49 C113 54 111 58 112 62 C102 60 92 61 84 64 Z" fill="${a}"/></g>
        ${pt('pt-fa', 72, 100, `<path d="M67 99 C62 112 51 122 33 128 C31 115 39 103 51 94 C59 88 70 90 67 99 Z" fill="${c}"/>`)}${pt('pt-fb', 116, 103, fin(106, 102, 1.05, c))}`;
    }

    default:
      return '';
  }
}

// 파스텔 동화책 색감: 원래 색에 따뜻한 흰색을 살짝 섞어요 (외곽선은 더 진하게 잡아 또렷함 유지)
const pastel = (hex, t) => {
  const n = parseInt(hex.slice(1), 16), w = [255, 250, 242];
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v + (w[i] - v) * t));
  return `#${((ch[0] << 16) | (ch[1] << 8) | ch[2]).toString(16).padStart(6, '0')}`;
};
let paintedSprites = 0;

export function dinoSVG(type, opts = {}) {
  const color = opts.silhouette ? '#3C4A57' : pastel(opts.color || '#7BC67E', 0.2);
  const accent = opts.silhouette ? '#4E5D6B' : pastel(opts.accent || '#FFD23F', 0.14);
  let inner = body(type === 'theropod' && ['raptor', 'galli', 'ovi'].includes(opts.variant) ? 'raptor' : type, color, accent, opts);
  const ink = flat(inner);
  if (opts.silhouette) {
    inner = ink;
    // 못 모은 스티커에는 채색이나 표정을 먼저 보여 주지 않아요.
    inner = inner.replace(/fill="(?!none")[^"]*"/g, 'fill="#3C4A57"')
      .replace(/stroke="(?!none")[^"]*"/g, 'stroke="#3C4A57"');
  }
  // 몸통의 칠만 위에서 아래로 번지게 해요. 외곽선·무늬·관절의 모양은 그대로입니다.
  const wash = opts.silhouette ? '' : `jh-dino-wash-${++paintedSprites}`;
  const paint = wash ? (opts.lite ? plain(inner) : form(inner)).replaceAll(`fill="${color}"`, `fill="url(#${wash})"`) : inner;
  const flip = opts.flip ? ' transform="translate(200 0) scale(-1 1)"' : '';
  const outline = opts.silhouette ? '#2E3A45' : shade(color, -68);
  const ground = ['ptero', 'mosa', 'plesio'].includes(type)
    ? '<ellipse cx="100" cy="144" rx="34" ry="4" fill="#1F2D3A" opacity=".1"/>'
    : '<ellipse cx="96" cy="141" rx="76" ry="6" fill="#1F2D3A" opacity=".14"/>';
  const label = opts.label ? ` aria-label="${opts.label}"` : ' aria-hidden="true"';
  // 종이 여백 → 외곽선 → 채색한 색 조각을 차례로 얹어요.
  // 색 조각마다 종이 그림자(#paper-cut, index.html)가 붙어 종이를 오려 붙인 느낌이 나요.
  // 맨 아래 흰 테두리(dino-cutout)는 가위로 오려 낸 종이 인형의 여백이에요.
  return `<svg class="dino dino--${type}${opts.silhouette ? ' dino--locked' : ''}" viewBox="-4 0 206 150"${opts.par ? ` preserveAspectRatio="${opts.par}"` : ''} role="img"${label}>
    ${wash ? `<defs><linearGradient id="${wash}" gradientUnits="userSpaceOnUse" x1="78" y1="14" x2="112" y2="142">
      <stop offset="0" stop-color="${shade(color, 26)}"/><stop offset=".57" stop-color="${color}"/><stop offset="1" stop-color="${shade(color, -18)}"/>
    </linearGradient></defs>` : ''}
    <g${flip}>${opts.noShadow ? '' : ground}
    <g class="dino-body">
      ${opts.silhouette ? '' : `<g class="dino-cutout" stroke="${PAPER_EDGE}" fill="${PAPER_EDGE}" stroke-width="13" stroke-linejoin="round" aria-hidden="true">${ink.replace(/fill="[^"]*"/g, `fill="${PAPER_EDGE}"`).replace(/stroke="(?!none)[^"]*"/g, `stroke="${PAPER_EDGE}"`)}</g>`}
      <g stroke="${outline}" stroke-width="4" stroke-linejoin="round" aria-hidden="true">${opts.silhouette ? inner : ink}</g>
      <g class="dino-paper">${paint}</g>
    </g></g></svg>`;
}
