/**
 * 공공임대 자격 자가진단 (간이 버전).
 *
 * 기준값: 2026년 공고에 쓰이는 값 (2026-12 확인)
 *  · 도시근로자 가구원수별 월평균소득 — 2025년 통계, 2026년 공고 적용
 *  · 기준 중위소득 — 보건복지부 고시 제2025-135호 (2026년)
 *  · 자산 — 총자산 3억 4,500만 / 청년 2억 5,100만 / 대학생 1억 800만 / 자동차 4,542만
 * ⚠️ 매년 1월 전후로 바뀌고(2027년 기준 중위소득은 이미 발표됨), 공고마다 세부 조건이 달라요.
 *    해마다 이 파일의 숫자와 CRITERIA.year 를 갱신하세요. 영구임대 자산 기준은 미확인 값이에요.
 */
import type { HousingType } from '@/data/notices';

/** 화면에 보여줄 기준 정보 */
export const CRITERIA = {
  year: 2026,
  label: '2026년 공고 기준',
  note: '도시근로자 월평균소득(2025년 통계)·기준 중위소득(2026년 고시) 기준이에요. 실제 기준은 공고문이 우선이에요.',
};

/** 도시근로자 가구원수별 월평균소득 100% (원) — 국민임대·행복주택·매입임대 등 */
export const BASE_INCOME_100_WON: Record<number, number> = {
  1: 3_813_363,
  2: 5_866_270,
  3: 8_168_429,
  4: 8_802_202,
  5: 9_326_985,
  6: 9_906_263,
};
const BASE_INCOME_EXTRA_WON = 579_278; // 7인 이상 1인당 추가

/** 기준 중위소득 100% (원, 2026년) — 통합공공임대 */
export const MEDIAN_INCOME_100_WON: Record<number, number> = {
  1: 2_564_238,
  2: 4_199_292,
  3: 5_359_036,
  4: 6_494_738,
  5: 7_556_719,
  6: 8_555_952,
  7: 9_515_150,
};

/** 하위 호환: 만원 단위 도시근로자 기준 */
export const BASE_INCOME_100: Record<number, number> = Object.fromEntries(
  Object.entries(BASE_INCOME_100_WON).map(([k, v]) => [k, Math.round(v / 10000)]),
);

/** 자산 기준 (만원) */
export const LIMITS = {
  assetsGeneral: 34500, // 국민임대·통합공공임대·행복주택(신혼·고령자)
  assetsYouth: 25100, // 행복주택·매입임대 청년
  assetsStudent: 10800, // 행복주택 대학생 (자동차 없어야 함)
  assetsPermanent: 24100, // 영구임대 (미확인 — 공고문 확인 필요)
  car: 4542, // 자동차가액 (차량기준가액, 1대씩)
};

export type MaritalStatus = 'single' | 'newlywed' | 'married';

export type Profile = {
  age: number;
  householdSize: number;
  monthlyIncome: number; // 가구 월평균소득 (만원)
  totalAssets: number; // 총자산 (만원)
  carValue: number; // 자동차가액 (만원)
  homeless: boolean; // 무주택 세대구성원
  marital: MaritalStatus;
  isStudent: boolean;
  isRecipient: boolean; // 생계·의료급여 수급자
};

export type Verdict = 'eligible' | 'maybe' | 'ineligible';

export type EligibilityResult = {
  type: HousingType;
  verdict: Verdict;
  track?: string; // 해당되는 공급유형 (예: 청년, 신혼부부)
  reasons: string[];
};

/** 도시근로자 월평균소득 100% (원) */
export function baseIncomeWon(householdSize: number): number {
  const size = Math.max(Math.round(householdSize), 1);
  if (size <= 6) return BASE_INCOME_100_WON[size];
  return BASE_INCOME_100_WON[6] + (size - 6) * BASE_INCOME_EXTRA_WON;
}

/** 기준 중위소득 100% (원) — 7인 초과는 7인 값 사용 */
export function medianIncomeWon(householdSize: number): number {
  return MEDIAN_INCOME_100_WON[Math.min(Math.max(Math.round(householdSize), 1), 7)];
}

/** 하위 호환: 만원 단위 */
export function baseIncome(householdSize: number): number {
  return Math.round(baseIncomeWon(householdSize) / 10000);
}

/** 소득이 도시근로자 기준 대비 몇 %인지 */
export function incomeRatio(p: Profile): number {
  return Math.round(((p.monthlyIncome * 10000) / baseIncomeWon(p.householdSize)) * 100);
}

/** 소득이 기준 중위소득 대비 몇 %인지 */
export function medianRatio(p: Profile): number {
  return Math.round(((p.monthlyIncome * 10000) / medianIncomeWon(p.householdSize)) * 100);
}

type Check = { ok: boolean; msg: string };

function income(p: Profile, limitPct: number): Check {
  const ratio = incomeRatio(p);
  return {
    ok: ratio <= limitPct,
    msg: `소득 기준 ${limitPct}% 이하 (현재 약 ${ratio}%)`,
  };
}

function incomeMedian(p: Profile, limitPct: number): Check {
  const ratio = medianRatio(p);
  return { ok: ratio <= limitPct, msg: `기준 중위소득 ${limitPct}% 이하 (현재 약 ${ratio}%)` };
}

/** 만원 → '3억 4,500만원' */
export function manwon(v: number): string {
  const eok = Math.floor(v / 10000);
  const rest = v % 10000;
  if (!eok) return `${v.toLocaleString()}만원`;
  return rest ? `${eok}억 ${rest.toLocaleString()}만원` : `${eok}억원`;
}

function assets(p: Profile, limit: number): Check {
  return {
    ok: p.totalAssets <= limit,
    msg: `총자산 ${manwon(limit)} 이하`,
  };
}

function car(p: Profile): Check {
  return { ok: p.carValue <= LIMITS.car, msg: `자동차 ${LIMITS.car.toLocaleString()}만원 이하` };
}

function homeless(p: Profile): Check {
  return { ok: p.homeless, msg: '무주택 세대구성원' };
}

function judge(type: HousingType, checks: Check[], track?: string): EligibilityResult {
  const failed = checks.filter((c) => !c.ok);
  return {
    type,
    track,
    verdict: failed.length === 0 ? 'eligible' : 'ineligible',
    reasons: failed.length === 0 ? checks.map((c) => `✓ ${c.msg}`) : failed.map((c) => `✗ ${c.msg}`),
  };
}

/** 여러 트랙(청년/신혼/고령자...) 중 가장 유리한 결과 */
function best(results: EligibilityResult[]): EligibilityResult {
  const order: Verdict[] = ['eligible', 'maybe', 'ineligible'];
  return [...results].sort((a, b) => order.indexOf(a.verdict) - order.indexOf(b.verdict))[0];
}

function permanent(p: Profile): EligibilityResult {
  if (!p.homeless) return judge('영구임대', [homeless(p)]);
  if (p.isRecipient) {
    return judge('영구임대', [homeless(p), { ok: true, msg: '생계·의료급여 수급자 (1순위)' }], '수급자');
  }
  const base = judge('영구임대', [homeless(p), income(p, 50), assets(p, LIMITS.assetsPermanent), car(p)]);
  if (base.verdict === 'eligible') {
    return {
      ...base,
      verdict: 'maybe',
      reasons: [...base.reasons, '· 국가유공자·한부모·장애인 등 추가 자격 요건 확인 필요'],
    };
  }
  return base;
}

function national(p: Profile): EligibilityResult {
  // 1인 90%, 2인 80%, 3인 이상 70% (전용 50㎡ 미만 기준, 단순화)
  const limit = p.householdSize === 1 ? 90 : p.householdSize === 2 ? 80 : 70;
  return judge('국민임대', [homeless(p), income(p, limit), assets(p, LIMITS.assetsGeneral), car(p)]);
}

function happy(p: Profile): EligibilityResult {
  const tracks: EligibilityResult[] = [];
  if (p.isStudent) {
    tracks.push(
      judge(
        '행복주택',
        [
          { ok: true, msg: '대학생' },
          homeless(p),
          income(p, 100),
          assets(p, LIMITS.assetsStudent),
          { ok: p.carValue === 0, msg: '자동차 없음 (대학생)' },
        ],
        '대학생',
      ),
    );
  }
  if (p.age >= 19 && p.age <= 39 && p.marital === 'single') {
    tracks.push(judge('행복주택', [homeless(p), income(p, 100), assets(p, LIMITS.assetsYouth), car(p)], '청년'));
  }
  if (p.marital === 'newlywed') {
    tracks.push(judge('행복주택', [homeless(p), income(p, 120), assets(p, LIMITS.assetsGeneral), car(p)], '신혼부부'));
  }
  if (p.age >= 65) {
    tracks.push(judge('행복주택', [homeless(p), income(p, 100), assets(p, LIMITS.assetsGeneral), car(p)], '고령자'));
  }
  if (tracks.length === 0) {
    return {
      type: '행복주택',
      verdict: 'ineligible',
      reasons: ['✗ 청년(19~39세 미혼)·대학생·신혼부부(혼인 7년 이내)·고령자(65세+) 중 해당 없음'],
    };
  }
  return best(tracks);
}

function integrated(p: Profile): EligibilityResult {
  // 기준 중위소득 150% 이하, 1인 +20%p, 2인 +10%p
  const limit = 150 + (p.householdSize === 1 ? 20 : p.householdSize === 2 ? 10 : 0);
  return judge('통합공공임대', [homeless(p), incomeMedian(p, limit), assets(p, LIMITS.assetsGeneral), car(p)]);
}

function purchase(p: Profile): EligibilityResult {
  const tracks: EligibilityResult[] = [];
  if (p.isRecipient) {
    tracks.push(judge('매입임대', [homeless(p), { ok: true, msg: '수급자 (일반 1순위)' }], '일반'));
  }
  if ((p.age >= 19 && p.age <= 39 && p.marital === 'single') || p.isStudent) {
    tracks.push(judge('매입임대', [homeless(p), income(p, 100), assets(p, LIMITS.assetsYouth), car(p)], '청년'));
  }
  if (p.marital === 'newlywed') {
    tracks.push(judge('매입임대', [homeless(p), income(p, 100), assets(p, LIMITS.assetsGeneral), car(p)], '신혼부부'));
  }
  tracks.push(judge('매입임대', [homeless(p), income(p, 50), assets(p, LIMITS.assetsPermanent), car(p)], '일반'));
  return best(tracks);
}

export function checkEligibility(p: Profile): EligibilityResult[] {
  const results = [permanent(p), national(p), happy(p), integrated(p), purchase(p)];
  const order: Verdict[] = ['eligible', 'maybe', 'ineligible'];
  return results.sort((a, b) => order.indexOf(a.verdict) - order.indexOf(b.verdict));
}

/** 상세 화면용 유형별 자격 요약 [항목, 내용] (위 2026년 기준값, 실제 공고문이 우선) */
export function eligibilitySummary(type: HousingType): [string, string][] {
  const won = (v: number) =>
    v >= 10000 ? `${Math.floor(v / 10000)}억 ${(v % 10000).toLocaleString()}만원` : `${v.toLocaleString()}만원`;
  const car = `${LIMITS.car.toLocaleString()}만원 이하`;
  switch (type) {
    case '영구임대':
      return [
        ['대상', '수급자·국가유공자·한부모가족 등'],
        ['주택', '무주택 세대구성원'],
        ['자산', `${won(LIMITS.assetsPermanent)} 이하 (공고문 확인)`],
        ['자동차', car],
      ];
    case '국민임대':
      return [
        ['대상', '무주택 세대구성원'],
        ['소득', '70% 이하 (1인 90%, 2인 80%)'],
        ['자산', `${won(LIMITS.assetsGeneral)} 이하`],
        ['자동차', car],
      ];
    case '행복주택':
      return [
        ['대상', '청년(19~39세)·대학생·신혼부부·고령자'],
        ['소득', '100% 이하 (신혼 맞벌이 120%)'],
        ['자산', `청년 ${won(LIMITS.assetsYouth)}, 대학생 ${won(LIMITS.assetsStudent)} 이하`],
        ['자동차', car],
      ];
    case '통합공공임대':
      return [
        ['대상', '무주택 세대구성원'],
        ['소득', '기준 중위소득 150% 이하 (1인 170%, 2인 160%)'],
        ['자산', `${won(LIMITS.assetsGeneral)} 이하`],
        ['자동차', car],
      ];
    case '공공임대':
      return [
        ['대상', '무주택 세대구성원 (10년·50년 공공임대)'],
        ['소득', '전용면적·공급유형별로 달라요 (공고문 확인)'],
        ['자산', `${won(LIMITS.assetsGeneral)} 이하`],
        ['자동차', car],
      ];
    case '매입임대':
      return [
        ['대상', '청년·신혼부부·수급자 등 (유형별 상이)'],
        ['소득', '청년 100% 이하'],
        ['자산', `청년 ${won(LIMITS.assetsYouth)} 이하`],
      ];
    case '전세임대':
      return [
        ['대상', '청년·신혼부부·수급자 등 (유형별 상이)'],
        ['방식', '본인이 찾은 주택을 공급기관이 전세계약'],
      ];
    case '장기전세':
      return [
        ['대상', '무주택 세대구성원'],
        ['기준', '전용면적별 소득·자산 기준 상이'],
      ];
  }
}

/** 가구원수별 도시근로자 월평균소득 기준표 (만원, 반올림) */
export function incomeTable(percents: number[] = [50, 70, 100]): { size: number; values: number[] }[] {
  return [1, 2, 3, 4, 5, 6].map((size) => ({
    size,
    values: percents.map((p) => Math.round((baseIncomeWon(size) * p) / 100 / 10000)),
  }));
}
