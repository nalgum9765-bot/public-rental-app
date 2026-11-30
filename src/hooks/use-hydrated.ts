import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * 서버 렌더링 중이거나 하이드레이션 전이면 false.
 * 웹(output: server)에서 날짜·색상 테마·저장소처럼 서버와 브라우저가 다른 값을 쓰는 화면을
 * 브라우저에서만 그리도록 할 때 사용합니다.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
