// 쉬는 시간: 부모님이 정한 만큼 놀면 잠깐 쉬자고 말해요. 처음에는 꺼져 있어요.
export const REST_CHOICES = [0, 15, 20, 30];
const IDLE = 90 * 1000;  // 이만큼 아무것도 누르지 않으면 논 시간으로 세지 않아요
const LATE = 3 * 60 * 1000; // 화면을 옮기지 않아도 이만큼 지나면 알려요

// 실제로 만지며 논 시간만 세요. now는 밀리초를 돌려주는 함수예요.
export function restClock(minutes, now = Date.now) {
  let played = 0, last = now(), touched = now();
  return {
    touch() { touched = now(); },
    tick(visible = true) {
      const t = now();
      // 태블릿이 잠들었다 깨어난 긴 시간은 논 시간이 아니에요
      if (visible && t - touched < IDLE) played += Math.min(t - last, 30000);
      last = t;
    },
    // moving: 화면을 옮기는 중이면 바로, 아니면 조금 더 기다렸다가
    due(moving) {
      const limit = minutes() * 60000;
      return limit > 0 && played >= limit + (moving ? 0 : LATE);
    },
    reset() { played = 0; last = now(); },
  };
}
