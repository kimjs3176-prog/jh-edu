// Reusable paper-cut scenery; the grow screen supplies position, movement and game state.
const whole = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.trunc(number) : fallback;
};

const fern = (x, y, scale, leaf, shade) => `<g transform="translate(${x} ${y}) scale(${scale} 1)">
  <path d="M0 0Q4-25 19-57M1-9Q-11-34-30-40M3-16Q19-25 33-29" fill="none" stroke="${shade}" stroke-width="2" stroke-linecap="round"/>
  <path d="M3-14Q-23-14-30-40Q-10-37 3-14M7-22Q-5-42 1-55Q12-48 7-22M12-35Q10-54 21-63Q26-52 12-35M7-19Q19-38 33-29Q26-22 7-19M12-33Q20-50 33-45Q29-36 12-33" fill="${leaf}"/>
  <path d="M2-14Q-8-29-22-35M11-34L18-52M11-22L26-28" fill="none" stroke="#FFF6D4" stroke-width="1.2" stroke-linecap="round" opacity=".45"/>
</g>`;

const pebbles = (night) => `<g class="habitat-pebbles" fill="${night ? '#8794AE' : '#D7B39A'}" stroke="${night ? '#A3AEC2' : '#F2DAC1'}" stroke-width="1.5">
  <path d="M71 276Q71 268 83 268Q95 270 93 275Q87 281 71 276Z"/>
  <path d="M88 283Q92 274 100 277Q108 278 107 284Q98 289 88 283Z"/>
  <path d="M313 281Q315 271 327 270Q339 270 340 278Q331 286 313 281Z"/>
</g>`;

const twinkle = (cx, cy, fill) => `<path d="M${cx} ${cy - 4}q1 3 4 4q-3 1-4 4q-1-3-4-4q3-1 4-4Z" fill="${fill}"/>`;

const nest = `<g class="habitat-nest">
  <path d="M122 266Q134 249 200 246Q263 246 279 264Q266 283 198 285Q137 282 122 266Z" fill="#E0B47F"/>
  <path d="M134 264Q156 254 202 254Q240 253 266 263Q247 273 203 274Q154 274 134 264Z" fill="#AD7759"/>
  <path d="M120 267Q144 281 201 281Q253 281 282 264Q275 287 206 290Q141 292 120 267Z" fill="#C38C63" stroke="#9D694E" stroke-width="1.5"/>
  <path d="M135 268Q159 283 208 280M157 279Q203 290 263 274M145 258Q167 251 182 251M221 251Q254 252 267 262" fill="none" stroke="#F9D898" stroke-width="2.3" stroke-linecap="round"/>
  <path d="M128 270l-13-7m39 17l-11 4m92-1l17-3m17-11l14-9" fill="none" stroke="#EAC089" stroke-width="2.5" stroke-linecap="round"/>
</g>`;

const den = `<g class="habitat-den">
  <path d="M104 277Q109 265 136 263Q145 245 178 245Q194 230 221 243Q252 242 263 259Q287 264 293 277Q224 293 104 277Z" fill="#AF958B"/>
  <path d="M125 279Q164 263 202 266Q244 264 275 279Q231 293 125 279Z" fill="#D7B499"/>
  <path d="M119 274Q134 271 142 272M251 269l19 2" fill="none" stroke="#E7C4A5" stroke-width="2.5" stroke-linecap="round"/>
</g>`;

export const habitatSVG = ({ flowers = 0, stage = 0, sleeping = false, inDen = false, mood = 'ok' } = {}) => {
  const age = Math.max(0, whole(stage));
  const night = sleeping || mood === 'sleep';
  const bloom = night ? '#E7CE9F' : '#F0AA87';
  return `<svg class="grow-habitat" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    ${night ? `<g class="habitat-moon">
      <circle cx="65" cy="48" r="30" fill="#FAE4B1" opacity=".12"/>
      <path d="M73 27a20 20 0 1 0 12 35A22 22 0 0 1 73 27Z" fill="#FBE2B5"/>
      ${twinkle(116, 30, '#F7E1AE')}${twinkle(31, 86, '#F7E1AE')}${twinkle(219, 24, '#F7E1AE')}${twinkle(336, 48, '#F7E1AE')}
      <g fill="#E6DAE8" opacity=".66"><circle cx="102" cy="72" r="1.5"/><circle cx="146" cy="47" r="1.7"/><circle cx="362" cy="78" r="2"/></g>
    </g>` : `<g fill="#E4BA73" opacity=".27"><circle cx="47" cy="73" r="2.7"/><circle cx="73" cy="39" r="1.8"/><circle cx="313" cy="61" r="2.7"/><circle cx="352" cy="82" r="1.8"/></g>`}
    <g class="habitat-ground">
      <path d="M0 251Q59 229 138 249Q200 262 268 243Q335 225 400 250V300H0Z" fill="${night ? '#7C8AA6' : '#A9C29B'}" opacity=".38"/>
      <path d="M0 272Q77 244 159 265Q238 277 303 254Q364 246 400 271V300H0Z" fill="${night ? '#525E82' : '#B4C58E'}" opacity=".72"/>
      <path d="M0 289Q66 271 128 284Q216 306 281 281Q352 269 400 288V300H0Z" fill="${night ? '#667293' : '#DCE0AF'}" opacity=".72"/>
      <path d="M16 287l11-3m10 0 10-2m239 10 12-2m10-1 13-3m42-6 9 1" fill="none" stroke="${night ? '#BBC7D6' : '#FAEFD0'}" opacity=".56" stroke-width="1.7" stroke-linecap="round"/>
    </g>
    ${age === 0 ? `<g opacity="${night ? '.55' : '1'}">${inDen ? den : nest}</g>` : ''}
    ${pebbles(night)}
    ${meadow(flowers, night)}
    ${fern(45, 276, 1, night ? '#809BA1' : '#8EAD74', night ? '#A0B5AC' : '#6F955F')}
    ${fern(360, 281, -1, night ? '#99AAA2' : '#96B57B', night ? '#B1C0AB' : '#719864')}
    ${age > 0 ? `<g class="habitat-blooms">
      <path d="M29 271Q21 260 21 251M368 275q10-12 10-21" fill="none" stroke="${night ? '#B1C0AB' : '#719864'}" stroke-width="2" stroke-linecap="round"/>
      <path d="M21 254c-9 0-9-7-4-7 0-6 7-6 7 0 6 0 6 7-3 7m357 3c-9 0-9-7-4-7 0-6 7-6 7 0 6 0 6 7-3 7" fill="${bloom}"/>
      <path d="M21 250h.1m357 3h.1" stroke="#FFF3D2" stroke-width="3" stroke-linecap="round"/>
      ${age === 1 && !inDen ? '<path class="habitat-shell" d="M112 276q0-9-6-12l-1 5-4-3-3 4-4-1q1 8 18 7Z" fill="#FFF0CF" stroke="#BEA183" stroke-width="1.5"/>' : ''}
    </g>` : ''}
    ${night || mood === 'happy' ? `<g class="habitat-firefly" fill="${night ? '#FAE8AE' : '#E8B877'}">
      <circle cx="57" cy="204" r="2.5"/><circle cx="334" cy="212" r="2"/><circle cx="352" cy="185" r="2.5"/>
    </g>` : ''}
  </svg>`;
};

const mortar = '#957768';
const floorColors = [
  ['#F0BB9E', '#D49D86'], ['#F2D496', '#D7B775'],
  ['#BDD5D4', '#9FBFBD'], ['#DBC8DD', '#C3ACC7'],
];
const floorX = 91, floorW = 157, floorDepth = 17, floorBase = 258;
const windowTone = '#678486';

const windows = (index, y, height, finished) => {
  const top = y + height * .23;
  const h = height * .56;
  return [0, 1, 2, 3].map((b) => {
    const x = floorX + 13 + b * 36;
    if (!index && finished && b === 1) {
      return `<path d="M${x} ${floorBase} V${top + h / 3} q0-${h / 2} 13-${h / 2} t13 ${h / 2} V${floorBase}Z" fill="#986854" stroke="#785446" stroke-width="1.3"/>
        <path d="M${x + 4} ${floorBase - 2}v-${h / 2}" stroke="#C58D6D" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="${x + 21}" cy="${floorBase - 5}" r="1.4" fill="#F5D18A"/>`;
    }
    if ((index + b) % 2) {
      return `<path d="M${x + 1} ${top + h} v-${h * .45} q0-${h * .55} 11-${h * .55} t11 ${h * .55} v${h * .45}Z" class="build-pane" style="--delay:${(index*3+b)%11 * 80}ms" fill="${windowTone}" stroke="#FFF0CC" stroke-width="1.6"/>
        <path d="M${x + 12} ${top + 1}v${h - 2}" stroke="#E7ECD3" stroke-width="1"/>`;
    }
    return `<rect x="${x}" y="${top}" width="24" height="${h}" rx="1.5" class="build-pane" style="--delay:${(index*3+b)%11 * 80}ms" fill="${windowTone}" stroke="#FFF0CC" stroke-width="1.6"/>
      <path d="M${x + 5} ${top + h * .58}l5-${h * .39}m2 0v${h * .72}" fill="none" stroke="#DCE5D7" stroke-width="1.15" stroke-linecap="round"/>`;
  }).join('');
};

const blueprint = `<g class="build-blueprint" transform="translate(56 195) rotate(-8)">
  <path d="M-23-27Q-27-34-18-34H32Q26-32 27-25v49H-23Z" fill="#82A8AE" stroke="#678E9A" stroke-width="1.7"/>
  <path d="M-18-30H24V18H-18Z" fill="none" stroke="#C0DCDD" stroke-width=".9" stroke-dasharray="2 2"/>
  <path d="M-10 12v-29h19v29m-20 0h28m-20-18v18m-7-18h19m4 4h5m-5 4h5m-5 4h5m-23 0h4" fill="none" stroke="#FFF7D9" stroke-width="1.15" stroke-linecap="round"/>
  <path d="M-23 25c2-5 7-5 11-2h39q-1 8-8 8h-44q-2-3 2-6Z" fill="#ABC7C5" stroke="#678E9A" stroke-width="1.2"/>
</g>`;

const excavation = `<g class="build-excavation">
  <path d="M93 253l35-15 115 1 43 14-25 20-140 1Z" fill="#AF8066" stroke="#9E7461" stroke-width="2" stroke-linejoin="round"/>
  <path d="M95 253l29 4 134-1 26-3-25 19-137 1Z" fill="#8C6456"/>
  <path d="M143 258h92l-14 9h-67Z" fill="#C99571"/>
  <path d="M91 245v19m37-30v14m113-13v11m46-1v19" stroke="#986F58" stroke-width="3" stroke-linecap="round"/>
  <path d="M92 247q18 0 36-11 57 4 113 1 24 11 45 10" fill="none" stroke="#FAE1AD" stroke-width="2.4" stroke-dasharray="5 3"/>
</g>`;

const foundation = `<g class="build-foundation">
  <path d="M78 258l26-11h152l23 11-21 11H86Z" fill="#DDCBAB" stroke="#A38B70" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M78 258h180v11H86l-8-4Z" fill="#BAA58D"/>
  <path d="M258 258l21-7v12l-21 6Z" fill="#A08C77"/>
  <path d="M87 258h169l16-5m-174 12h25m9 0h21m24 0h52" fill="none" stroke="#FFF2D1" stroke-width="1.65" stroke-linecap="round"/>
</g>`;

const scaffold = (top) => `<g class="build-scaffold" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M${floorX + floorW + 1} ${top - 3}h24m-24 0v12m24-12v12" stroke="#A27257" stroke-width="2.6"/>
  <path d="M${floorX + 7} ${top - 4}v-8h${floorW - 15}v8M${floorX + floorW / 2} ${top - 12}v8" stroke="#B88361" stroke-width="2.5"/>
  <path d="M276 ${top + 1}V265m17-${265 - top - 10}V261" stroke="#A87D59" stroke-width="3"/>
  ${Array.from({ length: Math.max(1, Math.floor((260 - top) / 17)) }, (_, i) => {
    const y = top + 10 + i * 17;
    return `<path d="M277 ${y}h15m-15 12 15-12" stroke="#C3956A" stroke-width="1.9"/>`;
  }).join('')}
</g>`;

const roof = (top) => {
  const peakX = floorX + 76, peakY = top - 28;
  return `<g class="build-roof">
    <path d="M${peakX} ${peakY}l18-2L277 ${top - 6}l-20 7Z" fill="#B86F60" stroke="#A25D55" stroke-width="1.5"/>
    <path d="M83 ${top}L${peakX} ${peakY}l90 29Z" fill="#E5977C" stroke="#A25D55" stroke-width="2" stroke-linejoin="round"/>
    <path d="M98 ${top - 3}l68-22 72 23m-118-4h90" fill="none" stroke="#F9B998" stroke-width="1.8" stroke-linecap="round"/>
  </g>
  <g class="build-flag">
    <path d="M${peakX} ${peakY}v-17" stroke="#886756" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M${peakX + 1} ${peakY - 17}q10-4 25 1l-6 5 6 4q-14-4-25-1Z" fill="#ECC267" stroke="#B68453" stroke-width="1.1" stroke-linejoin="round"/>
  </g>`;
};

const garden = `<g class="build-garden">
  <path d="M141 269h24l16 22h-61Z" fill="#EFD6B1"/>
  <path d="M139 274h24m-27 5h31m-36 5h42" fill="none" stroke="#CBA88A" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M75 275q-8-14 1-21 4 5 3 11 3-12 11-13 2 8-5 20 10-6 15-1-3 6-13 8Z" fill="#8EA778"/>
  <path d="M225 278q-9-14-3-16 5 0 9 7 0-12 7-14 5 7 0 15 10-4 13 2-5 8-26 6Z" fill="#91A779"/>
  <g fill="#F5C37C"><circle cx="75" cy="254" r="3"/><circle cx="88" cy="252" r="3.5"/><circle cx="222" cy="261" r="3.2"/><circle cx="238" cy="255" r="3.8"/></g>
</g>`;

export const constructionSVG = ({ floors = 0, totalFloors = 10, done = false, newFloor = false, step = 0, lights = 0 } = {}) => {
  // Keep the full height and the flag inside viewBox at every configured floor count.
  const target = Math.max(1, Math.min(24, whole(totalFloors, 10)));
  const count = Math.max(0, Math.min(target, whole(floors)));
  const finished = Boolean(done && count === target);
  const height = Math.min(23, 200 / target);
  const top = floorBase - count * height;
  const layers = Array.from({ length: count }, (_, index) => {
    const y = floorBase - (index + 1) * height;
    const [front, side] = floorColors[index % floorColors.length];
    return `<g class="floor${newFloor && index === count - 1 ? ' is-new' : ''}" data-floor="${index + 1}">
      <rect x="${floorX}" y="${y}" width="${floorW}" height="${height}" fill="${front}" stroke="${mortar}" stroke-width="1.35"/>
      <path d="M${floorX + floorW} ${y}l${floorDepth}-5v${height}l-${floorDepth} 5Z" fill="${side}" stroke="${mortar}" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M${floorX + 3} ${y + 1.5}h${floorW - 6}" stroke="#FFF2D3" stroke-width="1.25" opacity=".78"/>
      ${windows(index, y, height, finished)}
      ${index < lights ? `<path class="floor-light" d="M104 ${y+height*.23}h24v${height*.56}h-24Z" fill="#ffe08a"/>` : ''}
    </g>`;
  }).join('');
  return `<svg class="build-svg" viewBox="0 0 400 300" role="img" aria-label="${finished ? `완성된 ${count}층 건물` : count ? `${count}층까지 지은 건물` : '공사 준비 중인 터'}">
    <path d="M0 264q60-13 112 1t111-1 177-5v41H0Z" fill="#DFBE94"/>
    <path d="M0 279q76 12 158 2 59-7 124 4t118-6v21H0Z" fill="#ECCEA5"/>
    <path d="M15 285l19 1m11 4 14 1m136-2h12m55-7 12 2m65 7h31" fill="none" stroke="#F9E7C3" stroke-width="2" stroke-linecap="round"/>
    ${finished ? '' : towerCrane(top, Math.max(0, Math.min(2, whole(step))))}
    ${count ? foundation + layers + (finished ? roof(top) + garden : scaffold(top)) : blueprint + excavation}
  </svg>`;
};

// 별도 이미지 요청 없이 같은 나비를 숲과 색깔 놀이에 사용해요.
export function butterfly(color) {
  return `<svg viewBox="0 0 80 64" aria-hidden="true" fill="${color}" stroke="#63463c" stroke-width="2">
    ${[1,-1].map(sign => `<g transform="translate(40 34) scale(${sign} 1)">
      <g class="wing"><path d="M0 0C4-22 39-43 36-17Q35-6 23 1C42 21 10 35 0 7Z"/>
      <path d="M8-3Q14-16 27-18M9 6L19 13" fill="none" stroke="#fff7cb" stroke-width="4" stroke-linecap="round"/>
      <circle cx="28" cy="-10" r="3" fill="#fff" stroke="none"/></g></g>`).join('')}
    <path d="M40 32q-3-14-10-16m10 16q3-14 10-16" fill="none"/>
    <ellipse cx="40" cy="37" rx="3" ry="12" fill="#624639"/></svg>`;
}

function meadow(flowers, night) {
  return Array.from({length: Math.min(5, whole(flowers))}, (_,i) => {
    const x = [61,337,84,313,40][i], y = [234,222,249,246,206][i];
    return `<g transform="translate(${x} ${y})"><g class="prize-bloom" opacity="${night ? .65 : 1}">
      <path d="M0 0Q-4 18 0 ${274-y}" stroke="#547948" stroke-width="3" fill="none"/>
      <path d="M-2 24Q-18 24-19 10Q-5 10-2 24M-1 29Q2 16 15 17Q12 28-1 29" fill="#679856"/>
      ${Array.from({length:6},(_,j)=>`<ellipse transform="rotate(${j*60})" cy="-10" rx="6" ry="8" fill="${['#ff8b76','#84c4f6','#ffd25a','#bd98ef','#ffacc4'][i]}" stroke="#fff3db" stroke-width="1.4"/>`).join('')}
      <circle r="7" fill="#ffe279" stroke="#a7713c" stroke-width="1.4"/></g></g>`;
  }).join('');
}

function towerCrane(top, step) {
  const y = Math.max(26,top-105);
  const loadY = step === 2 ? top-30 : y+36;
  return `<g class="tower-crane" stroke="#875738" stroke-linejoin="round" stroke-width="1.8">
    <rect x="304" y="${y}" width="19" height="${264-y}" fill="#ffcf63"/>
    ${Array.from({length:Math.floor((264-y)/20)},(_,i)=>`<path d="M305 ${y+i*20}l17 10-17 10Z" fill="#fff1be"/>`).join('')}
    <path d="M136 ${y}L313 ${y-21}L366 ${y}" fill="none"/>
    <rect x="115" y="${y}" width="253" height="12" rx="3" fill="#ffbd47"/>
    <path d="M120 ${y+1}${'l10 10 10-10'.repeat(12)}" fill="none"/>
    <rect x="340" y="${y+12}" width="26" height="19" rx="3" fill="#687382"/>
    <rect x="279" y="${y+11}" width="29" height="27" rx="4" fill="#ffbf54"/>
    <path d="M284 ${y+15}h18v13h-18Z" fill="#9ed7ea"/>
    <path d="M289 262h49v7h-49Z" fill="#596776"/>
    <circle class="crane-lamp" cx="313" cy="${y-21}" r="4" fill="#ff7165"/>
    <g class="crane-trolley" style="--travel:${step===0?62:step===1?32:0}px">
      <path d="M165 ${y+8}V${loadY}m8 0V${y+8}" stroke="#455465"/>
      <rect x="158" y="${y+6}" width="23" height="10" rx="3" fill="#546475"/>
      <path d="M169 ${loadY-4}l-30 14h60Z" fill="none"/>
      <rect x="129" y="${loadY+10}" width="80" height="13" rx="2" fill="${['#e39774','#c1c9cc','#ffc656'][step]}"/>
      <path d="M141 ${loadY+10}v13m56-13v13" stroke-width="4" stroke="#fff1cf"/>
    </g>
  </g>`;
}
