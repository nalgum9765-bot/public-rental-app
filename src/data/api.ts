import type { Complex, HouseKind } from '@/data/complexes';
import type { LhDetail } from '@/lib/lh-detail';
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
export async function fetchNoticePlace(
  query: string,
  region: string,
  mode: 'keyword' | 'address' = 'keyword',
): Promise<NoticePlace | null> {
  if (API_BASE === undefined || !query) return null;
  try {
    const res = await fetch(`${API_BASE}/api/place?${new URLSearchParams({ q: query, region, mode })}`);
    if (!res.ok) return null;
    return (await res.json()) as NoticePlace;
  } catch {
    return null;
  }
}

export function roadviewUrl(p: { latitude: number; longitude: number }): string | null {
  if (API_BASE === undefined) return null;
  // 카카오 지도 키는 등록한 도메인에서만 동작해서, 같은 서버 모드('')여도 로드뷰는 배포 주소로
  return `${API_BASE || DEFAULT_API_BASE}/api/roadview?lat=${p.latitude}&lng=${p.longitude}`;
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


/** LH 공고 페이지 정보 (공급일정·단지·주택형). 실패하면 null */
export async function fetchNoticeDetail(n: Notice): Promise<LhDetail | null> {
  if (API_BASE === undefined || !n.lhRef) return null;
  try {
    const q = new URLSearchParams({ panId: n.lhRef.panId, ccr: n.lhRef.ccr, upp: n.lhRef.upp, ais: n.lhRef.ais });
    const res = await fetch(`${API_BASE}/api/notice-detail?${q}`);
    return res.ok ? ((await res.json()) as LhDetail) : null;
  } catch {
    return null;
  }
}

/** 주소에서 구·시 (필터용): '서울특별시 마포구 성암로 …' → '마포구' */
const districtOf = (addr = '') => addr.split(' ').find((w, i) => i > 0 && /[구시군]$/.test(w)) ?? addr.split(' ')[0] ?? '';

/** 공고 + LH 페이지 정보 → 일정·매물이 채워진 공고 */
export function mergeNoticeDetail(n: Notice, d: LhDetail): Notice {
  const s = d.schedule;
  const kind: HouseKind = '아파트';
  const complexes: Complex[] = d.complexes
    .filter((c) => c.units.length)
    .map((c, i) => ({
      id: `${n.id}-c${i + 1}`,
      name: c.name,
      address: c.address ?? '',
      district: districtOf(c.address),
      kind,
      totalHouseholds: c.households,
      completed: c.moveIn,
      heating: c.heating,
      units: c.units.map((u) => ({
        type: u.type,
        exclusive: u.exclusive ?? 0,
        common: 0,
        supplyUnits: u.supply ?? 0,
        deposit: u.deposit ?? 0,
        rent: u.rent ?? 0,
        priceUnknown: u.deposit === undefined,
      })),
    }));
  return {
    ...n,
    ...(s.apply ? { applyStart: s.apply[0], applyEnd: s.apply[1], phase: undefined } : {}),
    ...(s.docs ? { docsStart: s.docs[0], docsEnd: s.docs[1] } : {}),
    ...(s.winner ? { winnerDate: s.winner } : {}),
    ...(s.contract ? { contractStart: s.contract[0], contractEnd: s.contract[1] } : {}),
    ...(complexes.length
      ? { complexes, units: complexes.reduce((a, c) => a + c.units.reduce((b, u) => b + u.supplyUnits, 0), 0) }
      : {}),
  };
}
