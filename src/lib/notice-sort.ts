import type { Notice } from '@/data/notices';
import { daysUntil, getStatus, parseDate, type NoticeStatus } from '@/lib/date';

export const STATUS_ORDER: NoticeStatus[] = ['open', 'upcoming', 'closed'];

/** 접수중(마감 임박 순) → 접수예정(시작 빠른 순) → 마감(최근 마감 순) */
export function sortNotices(list: Notice[]): Notice[] {
  return [...list].sort((a, b) => {
    const sa = STATUS_ORDER.indexOf(getStatus(a.applyStart, a.applyEnd));
    const sb = STATUS_ORDER.indexOf(getStatus(b.applyStart, b.applyEnd));
    if (sa !== sb) return sa - sb;
    if (sa === 0) return parseDate(a.applyEnd).getTime() - parseDate(b.applyEnd).getTime();
    if (sa === 1) return parseDate(a.applyStart).getTime() - parseDate(b.applyStart).getTime();
    return parseDate(b.applyEnd).getTime() - parseDate(a.applyEnd).getTime();
  });
}

export const isClosingSoon = (n: Notice) =>
  getStatus(n.applyStart, n.applyEnd) === 'open' && daysUntil(n.applyEnd) <= 3;
