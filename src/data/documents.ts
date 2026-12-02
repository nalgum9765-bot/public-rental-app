/**
 * 공공임대 신청 서류 체크리스트.
 *
 * 일반적으로 많이 요구되는 서류를 정리한 안내용 목록이에요. 실제 제출 서류·발급 기준일은
 * 공고문마다 다르므로 화면에서 항상 '공고문 우선'을 함께 안내합니다.
 */
import type { Notice } from '@/data/notices';

export type DocSource = { name: string; url: string };

export const SOURCES = {
  gov24: { name: '정부24', url: 'https://www.gov.kr' },
  family: { name: '가족관계등록', url: 'https://efamily.scourt.go.kr' },
  nhis: { name: '건강보험', url: 'https://www.nhis.or.kr' },
  hometax: { name: '홈택스', url: 'https://www.hometax.go.kr' },
  school: { name: '재학 중인 학교', url: '' },
  bank: { name: '은행·직장', url: '' },
} satisfies Record<string, DocSource>;

export type DocItem = {
  id: string;
  name: string;
  /** 왜 필요한지 / 발급 팁 한 줄 */
  note: string;
  source: DocSource;
};

const COMMON: DocItem[] = [
  { id: 'resident', name: '주민등록등본', note: '세대원 전원·주소 변동 포함으로 발급', source: SOURCES.gov24 },
  { id: 'family', name: '가족관계증명서 (상세)', note: '신청자 본인 기준, 주민번호 뒷자리 공개', source: SOURCES.family },
  { id: 'income', name: '소득 증빙', note: '건강보험 자격득실확인서·소득금액증명 등', source: SOURCES.nhis },
  { id: 'consent', name: '개인정보 제공 동의서', note: '세대원 전원 서명 (공고문 양식)', source: { name: '공고문 첨부 양식', url: '' } },
];

const BY_TARGET: Record<string, DocItem[]> = {
  청년: [{ id: 'youth-income', name: '본인 소득 증빙', note: '근로·사업소득 금액증명 (무소득이면 사실증명)', source: SOURCES.hometax }],
  대학생: [{ id: 'student', name: '재학·입학·복학 증명서', note: '공고일 이후 발급분', source: SOURCES.school }],
  신혼부부: [{ id: 'marriage', name: '혼인관계증명서 (상세)', note: '혼인 기간 확인용', source: SOURCES.family }],
  예비신혼부부: [{ id: 'pre-marriage', name: '혼인 예정 확인 서류', note: '입주 전까지 혼인신고 확인서 제출', source: SOURCES.family }],
  고령자: [{ id: 'senior', name: '부양·동거 확인 서류', note: '세대 구성 확인 (해당자)', source: SOURCES.gov24 }],
  수급자: [{ id: 'welfare', name: '수급자 증명서', note: '생계·의료·주거급여 수급자', source: SOURCES.gov24 }],
};

const BY_TYPE: Partial<Record<Notice['type'], DocItem[]>> = {
  국민임대: [{ id: 'asset', name: '자산 증빙', note: '자동차등록원부 등 (해당자)', source: SOURCES.gov24 }],
  영구임대: [{ id: 'welfare', name: '수급자 증명서', note: '생계·의료급여 수급자 등', source: SOURCES.gov24 }],
  전세임대: [{ id: 'lease', name: '전세 계약 관련 서류', note: '당첨 후 집을 구해 등기부등본 등 제출', source: SOURCES.gov24 }],
};

/** 공고 유형·대상에 맞는 서류 목록 (중복 제거) */
export function documentsFor(notice: Notice): DocItem[] {
  const all = [
    ...COMMON,
    ...notice.targets.flatMap((t) => Object.entries(BY_TARGET).filter(([k]) => t.includes(k)).flatMap(([, v]) => v)),
    ...(BY_TYPE[notice.type] ?? []),
    { id: 'bank', name: '본인 명의 통장 사본', note: '계약금·보증금 환불용', source: SOURCES.bank },
  ];
  const seen = new Set<string>();
  return all.filter((d) => (seen.has(d.id) ? false : (seen.add(d.id), true)));
}
