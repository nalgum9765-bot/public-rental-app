import { SAMPLE_NOTICES, type Notice } from '@/data/notices';

/**
 * 공고 데이터 소스.
 *
 * 지금은 샘플 데이터를 돌려줍니다. 실제 API로 바꿀 때는 이 함수만 교체하면
 * 화면 코드는 그대로 쓸 수 있습니다. 예)
 *   const res = await fetch(`https://apis.data.go.kr/B552555/lhLeaseNoticeInfo1/...&serviceKey=${KEY}`);
 *   return (await res.json()).map(toNotice);
 * 인증키는 앱에 직접 넣지 말고 자체 서버(프록시)를 거쳐 호출하는 것을 권장합니다.
 */
export async function fetchNotices(): Promise<Notice[]> {
  return SAMPLE_NOTICES;
}

export function getNoticeById(id: string): Notice | undefined {
  return SAMPLE_NOTICES.find((n) => n.id === id);
}
