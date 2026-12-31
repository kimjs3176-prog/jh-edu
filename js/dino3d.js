// 공룡 도감의 입체 공룡: 블렌더로 빚은 모형(tools/blender/dinos3d.py)을 손가락으로 돌려 봐요.
// Three.js와 모형은 단추를 눌렀을 때만 불러와요. 못 불러오면 그림 공룡 그대로예요.
import { readGlb } from './globe.js';

export const DINO3D = ['trex', 'tri', 'brachio', 'stego'];
let pack = null;
const load = () => (pack ||= Promise.all([
  import('./vendor/three.globe.min.js'),
  fetch(new URL('../css/dino3d/dinos.glb', import.meta.url)).then((r) => { if (!r.ok) throw new Error('model'); return r.arrayBuffer(); }).then(readGlb),
]).catch((e) => { pack = null; throw e; }));

// box 안에 캔버스를 넣고 id 공룡을 보여 줘요. 돌려주는 함수를 부르면 정리해요.
export async function mountDino3d(box, id, { reduced = () => false, onTap = () => {} } = {}) {
  const [T, models] = await load();
  const part = models[id];
  if (!part) throw new Error('no model');
  const canvas = document.createElement('canvas');
  canvas.className = 'dino3d-canvas'; canvas.setAttribute('aria-hidden', 'true');
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, 0.1, 50), spin = new T.Group();
  scene.add(spin, new T.HemisphereLight(0xffffff, 0xb9a98f, 1.5));
  const sun = new T.DirectionalLight(0xfff1d6, 2.1); sun.position.set(-2, 3.5, 3); scene.add(sun);
  const geo = new T.BufferGeometry();
  for (const k of ['position', 'normal', 'color']) geo.setAttribute(k, new T.BufferAttribute(part[k].array, part[k].size, part[k].normalized));
  geo.setIndex(new T.BufferAttribute(part.index.array, 1));
  geo.computeBoundingBox();
  const tall = geo.boundingBox.max.y, sway = { value: 0 };
  const mat = new T.MeshPhongMaterial({ vertexColors: true, color: new T.Color(1.45, 1.45, 1.45), specular: 0x2a2622, shininess: 34 });
  // 살아 있는 느낌: 꼬리는 살랑, 머리는 끄덕 (꼭짓점을 살짝 밀어요)
  mat.onBeforeCompile = (s) => {
    s.uniforms.sway = sway;
    s.vertexShader = 'uniform float sway;\n' + s.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
       float tailK = smoothstep(-.15, -1., position.x), headK = smoothstep(.35, 1., position.x);
       transformed.z += sin(sway * 2.2 + position.x * 2.4) * .09 * tailK * tailK;
       transformed.y += sin(sway * 1.3) * .035 * headK * headK;
       transformed.y *= 1. + sin(sway * 1.7) * .008;`);
  };
  spin.add(new T.Mesh(geo, mat));
  // 바닥 그림자
  const blot = document.createElement('canvas'); blot.width = blot.height = 128;
  const c = blot.getContext('2d'), g = c.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(60,40,25,.42)'); g.addColorStop(1, 'rgba(60,40,25,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  const shadeTex = new T.CanvasTexture(blot), shadeGeo = new T.CircleGeometry(1, 40);
  const shadeMat = new T.MeshBasicMaterial({ map: shadeTex, transparent: true, depthWrite: false });
  const shade = new T.Mesh(shadeGeo, shadeMat);
  shade.rotation.x = -Math.PI / 2; shade.scale.set(1.25, 0.55, 1); shade.position.y = 0.004; spin.add(shade);

  box.append(canvas);
  let yaw = -0.55, pitch = 0.12, vel = 0, idle = !reduced(), raf = 0, last = performance.now(), t = 0, alive = true;
  const size = () => {
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(size); ro.observe(box); size();
  const draw = () => {
    // 몸 전체가 보이도록: 가로 2, 세로 tall인 상자를 화면에 맞춰요
    const half = Math.tan(15 * Math.PI / 180), need = Math.max((tall / 2 + 0.2) / half, 1.06 / (half * camera.aspect));
    spin.rotation.y = yaw;
    camera.position.set(0, tall / 2 + Math.sin(pitch) * need * 0.6, Math.cos(pitch) * need + 0.4);
    camera.lookAt(0, tall / 2, 0);
    renderer.render(scene, camera);
    canvas.dataset.yaw = yaw.toFixed(3);
  };
  const frame = (now) => {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!reduced()) { t += dt; sway.value = t; }
    if (!drag) { if (idle) yaw += dt * 0.35; else if (Math.abs(vel) > 0.01) { yaw += vel * dt; vel *= Math.pow(0.04, dt); } }
    draw();
  };
  let drag = null;
  const down = (e) => { if (drag) return; e.stopPropagation(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); idle = false; vel = 0; };
  const move = (e) => {
    if (drag?.id !== e.pointerId) return;
    const k = 3.2 / Math.max(120, box.clientWidth), dx = (e.clientX - drag.x) * k;
    drag.moved += Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y);
    if (drag.moved < 6) return;
    yaw += dx; vel = dx * 60; pitch = Math.max(-0.1, Math.min(0.7, pitch + (e.clientY - drag.y) * k * 0.6));
    drag.x = e.clientX; drag.y = e.clientY;
  };
  const up = (e) => {
    if (drag?.id !== e.pointerId) return;
    const tap = drag.moved < 8 && e.type === 'pointerup'; drag = null;
    if (tap) onTap();
  };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  raf = requestAnimationFrame(frame);
  return () => {
    alive = false; cancelAnimationFrame(raf); ro.disconnect();
    for (const x of [geo, mat, shadeTex, shadeGeo, shadeMat]) x.dispose();
    renderer.dispose(); renderer.forceContextLoss?.(); canvas.remove();
  };
}
