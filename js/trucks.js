// 중장비 일러스트(SVG)를 코드로 직접 그립니다. 공룡과 같은 종이 오려 붙이기 스타일(흰 여백 → 외곽선 → 색 조각)이에요.
// 움직이는 부위(굴착기 팔, 덤프 짐칸, 레미콘 통, 크레인 갈고리, 불도저 삽날, 로더 바가지, 지게차 포크, 바퀴)는
// pt 축을 달아 CSS가 따로 움직여요.
// type: excavator | dump | mixer | crane | bulldozer | loader | forklift | roller | pump | grader | tow | ladder

const shade = (hex, amt) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  return `#${((c(n >> 16) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255)).toString(16).padStart(6, '0')}`;
};
const TIRE = '#505863';
const HUB = '#DCD7CA';
const GLASS = '#CDE3E7';
const CREAM = '#FFF3D6';
const PAPER_EDGE = '#FFF7E7';
const pt = (cls, x, y, s) => `<g class="pt ${cls}" style="transform-origin:${x}px ${y}px">${s}</g>`;

// 바퀴: 굴러가는 게 보이도록 볼트 3개를 비대칭으로
const wheel = (cx, cy, r) => pt('vt-wheel', cx, cy, `
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="${TIRE}"/>
  <circle cx="${cx}" cy="${cy}" r="${r * .78}" fill="none" stroke="#ADB1A5" stroke-width="${r * .11}" opacity=".33"/>
  <circle cx="${cx}" cy="${cy}" r="${r * .55}" fill="${HUB}"/>
  <circle cx="${cx - r * .08}" cy="${cy - r * .08}" r="${r * .19}" fill="#FFF1D1" opacity=".8" stroke="none"/>
  <g fill="#798179" stroke="none">${[0, 120, 240].map((a) => {
    const t = (a * Math.PI) / 180;
    return `<circle cx="${(cx + Math.cos(t) * r * 0.32).toFixed(1)}" cy="${(cy + Math.sin(t) * r * 0.32).toFixed(1)}" r="${(r * 0.1).toFixed(1)}"/>`;
  }).join('')}</g>`);
// 무한궤도(캐터필러)
const track = (x1, x2, y, h) => `
  <rect x="${x1}" y="${y}" width="${x2 - x1}" height="${h}" rx="${h / 2}" fill="${TIRE}"/>
  <g stroke="#7A8191" stroke-width="2.4" stroke-linecap="round">${Array.from({ length: Math.floor((x2 - x1 - h) / 10) }, (_, i) =>
    `<path d="M${x1 + h / 2 + 5 + i * 10} ${y + 1.5} v3 M${x1 + h / 2 + 5 + i * 10} ${y + h - 4.5} v3"/>`).join('')}</g>
  ${[x1 + h / 2, (x1 * 2 + x2) / 3 + 4, (x1 + x2 * 2) / 3 - 4, x2 - h / 2].map((cx, i) => wheel(cx, y + h / 2, i === 0 || i === 3 ? h * 0.38 : h * 0.26)).join('')}`;
// 따뜻한 유리 가장자리와 작은 표정. 창문 없는 장비에는 눈을 억지로 붙이지 않아요.
const glass = (d, x, y, gap = 10, r = 2.8) => `<path d="${d}" fill="${GLASS}"/>
  ${x == null ? '' : pt('vt-eyes', x + gap / 2, y, `<g stroke="none">
    ${[x, x + gap].map((cx) => `<ellipse cx="${cx}" cy="${y}" rx="${r}" ry="${r * 1.3}" fill="#3C4A57"/>
      <circle cx="${cx - r * .26}" cy="${y - r * .38}" r="${r * .33}" fill="#FFF9EA"/>`).join('')}
  </g>`)}`;
const shine = (d) => `<path d="${d}" fill="#FFFCED" opacity=".66" stroke="none"/>`;
const sheen = (d) => `<path d="${d}" fill="#FFF1CA" opacity=".34" stroke="none"/>`;
// 경고등(지붕 위 주황 불빛)
const beacon = (x, y) => pt('vt-beacon', x, y, `<path d="M${x - 5} ${y} q0 -8 5 -8 q5 0 5 8 z" fill="#F7B267"/>`);

function body(type, c, a) {
  const dark = shade(c, -40);
  const light = shade(c, 36);
  switch (type) {
    case 'excavator':
      return `
        ${track(18, 132, 112, 28)}
        <rect x="26" y="98" width="100" height="16" rx="5" fill="${shade(a, 10)}"/>
        <path d="M92 100 L92 76 Q92 70 98 70 L124 70 Q130 70 130 76 L130 100 Z" fill="${c}"/>
        <path d="M30 100 L30 62 Q30 52 40 52 L76 52 Q82 52 86 58 L94 72 L94 100 Z" fill="${c}"/>
        ${glass('M40 60 L74 60 Q78 60 80 64 L86 76 L86 88 L40 88 Z', 61, 74, 13)}${shine('M44 64 L56 64 L46 84 L44 84 Z')}
        ${sheen('M34 96 L34 60 Q34 56 40 56 L50 56 Z')}
        ${beacon(52, 52)}
        ${pt('vt-boom', 100, 84, `
          <path d="M94 88 L102 74 L150 34 Q156 30 160 36 L162 44 L108 94 Z" fill="${c}"/>
          ${sheen('M104 78 L148 40 L152 42 L106 84 Z')}
          ${pt('vt-arm', 156, 40, `
            <path d="M150 38 Q156 30 164 36 L186 92 L176 98 Z" fill="${a}"/>
            ${pt('vt-bucket', 181, 95, `
              <path d="M170 92 L192 86 L198 108 Q190 120 172 114 Z" fill="${dark}"/>
              <g fill="${CREAM}"><path d="M176 114 l2 6 l4 -5 z"/><path d="M184 114 l2 6 l4 -6 z"/><path d="M191 110 l3 5 l3 -6 z"/></g>`)}`)}
          <circle cx="156" cy="40" r="4" fill="${CREAM}"/><circle cx="100" cy="84" r="4.5" fill="${CREAM}"/>`)}`;

    case 'dump':
      return `
        <rect x="12" y="102" width="178" height="12" rx="4" fill="${TIRE}"/>
        ${pt('vt-bed', 20, 104, `
          <path d="M14 104 L20 56 Q21 52 26 52 L134 52 Q138 52 138 56 L138 104 Z" fill="${a}"/>
          <g fill="${shade(a, -26)}" stroke="none"><rect x="40" y="58" width="6" height="40" rx="3"/><rect x="72" y="58" width="6" height="40" rx="3"/><rect x="104" y="58" width="6" height="40" rx="3"/></g>
          ${pt('vt-load', 76, 45, `<path d="M26 52 C40 40 70 38 90 44 C104 38 124 42 132 52 Z" fill="#CCAA80"/>
          <g fill="#AD8563" stroke="none"><circle cx="60" cy="46" r="4"/><circle cx="92" cy="47" r="3.5"/><circle cx="114" cy="48" r="3"/></g>
          <path d="M40 48 Q56 42 71 44 M102 45 q8 -1 15 2" fill="none" stroke="#F0CE96" stroke-width="2" opacity=".78" stroke-linecap="round"/>`)}
          ${sheen('M22 60 L132 60 L132 66 L21 66 Z')}`)}
        <path d="M142 104 L142 56 Q142 48 150 48 L170 48 Q178 48 182 56 L194 82 L194 104 Z" fill="${c}"/>
        ${glass('M150 56 L170 56 Q174 56 176 60 L186 82 L150 82 Z', 163, 71)}${shine('M154 60 L162 60 L154 78 Z')}
        <rect x="186" y="90" width="10" height="6" rx="3" fill="#FFE29A"/>
        ${beacon(162, 48)}
        ${wheel(40, 120, 17)}${wheel(76, 120, 17)}${wheel(166, 120, 17)}`;

    case 'mixer':
      return `
        <rect x="12" y="102" width="178" height="12" rx="4" fill="${TIRE}"/>
        <path d="M30 104 L36 88 L46 88 L40 104 Z M110 104 L116 92 L126 92 L120 104 Z" fill="${dark}"/>
        <path d="M16 84 C14 60 40 42 80 44 L124 54 C136 60 136 92 124 98 L80 108 C42 110 18 100 16 84 Z" fill="${a}"/>
        ${pt('vt-stripes', 70, 76, `<g fill="${c}" stroke="none" opacity=".85">
          <path d="M40 50 L54 47 L44 104 L30 102 Z"/><path d="M72 45 L86 45 L78 107 L64 107 Z"/><path d="M104 50 L116 53 L112 102 L100 104 Z"/></g>`)}
        ${sheen('M24 70 C30 56 50 50 80 50 L120 60 C100 58 60 58 24 70 Z')}
        ${pt('vt-spin', 128, 76, `<circle cx="128" cy="76" r="12" fill="${shade(a, -24)}"/><path d="M128 76 m-7 0 a7 7 0 1 1 7 7" fill="none" stroke="${CREAM}" stroke-width="3" stroke-linecap="round"/>`)}
        <path d="M142 104 L142 56 Q142 48 150 48 L170 48 Q178 48 182 56 L194 82 L194 104 Z" fill="${c}"/>
        ${glass('M150 56 L170 56 Q174 56 176 60 L186 82 L150 82 Z', 163, 71)}${shine('M154 60 L162 60 L154 78 Z')}
        <rect x="186" y="90" width="10" height="6" rx="3" fill="#FFE29A"/>
        ${wheel(36, 120, 16)}${wheel(70, 120, 16)}${wheel(166, 120, 16)}`;

    case 'crane':
      return `
        <rect x="10" y="102" width="182" height="12" rx="4" fill="${TIRE}"/>
        <path d="M150 104 L150 70 Q150 64 156 64 L176 64 Q182 64 186 70 L194 86 L194 104 Z" fill="${c}"/>
        ${glass('M156 70 L176 70 L186 88 L156 88 Z', 168, 79, 9, 2.4)}${shine('M160 73 L166 73 L160 85 Z')}
        <rect x="58" y="84" width="56" height="20" rx="5" fill="${c}"/>
        <path d="M60 84 L64 72 L100 72 L104 84 Z" fill="${dark}"/>
        <path d="M74 92 L88 86 L42 6 L30 12 Z" fill="${a}"/>
        <g stroke="${shade(a, -50)}" stroke-width="2" opacity=".5" fill="none"><path d="M78 86 L44 18 M84 86 L38 12 M70 72 L76 72 M62 58 L68 56 M54 44 L60 42 M46 30 L52 28"/></g>
        <circle cx="80" cy="90" r="4.5" fill="${CREAM}"/>
        ${pt('vt-hook', 36, 10, `
          <path d="M36 10 L36 66" stroke="#6E7584" stroke-width="2.4" fill="none"/>
          ${pt('vt-payload', 36, 66, `<rect x="18" y="66" width="36" height="22" rx="4" fill="#E9BF83"/>
          <path d="M22 66 L36 58 L50 66" fill="none" stroke="#6E7584" stroke-width="2"/>
          <path d="M24 72 h24 M24 78 h24" stroke="#CFA166" stroke-width="2"/>
          <path d="M28 68 V86 M44 68 V86" stroke="#F6DCAD" stroke-width="2" opacity=".68"/>`)}`)}
        ${beacon(166, 64)}
        ${wheel(34, 120, 14)}${wheel(66, 120, 14)}${wheel(120, 120, 14)}${wheel(170, 120, 14)}`;

    case 'bulldozer':
      return `
        ${track(24, 146, 110, 30)}
        <path d="M36 112 L36 74 Q36 66 44 66 L96 66 L96 112 Z" fill="${c}"/>
        <path d="M90 112 L90 52 Q90 44 98 44 L128 44 Q136 44 136 52 L136 112 Z" fill="${c}"/>
        ${glass('M98 52 L128 52 L128 76 L98 76 Z', 111, 65, 10, 2.5)}${shine('M101 55 L108 55 L101 72 Z')}
        <path d="M54 66 L54 44 Q54 40 58 40 L62 40 Q66 40 66 44 L66 66 Z" fill="${dark}"/>
        <g fill="${dark}" stroke="none"><rect x="44" y="76" width="40" height="4" rx="2"/><rect x="44" y="86" width="40" height="4" rx="2"/></g>
        ${sheen('M40 72 L40 70 Q40 68 44 68 L92 68 L92 74 Z')}
        ${beacon(112, 44)}
        ${pt('vt-blade', 140, 100, `
          <path d="M132 92 L156 96 L156 104 L132 104 Z" fill="${dark}"/>
          <path d="M184 68 Q164 100 180 140 L164 140 Q144 104 168 68 Z" fill="${a}"/>
          ${sheen('M180 74 L172 72 Q156 98 166 130 L172 130 Q162 100 180 74 Z')}`)}`;

    case 'loader':
      return `
        <path d="M12 110 L12 78 Q12 70 20 70 L70 70 L70 110 Z" fill="${c}"/>
        <g fill="${dark}" stroke="none"><rect x="22" y="80" width="38" height="4" rx="2"/><rect x="22" y="90" width="38" height="4" rx="2"/></g>
        <path d="M64 112 L64 40 Q64 32 72 32 L104 32 Q112 32 112 40 L112 112 Z" fill="${c}"/>
        ${glass('M72 40 L104 40 L104 72 L72 72 Z', 85, 56, 11)}${shine('M75 43 L83 43 L75 66 Z')}
        <rect x="104" y="96" width="26" height="14" rx="4" fill="${dark}"/>
        ${beacon(88, 32)}
        ${pt('vt-lift', 114, 84, `
          <path d="M108 80 L166 96 L164 106 L108 92 Z" fill="${dark}"/>
          ${pt('vt-scoop', 168, 102, `
            <path d="M156 80 L190 76 Q196 76 196 82 L196 118 L160 120 Z" fill="${a}"/>
            <g fill="${CREAM}"><path d="M166 120 l2 6 l4 -6 z"/><path d="M176 120 l2 6 l4 -6 z"/><path d="M186 119 l2 6 l4 -6 z"/></g>`)}
          <circle cx="114" cy="86" r="4.5" fill="${CREAM}"/>`)}
        ${wheel(40, 116, 22)}${wheel(124, 116, 22)}`;

    case 'forklift':
      return `
        <path d="M20 122 L20 90 Q20 78 32 76 L60 76 L60 122 Z" fill="${dark}"/>
        <path d="M44 122 L44 82 Q44 76 50 76 L136 76 L136 122 Z" fill="${c}"/>
        <path d="M66 76 L66 30 M126 76 L126 30" stroke="${TIRE}" stroke-width="5" stroke-linecap="round"/>
        <rect x="60" y="24" width="74" height="8" rx="4" fill="${TIRE}"/>
        <path d="M80 76 L80 58 Q80 54 84 54 L96 54" fill="none" stroke="${shade(a, -20)}" stroke-width="6" stroke-linecap="round"/>
        ${sheen('M48 84 L48 82 Q48 80 52 80 L132 80 L132 86 Z')}
        ${beacon(96, 24)}
        <rect x="140" y="26" width="8" height="106" rx="3" fill="${TIRE}"/>
        ${pt('vt-fork', 150, 120, `
          <rect x="146" y="92" width="10" height="38" rx="3" fill="${shade(TIRE, 20)}"/>
          <path d="M152 126 L198 126 L198 132 L152 132 Z" fill="${shade(TIRE, 20)}"/>
          ${pt('vt-payload', 175, 126, `<rect x="156" y="94" width="38" height="32" rx="3" fill="#E9C48E"/>
          <path d="M156 106 h38" stroke="#D3A66A" stroke-width="3"/>
          <rect x="170" y="94" width="10" height="12" fill="${a}" stroke="none" opacity=".8"/>
          <path d="M161 113 h15 m-15 5 h10" stroke="#F7DFAC" stroke-width="2" opacity=".86" stroke-linecap="round"/>`)}`)}
        ${wheel(50, 124, 14)}${wheel(122, 124, 14)}`;

    case 'roller':
      return `
        <path d="M18 106 L18 72 Q18 64 26 64 L118 64 L118 106 Z" fill="${c}"/>
        <path d="M44 64 L44 28 M104 64 L104 28" stroke="${TIRE}" stroke-width="5" stroke-linecap="round"/>
        <rect x="38" y="22" width="74" height="8" rx="4" fill="${a}"/>
        <path d="M62 64 L62 50 Q62 46 66 46 L76 46" fill="none" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>
        <g fill="${dark}" stroke="none"><rect x="24" y="76" width="30" height="4" rx="2"/><rect x="24" y="86" width="30" height="4" rx="2"/></g>
        ${sheen('M22 72 L22 70 Q22 68 26 68 L114 68 L114 74 Z')}
        ${beacon(76, 22)}
        <path d="M112 84 L150 84 L150 96 L112 100 Z" fill="${dark}"/>
        ${pt('vt-wheel', 150, 108, `
          <circle cx="150" cy="108" r="31" fill="${a}"/>
          <circle cx="150" cy="108" r="12" fill="${HUB}"/>
          <g stroke="${shade(a, -30)}" stroke-width="3" stroke-linecap="round"><path d="M150 82 v10 M150 124 v10 M124 108 h10 M166 108 h10"/></g>`)}
        ${wheel(44, 116, 22)}`;

    case 'pump':
      return `
        <rect x="10" y="102" width="182" height="12" rx="4" fill="${TIRE}"/>
        <path d="M18 104 L18 82 Q18 76 24 76 L136 76 L136 104 Z" fill="${dark}"/>
        <path d="M24 104 L16 120 M120 104 L130 120" stroke="${TIRE}" stroke-width="5" stroke-linecap="round"/>
        <rect x="46" y="66" width="28" height="14" rx="4" fill="${c}"/>
        <path d="M142 104 L142 56 Q142 48 150 48 L170 48 Q178 48 182 56 L194 82 L194 104 Z" fill="${c}"/>
        ${glass('M150 56 L170 56 Q174 56 176 60 L186 82 L150 82 Z', 163, 71)}${shine('M154 60 L162 60 L154 78 Z')}
        <rect x="186" y="90" width="10" height="6" rx="3" fill="#FFE29A"/>
        ${beacon(162, 48)}
        ${pt('vt-boom', 60, 72, `
          <path d="M54 76 L64 66 L138 14 L146 24 Z" fill="${c}"/>
          ${sheen('M64 68 L136 18 L139 21 L66 71 Z')}
          ${pt('vt-arm', 140, 18, `
            <path d="M142 12 L144 24 L40 26 L38 14 Z" fill="${a}"/>
            <path d="M40 20 h100" stroke="${shade(a, -30)}" stroke-width="2" opacity=".6"/>
            ${pt('vt-pump', 40, 24, `<path d="M40 24 Q32 40 40 58" fill="none" stroke="${TIRE}" stroke-width="5" stroke-linecap="round"/>
            <path d="M38 35 q-2 8 .5 16" fill="none" stroke="#A5A79A" stroke-width="1.6" opacity=".8" stroke-linecap="round"/>`)}
            <circle cx="140" cy="18" r="4" fill="${CREAM}"/>`)}
          <circle cx="60" cy="72" r="4.5" fill="${CREAM}"/>`)}
        ${wheel(36, 120, 15)}${wheel(70, 120, 15)}${wheel(166, 120, 15)}`;

    case 'grader':
      return `
        <path d="M12 112 L12 76 Q12 68 20 68 L64 68 L64 112 Z" fill="${c}"/>
        <g fill="${dark}" stroke="none"><rect x="20" y="78" width="36" height="4" rx="2"/><rect x="20" y="88" width="36" height="4" rx="2"/></g>
        <path d="M58 108 L58 36 Q58 28 66 28 L94 28 Q102 28 102 36 L102 108 Z" fill="${c}"/>
        ${glass('M66 36 L94 36 L94 66 L66 66 Z', 78, 53, 9, 2.5)}${shine('M69 39 L76 39 L69 62 Z')}
        <path d="M100 82 Q140 64 184 86 L184 98 Q140 78 100 96 Z" fill="${c}"/>
        ${sheen('M104 86 Q140 70 180 88 L180 90 Q140 74 104 90 Z')}
        <rect x="174" y="84" width="16" height="12" rx="3" fill="${c}"/>
        ${beacon(80, 28)}
        ${pt('vt-blade', 124, 100, `
          <path d="M120 90 L128 90 L128 104 L120 104 Z" fill="${dark}"/>
          <path d="M98 104 Q124 98 152 106 L150 118 Q124 110 100 116 Z" fill="${a}"/>`)}
        ${wheel(28, 120, 16)}${wheel(60, 120, 16)}${wheel(178, 120, 16)}`;

    case 'tow':
      return `
        <rect x="12" y="102" width="178" height="12" rx="4" fill="${TIRE}"/>
        <path d="M30 104 L30 84 Q30 78 36 78 L138 78 L138 104 Z" fill="${dark}"/>
        <path d="M44 90 h80" stroke="${shade(c, -60)}" stroke-width="3" opacity=".4"/>
        <path d="M142 104 L142 56 Q142 48 150 48 L170 48 Q178 48 182 56 L194 82 L194 104 Z" fill="${c}"/>
        ${glass('M150 56 L170 56 Q174 56 176 60 L186 82 L150 82 Z', 163, 71)}${shine('M154 60 L162 60 L154 78 Z')}
        <rect x="186" y="90" width="10" height="6" rx="3" fill="#FFE29A"/>
        ${beacon(162, 48)}
        ${pt('vt-boom', 62, 80, `
          <path d="M56 84 L66 76 L24 30 L14 38 Z" fill="${a}"/>
          ${sheen('M60 78 L24 36 L22 38 L58 80 Z')}
          ${pt('vt-hook', 18, 34, `
            <path d="M18 34 L18 72" stroke="#6E7584" stroke-width="2.6" fill="none"/>
            <path d="M18 72 q0 10 8 10 q6 0 6 -6" fill="none" stroke="${shade(a, -40)}" stroke-width="4" stroke-linecap="round"/>`)}
          <circle cx="62" cy="80" r="4.5" fill="${CREAM}"/>`)}
        ${wheel(46, 120, 16)}${wheel(80, 120, 16)}${wheel(166, 120, 16)}`;

    case 'ladder':
      return `
        <rect x="10" y="102" width="182" height="12" rx="4" fill="${TIRE}"/>
        <path d="M16 104 L16 84 Q16 78 22 78 L138 78 L138 104 Z" fill="${dark}"/>
        <rect x="30" y="70" width="34" height="10" rx="4" fill="${c}"/>
        <path d="M142 104 L142 56 Q142 48 150 48 L170 48 Q178 48 182 56 L194 82 L194 104 Z" fill="${c}"/>
        ${glass('M150 56 L170 56 Q174 56 176 60 L186 82 L150 82 Z', 163, 71)}${shine('M154 60 L162 60 L154 78 Z')}
        <rect x="186" y="90" width="10" height="6" rx="3" fill="#FFE29A"/>
        ${beacon(162, 48)}
        ${pt('vt-lift', 46, 72, `
          <path d="M40 66 L174 33 L180 44 L44 78 Z" fill="${a}"/>
          ${pt('vt-ladder', 46, 72, `<path d="M50 66 L176 32 L179 40 L52 74 Z" fill="${shade(a, 18)}"/>
          <g stroke="${shade(a, -50)}" stroke-width="2.4" opacity=".55">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const x = 58 + i * 15, y = 70 - i * 3.75;
            return `<path d="M${x} ${y - 3} L${x + 2.5} ${y + 7}"/>`;
          }).join('')}</g>
          <rect x="170" y="20" width="26" height="18" rx="4" fill="${shade(c, -20)}"/>
          <path d="M172 26 h22" stroke="${CREAM}" stroke-width="2.5"/>`)}
          <circle cx="46" cy="72" r="4.5" fill="${CREAM}"/>`)}
        ${wheel(36, 120, 15)}${wheel(70, 120, 15)}${wheel(166, 120, 15)}`;

    default:
      return '';
  }
}

// 파스텔 동화책 색감(공룡과 같은 방식)
const pastel = (hex, t) => {
  const n = parseInt(hex.slice(1), 16), w = [255, 250, 242];
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v + (w[i] - v) * t));
  return `#${((ch[0] << 16) | (ch[1] << 8) | ch[2]).toString(16).padStart(6, '0')}`;
};

let paintedSprites = 0;

export function vehicleSVG(type, opts = {}) {
  const color = opts.silhouette ? '#3C4A57' : pastel(opts.color || '#F2B84B', 0.15);
  const accent = opts.silhouette ? '#4E5D6B' : pastel(opts.accent || '#5B6B7A', 0.1);
  let inner = body(type, color, accent);
  // 아직 못 모은 스티커: 그림자처럼 한 가지 색
  if (opts.silhouette) inner = inner.replace(/fill="(?!none)[^"]*"/g, 'fill="#3C4A57"').replace(/stroke="(?!none)[^"]*"/g, 'stroke="#3C4A57"');
  const wash = opts.silhouette ? '' : `jh-truck-wash-${++paintedSprites}`;
  const paint = wash ? inner.replaceAll(`fill="${color}"`, `fill="url(#${wash})"`) : inner;
  const outline = opts.silhouette ? '#2E3A45' : shade(color, -73);
  const label = opts.label ? ` aria-label="${opts.label}"` : ' aria-hidden="true"';
  const flip = opts.flip ? ' transform="translate(200 0) scale(-1 1)"' : '';
  return `<svg class="dino truck truck--${type}" viewBox="-4 0 206 150"${opts.par ? ` preserveAspectRatio="${opts.par}"` : ''} role="img"${label}>
    ${wash ? `<defs><linearGradient id="${wash}" x1="13%" y1="7%" x2="81%" y2="100%">
      <stop offset="0" stop-color="${shade(color, 27)}"/><stop offset=".52" stop-color="${color}"/><stop offset="1" stop-color="${shade(color, -19)}"/>
    </linearGradient></defs>` : ''}
    <g${flip}>${opts.noShadow ? '' : '<ellipse cx="100" cy="142" rx="86" ry="5" fill="#1F2D3A" opacity=".13"/>'}
    <g class="dino-body truck-body">
      <g class="dino-cutout" stroke="${PAPER_EDGE}" fill="${PAPER_EDGE}" stroke-width="13" stroke-linejoin="round" aria-hidden="true">${inner.replace(/fill="[^"]*"/g, `fill="${PAPER_EDGE}"`).replace(/stroke="(?!none)[^"]*"/g, `stroke="${PAPER_EDGE}"`)}</g>
      <g stroke="${outline}" stroke-width="4" stroke-linejoin="round" aria-hidden="true">${inner}</g>
      <g class="dino-paper">${paint}</g>
    </g></g></svg>`;
}
