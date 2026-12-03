/**
 * 공고 → 단지(매물) → 주택형 구조.
 *
 * 실제 데이터: LH '공고별 상세정보' 계열 API·공고문에서 채워야 하는 정보예요.
 * 지금은 화면 확인용으로 샘플 공고마다 그럴듯한 단지를 만들어 넣어요 (실제 단지 아님).
 */
import type { HousingType } from '@/data/notices';

export type HouseKind = '아파트' | '다세대' | '다가구' | '도시형생활주택' | '오피스텔';

/** 주택형 하나 (예: 26A) */
export type Unit = {
  type: string; // 형 이름 (26A)
  exclusive: number; // 전용면적 ㎡
  common: number; // 공용면적 ㎡ (공급면적 = 전용 + 공용)
  supplyUnits: number; // 이번 공고 공급 세대
  deposit: number; // 임대보증금 (만원)
  rent: number; // 월 임대료 (만원)
  /** 실제 LH 공고처럼 금액이 '공고문 확인'인 경우 (deposit·rent 는 0) */
  priceUnknown?: boolean;
};

/** 단지 또는 매입주택 한 곳 */
export type Complex = {
  id: string;
  name: string;
  address: string;
  district: string; // 구·시 (필터용)
  kind: HouseKind;
  latitude?: number;
  longitude?: number;
  totalHouseholds?: number; // 단지 전체 세대수
  completed?: string; // 준공 'YYYY-MM'
  buildingForm?: '계단식' | '복도식' | '혼합식';
  elevator?: boolean;
  parking?: number; // 주차 대수
  heating?: string;
  units: Unit[];
};

// ── 샘플 생성 ─────────────────────────────────────────────

/** 공고 id 로 항상 같은 값을 내는 간단한 난수 */
function seeded(seed: string) {
  let s = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

type SampleBase = {
  id: string;
  title: string;
  type: HousingType;
  address: string;
  latitude?: number;
  longitude?: number;
  units?: number;
  areas?: string;
  deposit?: [number, number];
  rent?: [number, number];
};

const round = (v: number, unit: number) => Math.round(v / unit) * unit;

/** 샘플 공고 하나에 단지·주택형을 만들어 붙임. 전세임대(본인이 주택을 찾음)는 매물이 없음 */
export function sampleComplexes(n: SampleBase): Complex[] {
  if (n.type === '전세임대' || !n.units || !n.deposit || !n.rent) return [];
  const rnd = seeded(n.id);
  const range = n.areas?.match(/(\d+)~(\d+)/);
  const [lo, hi] = range ? [Number(range[1]), Number(range[2])] : [26, 46];
  const at = (k: number) => ({
    deposit: round(n.deposit![0] + (n.deposit![1] - n.deposit![0]) * k, 10),
    rent: n.rent![1] === 0 ? 0 : Math.max(1, round(n.rent![0] + (n.rent![1] - n.rent![0]) * k, 1)),
  });
  const [city, ...rest] = n.address.split(' ');
  const districts = (rest[0] ?? '').split('·').filter(Boolean);
  const jitter = () => (rnd() - 0.5) * 0.04;

  // 매입임대: 동네 곳곳의 작은 주택 여러 채, 집마다 1~2개 형
  if (n.type === '매입임대') {
    const kinds: HouseKind[] = ['다세대', '다가구', '도시형생활주택', '오피스텔'];
    return Array.from({ length: 7 }, (_, i) => {
      const district = districts[i % Math.max(1, districts.length)] || rest[0] || city;
      const kindsCount = rnd() > 0.6 ? 2 : 1;
      const units: Unit[] = Array.from({ length: kindsCount }, (_, j) => {
        const k = rnd();
        const exclusive = Math.round((lo + (hi - lo) * k) * 100) / 100;
        const supplyUnits = 1 + Math.floor(rnd() * 3); // 매입주택은 집마다 1~3호
        return {
          type: `${Math.round(exclusive)}${'AB'[j]}`,
          exclusive,
          common: Math.round(exclusive * 0.35 * 100) / 100,
          supplyUnits,
          ...at(k),
        };
      });
      const completedYear = 2010 + Math.floor(rnd() * 14);
      return {
        id: `${n.id}-c${i + 1}`,
        name: `${district} 매입주택 ${i + 1}`,
        address: `${city} ${district} (상세 주소는 공고문 확인)`,
        district,
        kind: kinds[Math.floor(rnd() * kinds.length)],
        latitude: n.latitude !== undefined ? n.latitude + jitter() : undefined,
        longitude: n.longitude !== undefined ? n.longitude + jitter() : undefined,
        totalHouseholds: 8 + Math.floor(rnd() * 20),
        completed: `${completedYear}-${String(1 + Math.floor(rnd() * 12)).padStart(2, '0')}`,
        buildingForm: '계단식',
        elevator: rnd() > 0.4,
        parking: 4 + Math.floor(rnd() * 12),
        heating: '개별난방',
        units,
      };
    });
  }

  // 아파트형(국민·행복·영구·통합·장기전세): 1~2개 단지, 단지마다 3~4개 형
  const count = n.units >= 200 ? 2 : 1;
  const base = n.title.replace(/^\[샘플\]\s*/, '').split(' ')[0];
  return Array.from({ length: count }, (_, i) => {
    const typesCount = hi - lo >= 20 ? 4 : 3;
    const share = Math.round(n.units! / count);
    const units: Unit[] = Array.from({ length: typesCount }, (_, j) => {
      const k = j / (typesCount - 1);
      const exclusive = Math.round((lo + (hi - lo) * k + rnd() * 0.9) * 100) / 100;
      const weights = [0.4, 0.3, 0.2, 0.1].slice(0, typesCount);
      const supplyUnits = Math.max(1, Math.round((share * weights[j]) / weights.reduce((a, b) => a + b, 0)));
      return {
        type: `${Math.round(exclusive)}${'ABCD'[j % 4]}`,
        exclusive,
        common: Math.round(exclusive * (0.55 + rnd() * 0.2) * 100) / 100,
        supplyUnits,
        ...at(k),
      };
    });
    const total = Math.round(share * (2.5 + rnd() * 2));
    return {
      id: `${n.id}-c${i + 1}`,
      name: `${base} ${n.type} ${i + 1}단지`,
      address: `${n.address.replace(' 일대', '')} (상세 주소는 공고문 확인)`,
      district: rest[0] || city,
      kind: '아파트',
      latitude: n.latitude !== undefined ? n.latitude + jitter() / 2 : undefined,
      longitude: n.longitude !== undefined ? n.longitude + jitter() / 2 : undefined,
      totalHouseholds: total,
      completed: `${2014 + Math.floor(rnd() * 12)}-${String(1 + Math.floor(rnd() * 12)).padStart(2, '0')}`,
      buildingForm: rnd() > 0.5 ? '계단식' : '복도식',
      elevator: true,
      parking: Math.round(total * (0.5 + rnd() * 0.6)),
      heating: rnd() > 0.5 ? '지역난방' : '개별난방',
      units,
    };
  });
}

// ── 화면용 도우미 ─────────────────────────────────────────

/** ㎡ → 평 (소수 1자리) */
export const toPyeong = (m2: number) => Math.round((m2 / 3.3058) * 10) / 10;

/** 공고의 매물 한 줄 = 단지 × 주택형 */
export type Listing = { complex: Complex; unit: Unit; pin: number };

export function listingsOf(complexes: Complex[]): Listing[] {
  return complexes.flatMap((c, i) => c.units.map((unit) => ({ complex: c, unit, pin: i + 1 })));
}

/** 금액 정렬용: 금액을 모르는 매물은 맨 뒤로 */
const priceKey = (l: Listing, k: 'deposit' | 'rent') => (l.unit.priceUnknown ? Infinity : l.unit[k]);

export const SORTS = {
  area: { label: '넓은 평수 순', fn: (a: Listing, b: Listing) => b.unit.exclusive - a.unit.exclusive },
  supply: { label: '모집인원 많은 순', fn: (a: Listing, b: Listing) => b.unit.supplyUnits - a.unit.supplyUnits },
  deposit: { label: '보증금 낮은 순', fn: (a: Listing, b: Listing) => priceKey(a, 'deposit') - priceKey(b, 'deposit') },
  rent: { label: '월세 낮은 순', fn: (a: Listing, b: Listing) => priceKey(a, 'rent') - priceKey(b, 'rent') },
  // '준공일 빠른 순' = 신축(최근 준공)부터. 준공 'YYYY-MM' 비교, 준공 정보 없는 집은 맨 뒤
  newest: {
    label: '준공일 빠른 순',
    fn: (a: Listing, b: Listing) => (b.complex.completed ?? '').localeCompare(a.complex.completed ?? ''),
  },
} as const;
export type SortKey = keyof typeof SORTS;

/** 보증금/월세 짧게: 2,800/11 */
export function priceShort(u: Unit): string {
  if (u.priceUnknown) return '공고문 확인';
  const dep =
    u.deposit >= 10000 ? `${(u.deposit / 10000).toFixed(1).replace(/\.0$/, '')}억` : u.deposit.toLocaleString();
  return u.rent ? `${dep}/${u.rent}` : `${dep}`;
}

/** 매물 하나를 가리키는 키 (비교하기에 사용): 단지id|형 */
export const listingKey = (l: Pick<Listing, 'complex' | 'unit'>) => `${l.complex.id}|${l.unit.type}`;

/** 키 목록으로 매물 찾기 (순서 유지) */
export function findListings(complexes: Complex[], keys: string[]): Listing[] {
  const all = listingsOf(complexes);
  return keys.map((k) => all.find((l) => listingKey(l) === k)).filter((l): l is Listing => Boolean(l));
}

export const MAX_COMPARE = 3;
