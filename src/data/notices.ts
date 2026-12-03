/**
 * 샘플 모집공고 데이터.
 *
 * ⚠️ 실제 공고가 아닌 화면 개발용 가상 데이터입니다. 단지명·금액·일정은 모두 예시이며,
 * 날짜는 앱 실행일 기준 상대값으로 만들어 항상 '접수중/예정/마감'이 섞여 보이도록 했습니다.
 * 실제 API 설정(.env)이 없거나 호출에 실패하면 src/data/api.ts 가 이 데이터를 사용합니다.
 */
import { sampleComplexes, type Complex } from '@/data/complexes';
import { daysFromToday, parseDate, toDateString } from '@/lib/date';

export const HOUSING_TYPES = [
  '국민임대',
  '행복주택',
  '영구임대',
  '통합공공임대',
  '공공임대', // 10년·50년 공공임대
  '매입임대',
  '전세임대',
  '장기전세',
] as const;
export type HousingType = (typeof HOUSING_TYPES)[number];

export const REGIONS = [
  '서울',
  '경기',
  '인천',
  '부산',
  '대구',
  '광주',
  '대전',
  '울산',
  '세종',
  '강원',
  '충북',
  '충남',
  '전북',
  '전남',
  '경북',
  '경남',
  '제주',
] as const;
export type Region = (typeof REGIONS)[number];

export type Notice = {
  id: string;
  title: string;
  provider: string; // 공급기관 (LH, SH, GH 등)
  type: HousingType;
  region: Region | '기타';
  address: string;
  announceDate: string;
  applyStart: string;
  applyEnd: string;
  targets: string[]; // 공급대상
  url: string; // 원문 공고 링크
  // ↓ 공고 목록 API에는 없고 상세 공고문에만 있는 정보 → 없을 수 있음
  latitude?: number;
  longitude?: number;
  units?: number; // 모집 호수
  areas?: string; // 전용면적
  deposit?: [number, number]; // 임대보증금 범위 (만원)
  rent?: [number, number]; // 월 임대료 범위 (만원)
  winnerDate?: string;
  /** 서류 제출 기간 (당첨 대상자 서류 제출) */
  docsStart?: string;
  docsEnd?: string;
  /** 계약 기간 */
  contractStart?: string;
  contractEnd?: string;
  summary?: string;
  /** API 원본의 유형명 (예: '행복주택(신혼희망)') */
  rawType?: string;
  /** 'announced' = LH '공고중' (접수 시작 전, 시작일 미정) → 마감 전까지 접수예정으로 표시 */
  phase?: 'announced';
  /** LH 청약플러스 공고 페이지를 찾는 값 (대표 이미지용) */
  lhRef?: { panId: string; ccr: string; upp: string; ais: string };
  /** 이번 공고의 단지·매입주택 (상세 공고문 정보) */
  complexes?: Complex[];
};

const LH_URL = 'https://apply.lh.or.kr';
const SH_URL = 'https://www.i-sh.co.kr';
const GH_URL = 'https://apply.gh.or.kr';

const RAW_SAMPLES: Notice[] = [
  {
    id: 'n01',
    title: '[샘플] 고덕강일 행복주택 입주자 모집',
    provider: 'SH',
    type: '행복주택',
    region: '서울',
    address: '서울 강동구 고덕동 일대',
    latitude: 37.5635,
    longitude: 127.1564,
    units: 120,
    areas: '16~36㎡',
    deposit: [2800, 7400],
    rent: [11, 29],
    announceDate: daysFromToday(-6),
    applyStart: daysFromToday(-2),
    applyEnd: daysFromToday(3),
    winnerDate: daysFromToday(60),
    targets: ['청년', '신혼부부', '고령자'],
    summary: '지하철 5호선 인근 역세권 단지로 청년·신혼부부 물량 비중이 높습니다.',
    url: SH_URL,
  },
  {
    id: 'n02',
    title: '[샘플] 성남판교 국민임대 예비입주자 모집',
    provider: 'LH',
    type: '국민임대',
    region: '경기',
    address: '경기 성남시 분당구 판교동 일대',
    latitude: 37.3925,
    longitude: 127.0965,
    units: 85,
    areas: '36~59㎡',
    deposit: [2100, 4300],
    rent: [21, 38],
    announceDate: daysFromToday(-10),
    applyStart: daysFromToday(-4),
    applyEnd: daysFromToday(1),
    winnerDate: daysFromToday(75),
    targets: ['무주택 세대구성원'],
    summary: '판교 테크노밸리 인접. 예비입주자로 선정되면 공가 발생 시 순차 계약합니다.',
    url: LH_URL,
  },
  {
    id: 'n03',
    title: '[샘플] 인천검단 통합공공임대 입주자 모집',
    provider: 'LH',
    type: '통합공공임대',
    region: '인천',
    address: '인천 서구 당하동 일대',
    latitude: 37.5925,
    longitude: 126.6745,
    units: 340,
    areas: '21~84㎡',
    deposit: [1600, 9800],
    rent: [9, 42],
    announceDate: daysFromToday(-1),
    applyStart: daysFromToday(6),
    applyEnd: daysFromToday(12),
    winnerDate: daysFromToday(95),
    targets: ['무주택 세대구성원', '청년', '신혼부부', '고령자'],
    summary: '소득 구간별로 임대료가 차등 적용되는 통합형 공공임대입니다.',
    url: LH_URL,
  },
  {
    id: 'n04',
    title: '[샘플] 서울 청년 매입임대주택 입주자 모집',
    provider: 'LH',
    type: '매입임대',
    region: '서울',
    address: '서울 관악구·동작구·영등포구 일대',
    latitude: 37.4784,
    longitude: 126.9516,
    units: 410,
    areas: '17~29㎡',
    deposit: [100, 200],
    rent: [14, 32],
    announceDate: daysFromToday(-3),
    applyStart: daysFromToday(0),
    applyEnd: daysFromToday(4),
    winnerDate: daysFromToday(40),
    targets: ['청년', '대학생'],
    summary: '기존 도심 주택을 매입해 시세 40~50% 수준으로 공급합니다.',
    url: LH_URL,
  },
  {
    id: 'n05',
    title: '[샘플] 수원광교 영구임대 예비입주자 모집',
    provider: 'GH',
    type: '영구임대',
    region: '경기',
    address: '경기 수원시 영통구 이의동 일대',
    latitude: 37.2866,
    longitude: 127.0466,
    units: 60,
    areas: '26~40㎡',
    deposit: [240, 380],
    rent: [5, 8],
    announceDate: daysFromToday(-20),
    applyStart: daysFromToday(-15),
    applyEnd: daysFromToday(-9),
    winnerDate: daysFromToday(30),
    targets: ['생계·의료급여 수급자', '국가유공자', '한부모가족'],
    summary: '최저소득 계층을 위한 장기 임대. 임대료가 시세의 약 30% 수준입니다.',
    url: GH_URL,
  },
  {
    id: 'n06',
    title: '[샘플] 부산 에코델타시티 행복주택 모집',
    provider: 'LH',
    type: '행복주택',
    region: '부산',
    address: '부산 강서구 명지동 일대',
    latitude: 35.1095,
    longitude: 128.9105,
    units: 500,
    areas: '16~44㎡',
    deposit: [1800, 6100],
    rent: [8, 24],
    announceDate: daysFromToday(2),
    applyStart: daysFromToday(9),
    applyEnd: daysFromToday(15),
    winnerDate: daysFromToday(100),
    targets: ['청년', '대학생', '신혼부부', '고령자'],
    summary: '스마트시티 시범단지 내 신규 공급 물량입니다.',
    url: LH_URL,
  },
  {
    id: 'n07',
    title: '[샘플] 대구연경 국민임대 입주자 모집',
    provider: 'LH',
    type: '국민임대',
    region: '대구',
    address: '대구 동구 연경동 일대',
    latitude: 35.9332,
    longitude: 128.6125,
    units: 210,
    areas: '26~51㎡',
    deposit: [1200, 2900],
    rent: [14, 26],
    announceDate: daysFromToday(-8),
    applyStart: daysFromToday(-3),
    applyEnd: daysFromToday(2),
    winnerDate: daysFromToday(70),
    targets: ['무주택 세대구성원'],
    summary: '팔공산 인접 신규 택지지구. 넓은 평형 물량이 일부 포함되어 있습니다.',
    url: LH_URL,
  },
  {
    id: 'n08',
    title: '[샘플] 서울 장기전세주택 입주자 모집',
    provider: 'SH',
    type: '장기전세',
    region: '서울',
    address: '서울 송파구·강서구·노원구 일대',
    latitude: 37.5048,
    longitude: 127.1144,
    units: 230,
    areas: '49~84㎡',
    deposit: [24000, 46000],
    rent: [0, 0],
    announceDate: daysFromToday(-14),
    applyStart: daysFromToday(-10),
    applyEnd: daysFromToday(-5),
    winnerDate: daysFromToday(25),
    targets: ['무주택 세대구성원', '신혼부부', '다자녀가구'],
    summary: '주변 전세 시세 80% 이하로 최장 20년 거주 가능한 전세형 임대입니다.',
    url: SH_URL,
  },
  {
    id: 'n09',
    title: '[샘플] 대전 청년 전세임대 입주자 모집',
    provider: 'LH',
    type: '전세임대',
    region: '대전',
    address: '대전광역시 전역 (본인이 주택 물색)',
    latitude: 36.3504,
    longitude: 127.3845,
    units: 300,
    areas: '85㎡ 이하',
    deposit: [100, 200],
    rent: [5, 15],
    announceDate: daysFromToday(-2),
    applyStart: daysFromToday(1),
    applyEnd: daysFromToday(7),
    winnerDate: daysFromToday(35),
    targets: ['청년', '대학생'],
    summary: '입주자가 직접 고른 주택을 LH가 전세계약 후 재임대하는 방식입니다.',
    url: LH_URL,
  },
  {
    id: 'n10',
    title: '[샘플] 광주첨단 통합공공임대 모집',
    provider: 'LH',
    type: '통합공공임대',
    region: '광주',
    address: '광주 광산구 쌍암동 일대',
    latitude: 35.2155,
    longitude: 126.8475,
    units: 180,
    areas: '26~59㎡',
    deposit: [1100, 5200],
    rent: [7, 30],
    announceDate: daysFromToday(-5),
    applyStart: daysFromToday(-1),
    applyEnd: daysFromToday(5),
    winnerDate: daysFromToday(80),
    targets: ['무주택 세대구성원', '청년', '고령자'],
    summary: '첨단산업단지 인근 직주근접 단지입니다.',
    url: LH_URL,
  },
  {
    id: 'n11',
    title: '[샘플] 세종 6-3생활권 행복주택 모집',
    provider: 'LH',
    type: '행복주택',
    region: '세종',
    address: '세종 산울동 일대',
    latitude: 36.4789,
    longitude: 127.2552,
    units: 260,
    areas: '21~44㎡',
    deposit: [1900, 5600],
    rent: [9, 22],
    announceDate: daysFromToday(4),
    applyStart: daysFromToday(14),
    applyEnd: daysFromToday(20),
    winnerDate: daysFromToday(110),
    targets: ['청년', '신혼부부', '산업단지근로자'],
    summary: '정부세종청사 접근성이 좋은 신규 행복주택 단지입니다.',
    url: LH_URL,
  },
  {
    id: 'n12',
    title: '[샘플] 고양창릉 신혼희망 매입임대 모집',
    provider: 'GH',
    type: '매입임대',
    region: '경기',
    address: '경기 고양시 덕양구 일대',
    latitude: 37.6467,
    longitude: 126.8667,
    units: 95,
    areas: '36~59㎡',
    deposit: [400, 900],
    rent: [18, 35],
    announceDate: daysFromToday(-30),
    applyStart: daysFromToday(-25),
    applyEnd: daysFromToday(-18),
    winnerDate: daysFromToday(10),
    targets: ['신혼부부', '예비신혼부부'],
    summary: '신혼부부Ⅰ 유형. 시세 30~40% 수준 임대료로 최장 20년 거주.',
    url: GH_URL,
  },
];

export const SAMPLE_NOTICES: Notice[] = RAW_SAMPLES.map((n) => {
  const complexes = sampleComplexes(n);
  // 모집 호수는 매물들의 공급 세대 합과 맞춤
  const supply = complexes.reduce((a, c) => a + c.units.reduce((b, u) => b + u.supplyUnits, 0), 0);
  // 샘플 일정: 접수 마감 1주 뒤 서류 제출, 발표 3주 뒤 계약 (실제 공고는 공고문 기준)
  const after = (date: string, days: number) => {
    const d = parseDate(date);
    return toDateString(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
  };
  return {
    ...n,
    complexes,
    units: supply || n.units,
    docsStart: after(n.applyEnd, 7),
    docsEnd: after(n.applyEnd, 11),
    ...(n.winnerDate ? { contractStart: after(n.winnerDate, 21), contractEnd: after(n.winnerDate, 23) } : {}),
  };
});

/** 화면 표시용 제목 (샘플 표시는 제목 대신 '샘플' 태그로 보여줌) */
export function displayTitle(n: Notice): string {
  return cleanTitle(n.title.replace(/^\[샘플\]\s*/, ''));
}

/**
 * 실제 공고 제목에 붙은 날짜 꼬리표를 정리 (원문 제목은 notice.title 에 그대로 있음)
 *  '…모집공고(2026.11.30)' · '…(입주자모집공고일 : 2026.11.30.)' · '…[2026.11.09]' · "('26.11.16.) …"
 */
export function cleanTitle(title: string): string {
  const date = String.raw`'?\d{2,4}\s*[.\-]\s*\d{1,2}\s*[.\-]\s*\d{1,2}\.?`;
  return title
    .replace(new RegExp(String.raw`^\(\s*${date}\s*\)\s*`), '')
    .replace(new RegExp(String.raw`\s*[(\[][^()\[\]]*${date}[^()\[\]]*[)\]]\s*$`), '')
    .trim();
}

export function isSampleNotice(n: Notice): boolean {
  return n.title.startsWith('[샘플]');
}

/** 카드·목록에 쓰는 짧은 지역 표시: 실제 LH 공고는 '경북'처럼, 샘플은 '서울 강동구'처럼 */
export function shortArea(n: Notice): string {
  if (n.lhRef) return n.region === '기타' ? n.address || '전국' : n.region;
  return n.address.split(' ').slice(0, 2).join(' ');
}

/**
 * 카드용 짧은 제목: 여러 단지를 나열한 공고는 '첫 단지 외 N곳'으로.
 * '고창무장, 고창황산, 김제검산3, 순창경천 국민임대 예비입주자 모집' → '고창무장 외 3곳 국민임대 예비입주자 모집'
 */
export function cardTitle(n: Notice): string {
  const t = displayTitle(n);
  // '경북서부지역(구미시, 김천시, 의성군) …' 처럼 괄호 안의 쉼표는 그대로 둠
  if (/\([^)]*,[^)]*\)/.test(t)) return t;
  const parts = t.split(/\s*,\s*/);
  if (parts.length < 3) return t;
  const last = parts[parts.length - 1];
  const sp = last.indexOf(' ');
  if (sp < 0) return t;
  const names = [...parts.slice(0, -1), last.slice(0, sp)];
  return `${names[0]} 외 ${names.length - 1}곳 ${last.slice(sp + 1)}`;
}

/** 제목에서 뽑은 공고 특징 (카드 칩용). 대상(청년 등)은 targets 로 따로 */
const TAG_WORDS: [RegExp, string][] = [
  [/정정공고/, '정정'],
  [/입주\s*자격\s*완화|자격\s*완화|요건\s*완화/, '자격 완화'],
  [/최초|신규/, '신규 입주'],
  [/잔여\s*세대|잔여/, '잔여세대'],
  [/예비\s*입주자/, '예비입주자'],
  [/선계약/, '선계약'],
  [/무순위/, '무순위'],
];
export function noticeTags(n: Notice): string[] {
  return TAG_WORDS.filter(([re]) => re.test(n.title)).map(([, w]) => w);
}
