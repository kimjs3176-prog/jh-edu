// 중장비 일러스트(SVG)를 코드로 직접 그립니다. 공룡과 같은 종이 오려 붙이기 스타일(흰 여백 → 외곽선 → 색 조각)이에요.
// 움직이는 부위(굴착기 팔, 덤프 짐칸, 레미콘 통, 크레인 갈고리, 불도저 삽날, 로더 바가지, 지게차 포크, 바퀴)는
// pt 축을 달아 CSS가 따로 움직여요.
// 유압 실린더(rod), 전조등·거울·문손잡이, 바퀴 홈처럼 진짜 장비에 있는 것만 더해요. 빛과 그늘은 js/paper.js가 윤곽을 따라 얹어요.
// type: excavator | dump | mixer | crane | bulldozer | loader | forklift | roller | pump | grader | tow | ladder | piledriver | lift

import { form, flat, plain } from './paper.js';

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

// 바퀴: 굴러가는 게 보이도록 볼트를 비대칭으로, 가장자리에는 고무 홈
const wheel = (cx, cy, r) => pt('vt-wheel', cx, cy, `
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="${TIRE}"/>
  <circle cx="${cx}" cy="${cy}" r="${(r * .91).toFixed(1)}" fill="none" stroke="#2F3742" stroke-width="${(r * .16).toFixed(1)}" stroke-dasharray="${(r * .19).toFixed(2)} ${(r * .215).toFixed(2)}" opacity=".55"/>
  <circle cx="${cx}" cy="${cy}" r="${(r * .7).toFixed(1)}" fill="none" stroke="#C3C8C2" stroke-width="${(r * .06).toFixed(1)}" opacity=".4"/>
  <circle cx="${cx}" cy="${cy}" r="${(r * .57).toFixed(1)}" fill="${HUB}"/>
  <circle cx="${cx}" cy="${cy}" r="${(r * .43).toFixed(1)}" fill="#BDBBB1" stroke="none"/>
  <circle cx="${cx}" cy="${cy}" r="${(r * .19).toFixed(1)}" fill="#F6EFDC" stroke="none"/>
  <g fill="#6E766F" stroke="none">${[0, 72, 144, 216, 288].map((a, i) => {
    const t = (a * Math.PI) / 180;
    return `<circle cx="${(cx + Math.cos(t) * r * 0.32).toFixed(1)}" cy="${(cy + Math.sin(t) * r * 0.32).toFixed(1)}" r="${(r * (i ? .075 : .115)).toFixed(1)}"/>`;
  }).join('')}</g>`)
  // 위에서 비치는 빛은 바퀴와 함께 돌지 않아요
  + `<path d="M${cx - r * .72} ${cy - r * .38} A${r * .82} ${r * .82} 0 0 1 ${cx + r * .3} ${cy - r * .76}" fill="none" stroke="#FFF" stroke-width="${(r * .1).toFixed(1)}" stroke-linecap="round" opacity=".3"/>`;
// 무한궤도(캐터필러)
const track = (x1, x2, y, h) => `
  <rect x="${x1}" y="${y}" width="${x2 - x1}" height="${h}" rx="${h / 2}" fill="${TIRE}"/>
  <rect x="${x1 + 3}" y="${y + 3}" width="${x2 - x1 - 6}" height="${h - 6}" rx="${h / 2 - 3}" fill="none" stroke="#2F3742" stroke-width="4.6" stroke-dasharray="4 3.6" opacity=".6"/>
  <rect x="${x1 + h * .34}" y="${y + h * .3}" width="${x2 - x1 - h * .68}" height="${h * .4}" rx="${h * .2}" fill="#6B7480" stroke="none"/>
  ${[x1 + h / 2, (x1 * 2 + x2) / 3 + 4, (x1 + x2 * 2) / 3 - 4, x2 - h / 2].map((cx, i) => wheel(cx, y + h / 2, i === 0 || i === 3 ? h * 0.36 : h * 0.24)).join('')}`;
// 따뜻한 유리 가장자리와 작은 표정. 창문 없는 장비에는 눈을 억지로 붙이지 않아요.
const glass = (d, x, y, gap = 10, r = 2.8) => `<path d="${d}" fill="${GLASS}"/>
  ${x == null ? '' : pt('vt-eyes', x + gap / 2, y, `<g stroke="none">
    ${[x, x + gap].map((cx) => `<ellipse cx="${cx}" cy="${y}" rx="${r * 1.12}" ry="${r * 1.42}" fill="#33414E"/>
      <circle cx="${cx - r * .3}" cy="${y - r * .45}" r="${r * .4}" fill="#FFF9EA"/><circle cx="${cx + r * .35}" cy="${y + r * .55}" r="${r * .2}" fill="#FFF9EA" opacity=".8"/>`).join('')}
  </g>`)}`;
const shine = (d) => `<path d="${d}" fill="#FFFCED" opacity=".66" stroke="none"/>`;
// 경고등(지붕 위 주황 불빛)
const beacon = (x, y) => `<rect x="${x - 7}" y="${y - 2.5}" width="14" height="4" rx="1.6" fill="#7B6A55"/>` + pt('vt-beacon', x, y, `<path d="M${x - 5} ${y - 2} q0 -8 5 -8 q5 0 5 8 z" fill="#F79B4B"/><path d="M${x - 2.4} ${y - 4} q0 -4 2 -4.4" fill="none" stroke="#FFE9C4" stroke-width="1.6" stroke-linecap="round"/>`);
// 핀(관절 볼트)
const pin = (x, y, r = 4.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${CREAM}"/><circle cx="${x}" cy="${y}" r="${r * .42}" fill="#8A8F8C" stroke="none"/>`;
// 유압 실린더: 굵은 통과 반짝이는 막대. 끝이 팔 뒤로 숨어서 팔이 움직여도 떨어져 보이지 않아요
const rod = (x1, y1, x2, y2, w = 7) => pt('vt-rod', x1, y1, `<path d="M${x1} ${y1} L${x2} ${y2}" fill="none" stroke="#D5DADB" stroke-width="${w * .55}" stroke-linecap="round"/><path d="M${x1} ${y1} L${x1 + (x2 - x1) * .55} ${y1 + (y2 - y1) * .55}" fill="none" stroke="#66707C" stroke-width="${w}" stroke-linecap="round"/>`);
// 노랑·검정 안전 줄무늬
const hazard = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="#FFD66B"/><path d="${Array.from({ length: Math.floor(w / 9) }, (_, i) => `M${x + 2 + i * 9} ${y + h} l4 ${-h} h4 l-4 ${h} z`).join('')}" fill="#4A4F57" stroke="none"/>`;
const vents = (x, y, w, n, fill) => `<g fill="${fill}" stroke="none">${Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * 7}" width="${w}" height="3.6" rx="1.8"/>`).join('')}</g>`;
// 일할 때 배기관에서 나오는 뭉게뭉게 연기 (평소에는 안 보여요)
const puff = (x, y) => `<g opacity="0" class="vt-puff-hold">${[0, 1, 2].map((i) => pt(`vt-puff vt-puff-${i}`, x, y, `<path d="M${x - 6} ${y} a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 Z" fill="#F4EFE6" stroke="none"/>`)).join('')}</g>`;
// 도로를 달리는 트럭의 앞머리: 문, 손잡이, 거울, 전조등, 범퍼
const cab = (c) => `
  <path d="M142 104 L142 56 Q142 48 150 48 L170 48 Q178 48 182 56 L194 82 L194 104 Z" fill="${c}"/>
  ${glass('M150 56 L170 56 Q174 56 176 60 L186 82 L150 82 Z', 162, 70.5, 11, 3)}${shine('M154 59 L160 59 L153 74 L153 62 Z')}
  <path d="M147.5 86 V100 M147.5 87 H176 Q178.5 87 178.5 90 V100" fill="none" stroke="${shade(c, -44)}" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>
  <rect x="151" y="91" width="9" height="3.4" rx="1.7" fill="${shade(c, -50)}" stroke="none"/>
  <path d="M179 58 L186 56" fill="none" stroke="#5B636E" stroke-width="2.4" stroke-linecap="round"/><rect x="184" y="52" width="5.6" height="13" rx="2.6" fill="#5B636E"/>
  <rect x="184" y="99" width="14" height="9" rx="3" fill="#C9CCC8"/>
  <circle cx="190.5" cy="91.5" r="4.6" fill="#FFE8A8"/><circle cx="189.4" cy="90.2" r="1.7" fill="#FFFDF2" stroke="none"/>`;
const chassis = (x, w) => `<rect x="${x}" y="102" width="${w}" height="12" rx="4" fill="${TIRE}"/><rect x="${x + 3}" y="104.5" width="5" height="6" rx="1.6" fill="#EE7A62" stroke="none"/><rect x="98" y="110" width="26" height="12" rx="4" fill="#7B8490"/><path d="M104 113 v6 M110 113 v6 M116 113 v6" stroke="#59626D" stroke-width="1.6"/>`;

function body(type, c, a) {
  const dark = shade(c, -40);
  const light = shade(c, 36);
  switch (type) {
    case 'excavator':
      return `
        ${track(18, 132, 112, 28)}
        <rect x="26" y="98" width="100" height="16" rx="5" fill="${shade(a, 10)}"/>
        ${hazard(30, 103, 90, 6)}
        <path d="M92 100 L92 76 Q92 70 98 70 L124 70 Q130 70 130 76 L130 100 Z" fill="${c}"/>
        <path d="M30 100 L30 62 Q30 52 40 52 L76 52 Q82 52 86 58 L94 72 L94 100 Z" fill="${c}"/>
        ${glass('M40 60 L74 60 Q78 60 80 64 L86 76 L86 88 L40 88 Z', 61, 74, 13)}${shine('M44 64 L56 64 L46 84 L44 84 Z')}
        
        ${vents(98, 78, 24, 3, dark)}
        <path d="M34 93 H90" fill="none" stroke="${shade(c, -44)}" stroke-width="1.6" opacity=".6"/>
        ${beacon(52, 52)}
        ${rod(112, 98, 140, 48, 8)}
        ${pt('vt-boom', 100, 84, `
          <path d="M94 88 L102 74 L150 34 Q156 30 160 36 L162 44 L108 94 Z" fill="${c}"/>
          <path d="M116 58 L148 32" fill="none" stroke="#66707C" stroke-width="6" stroke-linecap="round"/><path d="M138 40 L152 29" fill="none" stroke="#D5DADB" stroke-width="3.4" stroke-linecap="round"/>
          ${pt('vt-arm', 156, 40, `
            <path d="M150 38 Q156 30 164 36 L186 92 L176 98 Z" fill="${a}"/>
            <path d="M167 46 L178 74" fill="none" stroke="#66707C" stroke-width="5" stroke-linecap="round"/><path d="M174 64 L183 86" fill="none" stroke="#D5DADB" stroke-width="3" stroke-linecap="round"/>
            ${pt('vt-bucket', 181, 95, `
              <path d="M170 92 L192 86 L198 108 Q190 120 172 114 Z" fill="${dark}"/><path d="M175 98 L192 93" fill="none" stroke="${shade(c, -70)}" stroke-width="2" opacity=".6"/>
              <g fill="${CREAM}"><path d="M176 114 l2 6 l4 -5 z"/><path d="M184 114 l2 6 l4 -6 z"/><path d="M191 110 l3 5 l3 -6 z"/></g>`)}`)}
          ${pin(156, 40, 4)}${pin(100, 84, 4.5)}`)}`;

    case 'dump':
      return `
        ${chassis(12, 178)}
        ${rod(96, 104, 104, 72, 9)}
        ${pt('vt-bed', 20, 104, `
          ${pt('vt-gate', 20, 54, `<path d="M13 104 L18 54 L25 54 L21 104 Z" fill="${shade(a, -34)}"/>`)}
          <path d="M18 104 L20 56 Q21 52 26 52 L134 52 Q138 52 138 56 L138 104 Z" fill="${a}"/>
          <g fill="${shade(a, -26)}" stroke="none"><rect x="40" y="58" width="6" height="40" rx="3"/><rect x="72" y="58" width="6" height="40" rx="3"/><rect x="104" y="58" width="6" height="40" rx="3"/></g>
          ${hazard(24, 95, 108, 6)}
          ${pt('vt-load', 76, 45, `<path d="M26 52 C40 40 70 38 90 44 C104 38 124 42 132 52 Z" fill="#CCAA80"/>
          <g fill="#AD8563" stroke="none"><circle cx="60" cy="46" r="4"/><circle cx="92" cy="47" r="3.5"/><circle cx="114" cy="48" r="3"/></g>
          <path d="M40 48 Q56 42 71 44 M102 45 q8 -1 15 2" fill="none" stroke="#F0CE96" stroke-width="2" opacity=".78" stroke-linecap="round"/>`)}
          <rect x="19" y="50" width="121" height="6" rx="3" fill="${shade(a, 22)}"/>`)}
        ${cab(c)}
        ${beacon(162, 48)}
        ${wheel(40, 120, 17)}${wheel(76, 120, 17)}${wheel(166, 120, 17)}`;

    case 'mixer':
      return `
        ${chassis(12, 178)}
        ${pt('vt-chute', 20, 84, `<path d="M14 80 L26 84 L10 118 L0 114 Z" fill="#AEB5B8"/><path d="M17 88 L6 112" fill="none" stroke="#7F888E" stroke-width="2"/>`)}
        <path d="M30 104 L36 88 L46 88 L40 104 Z M110 104 L116 92 L126 92 L120 104 Z" fill="${dark}"/>
        <path d="M10 66 L30 62 L26 82 L18 82 Z" fill="${dark}"/>
        <path d="M16 84 C14 60 40 42 80 44 L124 54 C136 60 136 92 124 98 L80 108 C42 110 18 100 16 84 Z" fill="${a}"/>
        <path d="M44 47 Q38 76 46 105 M112 51 Q118 74 112 101" fill="none" stroke="${shade(a, -36)}" stroke-width="2.4" opacity=".6"/>
        ${pt('vt-stripes', 70, 76, `<g fill="${c}" stroke="none" opacity=".85">
          <path d="M40 50 L54 47 L44 104 L30 102 Z"/><path d="M72 45 L86 45 L78 107 L64 107 Z"/><path d="M104 50 L116 53 L112 102 L100 104 Z"/></g>`)}
        
        ${pt('vt-spin', 128, 76, `<circle cx="128" cy="76" r="12" fill="${shade(a, -24)}"/><path d="M128 76 m-7 0 a7 7 0 1 1 7 7" fill="none" stroke="${CREAM}" stroke-width="3" stroke-linecap="round"/>`)}
        ${cab(c)}
        ${wheel(36, 120, 16)}${wheel(70, 120, 16)}${wheel(166, 120, 16)}`;

    case 'crane':
      return `
        ${chassis(10, 182)}
        <path d="M150 104 L150 70 Q150 64 156 64 L176 64 Q182 64 186 70 L194 86 L194 104 Z" fill="${c}"/>
        ${glass('M156 70 L176 70 L186 88 L156 88 Z', 168, 79, 9, 2.4)}${shine('M160 73 L166 73 L160 85 Z')}
        <rect x="58" y="84" width="56" height="20" rx="5" fill="${c}"/>
        <path d="M60 84 L64 72 L100 72 L104 84 Z" fill="${dark}"/>
        ${vents(94, 88, 14, 2, dark)}${hazard(62, 99, 48, 4)}
        <path d="M22 108 L16 128 M136 108 L142 128" fill="none" stroke="#66707C" stroke-width="5" stroke-linecap="round"/><path d="M10 130 h12 M136 130 h12" stroke="${TIRE}" stroke-width="5" stroke-linecap="round"/>
        ${rod(102, 88, 66, 44, 8)}
        ${pt('vt-jib', 80, 90, `<path d="M74 92 L88 86 L42 6 L30 12 Z" fill="${a}"/>
        <path d="M70 80 L78 74 L64 68 L70 60 L56 56 L62 47 L49 43 L55 34 L42 30 L48 21 L36 17" fill="none" stroke="${shade(a, -50)}" stroke-width="2.2" stroke-linejoin="round" opacity=".6"/>
        <circle cx="36" cy="10" r="5" fill="#66707C"/>
        ${pt('vt-hook', 36, 10, `
          <path d="M36 10 L36 66" stroke="#6E7584" stroke-width="2.4" fill="none"/>
          ${pt('vt-payload', 36, 66, `<rect x="18" y="66" width="36" height="22" rx="4" fill="#E9BF83"/>
          <path d="M22 66 L36 58 L50 66" fill="none" stroke="#6E7584" stroke-width="2"/>
          <path d="M24 72 h24 M24 78 h24" stroke="#CFA166" stroke-width="2"/>
          <path d="M28 68 V86 M44 68 V86" stroke="#F6DCAD" stroke-width="2" opacity=".68"/>`)}`)}
        ${pin(80, 90, 4.5)}`)}
        <path d="M161 92 h20 v10" fill="none" stroke="${dark}" stroke-width="1.6" opacity=".7"/><circle cx="190" cy="95" r="4" fill="#FFE8A8"/>
        ${beacon(166, 64)}
        ${wheel(34, 120, 14)}${wheel(66, 120, 14)}${wheel(120, 120, 14)}${wheel(170, 120, 14)}`;

    case 'bulldozer':
      return `
        ${track(24, 146, 110, 30)}
        <path d="M36 112 L36 74 Q36 66 44 66 L96 66 L96 112 Z" fill="${c}"/>
        <path d="M90 112 L90 52 Q90 44 98 44 L128 44 Q136 44 136 52 L136 112 Z" fill="${c}"/>
        ${glass('M98 52 L128 52 L128 76 L98 76 Z', 111, 65, 10, 2.5)}${shine('M101 55 L108 55 L101 72 Z')}
        <path d="M54 66 L54 44 Q54 40 58 40 L62 40 Q66 40 66 44 L66 66 Z" fill="${dark}"/><rect x="51" y="38" width="18" height="6" rx="3" fill="#66707C"/>${puff(60, 34)}
        <g fill="${dark}" stroke="none"><rect x="44" y="76" width="40" height="4" rx="2"/><rect x="44" y="86" width="40" height="4" rx="2"/></g>
        
        <path d="M95 82 H131 M95 82 V108 M131 82 V108" fill="none" stroke="${shade(c, -44)}" stroke-width="1.6" opacity=".65"/><rect x="99" y="87" width="9" height="3.4" rx="1.7" fill="${dark}" stroke="none"/>
        ${hazard(40, 101, 46, 6)}
        ${rod(126, 90, 164, 88, 8)}
        ${beacon(112, 44)}
        ${pt('vt-blade', 140, 100, `
          <path d="M132 92 L156 96 L156 104 L132 104 Z" fill="${dark}"/>
          <path d="M184 68 Q164 100 180 140 L164 140 Q144 104 168 68 Z" fill="${a}"/><path d="M176 134 L166 134" stroke="#EDEFEF" stroke-width="5" stroke-linecap="round"/>
          `)}`;

    case 'loader':
      return `
        <path d="M12 110 L12 78 Q12 70 20 70 L70 70 L70 110 Z" fill="${c}"/>
        <g fill="${dark}" stroke="none"><rect x="22" y="80" width="38" height="4" rx="2"/><rect x="22" y="90" width="38" height="4" rx="2"/></g>
        ${hazard(20, 99, 42, 5)}
        <path d="M26 70 L26 56 Q26 53 29 53 Q32 53 32 56 L32 70 Z" fill="#66707C"/>${puff(29, 48)}
        <path d="M64 112 L64 40 Q64 32 72 32 L104 32 Q112 32 112 40 L112 112 Z" fill="${c}"/>
        ${glass('M72 40 L104 40 L104 72 L72 72 Z', 85, 56, 11)}${shine('M75 43 L83 43 L75 66 Z')}
        <rect x="104" y="96" width="26" height="14" rx="4" fill="${dark}"/>
        <path d="M69 78 H107 V108 M69 78 V94" fill="none" stroke="${shade(c, -44)}" stroke-width="1.6" opacity=".65"/><rect x="73" y="84" width="10" height="3.6" rx="1.8" fill="${dark}" stroke="none"/>
        ${beacon(88, 32)}
        ${rod(112, 104, 150, 98, 8)}
        ${pt('vt-lift', 114, 84, `
          <path d="M108 80 L166 96 L164 106 L108 92 Z" fill="${dark}"/>
          ${pt('vt-scoop', 168, 102, `
            <path d="M156 80 L190 76 Q196 76 196 82 L196 118 L160 120 Z" fill="${a}"/><path d="M164 88 L190 85 M165 110 H192" fill="none" stroke="${shade(a, -40)}" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>
            <g fill="${CREAM}"><path d="M166 120 l2 6 l4 -6 z"/><path d="M176 120 l2 6 l4 -6 z"/><path d="M186 119 l2 6 l4 -6 z"/></g>`)}
          ${pin(114, 86, 4.5)}`)}
        ${wheel(40, 116, 22)}${wheel(124, 116, 22)}`;

    case 'forklift':
      return `
        <path d="M20 122 L20 90 Q20 78 32 76 L60 76 L60 122 Z" fill="${dark}"/>
        <path d="M44 122 L44 82 Q44 76 50 76 L136 76 L136 122 Z" fill="${c}"/>
        <path d="M66 76 L66 30 M126 76 L126 30" stroke="${TIRE}" stroke-width="5" stroke-linecap="round"/>
        <rect x="60" y="24" width="74" height="8" rx="4" fill="${TIRE}"/>
        <path d="M80 76 L80 58 Q80 54 84 54 L96 54" fill="none" stroke="${shade(a, -20)}" stroke-width="6" stroke-linecap="round"/>
        
        <path d="M96 48 L104 62" stroke="#59626D" stroke-width="4" stroke-linecap="round"/>
        ${vents(27, 90, 12, 4, shade(dark, -24))}
        <rect x="70" y="92" width="44" height="20" rx="4" fill="none" stroke="${shade(c, -44)}" stroke-width="1.6" opacity=".6"/>${hazard(72, 113, 40, 5)}
        <circle cx="130" cy="86" r="4" fill="#FFE8A8"/>
        ${beacon(96, 24)}
        ${pt('vt-mast', 144, 130, `
        <rect x="140" y="26" width="8" height="106" rx="3" fill="${TIRE}"/><path d="M144 32 V126" stroke="#97A0A8" stroke-width="2" stroke-dasharray="3 3"/>
        ${pt('vt-fork', 150, 120, `
          <rect x="146" y="92" width="10" height="38" rx="3" fill="${shade(TIRE, 20)}"/>
          <path d="M152 126 L198 126 L198 132 L152 132 Z" fill="${shade(TIRE, 20)}"/>
          ${pt('vt-payload', 175, 126, `<rect x="156" y="94" width="38" height="32" rx="3" fill="#E9C48E"/>
          <path d="M156 106 h38" stroke="#D3A66A" stroke-width="3"/>
          <rect x="170" y="94" width="10" height="12" fill="${a}" stroke="none" opacity=".8"/>
          <path d="M161 113 h15 m-15 5 h10" stroke="#F7DFAC" stroke-width="2" opacity=".86" stroke-linecap="round"/>`)}`)}`)}
        ${wheel(50, 124, 14)}${wheel(122, 124, 14)}`;

    case 'roller':
      return `
        <path d="M18 106 L18 72 Q18 64 26 64 L118 64 L118 106 Z" fill="${c}"/>
        <path d="M44 64 L44 28 M104 64 L104 28" stroke="${TIRE}" stroke-width="5" stroke-linecap="round"/>
        <rect x="38" y="22" width="74" height="8" rx="4" fill="${a}"/>
        <path d="M62 64 L62 50 Q62 46 66 46 L76 46" fill="none" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>
        <g fill="${dark}" stroke="none"><rect x="24" y="76" width="30" height="4" rx="2"/><rect x="24" y="86" width="30" height="4" rx="2"/></g>
        
        ${beacon(76, 22)}
        <path d="M62 72 H112 V100" fill="none" stroke="${shade(c, -44)}" stroke-width="1.6" opacity=".6"/>${hazard(66, 96, 44, 5)}
        <circle cx="111" cy="76" r="4" fill="#FFE8A8"/>
        <path d="M76 42 L84 54" stroke="#59626D" stroke-width="4" stroke-linecap="round"/>
        ${pt('vt-wheel', 150, 108, `
          <circle cx="150" cy="108" r="31" fill="${a}"/>
          <circle cx="150" cy="108" r="12" fill="${HUB}"/>
          <g stroke="${shade(a, -30)}" stroke-width="3" stroke-linecap="round"><path d="M150 82 v10 M150 124 v10 M124 108 h10 M166 108 h10"/></g>
          <circle cx="150" cy="108" r="27.5" fill="none" stroke="${shade(a, 34)}" stroke-width="2" opacity=".7"/>`)}
        <path d="M126 92 A28 28 0 0 1 158 81" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round" opacity=".5"/>
        <path d="M110 80 L148 76 Q156 76 157 84 L156 110 L146 110 L146 90 L112 98 Z" fill="${dark}"/>${pin(151, 107, 4.5)}
        ${wheel(44, 116, 22)}`;

    case 'pump':
      return `
        ${chassis(10, 182)}
        <path d="M18 104 L18 82 Q18 76 24 76 L136 76 L136 104 Z" fill="${dark}"/>
        ${hazard(24, 96, 108, 5)}${vents(90, 82, 36, 2, shade(dark, -26))}
        <path d="M22 108 L16 128 M130 108 L138 128" stroke="#66707C" stroke-width="5" stroke-linecap="round"/><path d="M10 130 h12 M132 130 h12" stroke="${TIRE}" stroke-width="5" stroke-linecap="round"/>
        ${rod(78, 80, 104, 42, 8)}
        <rect x="46" y="66" width="28" height="14" rx="4" fill="${c}"/>
        ${cab(c)}
        ${beacon(162, 48)}
        ${pt('vt-boom', 60, 72, `
          <path d="M54 76 L64 66 L138 14 L146 24 Z" fill="${c}"/>
          
          ${pt('vt-arm', 140, 18, `
            <path d="M142 12 L144 24 L40 26 L38 14 Z" fill="${a}"/>
            <path d="M40 20 h100" stroke="${shade(a, -30)}" stroke-width="2" opacity=".6"/>
            ${pt('vt-pump', 40, 24, `<path d="M40 24 Q32 40 40 58" fill="none" stroke="${TIRE}" stroke-width="5" stroke-linecap="round"/>
            <path d="M38 35 q-2 8 .5 16" fill="none" stroke="#A5A79A" stroke-width="1.6" opacity=".8" stroke-linecap="round"/>`)}
            ${pin(140, 18, 4)}`)}
          ${pin(60, 72, 4.5)}`)}
        ${wheel(36, 120, 15)}${wheel(70, 120, 15)}${wheel(166, 120, 15)}`;

    case 'grader':
      return `
        <path d="M12 112 L12 76 Q12 68 20 68 L64 68 L64 112 Z" fill="${c}"/>
        <g fill="${dark}" stroke="none"><rect x="20" y="78" width="36" height="4" rx="2"/><rect x="20" y="88" width="36" height="4" rx="2"/></g>
        ${hazard(16, 98, 40, 5)}<path d="M24 68 L24 54 Q24 51 27 51 Q30 51 30 54 L30 68 Z" fill="#66707C"/>${puff(27, 46)}
        <path d="M58 108 L58 36 Q58 28 66 28 L94 28 Q102 28 102 36 L102 108 Z" fill="${c}"/>
        ${glass('M66 36 L94 36 L94 66 L66 66 Z', 78, 53, 9, 2.5)}${shine('M69 39 L76 39 L69 62 Z')}
        <path d="M100 82 Q140 64 184 86 L184 98 Q140 78 100 96 Z" fill="${c}"/>
        
        <rect x="174" y="84" width="16" height="12" rx="3" fill="${c}"/>
        <path d="M63 72 H97 V104 M63 72 V92" fill="none" stroke="${shade(c, -44)}" stroke-width="1.6" opacity=".65"/><rect x="67" y="78" width="9" height="3.4" rx="1.7" fill="${dark}" stroke="none"/>
        <circle cx="186" cy="90" r="3.6" fill="#FFE8A8"/>
        ${beacon(80, 28)}
        ${rod(142, 82, 136, 106, 7)}
        ${pt('vt-blade', 124, 100, `
          <path d="M120 90 L128 90 L128 104 L120 104 Z" fill="${dark}"/>
          <path d="M98 104 Q124 98 152 106 L150 118 Q124 110 100 116 Z" fill="${a}"/><path d="M101 113.5 Q124 107.5 149 115.5" fill="none" stroke="#EDEFEF" stroke-width="2.6" stroke-linecap="round"/>`)}
        ${wheel(28, 120, 16)}${wheel(60, 120, 16)}${wheel(178, 120, 16)}`;

    case 'tow':
      return `
        ${chassis(12, 178)}
        <path d="M30 104 L30 84 Q30 78 36 78 L138 78 L138 104 Z" fill="${dark}"/>
        <path d="M44 90 h80" stroke="${shade(c, -60)}" stroke-width="3" opacity=".4"/>${hazard(34, 97, 100, 5)}
        <path d="M34 78 v-7 h40" fill="none" stroke="#66707C" stroke-width="3.4" stroke-linecap="round"/><rect x="104" y="68" width="28" height="12" rx="3" fill="${shade(c, -18)}"/><path d="M113 74 h10" stroke="${CREAM}" stroke-width="2.4" stroke-linecap="round"/>
        ${pt('vt-wlift', 24, 108, `<path d="M28 106 L2 122" fill="none" stroke="#66707C" stroke-width="6" stroke-linecap="round"/><path d="M-1 113 V125" stroke="${TIRE}" stroke-width="5" stroke-linecap="round"/>`)}
        ${cab(c)}
        ${beacon(162, 48)}
        ${rod(92, 82, 44, 54, 7)}
        ${pt('vt-boom', 62, 80, `
          <path d="M56 84 L66 76 L24 30 L14 38 Z" fill="${a}"/><circle cx="19" cy="34" r="5" fill="#66707C"/>
          
          ${pt('vt-hook', 18, 34, `
            <path d="M18 34 L18 72" stroke="#6E7584" stroke-width="2.6" fill="none"/>
            <path d="M18 72 q0 10 8 10 q6 0 6 -6" fill="none" stroke="${shade(a, -40)}" stroke-width="4" stroke-linecap="round"/>`)}
          ${pin(62, 80, 4.5)}`)}
        ${wheel(46, 120, 16)}${wheel(80, 120, 16)}${wheel(166, 120, 16)}`;

    case 'ladder':
      return `
        ${chassis(10, 182)}
        <path d="M16 104 L16 84 Q16 78 22 78 L138 78 L138 104 Z" fill="${dark}"/>
        <rect x="24" y="86" width="32" height="15" rx="2.5" fill="#D9DDDA"/><path d="M27 90 h26 M27 94 h26 M27 98 h26" stroke="#A9B0AF" stroke-width="1.6"/>
        <rect x="62" y="86" width="32" height="15" rx="2.5" fill="#D9DDDA"/><circle cx="78" cy="93.5" r="5" fill="#EE7A62"/><circle cx="78" cy="93.5" r="2" fill="${CREAM}" stroke="none"/>
        <rect x="100" y="86" width="32" height="15" rx="2.5" fill="#D9DDDA"/><path d="M103 90 h26 M103 94 h26 M103 98 h26" stroke="#A9B0AF" stroke-width="1.6"/>
        <rect x="30" y="70" width="34" height="10" rx="4" fill="${c}"/>${rod(94, 80, 116, 54, 8)}
        ${cab(c)}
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
          ${pin(46, 72, 4.5)}`)}
        ${wheel(36, 120, 15)}${wheel(70, 120, 15)}${wheel(166, 120, 15)}`;

    case 'piledriver': {
      // 항타기: 높은 기둥(리더)을 따라 망치가 올라갔다가 쿵! 아래의 말뚝이 땅으로 들어가요
      return `
        ${track(16, 122, 112, 28)}
        <rect x="24" y="100" width="92" height="14" rx="5" fill="${shade(a, 10)}"/>${hazard(28, 104, 84, 6)}
        <path d="M18 100 L18 74 Q18 66 26 66 L62 66 L62 100 Z" fill="${c}"/>${vents(25, 76, 28, 3, dark)}
        <path d="M32 66 L32 54 Q32 51 35 51 Q38 51 38 54 L38 66 Z" fill="#66707C"/>${puff(35, 46)}
        <path d="M58 100 L58 50 Q58 42 66 42 L98 42 Q105 42 107 49 L116 78 L116 100 Z" fill="${c}"/>
        ${glass('M66 50 L95 50 Q98 50 99 53 L106 76 L66 76 Z', 78, 64, 12)}${shine('M69 53 L76 53 L69 69 Z')}
        <path d="M63 81 H108 V97 M63 81 V97" fill="none" stroke="${shade(c, -44)}" stroke-width="1.6" opacity=".65"/><rect x="67" y="86" width="10" height="3.6" rx="1.8" fill="${dark}" stroke="none"/>
        ${beacon(78, 42)}
        ${rod(104, 100, 146, 52, 8)}
        <path d="M108 92 L146 98 L146 108 L108 104 Z" fill="${dark}"/>
        ${pt('vt-pile', 172, 140, `<path d="M165 88 H179 V134 L172 142 L165 134 Z" fill="#D9A877"/><path d="M169 94 V130 M175 92 V128" stroke="#B98658" stroke-width="1.6" stroke-linecap="round" opacity=".7"/><rect x="163" y="84" width="18" height="8" rx="2" fill="#8C95A0"/>`)}
        <path d="M144 124 L144 8 Q144 4 148 4 L154 4 Q158 4 158 8 L158 124 Z" fill="${a}"/>
        <path d="M147 16 L155 26 L147 36 L155 46 L147 56 L155 66 L147 76 L155 86 L147 96 L155 106 L147 116" fill="none" stroke="${shade(a, -46)}" stroke-width="2.2" stroke-linejoin="round" opacity=".7"/>
        <path d="M144 10 L174 6 L176 14 L158 20 Z" fill="${dark}"/><circle cx="172" cy="11" r="5" fill="#66707C"/>
        <path d="M172 14 V44" stroke="#5E6672" stroke-width="2.4" fill="none"/>
        ${pt('vt-hammer', 172, 58, `<path d="M155 44 H164 V54 H155 Z M155 66 H164 V74 H155 Z" fill="#66707C"/>
          <rect x="160" y="38" width="24" height="42" rx="4" fill="${c}"/><rect x="163" y="76" width="18" height="8" rx="2" fill="${TIRE}"/>${hazard(161.5, 55, 21, 7)}`)}
        <g opacity="0" class="vt-puff-hold">${pt('vt-dust', 172, 138, `<path d="M154 138 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 Z M180 138 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 Z" fill="#E6D3B4" stroke="none"/>`)}</g>`;
    }

    case 'lift': {
      // 고소작업차: 두 마디 팔 끝의 바구니에 사람이 타요. 팔이 움직여도 바구니는 똑바로
      const worker = `
        <path d="M9 40 Q9 27 18 27 Q27 27 27 40 Z" fill="#F08A4B"/><path d="M13.5 28.5 V40 M22.5 28.5 V40" stroke="#FFE27A" stroke-width="2.6"/>
        <circle cx="18" cy="19" r="8" fill="#F9D3B0"/><circle cx="15.4" cy="20" r="1.2" fill="#33414E" stroke="none"/><circle cx="21" cy="20" r="1.2" fill="#33414E" stroke="none"/><path d="M16 23 q2.2 1.8 4.4 0" fill="none" stroke="#A85B45" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M9 16.5 Q9 8 18 8 Q27 8 27 16.5 Z" fill="#FFD34F"/><path d="M7 16.6 H29" stroke="#E0A92E" stroke-width="2.6" stroke-linecap="round"/><path d="M18 8.4 V14" stroke="#FFF1B8" stroke-width="2.2" stroke-linecap="round"/>`;
      return `
        ${chassis(10, 182)}
        <path d="M16 104 L16 84 Q16 78 22 78 L138 78 L138 104 Z" fill="${dark}"/>${hazard(22, 97, 112, 5)}
        <path d="M30 84 h26 v10 h-26 z M62 84 h26 v10 h-26 z" fill="${shade(c, -14)}"/><path d="M40 89 h6 M72 89 h6" stroke="${CREAM}" stroke-width="2" stroke-linecap="round"/>
        <path d="M22 108 L16 128 M130 108 L138 128" stroke="#66707C" stroke-width="5" stroke-linecap="round"/><path d="M10 130 h12 M132 130 h12" stroke="${TIRE}" stroke-width="5" stroke-linecap="round"/>
        ${cab(c)}
        ${beacon(162, 48)}
        <path d="M96 78 L100 66 H120 L124 78 Z" fill="${shade(a, -30)}"/>
        ${rod(94, 80, 74, 52, 8)}
        ${pt('vt-boom', 110, 68, `
          <path d="M104 74 L114 62 L64 26 L56 36 Z" fill="${a}"/>
          ${pt('vt-arm', 60, 31, `
            <path d="M56 24 L66 34 L30 60 L23 52 Z" fill="${shade(a, 16)}"/>
            ${pt('vt-basket', 27, 56, `<g transform="translate(0 6)">${worker}
              <path d="M3 34 H33 L31 56 H5 Z" fill="${c}"/><path d="M12 38 V53 M18 38 V53 M24 38 V53" stroke="${shade(c, -46)}" stroke-width="2" opacity=".6"/><rect x="1" y="31" width="34" height="5" rx="2.5" fill="${CREAM}"/></g>`)}
            ${pin(60, 31, 4.5)}`)}
          ${pin(110, 68, 5)}`)}
        ${wheel(40, 120, 15)}${wheel(74, 120, 15)}${wheel(166, 120, 15)}`;
    }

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
  const ink = flat(inner);
  if (opts.silhouette) inner = ink.replace(/fill="(?!none)[^"]*"/g, 'fill="#3C4A57"').replace(/stroke="(?!none)[^"]*"/g, 'stroke="#3C4A57"');
  const wash = opts.silhouette ? '' : `jh-truck-wash-${++paintedSprites}`;
  const paint = wash ? (opts.lite ? plain(inner) : form(inner)).replaceAll(`fill="${color}"`, `fill="url(#${wash})"`) : inner;
  const outline = opts.silhouette ? '#2E3A45' : shade(color, -73);
  const label = opts.label ? ` aria-label="${opts.label}"` : ' aria-hidden="true"';
  const flip = opts.flip ? ' transform="translate(200 0) scale(-1 1)"' : '';
  return `<svg class="dino truck truck--${type}" viewBox="-4 0 206 150"${opts.par ? ` preserveAspectRatio="${opts.par}"` : ''} role="img"${label}>
    ${wash ? `<defs><linearGradient id="${wash}" x1="13%" y1="7%" x2="81%" y2="100%">
      <stop offset="0" stop-color="${shade(color, 27)}"/><stop offset=".52" stop-color="${color}"/><stop offset="1" stop-color="${shade(color, -19)}"/>
    </linearGradient></defs>` : ''}
    <g${flip}>${opts.noShadow ? '' : '<ellipse cx="100" cy="142" rx="86" ry="5" fill="#1F2D3A" opacity=".13"/>'}
    <g class="dino-body truck-body">
      <g class="dino-cutout" stroke="${PAPER_EDGE}" fill="${PAPER_EDGE}" stroke-width="13" stroke-linejoin="round" aria-hidden="true">${ink.replace(/fill="[^"]*"/g, `fill="${PAPER_EDGE}"`).replace(/stroke="(?!none)[^"]*"/g, `stroke="${PAPER_EDGE}"`)}</g>
      <g stroke="${outline}" stroke-width="4" stroke-linejoin="round" aria-hidden="true">${opts.silhouette ? inner : ink}</g>
      <g class="dino-paper">${paint}</g>
    </g></g></svg>`;
}
