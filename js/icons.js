// 그림책 아이콘: 기기마다 다르게 보이는 이모지 대신, 앱 그림과 같은 결의 벡터 그림을 보여 줘요.
// 자료(data.js 등)에는 이모지를 그대로 두고, 화면에 그릴 때만 glyph()로 바꿔요.
const ART = {
  meat: '<path d="M14 29 L8 35 a4 4 0 0 0 6 6 l6-6" fill="#FBF2DE" stroke="#B69978" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="27" cy="21" rx="15" ry="12" transform="rotate(-35 27 21)" fill="#D96B52" stroke="#8C3828" stroke-width="2.5"/><ellipse cx="24" cy="18" rx="7.5" ry="5.5" transform="rotate(-35 24 18)" fill="#F39F88"/><circle cx="24" cy="18" r="2.6" fill="#FFF7EC"/>',
  plants: '<path d="M24 41 V18" stroke="#4D7F44" stroke-width="3.2" stroke-linecap="round"/><path d="M24 30 C13 28 8 18 14 10 C22 14 26 22 24 30Z" fill="#76BA6B" stroke="#3E6E3B" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 24 C34 22 40 13 36 6 C28 10 23 17 24 24Z" fill="#8CD07B" stroke="#3E6E3B" stroke-width="2.2" stroke-linejoin="round"/>',
  fish: '<path d="M35 24 L44 16 V32 Z" fill="#63A8D6" stroke="#2F6A91" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="22" cy="24" rx="15" ry="10" fill="#7EC0E8" stroke="#2F6A91" stroke-width="2.4"/><path d="M18 16 Q22 24 18 32" fill="none" stroke="#FFFFFF" stroke-width="2.4" opacity="0.7" stroke-linecap="round"/><circle cx="14" cy="22" r="2.4" fill="#283039"/><circle cx="13.2" cy="21.2" r="0.9" fill="#FFFFFF"/>',
  ruler: '<g transform="rotate(-38 24 24)"><rect x="6" y="16" width="36" height="16" rx="4" fill="#FFD36B" stroke="#B67E1E" stroke-width="2.4"/><path d="M13 16 v6 M19 16 v4 M25 16 v6 M31 16 v4 M37 16 v6" stroke="#8C5F12" stroke-width="2.2" stroke-linecap="round"/></g>',
  egg: '<path d="M24 6 C33 6 38 19 38 29 C38 37 32 42 24 42 C16 42 10 37 10 29 C10 19 15 6 24 6Z" fill="#FAF0D5" stroke="#B59668" stroke-width="2.5"/><circle cx="20" cy="22" r="4" fill="#92B6D6"/><circle cx="29" cy="29" r="3" fill="#92B6D6"/><ellipse cx="18" cy="14" rx="3" ry="5" transform="rotate(20 18 14)" fill="#FFFFFF" opacity="0.7"/>',
  bath: '<circle cx="21" cy="27" r="12" fill="#CBEAF7" stroke="#6BA8C9" stroke-width="2.4"/><circle cx="34" cy="16" r="7" fill="#D9F1FA" stroke="#6BA8C9" stroke-width="2.2"/><circle cx="35" cy="34" r="5" fill="#E3F5FC" stroke="#6BA8C9" stroke-width="2"/><path d="M15 23 a5 5 0 0 1 6 -4" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>',
  ball: '<circle cx="24" cy="24" r="16" fill="#FFFDF7" stroke="#454E5A" stroke-width="2.5"/><polygon points="24,15 31,20 28,28 20,28 17,20" fill="#4E5866"/><path d="M24 15 V8 M31 20 L38 17 M28 28 L33 36 M20 28 L15 36 M17 20 L10 17" stroke="#4E5866" stroke-width="2.2"/>',
  moon: '<path d="M31 8 A16 16 0 1 0 40 32 A13 13 0 0 1 31 8Z" fill="#FFD35F" stroke="#C4891A" stroke-width="2.4" stroke-linejoin="round"/><circle cx="35" cy="15" r="2.2" fill="#FFF3B8"/>',
  crown: '<path d="M8 34 L6 16 L17 24 L24 11 L31 24 L42 16 L40 34 Z" fill="#FFD24C" stroke="#B67C0E" stroke-width="2.5" stroke-linejoin="round"/><rect x="8" y="34" width="32" height="6" rx="2.5" fill="#F2B12C" stroke="#B67C0E" stroke-width="2.2"/><circle cx="24" cy="28" r="3" fill="#E86A3B"/>',
  star: '<path d="M24 6 L29.5 17.5 L42 19.2 L32.8 28 L35 40.5 L24 34.4 L13 40.5 L15.2 28 L6 19.2 L18.5 17.5 Z" fill="#FFCD4B" stroke="#C78A10" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 11 L27 18 L18 22" fill="none" stroke="#FFF8D2" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>',
  heart: '<path d="M24 40 C12 31 7 24 7 17 C7 11.5 11.5 8 16.5 8 C20 8 22.8 10 24 12.6 C25.2 10 28 8 31.5 8 C36.5 8 41 11.5 41 17 C41 24 36 31 24 40Z" fill="#F47C73" stroke="#B9443C" stroke-width="2.4" stroke-linejoin="round"/><circle cx="16.5" cy="15.5" r="2.6" fill="#FFD4CF" opacity="0.85"/>',
  paw: '<ellipse cx="24" cy="30" rx="10" ry="8" fill="#6F8AC7" stroke="#3F568B" stroke-width="2.2"/><circle cx="13" cy="20" r="4.2" fill="#6F8AC7" stroke="#3F568B" stroke-width="2"/><circle cx="20.5" cy="13.5" r="4.2" fill="#6F8AC7" stroke="#3F568B" stroke-width="2"/><circle cx="29" cy="14" r="4.2" fill="#6F8AC7" stroke="#3F568B" stroke-width="2"/><circle cx="35.5" cy="20.5" r="4.2" fill="#6F8AC7" stroke="#3F568B" stroke-width="2"/>',
};
const NAME = { '🍖': 'meat', '🌿': 'plants', '🐟': 'fish', '📏': 'ruler', '🥚': 'egg', '🫧': 'bath', '⚽': 'ball', '🌙': 'moon', '👑': 'crown', '⭐': 'star', '💛': 'heart', '💗': 'heart', '🐾': 'paw' };
const KNOWN = new RegExp(Object.keys(NAME).join('|'), 'gu');
export const glyph = (text) => String(text ?? '').replace(KNOWN, (e) => `<svg class="ico-art" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${ART[NAME[e]]}</svg>`);

// 공룡 알: 껍데기의 둥근 빛과 그늘. 얼룩은 알 속 친구의 색이라 누가 나올지 짐작해 볼 수 있어요.
// 색 번짐(egg-shell-v2 등)은 index.html의 공용 defs에 있어요. 크기는 200×240 안에 그려요.
const SHELL = 'M100 14 C150 14 182 96 182 148 C182 196 146 224 100 224 C54 224 18 196 18 148 C18 96 50 14 100 14 Z';
export const eggArt = (color) => `<path class="egg-shell" d="${SHELL}" fill="#FFFDF6" stroke="#FFFDF6" stroke-width="13"/>
  <path d="${SHELL}" fill="url(#egg-shell-v2)" stroke="#B6996A" stroke-width="3.5"/>
  <g fill="${color}" opacity=".62"><ellipse cx="70" cy="112" rx="19" ry="14" transform="rotate(-18 70 112)"/><ellipse cx="130" cy="84" rx="12" ry="10" transform="rotate(20 130 84)"/><ellipse cx="137" cy="156" rx="22" ry="15" transform="rotate(-12 137 156)"/><ellipse cx="66" cy="180" rx="11" ry="8" transform="rotate(14 66 180)"/></g>
  <ellipse cx="68" cy="72" rx="16" ry="31" transform="rotate(26 68 72)" fill="#fff" opacity=".6"/><circle cx="46" cy="116" r="5" fill="#fff" opacity=".5"/>`;

// 둥지: 알 뒤와 앞을 나눠 그려서 알이 둥지 안에 폭 들어가 있어요. 256×(약 130) 크기, 가운데가 x=160.
export const nestBack = `<ellipse cx="160" cy="236" rx="108" ry="30" fill="#7D5533"/><path d="M62 232 Q160 198 258 232" fill="#9A6D44" stroke="#6E492B" stroke-width="2.5"/>
  <g fill="url(#nest-leaf)" stroke="#3B6E43" stroke-width="1.5" stroke-linejoin="round"><path d="M68 232 C44 214 34 190 42 168 C58 184 72 204 76 230Z"/><path d="M82 238 C64 218 62 198 74 184 C84 202 90 218 88 238Z"/><path d="M252 232 C276 214 286 190 278 168 C262 184 248 204 244 230Z"/><path d="M238 238 C256 218 258 198 246 184 C236 202 230 218 232 238Z"/></g>`;
export const nestFront = `<path d="M52 226 C72 268 116 286 160 286 C204 286 248 268 268 226 C228 242 92 242 52 226Z" fill="url(#nest-front)" stroke="#634022" stroke-width="3" stroke-linejoin="round"/>
  <g fill="none" stroke="#E0B684" stroke-width="3.2" stroke-linecap="round" opacity=".75"><path d="M74 238 Q128 258 184 246"/><path d="M108 262 Q168 274 236 252"/><path d="M148 246 Q198 256 252 238"/></g>
  <g fill="none" stroke="#6B4626" stroke-width="2.6" stroke-linecap="round" opacity=".55"><path d="M64 248 Q112 272 172 264"/><path d="M180 268 Q224 264 258 244"/></g>
  <ellipse cx="98" cy="280" rx="16" ry="8" fill="#D1C2B0" stroke="#9B8B78" stroke-width="1.5"/><ellipse cx="222" cy="281" rx="12" ry="6.5" fill="#C4B3A0" stroke="#91806D" stroke-width="1.5"/>`;
