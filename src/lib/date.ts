export type NoticeStatus = 'upcoming' | 'open' | 'closed';

export const STATUS_LABEL: Record<NoticeStatus, string> = {
  upcoming: '접수예정',
  open: '접수중',
  closed: '마감',
};

const DAY = 24 * 60 * 60 * 1000;

/** 'YYYY-MM-DD' → 로컬 자정 기준 Date */
export function parseDate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 오늘로부터 offset일 뒤의 'YYYY-MM-DD' (샘플 데이터용) */
export function daysFromToday(offset: number): string {
  const now = new Date();
  return toDateString(new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset));
}

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function getStatus(applyStart: string, applyEnd: string): NoticeStatus {
  const today = startOfToday().getTime();
  if (today < parseDate(applyStart).getTime()) return 'upcoming';
  if (today > parseDate(applyEnd).getTime()) return 'closed';
  return 'open';
}

/** 마감까지 남은 일수 (오늘 마감 = 0, 지났으면 음수) */
export function daysUntil(date: string): number {
  return Math.round((parseDate(date).getTime() - startOfToday().getTime()) / DAY);
}

export function formatDate(value: string): string {
  const d = parseDate(value);
  const week = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
  return `${d.getMonth() + 1}.${d.getDate()}(${week})`;
}

export function dDayLabel(applyStart: string, applyEnd: string): string {
  const status = getStatus(applyStart, applyEnd);
  if (status === 'closed') return '마감';
  if (status === 'upcoming') return `접수 D-${daysUntil(applyStart)}`;
  const left = daysUntil(applyEnd);
  return left === 0 ? '오늘 마감' : `마감 D-${left}`;
}

/** 카드의 큰 D-day 블록용 (위: 큰 글씨, 아래: 설명) */
export function dDayParts(applyStart: string, applyEnd: string): { big: string; small: string } {
  const status = getStatus(applyStart, applyEnd);
  if (status === 'closed') return { big: '마감', small: '접수 종료' };
  if (status === 'upcoming') return { big: `D-${daysUntil(applyStart)}`, small: '접수 시작' };
  const left = daysUntil(applyEnd);
  return left === 0 ? { big: '오늘', small: '마감' } : { big: `D-${left}`, small: '마감까지' };
}

/**
 * 공고 단위 상태. LH가 '공고중'(접수 시작 전, 시작일 미정)으로 준 공고는 마감 전까지 '접수예정'.
 * 화면에서는 getStatus 대신 이 함수를 써요.
 */
export function noticeStatus(n: { applyStart: string; applyEnd: string; phase?: 'announced' }): NoticeStatus {
  const s = getStatus(n.applyStart, n.applyEnd);
  // 마감일 당일은 LH 상태가 늦게 바뀌어도 접수중으로 봄
  return n.phase === 'announced' && s === 'open' && daysUntil(n.applyEnd) > 0 ? 'upcoming' : s;
}

/** 접수 시작일을 모르는 접수예정 공고인지 */
const startUnknown = (n: { applyStart: string; applyEnd: string; phase?: 'announced' }) =>
  noticeStatus(n) === 'upcoming' && n.phase === 'announced';

export function noticeDDayLabel(n: { applyStart: string; applyEnd: string; phase?: 'announced' }): string {
  return startUnknown(n) ? '접수 예정' : dDayLabel(n.applyStart, n.applyEnd);
}

export function noticeDDayParts(n: { applyStart: string; applyEnd: string; phase?: 'announced' }): {
  big: string;
  small: string;
} {
  return startUnknown(n) ? { big: '예정', small: '접수 전' } : dDayParts(n.applyStart, n.applyEnd);
}
