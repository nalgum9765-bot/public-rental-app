/**
 * 공공임대 자격 자가진단 (간이 버전).
 *
 * ⚠️ 아래 기준값은 화면 개발용 '예시 근사치'입니다. 소득·자산 기준은 매년 바뀌고
 * 공고마다 세부 조건(가구원수 가산, 맞벌이 기준, 지역 우선순위 등)이 다르므로
 * 실제 서비스 전에 최신 공고문/국토교통부 고시 기준으로 반드시 갱신하세요.
 */
import type { HousingType } from '@/data/notices';

/** 전년도 도시근로자 가구원수별 월평균소득 100% (만원, 예시 근사치) */
export const BASE_INCOME_100: Record<number, number> = {
  1: 383,
  2: 577,
  3: 719,
  4: 802,
  5: 859,
  6: 930,
};

/** 자산 기준 (만원, 예시 근사치) */
export const LIMITS = {
  assetsGeneral: 34500, // 국민임대·통합공공임대·행복주택(신혼·고령자)
  assetsYouth: 25400, // 행복주택·매입임대 청년
  assetsPermanent: 24100, // 영구임대
  car: 3803, // 자동차가액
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

export function baseIncome(householdSize: number): number {
  const size = Math.min(Math.max(Math.round(householdSize), 1), 6);
  return BASE_INCOME_100[size];
}

/** 소득이 기준 대비 몇 %인지 */
export function incomeRatio(p: Profile): number {
  return Math.round((p.monthlyIncome / baseIncome(p.householdSize)) * 100);
}

type Check = { ok: boolean; msg: string };

function income(p: Profile, limitPct: number): Check {
  const ratio = incomeRatio(p);
  return {
    ok: ratio <= limitPct,
    msg: `소득 기준 ${limitPct}% 이하 (현재 약 ${ratio}%)`,
  };
}

function assets(p: Profile, limit: number): Check {
  return {
    ok: p.totalAssets <= limit,
    msg: `총자산 ${limit.toLocaleString()}만원 이하`,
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
    tracks.push(judge('행복주택', [{ ok: true, msg: '대학생' }, homeless(p), income(p, 100)], '대학생'));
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
  // 기본 150%, 1인 +20%p, 2인 +10%p
  const limit = 150 + (p.householdSize === 1 ? 20 : p.householdSize === 2 ? 10 : 0);
  return judge('통합공공임대', [homeless(p), income(p, limit), assets(p, LIMITS.assetsGeneral), car(p)]);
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

/** 상세 화면용 유형별 자격 요약 [항목, 내용] (위 예시 기준값 기반, 실제 공고문이 우선) */
export function eligibilitySummary(type: HousingType): [string, string][] {
  const won = (v: number) =>
    v >= 10000 ? `${Math.floor(v / 10000)}억 ${(v % 10000).toLocaleString()}만원` : `${v.toLocaleString()}만원`;
  const car = `${LIMITS.car.toLocaleString()}만원 이하`;
  switch (type) {
    case '영구임대':
      return [
        ['대상', '수급자·국가유공자·한부모가족 등'],
        ['주택', '무주택 세대구성원'],
        ['자산', `${won(LIMITS.assetsPermanent)} 이하`],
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
        ['자산', `청년 ${won(LIMITS.assetsYouth)} 이하`],
        ['자동차', car],
      ];
    case '통합공공임대':
      return [
        ['대상', '무주택 세대구성원'],
        ['소득', '150% 이하 (1인 170%, 2인 160%)'],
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

/** 가구원수별 월평균소득 기준표 (예시 근사치, 만원) */
export function incomeTable(percents: number[] = [50, 70, 100]): { size: number; values: number[] }[] {
  return [1, 2, 3, 4].map((size) => ({
    size,
    values: percents.map((p) => Math.round((BASE_INCOME_100[size] * p) / 100)),
  }));
}
