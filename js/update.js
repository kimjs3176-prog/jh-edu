// 자동 업데이트: 새 버전이 올라오면 스스로 받아 두었다가,
// 아이가 놀이를 하는 중에는 방해하지 않고 첫 화면으로 돌아왔을 때 바꿔 줘요.
const CHECK_EVERY = 30 * 60 * 1000; // 30분마다 새 버전 확인

const onHome = () => ['', '#', '#/', '#/home'].includes(location.hash);
// 업데이트로 새로 고칠 때는 아이 잠금의 '나가기 막기' 창을 띄우지 않아요
export const updating = { now: false };
// 창이 열려 있거나, 첫 화면에서 보여 줄 새 스티커 축하가 기다리고 있으면 기다려요
const busy = () => !!document.querySelector('.sheet-wrap, .celebrate') || 'pendingSticker' in document.documentElement.dataset;

export function initAutoUpdate() {
  // 안드로이드 앱(APK)은 파일을 앱 안에 담고 있어서 서비스 워커가 필요 없어요(앱 업데이트로 바뀜)
  if (!('serviceWorker' in navigator) || location.protocol === 'file:' || window.AndroidTTS) return;
  let controller = navigator.serviceWorker.controller; // 처음 설치 때는 새로 고칠 필요 없음
  let pending = false;

  const apply = () => {
    if (!pending || !onHome() || busy()) return;
    pending = false;
    sessionStorage.setItem('dino-updated', '1');
    updating.now = true;
    location.reload();
  };

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    const first = !controller;
    controller = navigator.serviceWorker.controller;
    if (first) return;
    pending = true;
    apply();
  });
  window.addEventListener('hashchange', () => setTimeout(apply, 50));
  // 축하 창을 닫은 뒤에도 다시 확인해요
  document.addEventListener('click', () => setTimeout(apply, 400));

  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
    const check = () => { if (navigator.onLine) reg.update().catch(() => {}); };
    setInterval(check, CHECK_EVERY);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    window.addEventListener('online', check);
  }).catch(() => {});

  // 방금 업데이트됐으면 살짝 알려 줘요
  if (sessionStorage.getItem('dino-updated')) {
    sessionStorage.removeItem('dino-updated');
    const t = document.createElement('div');
    t.className = 'update-toast';
    t.setAttribute('role', 'status');
    t.innerHTML = '<span lang="ko">새 버전으로 바뀌었어요!</span> <span lang="en">Updated!</span>';
    document.body.append(t);
    setTimeout(() => t.classList.add('is-out'), 2600);
    setTimeout(() => t.remove(), 3000);
  }
}
