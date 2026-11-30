/**
 * LH 「분양임대공고문 조회 서비스」(공공데이터포털) 응답 → 앱의 Notice 변환.
 *
 * ⚠️ 검증 필요: 이 파일의 요청 파라미터·응답 필드명은 공개된 예제 기준으로 작성했고,
 * 실제 인증키로 호출해 확인하지 못했습니다. 키를 받으면 `npm run check:lh` 로
 * 원본 응답을 확인하고 필드명이 다르면 아래 LhItem / toNotice 만 고치면 됩니다.
 *
 * 이 파일은 서버(API 라우트)와 앱 양쪽에서 쓰므로 React Native 의존성을 넣지 마세요.
 */
import { HOUSING_TYPES, REGIONS, type HousingType, type Notice, type Region } from '@/data/notices';

export const LH_ENDPOINT = 'https://apis.data.go.kr/B552555/lhLeaseNoticeInfo1/lhLeaseNoticeInfo1';

/** 공고 목록 항목 (확인된 필드만 사용하고 나머지는 무시) */
export type LhItem = {
  PAN_ID?: string; // 공고 ID
  PAN_NM?: string; // 공고명
  UPP_AIS_TP_NM?: string; // 상위 유형명 (예: 임대주택)
  AIS_TP_CD_NM?: string; // 유형명 (예: 국민임대, 행복주택)
  CNP_CD_NM?: string; // 지역명 (예: 서울특별시)
  PAN_SS?: string; // 공고 상태 (예: 공고중, 접수중, 접수마감)
  PAN_NT_ST_DT?: string; // 공고 게시일 (YYYY.MM.DD)
  CLSG_DT?: string; // 마감일 (YYYY.MM.DD)
  DTL_URL?: string; // 상세 페이지 URL
};

const pad = (n: number) => String(n).padStart(2, '0');
const lhDate = (d: Date) => `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;

/** 오늘 기준 앞뒤 기간의 임대주택(UPP_AIS_TP_CD=06) 공고 요청 URL */
export function buildLhUrl(serviceKey: string, { page = 1, size = 100, daysBack = 60, endpoint = LH_ENDPOINT } = {}) {
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysBack);
  const to = new Date(now.getFullYear(), now.getMonth() + 3, now.getDate());
  const params = new URLSearchParams({
    PG_SZ: String(size),
    PAGE: String(page),
    UPP_AIS_TP_CD: '06',
    PAN_NT_ST_DT: lhDate(from),
    CLSG_DT: lhDate(to),
  });
  // 공공데이터포털 키는 이미 URL 인코딩된 'Encoding 키'를 그대로 붙이는 경우가 많아 별도로 처리
  return `${endpoint}?serviceKey=${serviceKey}&${params.toString()}`;
}

/** 응답 배열 어딘가에 있는 dsList 를 찾아 반환 */
export function extractItems(body: unknown): LhItem[] {
  const blocks = Array.isArray(body) ? body : [body];
  for (const block of blocks) {
    if (block && typeof block === 'object' && Array.isArray((block as { dsList?: unknown }).dsList)) {
      return (block as { dsList: LhItem[] }).dsList;
    }
  }
  return [];
}

/** 'YYYY.MM.DD' | 'YYYYMMDD' | 'YYYY-MM-DD' → 'YYYY-MM-DD' */
export function normalizeDate(value?: string): string | null {
  const digits = (value ?? '').replace(/[^0-9]/g, '');
  if (digits.length !== 8) return null;
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
}

const TYPE_KEYWORDS: [string, HousingType][] = [
  ['통합', '통합공공임대'],
  ['행복', '행복주택'],
  ['영구', '영구임대'],
  ['국민', '국민임대'],
  ['매입', '매입임대'],
  ['장기전세', '장기전세'],
  ['전세', '전세임대'],
];

export function toHousingType(name?: string): HousingType | null {
  if (!name) return null;
  if ((HOUSING_TYPES as readonly string[]).includes(name)) return name as HousingType;
  return TYPE_KEYWORDS.find(([kw]) => name.includes(kw))?.[1] ?? null;
}

export function toRegion(name?: string): Region | '기타' {
  return REGIONS.find((r) => name?.startsWith(r)) ?? '기타';
}

/** 앱에서 다룰 수 없는 항목(분양 공고, 날짜 누락 등)은 null */
export function toNotice(item: LhItem): Notice | null {
  const type = toHousingType(item.AIS_TP_CD_NM);
  const announce = normalizeDate(item.PAN_NT_ST_DT);
  const end = normalizeDate(item.CLSG_DT);
  if (!item.PAN_ID || !item.PAN_NM || !type || !announce || !end) return null;

  return {
    id: `lh-${item.PAN_ID}`,
    title: item.PAN_NM,
    provider: 'LH',
    type,
    rawType: item.AIS_TP_CD_NM,
    region: toRegion(item.CNP_CD_NM),
    address: item.CNP_CD_NM ?? '',
    announceDate: announce,
    // 목록 API에는 접수 시작일이 없어 공고일을 시작일로 사용 (정확한 일정은 원문 확인)
    applyStart: announce,
    applyEnd: end,
    targets: [],
    url: item.DTL_URL || 'https://apply.lh.or.kr',
  };
}

export function parseLhResponse(body: unknown): Notice[] {
  const seen = new Set<string>();
  return extractItems(body)
    .map(toNotice)
    .filter((n): n is Notice => n !== null && !seen.has(n.id) && Boolean(seen.add(n.id)));
}
