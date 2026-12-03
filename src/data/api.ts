import { SAMPLE_NOTICES, type Notice } from '@/data/notices';

export type NoticeSource = 'api' | 'sample' | 'sample-fallback';

export type NoticeResult = {
  notices: Notice[];
  source: NoticeSource;
  error?: string;
};

/** 배포된 공고 API 서버 (EAS Hosting) */
export const DEFAULT_API_BASE = 'https://public-rental-app.expo.app';

/**
 * 공고 API 서버 주소. 설정 방법은 README '실제 데이터 연동' 참고.
 * - 설정하지 않으면 배포된 서버(DEFAULT_API_BASE) 사용
 * - 'sample' 이면 샘플 데이터만 사용 (화면 개발용)
 * - 빈 값('')이면 같은 서버의 /api/notices (웹 배포용)
 */
const RAW_BASE = process.env.EXPO_PUBLIC_API_BASE_URL ?? DEFAULT_API_BASE;
const API_BASE = RAW_BASE === 'sample' ? undefined : RAW_BASE.replace(/\/$/, '');

/**
 * LH 공고 대표 이미지 주소 (우리 서버가 LH 청약플러스에서 받아 전달).
 * 끄려면 SHOW_LH_IMAGES 를 false 로 — 이미지 대신 건물 그림이 나와요.
 */
export const SHOW_LH_IMAGES = true;

export function noticeImageUrl(n: Notice): string | null {
  if (!SHOW_LH_IMAGES || !n.lhRef || API_BASE === undefined) return null;
  const q = new URLSearchParams({ panId: n.lhRef.panId, ccr: n.lhRef.ccr, upp: n.lhRef.upp, ais: n.lhRef.ais });
  return `${API_BASE}/api/notice-image?${q}`;
}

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
