// 이 집은 이해를 돕기 위해 구조를 단순화한 단면도예요.
const parts = {
  foundation: ['기초', 'Foundation', '기둥이 받는 무게를 넓게 펴서 땅에 전해요.', 'Spreads the load from the columns into the ground.'],
  column: ['기둥', 'Column', '세로로 서서 보를 받치고 무게를 기초로 내려 보내요.', 'Stands upright, supports the beam, and carries its load down to the foundation.'],
  beam: ['보', 'Beam', '가로로 놓여 바닥판과 지붕을 받치고, 무게를 기둥에 전해요.', 'Spans across the columns and carries loads from the floor and roof to them.'],
  slab: ['바닥판', 'Floor slab', '우리가 걸어 다니는 바닥을 만들어요. 이 그림에서는 보가 바닥판을 받쳐요.', 'Makes the floor we walk on. In this example, beams support the floor slab.'],
  roof: ['지붕', 'Roof', '비와 햇빛을 막아요. 이 집에서는 지붕 무게를 보가 받아요.', 'Keeps out the rain and sun. In this house, a beam supports its weight.'],
  ground: ['땅', 'Ground', '기초 아래에서 집의 무게를 받아요.', 'Carries the building’s load beneath the foundation.'],
};
const path = ['roof', 'beam', 'column', 'foundation', 'ground'];
const bi = (ko, en) => `<span class="bi-ko" lang="ko">${ko}</span><span class="bi-en" lang="en">${en}</span>`;

export function constructionPart(id, floors) {
  if (floors === 0 || id === 'excavator') return 'foundation';
  if (id === 'crane') return 'beam';
  if (id === 'forklift') return 'column';
  if (id === 'ladder') return 'roof';
  return 'slab';
}

const diagram = `<svg class="build-section-diagram" viewBox="0 0 410 248" aria-hidden="true" focusable="false">
  <defs><pattern id="section-soil" width="15" height="11" patternUnits="userSpaceOnUse"><path d="M3 4h3m5 5h2" stroke="#b27d68" stroke-width="1.4" stroke-linecap="round"/></pattern></defs>
  <rect x="5" y="4" width="400" height="239" rx="19" fill="#e0ece6"/>
  <path d="M50 85H80m262-2h34m-30-8h16M19 38h54m-48-8h16" stroke="#f7f5e4" stroke-width="4" stroke-linecap="round"/>
  <path d="M112 74h186v108H112z" fill="#fff7da" stroke="#dcc5a7" stroke-width="2"/>
  <g class="section-shape" data-part="ground" fill="#e0b290" stroke="#a4735e">
    <path d="M7 186q49-8 96-1 79 9 172 0 58-6 128 1v52H7z"/>
    <path d="M9 194h392v40H9z" fill="url(#section-soil)" stroke="none"/>
  </g>
  <g class="section-shape" data-part="foundation" fill="#a6b7b5" stroke="#587977">
    <path d="M101 177h207v26H101z"/><path d="M87 200h39v14H87zM284 200h39v14h-39z"/>
    <path d="M112 190h184" stroke="#e3ebe0" stroke-dasharray="12 6"/>
  </g>
  <g class="section-shape" data-part="column" fill="#efc582" stroke="#947141">
    <rect x="106" y="73" width="20" height="106" rx="2"/><rect x="284" y="73" width="20" height="106" rx="2"/>
    <path d="M112 88v82m178-82v82" stroke="#ffe9b7"/>
  </g>
  <g class="section-shape" data-part="beam" fill="#a6c4a0" stroke="#557d62">
    <rect x="99" y="69" width="212" height="15" rx="3"/><rect x="105" y="132" width="200" height="13" rx="3"/>
    <path d="M108 74h190m-187 63h184" stroke="#e1ecbe"/>
  </g>
  <g class="section-shape" data-part="slab" fill="#acbbce" stroke="#55748d">
    <path d="M104 119h202v12H104z"/><path d="M111 123h187" stroke="#e2edee"/>
  </g>
  <g class="section-shape" data-part="roof" fill="#e7a48c" stroke="#9c634d">
    <path d="m83 69 120-47 124 47z"/><path d="m104 64 100-35 103 35m-177-5h148" fill="none" stroke="#ffdfbe"/>
  </g>
  <g class="build-weight-lines" fill="none" stroke="#313f58" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <path data-flow="roof" d="M205 42v22m-6-6 6 6 6-6"/>
    <path data-flow="slab" d="M205 104v25m-6-6 6 6 6-6"/>
    <path data-flow="beam" d="M203 149h-66m6-6-6 6 6 6m65-6h66m-6-6 6 6-6 6"/>
    <path data-flow="column" d="M116 149v26m-6-6 6 6 6-6m172-20v26m-6-6 6 6 6-6"/>
    <path data-flow="foundation" d="M115 185v35m-6-6 6 6 6-6m174-35v35m-6-6 6 6 6-6"/>
    <path data-flow="ground" d="M115 220h57m-6-6 6 6-6 6m129-6h-57m6-6-6 6 6 6"/>
  </g>
</svg>`;

export function mountBuildingGuide(side, currentPart) {
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'build-inside-trigger';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.innerHTML = `<span class="inside-icon" aria-hidden="true">▤</span>${bi('건물 속 보기', 'Look inside')}`;
  side.querySelector('.grow-guide').after(trigger);

  const dialog = document.createElement('dialog');
  dialog.className = 'build-inside';
  dialog.setAttribute('aria-labelledby', 'build-inside-title');
  dialog.innerHTML = `
    <header class="inside-head"><h2 id="build-inside-title">${bi('건물은 어떻게 서 있을까?', 'What holds a building up?')}</h2>
      <button type="button" class="inside-close" aria-label="닫기 · Close">×</button></header>
    <div class="inside-grid">
      ${diagram}
      <div class="inside-learn">
        <div class="inside-parts" role="group" aria-label="건물의 부분 · Building parts">
          ${Object.entries(parts).map(([id, [ko, en]]) => `<button type="button" aria-pressed="false" data-inside-part="${id}">${bi(ko, en)}</button>`).join('')}
        </div>
        <div class="inside-copy" role="status" aria-atomic="true"></div>
        <button type="button" class="inside-weight">${bi('무게 따라가기', 'Follow the weight')}</button>
      </div>
    </div>
    <p class="inside-foot">${bi('이 그림에서는 지붕과 바닥의 무게가 보 → 기둥 → 기초 → 땅으로 전해져요. 건물마다 구조와 재료는 달라요.', 'In this example, roof and floor loads travel through the beams, columns, foundation, and into the ground. Buildings can use different structures and materials.')}</p>`;
  side.append(dialog);
  const copy = dialog.querySelector('.inside-copy');
  const buttons = Array.from(dialog.querySelectorAll('[data-inside-part]'));
  const scene = dialog.querySelector('svg');
  const weight = dialog.querySelector('.inside-weight');
  let step = -1, lastJob = null;
  const select = (id, flow = false) => {
    // 지붕과 바닥판의 무게가 먼저 서로에게 전달되는 게 아니라, 둘 다 보가 받아요.
    const startParts = flow && id === 'roof';
    const selected = key => key === id || startParts && key === 'slab';
    for (const button of buttons) button.setAttribute('aria-pressed', String(selected(button.dataset.insidePart)));
    for (const shape of scene.querySelectorAll('[data-part]')) shape.classList.toggle('is-part-selected', selected(shape.dataset.part));
    for (const arrow of scene.querySelectorAll('[data-flow]')) arrow.classList.toggle('is-weight-step', flow && selected(arrow.dataset.flow));
    const [ko, en, expl, meaning] = startParts
      ? ['지붕과 바닥판', 'Roof and floor slab', '둘 다 자기 무게를 아래에 있는 보에 전해요.', 'Both pass their loads to the beams beneath them.']
      : parts[id];
    copy.innerHTML = `<strong>${bi(flow ? `${step + 1}/${path.length} · ${ko}` : ko, flow ? `${step + 1}/${path.length} · ${en}` : en)}</strong><p>${bi(expl, meaning)}</p>`;
    weight.innerHTML = bi(...(flow && step < path.length - 1 ? ['다음 무게 길', 'Next step'] : flow ? ['다시 따라가기', 'Follow again'] : ['무게 따라가기', 'Follow the weight']));
  };
  const inspect = id => { step = -1; select(id); };
  dialog.querySelector('.inside-close').onclick = () => dialog.close();
  for (const button of buttons) button.onclick = () => inspect(button.dataset.insidePart);
  scene.onclick = event => {
    const id = event.target.closest('[data-part]')?.dataset.part;
    if (id) inspect(id);
  };
  weight.onclick = () => {
    step = (step + 1) % path.length;
    select(path[step], true);
  };
  trigger.onclick = () => {
    const selected = lastJob || currentPart() || 'foundation';
    inspect(selected);
    dialog.showModal();
    buttons.find(b => b.dataset.insidePart === selected)?.focus({ preventScroll: true });
  };
  return { setJob: id => { lastJob = id; }, close: () => { if (dialog.open) dialog.close(); } };
}
