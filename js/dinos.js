// 공룡 일러스트(SVG)를 코드로 그립니다. 외부 이미지 없이 오프라인에서도 동작합니다.
// type: sauropod | theropod | ceratops | stego | ankylo | ptero
// opts: { color, accent, sail, small, silhouette }

const shade = (hex, amt) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
};

const eye = (x, y) => `
  <g class="dino-eye">
    <circle cx="${x}" cy="${y}" r="7" fill="#fff"/>
    <circle cx="${x + 1.5}" cy="${y}" r="3.6" fill="#1F2D3A" stroke="none"/>
    <circle cx="${x + 2.6}" cy="${y - 1.4}" r="1.2" fill="#fff" stroke="none"/>
  </g>`;
const cheek = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="#FF8FA3" opacity=".55" stroke="none"/>`;
const smile = (x, y, w = 10) => `<path d="M${x} ${y} q${w / 2} ${w / 2.2} ${w} 0" fill="none" stroke="#1F2D3A" stroke-width="2.4" stroke-linecap="round"/>`;

const legs = (xs, y, h, w, fill) =>
  xs.map((x) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}"/>
    <g fill="#FFF6DC" stroke="none"><ellipse cx="${x + w * 0.28}" cy="${y + h - 2}" rx="2.6" ry="2.2"/><ellipse cx="${x + w * 0.72}" cy="${y + h - 2}" rx="2.6" ry="2.2"/></g>`).join('');

function body(type, c, a, o) {
  const dark = shade(c, -34);
  const belly = shade(c, 40);
  switch (type) {
    case 'sauropod':
      return `
        ${legs([58, 120], 106, 34, 17, dark)}
        <path d="M46 86 Q14 88 2 114 Q26 104 52 106 Z" fill="${c}"/>
        <ellipse cx="90" cy="92" rx="52" ry="30" fill="${c}"/>
        <ellipse cx="92" cy="104" rx="36" ry="14" fill="${belly}"/>
        <path d="M118 80 Q138 60 148 30 L166 32 Q160 72 140 100 Z" fill="${c}"/>
        <ellipse cx="162" cy="28" rx="19" ry="12" fill="${c}"/>
        ${legs([76, 102], 108, 32, 17, c)}
        ${eye(166, 24)}${cheek(172, 33)}${smile(170, 31, 9)}
        <g fill="${a}" opacity=".85"><circle cx="78" cy="78" r="5"/><circle cx="98" cy="72" r="4"/><circle cx="114" cy="82" r="3.5"/></g>`;
    case 'theropod': {
      const s = o.sail
        ? `<path d="M58 70 Q70 18 92 26 Q112 20 120 64 Z" fill="${a}"/>
           <g stroke="${shade(a, -40)}" stroke-width="2" opacity=".6"><path d="M74 66 L76 34"/><path d="M90 64 L92 28"/><path d="M106 64 L108 34"/></g>`
        : '';
      return `
        ${s}
        <path d="M66 74 Q24 66 4 92 Q34 92 68 100 Z" fill="${c}"/>
        <rect x="80" y="104" width="15" height="36" rx="6" fill="${dark}"/>
        <ellipse cx="96" cy="82" rx="42" ry="29" fill="${c}" transform="rotate(-14 96 82)"/>
        <ellipse cx="104" cy="94" rx="24" ry="14" fill="${belly}"/>
        <rect x="104" y="104" width="16" height="36" rx="6" fill="${c}"/>
        <ellipse cx="108" cy="100" rx="17" ry="20" fill="${c}"/>
        <path d="M128 80 q12 3 13 14" fill="none" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>
        <rect x="118" y="20" width="66" height="42" rx="19" fill="${c}"/>
        <path d="M146 54 L182 50" stroke="#1F2D3A" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M152 54 l3 5 l3 -5 M162 53 l3 5 l3 -5 M172 52 l3 5 l3 -5" fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>
        ${eye(156, 34)}${cheek(170, 44)}
        <circle cx="178" cy="30" r="1.8" fill="${dark}"/>
        <g fill="${a}" opacity=".85"><circle cx="84" cy="66" r="4"/><circle cx="100" cy="62" r="3.5"/></g>`;
    }
    case 'ceratops':
      return `
        ${legs([52, 106], 106, 30, 18, dark)}
        <path d="M40 90 Q16 96 6 112 Q28 106 44 106 Z" fill="${c}"/>
        <ellipse cx="84" cy="94" rx="52" ry="31" fill="${c}"/>
        <ellipse cx="86" cy="106" rx="34" ry="13" fill="${belly}"/>
        <circle cx="138" cy="70" r="32" fill="${a}"/>
        <g fill="${shade(a, 30)}"><circle cx="118" cy="48" r="5"/><circle cx="138" cy="40" r="5"/><circle cx="158" cy="48" r="5"/></g>
        ${legs([70, 124], 108, 28, 18, c)}
        <ellipse cx="154" cy="90" rx="28" ry="21" fill="${c}"/>
        <path d="M150 72 L174 42 L162 76 Z M162 74 L194 54 L172 80 Z" fill="#FFF6DC" stroke="${shade(c, -50)}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M176 90 L196 80 L180 98 Z" fill="#FFF6DC" stroke="${shade(c, -50)}" stroke-width="1.5" stroke-linejoin="round"/>
        ${eye(158, 84)}${cheek(166, 96)}${smile(160, 100, 10)}`;
    case 'stego':
      return `
        ${legs([58, 116], 108, 30, 17, dark)}
        <g fill="${a}" stroke="${shade(a, -40)}" stroke-width="1.5" stroke-linejoin="round">
          <path d="M52 76 L58 50 L70 72 Z"/><path d="M68 68 L78 36 L90 66 Z"/><path d="M88 64 L100 30 L110 64 Z"/>
          <path d="M108 66 L120 38 L128 70 Z"/><path d="M124 74 L136 52 L140 80 Z"/>
        </g>
        <path d="M46 92 Q20 92 4 104 Q26 108 50 106 Z" fill="${c}"/>
        <g fill="#FFF6DC" stroke="${shade(c, -50)}" stroke-width="1.4"><path d="M12 100 L4 86 L18 98 Z"/><path d="M20 99 L16 84 L26 97 Z"/></g>
        <ellipse cx="94" cy="94" rx="54" ry="29" fill="${c}"/>
        <ellipse cx="94" cy="106" rx="36" ry="12" fill="${belly}"/>
        ${legs([76, 134], 110, 28, 17, c)}
        <path d="M138 92 Q152 90 156 100 L142 108 Z" fill="${c}"/>
        <ellipse cx="164" cy="104" rx="20" ry="13" fill="${c}"/>
        ${eye(166, 99)}${cheek(174, 108)}${smile(170, 108, 8)}`;
    case 'ankylo':
      return `
        ${legs([54, 118], 112, 26, 18, dark)}
        <path d="M44 100 Q24 98 16 102 L18 110 Q30 108 46 112 Z" fill="${c}"/>
        <circle cx="12" cy="104" r="12" fill="${a}" stroke="${shade(a, -40)}" stroke-width="2"/>
        <ellipse cx="94" cy="100" rx="58" ry="25" fill="${c}"/>
        <g fill="${a}" stroke="${shade(a, -40)}" stroke-width="1.4">
          <circle cx="58" cy="88" r="6"/><circle cx="76" cy="80" r="7"/><circle cx="96" cy="77" r="7"/>
          <circle cx="116" cy="80" r="7"/><circle cx="134" cy="88" r="6"/>
          <circle cx="68" cy="98" r="4"/><circle cx="88" cy="92" r="4.5"/><circle cx="108" cy="92" r="4.5"/><circle cx="126" cy="98" r="4"/>
        </g>
        ${legs([74, 136], 114, 24, 18, c)}
        <ellipse cx="160" cy="106" rx="22" ry="15" fill="${c}"/>
        <path d="M146 94 L150 86 L156 94 M164 92 L170 84 L174 94" fill="${a}" stroke="${shade(a, -40)}" stroke-width="1.4" stroke-linejoin="round"/>
        ${eye(164, 102)}${cheek(172, 112)}${smile(166, 112, 9)}`;
    case 'ptero':
      return `
        <path d="M96 76 L14 44 Q36 70 58 100 Z" fill="${a}"/>
        <path d="M104 76 L186 44 Q164 70 142 100 Z" fill="${a}"/>
        <path d="M96 76 L14 44 L30 58 Z M104 76 L186 44 L170 58 Z" fill="${shade(a, -30)}"/>
        <ellipse cx="100" cy="86" rx="20" ry="17" fill="${c}"/>
        <ellipse cx="100" cy="92" rx="12" ry="9" fill="${shade(c, 40)}"/>
        <path d="M108 60 L84 38 L112 52 Z" fill="${shade(c, -30)}"/>
        <ellipse cx="114" cy="62" rx="15" ry="11" fill="${c}"/>
        <path d="M124 58 L158 66 L124 70 Z" fill="#FFD23F" stroke="#D9A400" stroke-width="1.4" stroke-linejoin="round"/>
        ${eye(114, 60)}${cheek(108, 70)}
        <path d="M92 102 l-4 10 M108 102 l4 10" stroke="${shade(c, -34)}" stroke-width="4" stroke-linecap="round"/>`;
    default:
      return '';
  }
}

export function dinoSVG(type, opts = {}) {
  const color = opts.silhouette ? '#3C4A57' : opts.color || '#7BC67E';
  const accent = opts.silhouette ? '#4E5D6B' : opts.accent || '#FFD23F';
  let inner = body(type, color, accent, opts);
  if (opts.silhouette) inner = inner.replace(/fill="#fff"/g, 'fill="#4E5D6B"').replace(/fill="#FFF6DC"/g, 'fill="#4E5D6B"').replace(/#FF8FA3/g, '#3C4A57').replace(/#FFD23F/g, '#4E5D6B');
  const flip = opts.flip ? ' transform="translate(200 0) scale(-1 1)"' : '';
  const outline = opts.silhouette ? '#2E3A45' : shade(color, -70);
  const ground = type === 'ptero' ? '<ellipse cx="100" cy="144" rx="34" ry="4" fill="#1F2D3A" opacity=".1"/>'
    : '<ellipse cx="96" cy="141" rx="74" ry="6" fill="#1F2D3A" opacity=".14"/>';
  const label = opts.label ? ` aria-label="${opts.label}"` : ' aria-hidden="true"';
  return `<svg class="dino dino--${type}${opts.silhouette ? ' dino--locked' : ''}" viewBox="0 0 200 150"${opts.par ? ` preserveAspectRatio="${opts.par}"` : ''} role="img"${label}>
    <g${flip}>${opts.noShadow ? '' : ground}
    <g class="dino-body">
      <g stroke="${outline}" stroke-width="5" stroke-linejoin="round" aria-hidden="true">${inner}</g>
      ${inner}
    </g></g></svg>`;
}
