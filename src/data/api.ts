import { SAMPLE_NOTICES, type Notice } from '@/data/notices';

export type NoticeSource = 'api' | 'sample' | 'sample-fallback';

export type NoticeResult = {
  notices: Notice[];
  source: NoticeSource;
  error?: string;
};

/**
 * 공고 API 서버 주소. 설정 방법은 README '실제 데이터 연동' 참고.
 * - 비어 있으면 샘플 데이터 사용
 * - 웹에서 같은 서버로 배포했다면 '/' 만 넣어도 됨
 */
const API_BASE = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, '');

const TIMEOUT_MS = 10000;

export async function fetchNotices(): Promise<NoticeResult> {
  if (API_BASE === undefined) {
    return { notices: SAMPLE_NOTICES, source: 'sample' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${API_BASE}/api/notices`, { signal: controller.signal, cache: 'no-store' });
    const body = (await res.json()) as { notices?: Notice[]; error?: string };
    if (!res.ok || !Array.isArray(body.notices)) {
      throw new Error(body.error ?? `HTTP ${res.status}`);
    }
    return { notices: body.notices, source: 'api' };
  } catch (e) {
    // 네트워크·키 문제여도 앱은 계속 쓸 수 있게 샘플로 대체
    return { notices: SAMPLE_NOTICES, source: 'sample-fallback', error: String(e) };
  } finally {
    clearTimeout(timer);
  }
}
