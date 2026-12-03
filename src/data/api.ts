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

export type NoticePlace = { latitude: number; longitude: number; name: string; address: string };

/** 공고 제목의 단지 이름으로 카카오 장소 검색 (서버 /api/place, 7일 캐시). 못 찾으면 null */
export async function fetchNoticePlace(query: string, region: string): Promise<NoticePlace | null> {
  if (API_BASE === undefined || !query) return null;
  try {
    const res = await fetch(`${API_BASE}/api/place?${new URLSearchParams({ q: query, region })}`);
    if (!res.ok) return null;
    return (await res.json()) as NoticePlace;
  } catch {
    return null;
  }
}

export function roadviewUrl(p: { latitude: number; longitude: number }): string | null {
  if (API_BASE === undefined) return null;
  return `${API_BASE}/api/roadview?lat=${p.latitude}&lng=${p.longitude}`;
}

const TIMEOUT_MS = 25000; // 서버가 캐시 없이 LH에서 새로 받을 때 10초를 넘기기도 해요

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
