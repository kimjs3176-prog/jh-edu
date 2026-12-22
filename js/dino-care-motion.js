import { glyph } from './icons.js';
// Pose and prop choreography for the existing paper-cutout rig; never writes game state.
const snouts = {
  theropod: [171,55,13], raptor:[181,48,10], pachy:[178,59,10], hadro:[188,51,9],
  sauropod:[183,29,7], ceratops:[170,97,10], mammal:[189,85,7],
  stego:[181,111,7], ankylo:[178,115,7], ptero:[145,73,13], plesio:[188,41,9], mosa:[176,88,11],
};
const art = {
  leaf:'<path d="M9 32C10 21 21 6 37 6c2 18-7 30-23 30z" fill="#8ac65e" stroke="#436e4b" stroke-width="2.3"/><path d="M8 38 29 16m-9 10 10-3m-12 7-1-9" stroke="#537d49" stroke-width="2" stroke-linecap="round"/>',
  fish:'<path d="M10 23 2 12v22l8-9c12 15 24 7 30-2-9-11-22-13-30 0Z" fill="#8ccde3" stroke="#3e6d8f" stroke-width="2.2"/><path d="M21 16q-4 9 1 14" fill="none" stroke="#4d91ac" stroke-width="2"/><circle cx="31" cy="21" r="2" fill="#23435a"/>',
  meat:'<path d="M9 25c-3 5-11 4-8 10 1 3 4 3 6 2 1 3 4 3 6 0l7-7" fill="#fff2cd" stroke="#ae7651" stroke-width="2"/><path d="M12 22C12 11 19 5 28 7c12 1 16 13 9 19-6 7-14 10-19 5z" fill="#db7466" stroke="#854537" stroke-width="2.3"/><path d="M20 16c4-5 13-4 14 2" fill="none" stroke="#ffe0b1" stroke-width="2.6" stroke-linecap="round"/>',
  bowl:'<ellipse cx="22" cy="16" rx="20" ry="7" fill="#fbe8c6" stroke="#925c49" stroke-width="2.4"/><path d="M2 17c2 14 10 18 20 18s18-4 20-18c-10 6-28 6-40 0Z" fill="#db8b72" stroke="#925c49" stroke-width="2.4"/><path d="M16 26h12" stroke="#ffe8bb" stroke-width="2.6" stroke-linecap="round"/>',
  ball:'<circle cx="22" cy="22" r="18.5" fill="#ffd074" stroke="#98584c" stroke-width="2.5"/><path d="M7 13q18-2 20 27M15 5q0 18 25 24" fill="none" stroke="#f48b66" stroke-width="6"/><path d="M15 10q3-3 8-3" fill="none" stroke="#fff5d7" stroke-width="2.5" stroke-linecap="round"/>',
  sponge:'<rect x="4" y="11" width="32" height="22" rx="8" fill="#f0be6b" stroke="#976443" stroke-width="2.4"/><path d="M10 17h21M9 23h15" stroke="#ffe7a0" stroke-width="2.3" stroke-linecap="round"/><circle cx="31" cy="28" r="2" fill="#ba8555"/>',
  foam:'<circle cx="22" cy="22" r="15" fill="#eef9ed" fill-opacity=".72" stroke="#72adb5" stroke-width="2.2"/><path d="M13 20q3-6 7-6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
  tub:'<ellipse cx="22" cy="15" rx="20" ry="7" fill="#9ed8dd"/><path d="M2 15c3 17 8 20 20 20s17-3 20-20c-10 6-28 6-40 0Z" fill="#76b8bb" fill-opacity=".86" stroke="#528c98" stroke-width="2"/><path d="M9 20q13 6 26 0" fill="none" stroke="#f4fcf4" stroke-width="2.2" stroke-linecap="round"/>',
  blanket:'<ellipse cx="22" cy="29" rx="20" ry="7" fill="#8f799f" opacity=".54"/><path d="M4 27c2-9 8-12 18-12s16 3 18 12c-5 7-31 7-36 0Z" fill="#ac91bd" stroke="#686182" stroke-width="2"/><path d="M13 21v7m8-10v10m8-7v7" stroke="#e3cde6" stroke-width="2" stroke-linecap="round"/>',
  moon:'<path d="M28 6C12 6 7 25 18 33c9 7 22 1 23-9C29 28 20 18 28 6Z" fill="#ffe4a5" stroke="#ab815d" stroke-width="2.2"/>',
  sun:'<g fill="none" stroke="#a66c56" stroke-width="2.4" stroke-linecap="round"><path d="M22 3v5m19 14h-5M22 41v-5M3 22h5M8 8l3 3m25-3-3 3m3 25-3-3M8 36l3-3"/></g><circle cx="22" cy="22" r="11" fill="#ffd289" stroke="#d29467" stroke-width="2"/>',
  star:'<path d="M22 4 26 17 40 22 26 27 22 40 18 27 4 22 18 17Z" fill="#ffe6a4" stroke="#c39260" stroke-width="2.3" stroke-linejoin="round"/>',
  heart:'<path d="M22 37C18 33 5 25 5 16c0-10 13-12 17-1 4-11 17-9 17 1 0 9-13 17-17 21Z" fill="#e99283" stroke="#a85d59" stroke-width="2.2" stroke-linejoin="round"/>',
};
export const DINO_COMMANDS = {
  feed: [['먹이가 나왔어요!', 'Food is ready!'], ['냠! 오물오물 씹어요.', 'Catch and chew!'], ['맛있게 먹었어요', 'That was tasty!']],
  bath: [['물과 스펀지가 왔어요!', 'Water and sponge are ready!'], ['등을 보글보글 씻어요.', 'Scrub, scrub, bubbles!'], ['반짝반짝 깨끗해요', 'All clean!']],
  play: [['공이 데굴데굴 굴러와요.', 'Here comes the ball!'], ['공을 톡! 같이 놀아요.', 'Tap the ball and play!'], ['함께 놀았어요!', 'We played together!']],
  sleep: [['쉬어 갈 자리를 펴요.', 'Getting the bed ready.'], ['고개를 낮추고 눈을 감아요.', 'Curl up and close those eyes.'], ['쿨쿨, 쉬고 있어요', 'Sleeping peacefully']],
  wake: [['눈을 떠요.', 'Open those eyes.'], ['기지개를 켜요.', 'Stretch and wake up!'], ['잘 잤어요!', 'Good morning!']],
  clean: [['더러워진 곳을 치워요.', 'Let’s clean up.'], ['톡톡 털어 내요.', 'Brush it all away.'], ['깨끗해졌어요!', 'All tidied up!']],
  hello: [['공룡이 손길을 느꼈어요.', 'Your dino noticed you!'], ['고개를 끄덕여요.', 'A little nod!'], ['반가워요!', 'Hello, friend!']],
  egg: [['알 옆에 다가가요.', 'Come close to the egg.'], ['따뜻하게 돌봐요.', 'Keep it warm and safe.'], ['알이 꿈틀꿈틀!', 'The egg wiggled!']],
};

export function careMouth(pet) {
  if (pet.type === 'theropod' && ['raptor','galli','ovi'].includes(pet.variant)) return snouts.raptor;
  if (pet.type === 'ptero' && pet.variant === 'quetzal') return [168,74,16];
  return snouts[pet.type] || snouts.theropod;
}

export function setupDinoCare(stage, pet, bi, reduced) {
  const caption = document.createElement('p');
  caption.className = 'dino-care-caption';
  caption.setAttribute('role','status');
  caption.setAttribute('aria-live','polite');
  stage.append(caption);
  let layer = null, timers = [], anims = [], jaw = null;
  const stop = () => {
    timers.forEach(clearTimeout); timers = [];
    anims.forEach(a => a.cancel()); anims = [];
    layer?.remove(); jaw?.remove(); layer = null; jaw = null;
    caption.textContent = '';
    delete stage.dataset.dinoCommand; delete stage.dataset.dinoBeat;
  };
  const later = (fn, time) => timers.push(setTimeout(fn,time));
  const mark = (kind,phase,k,e,ico) => {
    stage.dataset.dinoCommand = kind; stage.dataset.dinoBeat = phase;
    caption.innerHTML = `<span class="dino-care-token" aria-hidden="true">${glyph(ico)}</span>${bi(k,e)}`;
  };
  const node = (name,x,y,size) => {
    const e = document.createElement('span'); e.className = 'dino-care-prop';
    e.dataset.dinoProp = name; e.style.left = x+'px'; e.style.top = y+'px'; e.style.width = size+'px';
    e.innerHTML = `<svg viewBox="0 0 44 44">${art[name]}</svg>`;
    layer.append(e); return e;
  };
  const run = (e,frames,ms,delay=0,easing='ease-in-out') => {
    if (!e?.animate) return;
    anims.push(e.animate(frames,{duration:ms,delay,easing,fill:'both'}));
  };
  const pose = (e,transforms,ms,delay) => run(e,transforms.map(transform=>({transform})),ms,delay);
  // 관절도 함께: 같은 마디가 종이 층마다 있어서 모두 움직여요
  const joint = (name,transforms,ms,delay=0) => stage.querySelectorAll('.grow-dino .pt-'+name).forEach(e=>pose(e,transforms,ms,delay));
  const wag = (ms,delay=0) => { joint('tail',['none','rotate(9deg)','rotate(-7deg)','rotate(9deg)','rotate(-7deg)','none'],ms,delay); joint('tail2',['none','rotate(14deg)','rotate(-13deg)','rotate(14deg)','rotate(-13deg)','none'],ms,delay+50); };
  const fade = (e,ms,delay=0) => run(e,[{opacity:0,scale:'.7'},{opacity:1,scale:'1',offset:.2},{opacity:1,scale:'1',offset:.79},{opacity:0,scale:'.9'}],ms,delay);
  function begin(kind, opts={}) {
    stop();
    const beats = DINO_COMMANDS[kind] || DINO_COMMANDS.egg, ico=opts.icon || '✦';
    if (opts.refused) {
      mark(kind,'rest',opts.refused[0],opts.refused[1],'✦');
      const t = stage.querySelector('.grow-dino');
      if (t && !reduced() && !stage.classList.contains('is-night')) pose(t,['none','rotate(-4deg)','rotate(3deg)','none'],450);
      later(stop,1850); return;
    }
    if (reduced() || !stage.isConnected) {
      mark(kind,'done',...(kind==='egg' && opts.finish ? opts.finish : beats[2]),ico);
      later(stop,2000); return;
    }
    if (stage.getBoundingClientRect().bottom < window.innerHeight * .28) stage.scrollIntoView({block:'start',behavior:'instant'});
    mark(kind,'ready',beats[0][0],beats[0][1],ico);
    const target = stage.querySelector('.grow-dino, .grow-egg');
    const svg = target?.querySelector('.dino');
    const bounds = stage.getBoundingClientRect(), t = (svg || target || stage).getBoundingClientRect();
    const x=t.left-bounds.left+t.width*.48, y=t.top-bounds.top+t.height*.52;
    const foot=Math.min(bounds.height-54,t.bottom-bounds.top-12);
    const size=Math.min(66,Math.max(36,t.width*.27));
    const shift=Math.min(52,Math.max(26,t.width*.12));
    layer = document.createElement('div'); layer.className='dino-care-stage';layer.setAttribute('aria-hidden','true');stage.append(layer);
    let meet=600, done=1450, end=2300;
    if (kind==='feed' && svg) {
      const [mx,my,mw] = careMouth(pet);
      const paper = svg.querySelector('.dino-paper');
      const eye = paper?.querySelector('.dino-eye');
      const rig = eye?.closest('.pt') || paper;
      if (rig) {
        const matrix=rig.getScreenCTM();
        if (matrix) {
          const q=new DOMPoint(mx,my).matrixTransform(matrix);
          const mouthX=q.x-bounds.left, mouthY=q.y-bounds.top;
          const launchX=Math.min(bounds.width-33,mouthX+Math.max(48,shift*1.4));
          const launchY=Math.min(bounds.height-56,mouthY+Math.max(70,shift*1.7));
          const dish=node('bowl',launchX,launchY+17,size*1.2);fade(dish,1780);
          const dishKind=pet.diet==='meat'?'meat':pet.diet==='fish'?'fish':'leaf';
          const snack=node(dishKind,launchX,launchY-2,size);
          const dx=mouthX-launchX,dy=mouthY-launchY;
          run(snack,[{opacity:0,transform:'translateY(12px) scale(.4)'},{opacity:1,transform:'translateY(0px) scale(1.13)',offset:.23},
            {opacity:1,transform:"translate("+(dx*.52)+"px,"+(dy*.7-25)+"px) rotate(-22deg)",offset:.55},
            {opacity:1,transform:"translate("+dx+"px,"+dy+"px) scale(.52)",offset:.83},
            {opacity:0,transform:"translate("+dx+"px,"+dy+"px) scale(.1)"}],910);
          jaw=document.createElementNS('http://www.w3.org/2000/svg','g');
          jaw.classList.add('dino-care-jaw');jaw.setAttribute('aria-hidden','true');
          jaw.innerHTML=`<ellipse cx="${mx}" cy="${my}" rx="${mw*.68}" ry="${mw*.36}" fill="#57313b" stroke="#9f6553" stroke-width="1.3"/><ellipse cx="${mx+mw*.13}" cy="${my+mw*.15}" rx="${mw*.35}" ry="${mw*.13}" fill="#f39c92"/>`;
          rig.append(jaw);
          const bite = [0,.33,.63,1].flatMap((o,i)=>i===3?[{opacity:0,transform:'scaleY(.2)',offset:1}]:
            [{opacity:1,transform:`scaleY(${i===0?1.6:1})`,offset:o},{opacity:.25,transform:'scaleY(.27)',offset:o+.18}]);
          if (svg.querySelector('.pt-jaw')) { // 진짜 턱이 있는 친구는 턱으로 씹어요
            joint('jaw',['rotate(-3deg)','rotate(18deg)','rotate(-6deg)','rotate(15deg)','rotate(-6deg)','rotate(12deg)','rotate(-3deg)'],1180,420);
          } else run(jaw,bite,850,660);
          wag(1500,900);
          pose(target,['none','translateX(-5px) rotate(-4deg)','translateX(8px) rotate(5deg)','translateX(4px) rotate(0deg)','none'],1040,85);
          pose(svg,['none','scaleY(.94)','scaleY(1.04)','scaleY(.94)','scaleY(1.04)','scaleY(.96)','none'],740,860);
          for(let i=0;i<3;i++) {
            const crumb=node(i===1?'heart':'star',mouthX-8+i*8,mouthY,size*.31);
            run(crumb,[{opacity:0,transform:'scale(.2)'},{opacity:1,offset:.22},{opacity:0,transform:`translate(${i*19-14}px,${-29-i*8}px) scale(.6)`}],480,850+i*160);
          }
          meet=760;done=1650;end=2460;
        }
      }
    } else if (kind==='bath') {
      fade(node('tub',x,foot,size*2.48),1900);
      const sponge=node('sponge',x-shift,y,size);
      run(sponge,[{opacity:0,transform:'translateY(-42px) scale(.6)'},{opacity:1,transform:'none',offset:.18},
        {transform:`translate(${shift*1.23}px,-15px) rotate(-18deg)`,offset:.36},{transform:'translate(-12px,9px) rotate(14deg)',offset:.5},
        {transform:`translate(${shift*1.4}px,-11px) rotate(-14deg)`,offset:.71},{opacity:0,transform:'translateY(25px) scale(.65)'}],1590);
      for(let i=0;i<7;i++){
        const bubble=node('foam',x+(i-3)*size*.24,y+i%3*6,size*(.34+i%3*.13));
        run(bubble,[{opacity:0,transform:'scale(.3)'},{opacity:1,offset:.23},{opacity:0,transform:`translate(${(i-3)*9}px,-${32+9*i}px) scale(1.15)`}],1000,310+i*90);
      }
      pose(target,['none','translateY(7px) rotate(-3deg)','translateY(4px) rotate(3deg)','translateY(6px) rotate(-2deg)','none'],1440,180);
      done=1620;
    } else if (kind==='play') {
      const ball=node('ball',x+shift*1.6,foot-3,size*.79);
      run(ball,[{opacity:0,transform:'translateX(38px) rotate(80deg)'},{opacity:1,offset:.16},{transform:`translate(-${shift*1.16}px,0) rotate(-125deg)`,offset:.43},
        {transform:'translate(0,-65px) rotate(110deg)',offset:.67},{opacity:1,offset:.8},{opacity:0,transform:`translate(${shift*1.55}px,8px) rotate(285deg)`}],1640);
      joint('knee',['none','rotate(18deg)','rotate(40deg)','rotate(12deg)','none'],880,325);wag(1500,300);
      pose(target,['none','rotate(5deg)','translate(12px,-22px) rotate(5deg)','translate(0,5px) scale(1.08,.92)','none'],880,325);
      fade(node('star',x+shift*1.75,foot-45,size*.42),640,1000);
    } else if (kind==='sleep') {
      fade(node('blanket',x,foot,size*1.95),1920);
      fade(node('moon',x+shift, y-shift,size*.78),1720,230);
      pose(target,['none','translateY(9px) rotate(6deg)','translateY(15px) scaleY(.83)'],920);
      meet=460;done=1220;end=2370;
    } else if (kind==='wake') {
      fade(node('sun',x+shift,y-shift,size*.88),1500);
      pose(target,['translateY(12px) scaleY(.88)','translateY(-10px) scaleY(1.06)','none'],870);
      meet=350;done=1050;end=2050;
    } else if (kind==='clean') {
      const p=opts.at || [bounds.width*.21,bounds.height*.72];
      for(let i=0;i<4;i++)fade(node(i%2?'foam':'star',p[0]+i*13-13,p[1]-i%2*13,size*.55),740,120*i);
      meet=310;done=870;end=1700;
    } else if (kind==='hello') {
      fade(node('heart',x+shift*.7,y-shift*.62,size*.8),1250,90);
      wag(1300,80);joint('head',['none','rotate(-6deg)','rotate(5deg)','none'],820);
      pose(target,['none','translateY(5px) rotate(5deg)','translateY(-7px) rotate(-3deg)','none'],820);
      meet=310;done=940;end=1830;
    } else {
      fade(node('heart',x+shift*.7,y-shift*.62,size*.8),1460,130);
      pose(target,['none','rotate(-5deg)','rotate(4deg)','none'],740,140);
      meet=350;done=1060;end=2040;
    }
    later(()=>mark(kind,'doing',beats[1][0],beats[1][1],ico),meet);
    later(()=>mark(kind,'done',...(kind==='egg' && opts.finish ? opts.finish : beats[2]),ico),done);
    later(stop,end);
  }
  return { begin, stop };
}
